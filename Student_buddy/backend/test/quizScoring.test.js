'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { scoreObjectiveAnswer, calculateQuizScore, getIntervalDays, clampBeforeExam } = require('../src/lib/quizScoring');
process.env.GEMINI_API_KEY = 'unit-test-placeholder';
const { generateQuizQuestions } = require('../src/services/gemini');

test('MCQ answers are scored against the server-side key', () => {
    assert.equal(scoreObjectiveAnswer({ questionType: 'mcq', correctAnswer: 'B' }, 'B'), 100);
    assert.equal(scoreObjectiveAnswer({ questionType: 'mcq', correctAnswer: 'B' }, 'A'), 0);
});

test('fill answers accept trimmed case-insensitive alternatives', () => {
    assert.equal(scoreObjectiveAnswer({ questionType: 'fill_blank', correctAnswer: 'Mitochondria', acceptedAnswers: ['mitochondrion'] }, '  MITOCHONDRION '), 100);
    assert.equal(scoreObjectiveAnswer({ questionType: 'fill_blank', correctAnswer: 'Mitochondria' }, 'chloroplast'), 0);
});

test('written answers are not objective-scored', () => {
    assert.equal(scoreObjectiveAnswer({ questionType: 'written' }, 'answer'), null);
});

test('quiz total is the mean of per-question awarded percentages', () => {
    assert.equal(calculateQuizScore([{ earned: 100 }, { earned: 50 }, { earned: 0 }]), 50);
    assert.equal(calculateQuizScore([]), 0);
});

test('spaced review grade sets increasing intervals with a 60-day cap', () => {
    assert.equal(getIntervalDays('again', 20), 1);
    assert.equal(getIntervalDays('hard', 3), 4);
    assert.equal(getIntervalDays('good', 3), 6);
    assert.equal(getIntervalDays('easy', 3), 8);
    assert.equal(getIntervalDays('easy', 60), 60);
    assert.throws(() => getIntervalDays('unknown', 1));
});

test('review schedule never crosses an upcoming exam date', () => {
    const now = new Date('2026-12-21T08:00:00Z');
    const exam = new Date('2026-12-23T08:00:00Z');
    const proposed = new Date('2026-12-28T08:00:00Z');
    assert.equal(clampBeforeExam(proposed, exam, now).toISOString(), '2026-12-22T20:00:00.000Z');
    assert.equal(clampBeforeExam(proposed, new Date('2026-12-21T12:00:00Z'), now).toISOString(), now.toISOString());
});

test('Gemini generation makes separate exact-format requests for selected types', async () => {
    const originalFetch = global.fetch;
    const calls = [];
    global.fetch = async (_url, options) => {
        const prompt = JSON.parse(options.body).contents[0].parts[0].text;
        calls.push(prompt);
        let rows;
        const count = Number(prompt.match(/Create exactly (\d+)/)?.[1] || 0);
        if (prompt.includes('exclusively for mcq')) rows = Array.from({ length: count }, (_, i) => ({ questionText: `MCQ ${i}?`, options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', explanation: 'Source explains A.', topic: '' }));
        else if (prompt.includes('exclusively for fill_blank')) rows = Array.from({ length: count }, (_, i) => ({ questionText: `Topic ${i} uses ___.`, correctAnswer: 'memory', acceptedAnswers: ['recall'], explanation: 'Supported.', topic: '' }));
        else rows = Array.from({ length: count }, () => ({ questionText: 'Explain the topic.', rubric: 'Award points for accurate explanation.', explanation: 'Use the source.', topic: '' }));
        return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(rows) }] } }] }) };
    };
    try {
        const questions = await generateQuizQuestions({ contextText: 'Trusted academic source material.', numQuestions: 6, questionTypes: ['mcq', 'fill_blank', 'written'] });
        assert.equal(calls.length, 3);
        assert.deepEqual(questions.map((item) => item.questionType), ['mcq', 'mcq', 'fill_blank', 'fill_blank', 'written', 'written']);
        assert.equal(questions.filter((item) => item.options.length === 4).length, 2);
        assert.equal(questions.filter((item) => item.questionType === 'fill_blank' && item.questionText.includes('___')).length, 2);
    } finally { global.fetch = originalFetch; }
});

test('fill-in-only selection generates blanks only', async () => {
    const originalFetch = global.fetch;
    const calls = [];
    global.fetch = async (_url, options) => {
        const prompt = JSON.parse(options.body).contents[0].parts[0].text;
        calls.push(prompt);
        assert.match(prompt, /exclusively for fill_blank/);
        const rows = [{ questionText: 'The process is ___.', correctAnswer: 'recall', acceptedAnswers: [], explanation: 'Supported.', topic: '' }];
        return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(rows) }] } }] }) };
    };
    try {
        const questions = await generateQuizQuestions({ contextText: 'Source.', numQuestions: 1, questionTypes: ['fill_blank'] });
        assert.equal(calls.length, 1);
        assert.deepEqual(questions.map((item) => item.questionType), ['fill_blank']);
    } finally { global.fetch = originalFetch; }
});

test('written-only selection returns written questions only', async () => {
    const originalFetch = global.fetch;
    global.fetch = async (_url, options) => {
        const prompt = JSON.parse(options.body).contents[0].parts[0].text;
        assert.match(prompt, /exclusively for written/);
        const rows = [{ questionText: 'Explain the idea.', rubric: 'Check the main idea.', explanation: 'Supported.', topic: '' }];
        return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(rows) }] } }] }) };
    };
    try {
        const questions = await generateQuizQuestions({ contextText: 'Source.', numQuestions: 1, questionTypes: ['written'] });
        assert.equal(questions.length, 1);
        assert.equal(questions[0].questionType, 'written');
        assert.deepEqual(questions[0].options, []);
    } finally { global.fetch = originalFetch; }
});
