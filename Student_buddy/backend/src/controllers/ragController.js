const mongoose = require('mongoose');
const Material = require('../models/Material');
const Chat = require('../models/Chat');
const { embedQuery, generateGroundedAnswer, isAnswerGrounded } = require('../services/gemini');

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

        if (!question || !question.trim()) {
            return res.status(400).json({ message: 'question is required' });
        }
        if (!courseId) {
            return res.status(400).json({ message: 'courseId is required' });
        }

        // ------------------------------------------------------------------
        // 1. ObjectId casting — user and course ids MUST be real ObjectIds so
        //    they match the ObjectId values stored on Material.user /
        //    Material.course.
        //    Note: JSON.stringify prints ObjectIds as hex strings, so the log
        //    below looking like {"user":"6b0049..."} is normal and does NOT mean
        //    they are plain strings.
        // ------------------------------------------------------------------
        const userId = toObjectId(req.user && req.user._id ? req.user._id : req.user, 'userId');
        const courseObjId = toObjectId(courseId, 'courseId');

        const baseFilter = {
            user: userId,
            course: courseObjId,
        };

        // optional: restrict to specific materials (cast each id to ObjectId too)
        if (Array.isArray(materialIds) && materialIds.length) {
            baseFilter._id = { $in: materialIds.map((id) => toObjectId(id, 'materialId')) };
        }

        console.log('🔍 RagController: baseFilter =', JSON.stringify(baseFilter));
        console.log('🔍 RagController: baseFilter types -> user:', baseFilter.user.constructor.name, '| course:', baseFilter.course.constructor.name);
        console.log('🔍 RagController: question =', question);

        // 1. Try vector search first
        let results = [];
        let contextChunks = [];
        try {
            const queryVector = await embedQuery(question);

            console.log('🔬 RagController: Generated query vector, attempting vector search');

            const pipeline = [
                {
                    $vectorSearch: {
                        index: 'vector_index',
                        path: 'chunks.embedding',
                        queryVector,
                        numCandidates: 50,
                        limit: TOP_K,
                        filter: baseFilter,
                    },
                },
                {
                    $project: {
                        fileName: 1,
                        chunks: 1,
                        score: { $meta: 'vectorSearchScore' },
                    },
                },
            ];

            results = await Material.aggregate(pipeline);

            console.log('📊 RagController: Vector search returned', results.length, 'results');

            // Flatten top chunks across materials
            for (const doc of results) {
                console.log('📄 RagController: Material', doc.fileName, 'has', doc.chunks?.length, 'chunks');
                for (const chunk of doc.chunks) {
                    console.log('   - Chunk preview:', chunk.text?.substring(0, 100), '...');
                    contextChunks.push({
                        text: chunk.text,
                        page: chunk.page,
                        fileName: doc.fileName,
                    });
                }
            }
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
            const keywords = question
                .toLowerCase()
                .replace(/[^\w\s]/g, ' ')
                .split(/\s+/)
                .filter((w) => w.length > 2);

            const textQuery = { ...baseFilter };
            if (keywords.length) {
                textQuery.$or = keywords.map((k) => ({
                    'chunks.text': { $regex: k, $options: 'i' },
                }));
            }

            const textResults = await Material.find(textQuery)
                .select('fileName chunks')
                .limit(10);

            console.log('📂 RagController: Text search found', textResults.length, 'materials');

            for (const doc of textResults) {
                console.log('   - Material', doc.fileName, 'has chunks:', doc.chunks?.length);
                for (const chunk of doc.chunks) {
                    const chunkLower = chunk.text.toLowerCase();
                    const match = keywords.length === 0 || keywords.some((k) => chunkLower.includes(k));
                    console.log('   - Chunk keyword match:', match, '| preview:', chunk.text?.substring(0, 80));
                    if (match) {
                        contextChunks.push({
                            text: chunk.text,
                            page: chunk.page,
                            fileName: doc.fileName,
                        });
                    }
                }
            }
            contextChunks = contextChunks.slice(0, TOP_K);

            console.log('✅ RagController: Text search added', contextChunks.length, 'chunks');
        }
        // FINAL fallback: JS-side chunk search if both vector and text search failed
        if (contextChunks.length === 0) {
            console.log('RagController: Running final JS-side chunk fallback');

            const allMaterials = await Material.find(baseFilter)
                .select('fileName chunks')
                .limit(20);

            console.log('RagController: All materials for course:', allMaterials.length);

            const fallbackKeywords = question
                .toLowerCase()
                .replace(/[^\w\s]/g, ' ')
                .split(/\s+/)
                .filter((w) => w.length > 2);

            for (const doc of allMaterials) {
                console.log('   - Material', doc.fileName, 'has chunks:', doc.chunks?.length);
                for (const chunk of doc.chunks || []) {
                    const chunkLower = chunk.text.toLowerCase();
                    const match = fallbackKeywords.length === 0 || fallbackKeywords.some((k) => chunkLower.includes(k));
                    if (match) {
                        console.log('   JS-side chunk match:', chunk.text?.substring(0, 80));
                        contextChunks.push({
                            text: chunk.text,
                            page: chunk.page,
                            fileName: doc.fileName,
                        });
                    }
                }
            }
            contextChunks = contextChunks.slice(0, TOP_K);
            console.log('RagController: JS fallback added', contextChunks.length, 'chunks');
        }


        console.log('🎯 RagController: Final contextChunks =', contextChunks.length);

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
        const aiResult = await generateGroundedAnswer({ question, contextChunks: context });

        // Validate that the AI response is grounded in the provided context
        const grounded = isAnswerGrounded(aiResult);

        if (!grounded && !aiResult.isNotFound && !aiResult._serviceUnavailable) {
            console.warn('⚠️ RagController: AI response may not be grounded in context, flagging for review');
        }

        const sources = context.map((c, i) => ({
            index: i + 1,
            page: c.page,
            fileName: c.fileName,
            snippet: c.text.slice(0, 160),
        }));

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
                question,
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
            .limit(Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100))
            .lean();

        res.json({ history });
    } catch (err) { next(err); }
};