const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const { recognizeImages, recognizeImageSections } = require('./localOcr');

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MAX_OCR_PAGES = 20;

function invalid(message) {
    return Object.assign(new Error(message), { statusCode: 422 });
}

function matchesImage(buffer, type) {
    if (type === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    if (type === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (type === 'image/webp') return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    return false;
}

async function extractMaterial(buffer, type, scanAll = false) {
    if (type === 'application/pdf') {
        if (buffer.toString('ascii', 0, 5) !== '%PDF-') throw invalid('This file is not a valid PDF.');
        const parser = new PDFParse({ data: buffer });
        try {
            const result = await parser.getText();
            const pageCount = result.total || result.numpages || 1;
            const pages = Array.from({ length: pageCount }, (_, i) => ({ page: i + 1, text: '' }));
            for (const page of result.pages || []) if (pages[page.num - 1]) pages[page.num - 1].text = (page.text || '').trim();
            const toScan = pages.filter(page => scanAll || page.text.length < 20);
            if (toScan.length > MAX_OCR_PAGES) throw invalid('Scan up to 20 PDF pages at a time. Split this PDF and try again.');
            if (toScan.length) {
                const images = [];
                for (const page of toScan) {
                    const shot = await parser.getScreenshot({ partial: [page.page], desiredWidth: 1600, imageBuffer: true, imageDataUrl: false });
                    if (!shot.pages[0]?.data) throw invalid('Could not render a PDF page for scanning.');
                    images.push(Buffer.from(shot.pages[0].data));
                }
                const texts = await recognizeImages(images);
                toScan.forEach((page, i) => {
                    const scanned = texts[i];
                    if (!scanned) return;
                    if (!page.text || scanned.includes(page.text)) page.text = scanned;
                    else if (!page.text.includes(scanned)) page.text += '\n' + scanned;
                });
            }
            return { pages, pageCount, localOnly: toScan.length > 0 };
        } finally { await parser.destroy(); }
    }
    if (type === DOCX) {
        if (buffer.toString('ascii', 0, 2) !== 'PK') throw invalid('This file is not a valid DOCX document.');
        const raw = await mammoth.extractRawText({ buffer });
        const images = [];
        await mammoth.convertToHtml({ buffer }, { convertImage: mammoth.images.imgElement(async image => {
            if (images.length >= 10) throw invalid('A DOCX can contain up to 10 images for scanning.');
            images.push(await image.read());
            return { src: '' };
        }) });
        const imageTexts = images.length ? await recognizeImages(images) : [];
        return { pages: [{ page: 1, text: [raw.value, ...imageTexts].filter(Boolean).join('\n') }], pageCount: 1, localOnly: true };
    }
    if (!matchesImage(buffer, type)) throw invalid('The image format does not match the file.');
    const { text, sections } = await recognizeImageSections(buffer);
    return { pages: [{ page: 1, text, sections }], pageCount: 1, localOnly: true, layoutIndexed: true };
}

module.exports = { extractMaterial, DOCX };
