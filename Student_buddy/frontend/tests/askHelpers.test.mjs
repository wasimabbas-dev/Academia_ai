import assert from 'node:assert/strict';
import {
  computeTargetCourseId,
  validateQuestion,
  formatTime,
  confidenceLabel,
  MODE_COURSE,
  MODE_GENERAL,
} from '../src/lib/askHelpers.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL: ${name} — ${err.message}`);
  }
}

// ---- computeTargetCourseId ----
test('computeTargetCourseId returns null in general mode', () => {
  assert.strictEqual(computeTargetCourseId(MODE_GENERAL, 'course-1'), null);
});

test('computeTargetCourseId returns courseId in course mode', () => {
  assert.strictEqual(computeTargetCourseId(MODE_COURSE, 'course-1'), 'course-1');
});

test('computeTargetCourseId returns null in course mode when no courseId', () => {
  assert.strictEqual(computeTargetCourseId(MODE_COURSE, ''), null);
  assert.strictEqual(computeTargetCourseId(MODE_COURSE, undefined), null);
});

// ---- validateQuestion ----
test('validateQuestion rejects empty question in course mode', () => {
  const result = validateQuestion(MODE_COURSE, '   ', 'course-1');
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.error, 'Please enter a question');
});

test('validateQuestion rejects empty question in general mode', () => {
  const result = validateQuestion(MODE_GENERAL, '', null);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.error, 'Please enter a question');
});

test('validateQuestion rejects missing course in course mode', () => {
  const result = validateQuestion(MODE_COURSE, 'What is AI?', null);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.error, 'Please select a course');
});

test('validateQuestion accepts question in course mode with course', () => {
  const result = validateQuestion(MODE_COURSE, 'What is AI?', 'course-1');
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.question, 'What is AI?');
  assert.strictEqual(result.courseId, 'course-1');
});

test('validateQuestion accepts question in general mode without course', () => {
  const result = validateQuestion(MODE_GENERAL, 'What is the capital of France?', null);
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.question, 'What is the capital of France?');
  assert.strictEqual(result.courseId, null);
});

test('validateQuestion trims whitespace from question', () => {
  const result = validateQuestion(MODE_COURSE, '  What is AI?  ', 'course-1');
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.question, 'What is AI?');
});

// ---- formatTime ----
test('formatTime returns empty string for invalid input', () => {
  assert.strictEqual(formatTime('not-a-date'), '');
});

test('formatTime returns a time string', () => {
  const result = formatTime('2026-12-11T14:30:00.000Z');
  assert.ok(/\d{1,2}:\d{2}\s?(AM|PM)?/.test(result), `Expected time format, got ${result}`);
});

// ---- confidenceLabel ----
test('confidenceLabel returns Not in materials when isNotFound', () => {
  assert.deepStrictEqual(confidenceLabel(90, true), {
    label: 'Not in materials',
    variant: 'default',
  });
});

test('confidenceLabel returns High confidence for >= 70', () => {
  assert.deepStrictEqual(confidenceLabel(80, false), {
    label: 'High confidence',
    variant: 'success',
  });
});

test('confidenceLabel returns Partial match for 40-69', () => {
  assert.deepStrictEqual(confidenceLabel(50, false), {
    label: 'Partial match',
    variant: 'warning',
  });
});

test('confidenceLabel returns Low confidence for < 40', () => {
  assert.deepStrictEqual(confidenceLabel(20, false), {
    label: 'Low confidence',
    variant: 'error',
  });
});

// ---- Summary ----
console.log(`\n${failed === 0 ? 'PASS' : 'FAIL'}: ${passed} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);