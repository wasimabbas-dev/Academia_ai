const STOP = new Set('what which who where when why how the a an is are was were in on of to for from and or it its this that about does do can you tell me please explain describe show give material materials document question ka ki ke kya hai hain ye yeh mein mujhe batao'.split(' '));

function words(text) {
    return [...new Set((String(text).toLowerCase().match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu) || [])
        .filter(word => word.length > 1 && !STOP.has(word)))];
}

function isOverview(question) {
    return /\b(overview|summari[sz]e|summary|about|khulasa|mutaalliq)\b|kis ke bare/i.test(question);
}

function makeLocalAnswer(question, passages) {
    const terms = words(question);
    const overview = isOverview(question);
    const candidates = [];
    const seen = new Set();
    for (const passage of passages) {
        const parts = String(passage.text || '').replace(/\s+/g, ' ')
            .split(/(?<=[.!?])\s+|\s+(?=[A-Z][A-Za-z ]{1,24}:)/u);
        for (const part of parts) {
            const text = part.trim();
            const normalized = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
            if (normalized.length < 5 || seen.has(normalized) || text.endsWith('?')) continue;
            seen.add(normalized);
            const tokens = new Set(words(text));
            const exactField = text.match(/^([A-Za-z][A-Za-z ]{1,24}):\s*/)?.[1] || '';
            const fieldTerms = words(exactField);
            const score = terms.reduce((sum, term) => sum + (tokens.has(term) ? 1 : 0) + (fieldTerms.includes(term) ? 2 : 0), 0);
            if (score || overview) candidates.push({ text, score, passage });
        }
    }
    candidates.sort((a, b) => b.score - a.score);
    const selected = candidates.slice(0, overview ? 3 : 4);
    if (!selected.length) return { answer: '## No matching answer\n\nI could not find a relevant passage in your selected materials.', sources: [] };
    const sources = [];
    const lines = selected.map(({ text, passage }) => {
        let index = sources.findIndex(s => s.fileName === passage.fileName && s.page === passage.page) + 1;
        if (!index) {
            index = sources.length + 1;
            sources.push({ index, fileName: passage.fileName, page: passage.page, snippet: text.slice(0, 220) });
        }
        const excerpt = text.length > 350 ? text.slice(0, 347) + '…' : text;
        return `- ${excerpt} [${index}]`;
    });
    return { answer: `## ${overview ? 'Material overview' : 'Answer from your material'}\n\n${lines.join('\n')}`, sources };
}

module.exports = { makeLocalAnswer, isOverview, words };
