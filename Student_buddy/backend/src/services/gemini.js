require('dotenv').config();

const API_KEY = process.env.GEMINI_API_KEY;
console.log('?? Gemini API Key Loaded:', API_KEY ? 'YES' : 'NO');
const BASE = 'https://generativelanguage.googleapis.com/v1beta';

const EMBED_MODEL = 'gemini-embedding-001'; // 3072 dimensions
const EMBED_MODEL_FULL = 'models/' + EMBED_MODEL;

// Single chat model — no fallbacks, no error spam
const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || 'gemini-1.5-pro';

console.log('?? Gemini Chat Model:', CHAT_MODEL);

// Embed a batch of strings via v1 REST API
async function embedTexts(texts) {
    const resp = await fetch(BASE + '/models/' + EMBED_MODEL + ':batchEmbedContents?key=' + API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            requests: texts.map((t) => ({
                model: EMBED_MODEL_FULL,
                content: { parts: [{ text: t }], role: 'user' },
            })),
        }),
    });
    const data = await resp.json();
    if (!data.embeddings) {
        throw new Error('Embedding API error: ' + JSON.stringify(data.error || data).slice(0, 200));
    }
    return data.embeddings.map((e) => e.values);
}

// Embed a single query
async function embedQuery(text) {
    const [v] = await embedTexts([text]);
    return v;
}

// Generate a grounded answer from retrieved context using Gemini Flash

const MAX_RETRIES = 3;
const RETRY_DELAYS_MS = [1000, 2000, 4000];
const FALLBACK_MODELS = process.env.GEMINI_FALLBACK_MODELS
    ? process.env.GEMINI_FALLBACK_MODELS.split(',').map((s) => s.trim()).filter(Boolean)
    : ['gemini-1.0-pro'];

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Single attempt against one Gemini model. Returns { ok, status, data, model }.
async function callGeminiModelOnce(model, prompt) {
    const generationConfig = {
        temperature: 0.3,
        maxOutputTokens: 1024,
        topP: 0.8,
        topK: 10,
    };
    const resp = await fetch(BASE + '/models/' + model + ':generateContent?key=' + API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig,
        }),
    });
    const data = await resp.json();
    return { ok: resp.ok, status: resp.status, data, model };
}

// Retry on 503/429 (and network errors) with exponential backoff, up to MAX_RETRIES.
async function callGeminiWithRetry(model, prompt) {
    let lastError = null;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
            const result = await callGeminiModelOnce(model, prompt);
            if (result.ok) {
                return result;
            }
            if (result.status === 503 || result.status === 429) {
                lastError = 'HTTP ' + result.status;
                const delay = RETRY_DELAYS_MS[attempt] || RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1];
                console.warn('⚠️ Gemini ' + result.status + ' on model ' + model + ' attempt ' + (attempt + 1) + ', retrying in ' + delay + 'ms...');
                await sleep(delay);
                continue;
            }
            // Non-retryable HTTP error — return as-is so fallback can be tried.
            return result;
        } catch (e) {
            lastError = e.message;
            if (attempt < MAX_RETRIES - 1) {
                const delay = RETRY_DELAYS_MS[attempt] || RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1];
                await sleep(delay);
                continue;
            }
        }
    }
    return { ok: false, status: 503, data: null, model, _retriesExhausted: true, _lastError: lastError };
}

async function generateGroundedAnswer({ question, contextChunks }) {
    const context = contextChunks
        .map((c, i) => '[' + (i + 1) + ']' + (c.page ? ' (page ' + c.page + ')' : '') + '\n' + c.text)
        .join('\n\n');

    const prompt = `You are an academic assistant. Answer the student's question using ONLY the provided context from their course material.


Rules:
- If the answer is clearly present in the context, answer concisely and cite the source number(s) like [1] or [2].
- Do NOT add general knowledge. Do NOT guess.
- Do NOT repeat the context verbatim.
- Always base your answer strictly on the provided context.

Context:
${context}

Question: ${question}

Please answer the question based ONLY on the provided context.`;

    try {
        const generationConfig = {
            temperature: 0.3,
            maxOutputTokens: 1024,
            topP: 0.8,
            topK: 10,
        };

        let resp = null;
        let data = null;

        // Try primary model, then fallbacks. The full RAG context (prompt) is sent on every attempt.
        const modelsToTry = [CHAT_MODEL, ...FALLBACK_MODELS.filter((m) => m !== CHAT_MODEL)];
        for (const model of modelsToTry) {
            console.log('?? Attempting Gemini model: ' + model);
            const attempt = await callGeminiWithRetry(model, prompt);
            if (attempt.ok) {
                resp = { ok: true, status: 200 };
                data = attempt.data;
                break;
            }
            const errMsg = attempt.data
                ? (attempt.data.error ? (attempt.data.error.message || JSON.stringify(attempt.data.error).slice(0, 200)) : 'HTTP ' + attempt.status)
                : (attempt._lastError || 'HTTP ' + attempt.status);
            console.error('? Gemini error on model ' + model + ': ' + errMsg);
        }

        if (!data) {
            // All models (primary + fallbacks) exhausted after retries.
            return {
                text: "I'm unable to generate an answer right now. The AI service is temporarily unavailable due to high demand. Please try again later.",
                confidence: 0,
                isNotFound: false,
                hasCitations: false,
                model: null,
                _serviceUnavailable: true,
                _serviceError: 'All Gemini models (primary + fallbacks) failed after retries',
            };
        }

        // Surface the actual Gemini HTTP error (403, 429, 400, etc.)
        if (!resp.ok) {
            const errMsg = data.error
                ? (data.error.message || JSON.stringify(data.error).slice(0, 200))
                : 'HTTP ' + resp.status;
            console.error('? Gemini API error (' + resp.status + '): ' + errMsg);
            return {
                text: "I'm unable to generate an answer right now. Please check your Gemini API key and try again.",
                confidence: 0,
                isNotFound: false,
                hasCitations: false,
                model: null,
                _serviceUnavailable: true,
                _serviceError: 'Gemini API error (' + resp.status + '): ' + errMsg,
            };
        }

        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const answerText = data.candidates[0].content.parts[0].text;

            const trimmed = answerText.trim();
            if (!trimmed || trimmed.length < 5) {
                console.error('? Gemini returned an empty response');
                return {
                    text: "I'm unable to generate an answer right now. The AI returned an empty response.",
                    confidence: 0,
                    isNotFound: false,
                    hasCitations: false,
                    model: CHAT_MODEL,
                    _serviceUnavailable: true,
                    _serviceError: 'Empty response from Gemini',
                };
            }

            const notFoundPhrase = 'I could not find this in your uploaded materials.';
            const isNotFound = trimmed === notFoundPhrase || trimmed.includes(notFoundPhrase);

            const citationMatches = answerText.match(/\[\d+\]/g) || [];
            const confidence = isNotFound ? 0 : Math.min(100, 50 + citationMatches.length * 15);

            console.log('âœ… Gemini model ' + CHAT_MODEL + ' succeeded');
            return {
                text: trimmed,
                confidence,
                isNotFound,
                hasCitations: citationMatches.length > 0,
                model: CHAT_MODEL,
            };
        }

        console.error('? Gemini returned no answer candidates');
        return {
            text: "I'm unable to generate an answer right now. The AI returned no answer candidates.",
            confidence: 0,
            isNotFound: false,
            hasCitations: false,
            model: CHAT_MODEL,
            _serviceUnavailable: true,
            _serviceError: 'No answer candidates from Gemini',
        };
    } catch (e) {
        console.error('? LLM API Error caught:', e.message);
        return {
            text: "I'm unable to generate an answer right now. The AI service is temporarily unavailable.",
            confidence: 0,
            isNotFound: false,
            hasCitations: false,
            model: null,
            _serviceUnavailable: true,
            _serviceError: e.message,
        };
    }
}

module.exports = { embedTexts, embedQuery, generateGroundedAnswer, generateQuizQuestions };

function isAnswerGrounded(answerResult) {
    if (!answerResult) return false;
    if (answerResult.isNotFound) return true;
    if (answerResult.hasCitations) return true;
    if (answerResult.confidence >= 50) return true;
    return false;
}

module.exports.isAnswerGrounded = isAnswerGrounded;

// Generate multiple-choice quiz questions from context text using Gemini
async function generateQuizQuestions({ contextText, numQuestions }) {
    const prompt = `You are an expert academic quiz generator. Based on the following text, generate exactly ${numQuestions} multiple-choice questions.

Rules:
- Return ONLY a valid JSON array. No markdown, no code blocks, no extra text before or after.
- Each question object must have exactly these fields:
  - questionText: string
  - options: array of exactly 4 strings (A, B, C, D)
  - correctAnswer: string (must be one of the options from the options array)
- Make questions directly relevant to the text content.
- Vary difficulty appropriately.
- Ensure correctAnswer matches one of the options exactly.

Text:
${contextText}

Return the JSON array:`;

    const modelsToTry = [CHAT_MODEL, ...FALLBACK_MODELS.filter((m) => m !== CHAT_MODEL)];
    let lastError = null;

    for (const model of modelsToTry) {
        const attempt = await callGeminiWithRetry(model, prompt);
        if (attempt.ok) {
            const data = attempt.data;
            if (!data.candidates || !data.candidates[0]) {
                lastError = 'No candidates returned from Gemini quiz API';
                continue;
            }

            const text = data.candidates[0].content.parts[0].text;
            let jsonStr = text.trim();
            jsonStr = jsonStr.replace(/`json\s*/g, '').replace(/`\s*$/g, '').replace(/`/g, '');
            jsonStr = jsonStr.trim();

            const startIdx = jsonStr.indexOf('[');
            const endIdx = jsonStr.lastIndexOf(']');
            if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
                lastError = 'No valid JSON array found in Gemini response';
                continue;
            }

            jsonStr = jsonStr.substring(startIdx, endIdx + 1);
            const questions = JSON.parse(jsonStr);

            if (!Array.isArray(questions)) {
                lastError = 'Gemini response is not a JSON array';
                continue;
            }

            for (const q of questions) {
                if (!q.questionText || !Array.isArray(q.options) || q.options.length !== 4) {
                    lastError = 'Invalid question structure from Gemini';
                    continue;
                }
                if (!q.correctAnswer || !q.options.includes(q.correctAnswer)) {
                    lastError = 'Invalid correctAnswer in Gemini response';
                    continue;
                }
            }

            if (questions.length > 0) {
                return questions;
            }
        } else {
            lastError = attempt.data
                ? (attempt.data.error ? (attempt.data.error.message || JSON.stringify(attempt.data.error).slice(0, 200)) : 'HTTP ' + attempt.status)
                : (attempt._lastError || 'HTTP ' + attempt.status);
        }
    }

    throw new Error('Quiz generation failed after all retries and fallbacks: ' + lastError);
}
