const test = require('node:test');
const assert = require('node:assert/strict');
const { makeLocalAnswer } = require('../src/lib/localAnswer');

test('local answer selects the requested field and cites its page', () => {
    const result = makeLocalAnswer('What is the reference code in the field inspection note?', [{
        fileName: 'inspection.pdf', page: 2,
        text: 'Observation: The backup unit was tested. Reference code: BLUE-FOX-7319 Signed: A. Rahman',
    }]);
    assert.match(result.answer, /BLUE-FOX-7319/);
    assert.match(result.answer, /^## Answer from your material/);
    assert.equal(result.sources[0].page, 2);
});

test('repeated passages are displayed once', () => {
    const result = makeLocalAnswer('What was the voltage?', [{ fileName: 'notes.pdf', page: 1, text: 'Voltage remained stable. Voltage remained stable.' }]);
    assert.equal((result.answer.match(/Voltage remained stable/g) || []).length, 1);
});
