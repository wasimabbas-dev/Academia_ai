const { createWorker } = require('tesseract.js');
const english = require('@tesseract.js-data/eng');

async function recognizeImages(images) {
    const worker = await createWorker('eng', 1, { langPath: english.langPath, gzip: english.gzip, cacheMethod: 'none' });
    try {
        const results = [];
        for (const image of images) {
            const { data } = await worker.recognize(image);
            results.push((data.text || '').trim());
        }
        return results;
    } finally {
        await worker.terminate();
    }
}

function groupImageLines(lines) {
    const valid = lines.filter(line => line.text?.trim() && line.bbox).sort((a, b) => a.bbox.y0 - b.bbox.y0 || a.bbox.x0 - b.bbox.x0);
    if (!valid.length) return [];
    const heights = valid.map(line => line.bbox.y1 - line.bbox.y0).sort((a, b) => a - b);
    const median = heights[Math.floor(heights.length / 2)] || 1;
    const headings = valid.filter(line => line.bbox.y1 - line.bbox.y0 > median * 1.2 && line.text.trim().split(/\s+/).length <= 6);
    const groups = [];
    for (const line of valid.filter(item => !headings.includes(item))) {
        const box = line.bbox;
        const group = groups.filter(item => Math.abs(item.last.bbox.x0 - box.x0) <= median * 2.5 && box.y0 - item.last.bbox.y1 >= -3 && box.y0 - item.last.bbox.y1 <= median * 1.5)
            .sort((a, b) => Math.abs(a.last.bbox.x0 - box.x0) - Math.abs(b.last.bbox.x0 - box.x0))[0];
        if (group) { group.lines.push(line.text.trim()); group.last = line; }
        else groups.push({ lines: [line.text.trim()], first: line, last: line });
    }
    return groups.map(group => {
        const box = group.first.bbox;
        const heading = headings.filter(line => line.bbox.y1 <= box.y0 && box.y0 - line.bbox.y1 < median * 5 &&
            line.bbox.x0 <= box.x1 + median * 3 && line.bbox.x1 >= box.x0 - median * 3)
            .sort((a, b) => b.bbox.y1 - a.bbox.y1)[0];
        const title = heading?.text.trim() || '';
        let text = group.lines.join(' ').replace(/\s+/g, ' ');
        if (title) {
            const joined = `A${title}`;
            if (text.toLowerCase().startsWith(joined.toLowerCase() + ' ')) text = `A ${text.slice(1)}`;
        }
        return { title, text };
    }).filter(section => section.text.length > 3);
}

async function recognizeImageSections(image) {
    const worker = await createWorker('eng', 1, { langPath: english.langPath, gzip: english.gzip, cacheMethod: 'none' });
    try {
        await worker.setParameters({ tessedit_pageseg_mode: '11' });
        const { data } = await worker.recognize(image, {}, { blocks: true });
        const lines = (data.blocks || []).flatMap(block => block.paragraphs || []).flatMap(paragraph => paragraph.lines || []);
        return { text: data.text.trim(), sections: groupImageLines(lines) };
    } finally { await worker.terminate(); }
}

module.exports = { recognizeImages, recognizeImageSections, groupImageLines };
