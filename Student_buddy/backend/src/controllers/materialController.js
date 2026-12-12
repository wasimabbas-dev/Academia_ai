const { PDFParse } = require('pdf-parse');
const Course = require('../models/Course');
const Material = require('../models/Material');
const MaterialFile = require('../models/MaterialFile');
const { embedTexts } = require('../services/gemini');
const mongoose = require('mongoose');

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
        if (typeof req.body.course !== 'string' || !mongoose.Types.ObjectId.isValid(req.body.course)) {
            return res.status(400).json({ message: 'A valid course ID is required' });
        }
        if (req.file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
            return res.status(415).json({ message: 'This file does not contain a valid PDF header.' });
        }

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
            extractedText: fullText.slice(0, 50000),
            chunks,
            chunkCount: chunks.length,
            pageCount: numPages,
        });

        try {
            await MaterialFile.create({ material: material._id, user: req.user._id, data: req.file.buffer });
        } catch (fileError) {
            await Material.deleteOne({ _id: material._id, user: req.user._id });
            throw fileError;
        }

        console.log('💾 MaterialController: Created material', material._id);
        console.log('📋 MaterialController: course._id =', course._id, ', material.course =', material.course);
        console.log('📋 MaterialController: extractedText length =', material.extractedText?.length, 'chars');

        // Link material to course and update counts
        course.materials.push(material._id);
        course.materialCount = (course.materialCount || 0) + 1;
        course.chunkCount = (course.chunkCount || 0) + chunks.length;
        try {
            await course.save();
        } catch (linkError) {
            await Promise.all([
                MaterialFile.deleteOne({ material: material._id, user: req.user._id }),
                Material.deleteOne({ _id: material._id, user: req.user._id }),
            ]);
            throw linkError;
        }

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

exports.getMaterialFile = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid material ID.' });
        const material = await Material.findOne({ _id: req.params.id, user: req.user._id }).select('fileName');
        if (!material) return res.status(404).json({ message: 'Material not found.' });
        const file = await MaterialFile.findOne({ material: material._id, user: req.user._id }).select('+data');
        if (!file) return res.status(404).json({ code: 'FILE_NOT_STORED', message: 'The original PDF was not stored for this older upload. Re-upload it to open the PDF.' });
        const safeName = material.fileName.replace(/[^a-zA-Z0-9._ -]/g, '_').slice(0, 150) || 'study-material.pdf';
        res.setHeader('Content-Type', file.contentType || 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.send(file.data);
    } catch (err) { next(err); }
};

exports.getMaterialText = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid material ID.' });
        const material = await Material.findOne({ _id: req.params.id, user: req.user._id }).select('fileName extractedText pageCount');
        if (!material) return res.status(404).json({ message: 'Material not found.' });
        res.json({ fileName: material.fileName, text: material.extractedText || '', pageCount: material.pageCount || 0 });
    } catch (err) { next(err); }
};

exports.deleteMaterial = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid material ID.' });
        const material = await Material.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!material) return res.status(404).json({ message: 'Material not found.' });
        await MaterialFile.deleteOne({ material: material._id, user: req.user._id });
        const [remainingCount, remainingChunks] = await Promise.all([
            Material.countDocuments({ user: req.user._id, course: material.course }),
            Material.aggregate([{ $match: { user: req.user._id, course: material.course } }, { $group: { _id: null, total: { $sum: '$chunkCount' } } }]),
        ]);
        await Course.updateOne({ _id: material.course, user: req.user._id }, {
            $pull: { materials: material._id },
            $set: { materialCount: remainingCount, chunkCount: remainingChunks[0]?.total || 0 },
        });
        res.json({ message: 'Study material deleted.' });
    } catch (err) { next(err); }
};
