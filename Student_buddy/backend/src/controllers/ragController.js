const mongoose = require('mongoose');
const Material = require('../models/Material');
const Chat = require('../models/Chat');
const { embedQuery, generateGroundedAnswer, isAnswerGrounded } = require('../services/gemini');
const { makeLocalAnswer, isOverview, words: answerWords } = require('../lib/localAnswer');

const TOP_K = 5;

/**
 * Safely cast a value to mongoose Types.ObjectId.
 * Throws an error (statusCode 400) when the value is missing or not a valid
 * ObjectId hex string so we fail fast instead of silently matching nothing.
 */
function toObjectId(value, label) {
    if (value == null || !mongoose.Types.ObjectId.isValid(value)) {
        const err = new Error(`Invalid ${label}: ${value}`);
        err.statusCode = 400;
        throw err;
    }
    return new mongoose.Types.ObjectId(value);
}

exports.askQuestion = async (req, res, next) => {
    try {
        const { question, courseId, materialIds } = req.body;

        if (typeof question !== 'string' || !question.trim()) {
            return res.status(400).json({ message: 'Enter a question before sending.' });
        }
        const cleanQuestion = question.trim();
        if (cleanQuestion.length > 2000) {
            return res.status(400).json({ message: 'Questions must be 2,000 characters or fewer.' });
        }
        if (materialIds !== undefined && (!Array.isArray(materialIds) || materialIds.length > 20)) {
            return res.status(400).json({ message: 'Select up to 20 materials.' });
        }

        // ------------------------------------------------------------------
        // General mode: no courseId — answer from general knowledge only.
        // ------------------------------------------------------------------
        if (!courseId) {
            const aiResult = await generateGroundedAnswer({ question: cleanQuestion, contextChunks: [], mode: 'general' });

            const sources = [];
            const responsePayload = {
                answer: aiResult.text,
                confidence: aiResult.confidence || 0,
                isNotFound: aiResult.isNotFound || false,
                hasCitations: false,
                grounded: true,
                sources: [],
            };

            try {
                await Chat.create({
                    user: toObjectId(req.user && req.user._id ? req.user._id : req.user, 'userId'),
                    course: null,
                    question: cleanQuestion,
                    answer: aiResult.text,
                    sources: [],
                    confidence: aiResult.confidence || 0,
                    isNotFound: aiResult.isNotFound || false,
                    grounded: true,
                    model: aiResult.model || null,
                });
            } catch (dbErr) {
                console.warn('⚠️ RagController: Failed to save chat history (general):', dbErr.message);
            }

            return res.json(responsePayload);
        }

        // ------------------------------------------------------------------
        // Course mode: courseId is required.
        // ------------------------------------------------------------------
        const userId = toObjectId(req.user && req.user._id ? req.user._id : req.user, 'userId');
        const courseObjId = toObjectId(courseId, 'courseId');
        const Course = require('../models/Course');
        const ownsCourse = await Course.exists({ _id: courseObjId, user: userId });
        if (!ownsCourse) return res.status(404).json({ message: 'Course not found.' });

        const baseFilter = {
            user: userId,
            course: courseObjId,
        };

        // optional: restrict to specific materials (cast each id to ObjectId too)
        if (Array.isArray(materialIds) && materialIds.length) {
            const allowedIds = materialIds.map((id) => toObjectId(id, 'materialId'));
            const allowedCount = await Material.countDocuments({ ...baseFilter, _id: { $in: allowedIds } });
            if (allowedCount !== allowedIds.length) return res.status(404).json({ message: 'One or more materials were not found.' });
            baseFilter._id = { $in: allowedIds };
        }

        // Scanned and imported documents stay on the server. Return matching
        // passages locally when any selected material requires local processing.
        if (await Material.exists({ ...baseFilter, localOnly: true })) {
            const words = answerWords(cleanQuestion);
            const overview = isOverview(cleanQuestion);
            const documents = await Material.find(baseFilter).select('fileName chunks.text chunks.page').lean();
            const passages = documents.flatMap(doc => (doc.chunks || []).map(chunk => ({
                text: chunk.text, page: chunk.page, fileName: doc.fileName,
                rank: words.filter(word => chunk.text.toLowerCase().includes(word)).length + (overview ? 1 / (chunk.page || 1) : 0),
            }))).filter(chunk => chunk.rank > 0).sort((a, b) => b.rank - a.rank).slice(0, TOP_K);
            const { answer, sources } = makeLocalAnswer(cleanQuestion, passages);
            const response = { answer, confidence: 0, isNotFound: !sources.length, hasCitations: !!sources.length, grounded: true, sources };
            await Chat.create({ user: userId, course: courseObjId, question: cleanQuestion, answer, sources, confidence: 0, isNotFound: !sources.length, grounded: true, model: 'local-text-search' }).catch(() => {});
            return res.json(response);
        }

        // 1. Try vector search first
        let results = [];
        let contextChunks = [];
        try {
            const queryVector = await embedQuery(cleanQuestion);

            const pipeline = [
                {
                    $vectorSearch: {
                        index: 'vector_index',
                        path: 'chunks.embedding',
                        queryVector,
                        numCandidates: 50,
                        limit: 10,
                        filter: baseFilter,
                    },
                },
                {
                    $project: {
                        fileName: 1,
                        score: { $meta: 'vectorSearchScore' },
                        chunks: 1,
                    },
                },
            ];

            results = await Material.aggregate(pipeline);

            const vectorLength = Math.sqrt(queryVector.reduce((sum, value) => sum + value * value, 0)) || 1;
            const rankedChunks = [];
            for (const doc of results) {
                for (const chunk of doc.chunks || []) {
                    if (!Array.isArray(chunk.embedding) || chunk.embedding.length !== queryVector.length) continue;
                    const chunkLength = Math.sqrt(chunk.embedding.reduce((sum, value) => sum + value * value, 0)) || 1;
                    const similarity = chunk.embedding.reduce((sum, value, index) => sum + value * queryVector[index], 0) / (chunkLength * vectorLength);
                    rankedChunks.push({ text: chunk.text, page: chunk.page, fileName: doc.fileName, similarity });
                }
            }
            contextChunks = rankedChunks.sort((a, b) => b.similarity - a.similarity).slice(0, TOP_K);
        } catch (vecErr) {
            // Vector search failed (e.g., index not ready) — fall through to text search
            console.warn('⚠️ RagController: Vector search failed, falling back to text search:', vecErr.message);
        }

        console.log('📝 RagController: contextChunks before fallback =', contextChunks.length);

        // 3. Fallback: text search if vector search returned nothing
        if (contextChunks.length === 0) {
            console.log('🔎 RagController: Attempting text search fallback');

            // Chunks are embedded inside the Material document (there is no separate
            // Chunks collection). Filter documents by user + course via baseFilter,
            // then match chunks by keyword so a multi-word question like
            // "What is photosynthesis?" can still match a chunk that only contains
            // "Photosynthesis is the process..." (the old full-string $regex failed
            // this case, which is the most likely cause of "Text search found 0 materials").
            const stopWords = new Set(['what', 'are', 'the', 'from', 'this', 'that', 'does', 'with', 'can', 'you', 'your', 'please', 'explain', 'describe', 'how', 'why', 'when', 'where', 'which', 'tell', 'about', 'into', 'have', 'has', 'was', 'were', 'will', 'would', 'could', 'should', 'and', 'for']);
            const keywords = cleanQuestion
                .toLowerCase()
                .replace(/[^\w\s]/g, ' ')
                .split(/\s+/)
                .filter((w) => w.length > 2 && !stopWords.has(w))
                .slice(0, 12);

            const textQuery = { ...baseFilter };
            if (keywords.length) {
                textQuery.$or = keywords.map((k) => ({
                    'chunks.text': { $regex: k, $options: 'i' },
                }));
            }

            const textResults = await Material.find(textQuery)
                .select('fileName chunks')
                .limit(10);

            const rankedTextChunks = [];
            for (const doc of textResults) {
                for (const chunk of doc.chunks) {
                    const chunkLower = chunk.text.toLowerCase();
                    const matches = keywords.filter((keyword) => chunkLower.includes(keyword)).length;
                    if (keywords.length === 0 || matches > 0) {
                        rankedTextChunks.push({
                            text: chunk.text,
                            page: chunk.page,
                            fileName: doc.fileName,
                            relevance: matches,
                        });
                    }
                }
            }
            contextChunks = rankedTextChunks.sort((a, b) => b.relevance - a.relevance).slice(0, TOP_K);

            console.log('✅ RagController: Text search added', contextChunks.length, 'chunks');
        }
        contextChunks = contextChunks.slice(0, TOP_K);

        const context = contextChunks;

        if (context.length === 0) {
            return res.json({
                answer: 'I could not find this in your uploaded materials.',
                confidence: 0,
                isNotFound: true,
                hasCitations: false,
                grounded: true,
                sources: [],
            });
        }

        // 3. Generate grounded answer with validation
        const aiResult = await generateGroundedAnswer({ question: cleanQuestion, contextChunks: context, mode: 'course' });
        if (aiResult._serviceUnavailable) {
            const err = new Error(aiResult.text);
            err.statusCode = 503;
            throw err;
        }

        // Validate that the AI response is grounded in the provided context
        const grounded = isAnswerGrounded(aiResult);

        if (!grounded && !aiResult.isNotFound && !aiResult._serviceUnavailable) {
            console.warn('⚠️ RagController: AI response may not be grounded in context, flagging for review');
        }

        const citedIndexes = new Set(Array.from(aiResult.text.matchAll(/\[(\d+)\]/g), (match) => Number(match[1])));
        const sources = context
            .map((c, i) => ({
                index: i + 1,
                page: c.page,
                fileName: c.fileName,
                snippet: c.text.slice(0, 220),
            }))
            .filter((source) => citedIndexes.has(source.index));

        const responsePayload = {
            answer: aiResult.text,
            confidence: aiResult.confidence,
            isNotFound: aiResult.isNotFound,
            hasCitations: aiResult.hasCitations,
            grounded,
            sources,
        };

        // 4. Persist the Q&A to chat history (never break the response if it fails)
        try {
            await Chat.create({
                user: userId,
                course: courseObjId,
                question: cleanQuestion,
                answer: aiResult.text,
                sources,
                confidence: aiResult.confidence,
                isNotFound: aiResult.isNotFound,
                grounded,
                model: aiResult.model || null,
            });
        } catch (dbErr) {
            console.warn('⚠️ RagController: Failed to save chat history:', dbErr.message);
        }

        res.json(responsePayload);
    } catch (err) { next(err); }
};

/**
 * GET /rag/history
 * Returns the current user's recent questions/answers (chat log).
 * Optional query: ?courseId=...&limit=20
 */
exports.getHistory = async (req, res, next) => {
    try {
        const userId = toObjectId(req.user && req.user._id ? req.user._id : req.user, 'userId');
        const { courseId, limit = 20 } = req.query;

        const filter = { user: userId };
        if (courseId) {
            if (!mongoose.Types.ObjectId.isValid(courseId)) {
                return res.status(400).json({ message: 'Invalid courseId' });
            }
            filter.course = new mongoose.Types.ObjectId(courseId);
        }

        const history = await Chat.find(filter)
            .sort({ createdAt: -1 })
            .limit(Math.min(Math.max(Number.parseInt(limit, 10) || 20, 1), 100))
            .lean();

        res.json({ history });
    } catch (err) { next(err); }
};
