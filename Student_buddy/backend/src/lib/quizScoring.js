'use strict';

function scoreObjectiveAnswer(question, answer) {
    const submitted = typeof answer === 'string' ? answer.trim() : '';
    if (question.questionType === 'mcq') return submitted === question.correctAnswer ? 100 : 0;
    if (question.questionType === 'fill_blank') {
        const accepted = [question.correctAnswer, ...(question.acceptedAnswers || [])]
            .map((value) => String(value).trim().toLocaleLowerCase());
        return accepted.includes(submitted.toLocaleLowerCase()) ? 100 : 0;
    }
    return null;
}

function calculateQuizScore(questionResults) {
    if (!Array.isArray(questionResults) || !questionResults.length) return 0;
    return Math.round(questionResults.reduce((sum, result) => sum + result.earned, 0) / questionResults.length);
}

function getIntervalDays(grade, currentInterval = 1) {
    const interval = {
        again: 1,
        hard: Math.max(2, Math.round(currentInterval * 1.2)),
        good: Math.max(2, currentInterval * 2),
        easy: Math.max(4, Math.round(currentInterval * 2.5)),
    }[grade];
    if (interval === undefined) throw new Error('Invalid review grade.');
    return Math.min(interval, 60);
}

function clampBeforeExam(proposed, examDate, now = new Date()) {
    if (!examDate || proposed < examDate) return proposed;
    const beforeExam = new Date(examDate.getTime() - 12 * 60 * 60 * 1000);
    return beforeExam > now ? beforeExam : now;
}

module.exports = { scoreObjectiveAnswer, calculateQuizScore, getIntervalDays, clampBeforeExam };
