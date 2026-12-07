const { PDFParse } = require('pdf-parse');
const Course = require('../models/Course');
const Material = require('../models/Material');
const { embedTexts } = require('../services/gemini');

// --- helpers ---
const CHUNK_SIZE = 1500;     // ~400 tokens for English
const CHUNK_OVERLAP = 200;   // ~80 tokens

// Split one page's text into overlapping chunks
function chunkText(text, size = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const chunks = [];
    let start = 0;
    while (start < clean.length) {
        const end = Math.min(start + size, clean.length);
        chunks.push(clean.slice(start, end));
        if (end === clean.length) break;
        start = end - overlap;
    }
    return chunks;
}

exports.uploadMaterial = async (req, res, next) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
        if (!req.body.course) return res.status(400).json({ message: 'Course ID is required' });

        const course = await Course.findOne({ _id: req.body.course, user: req.user._id });
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // --- extract full text ---
        let fullText = '';
        let numPages = 1;
        let pageTexts = [];

        const parser = new PDFParse({ data: req.file.buffer });

        try {
            const result = await parser.getText();
            fullText = (result && result.text) ? result.text.trim() : '';
            numPages = (result && (result.numpages || result.total)) ? (result.numpages || result.total) : 1;
            if (Array.isArray(result?.pages)) {
                pageTexts = result.pages
                    .map((page) => ({ page: page.num, text: (page.text || '').replace(/\s+/g, ' ').trim() }))
                    .filter((page) => page.text);
            }
            console.log('Extracted text length:', fullText.length);
        } finally {
            await parser.destroy();
        }

        if (!fullText || fullText.length < 20) {
            return res.status(422).json({ message: 'Could not extract meaningful text. This PDF may be scanned and requires OCR.' });
        }

        // --- chunk full text ---
        const chunks = [];
        const sourcePages = pageTexts.length ? pageTexts : [{ page: 1, text: fullText }];
        for (const sourcePage of sourcePages) {
            for (const text of chunkText(sourcePage.text)) {
                chunks.push({ text, page: sourcePage.page });
            }
        }

        if (chunks.length === 0) {
            return res.status(422).json({ message: 'PDF had no usable text chunks' });
        }

        // --- batch embed (Gemini accepts up to 100 per call) ---
        const EMBED_BATCH = 100;
        for (let i = 0; i < chunks.length; i += EMBED_BATCH) {
            const batch = chunks.slice(i, i + EMBED_BATCH);
            const embeddings = await embedTexts(batch.map((c) => c.text));
            if (!embeddings.length || embeddings.some((embedding) => !Array.isArray(embedding) || embedding.length !== 3072)) {
                throw new Error('Gemini returned invalid embedding dimensions');
            }
            batch.forEach((c, j) => { c.embedding = embeddings[j]; });
        }

        const material = await Material.create({
            user: req.user._id,
            course: course._id,
            fileName: req.file.originalname,
            extractedText: fullText.slice(0, 5000),
            chunks,
            chunkCount: chunks.length,
            pageCount: numPages,
        });

        console.log('💾 MaterialController: Created material', material._id);
        console.log('📋 MaterialController: course._id =', course._id, ', material.course =', material.course);
        console.log('📋 MaterialController: extractedText length =', material.extractedText?.length, 'chars');

        // Link material to course and update counts
        course.materials.push(material._id);
        course.materialCount = (course.materialCount || 0) + 1;
        course.chunkCount = (course.chunkCount || 0) + chunks.length;
        await course.save();

        console.log('🔗 MaterialController: Updated course', course._id);
        console.log('📊 MaterialController: course.materials =', course.materials.length, 'materials, materialCount =', course.materialCount, ', chunkCount =', course.chunkCount);

        res.status(201).json({
            message: 'PDF processed',
            materialId: material._id,
            fileName: material.fileName,
            pages: numPages,
            chunks: chunks.length,
            preview: fullText.substring(0, 200) + '...',
        });
    } catch (err) { next(err); }
};

exports.getMaterials = async (req, res, next) => {
    try {
        const materials = await Material.find({ user: req.user._id })
            .select('-chunks -extractedText')
            .populate('course', 'title code');
        res.json(materials);
    } catch (err) { next(err); }
};