/**
 * Pure helpers for the AI assistant (ask) logic.
 * Kept free of JSX/React so they can be unit-tested with plain Node.
 */

export const MODE_COURSE = 'course';
export const MODE_GENERAL = 'general';

/**
 * Resolve which courseId to send to the RAG backend.
 * General mode sends null (not grounded in any course).
 */
export function computeTargetCourseId(mode, courseId) {
  if (mode === MODE_GENERAL) return null;
  return courseId || null;
}

/**
 * Validation result for sending a question.
 */
export function validateQuestion(mode, question, courseId) {
  const q = (question || '').trim();
  if (!q) return { ok: false, error: 'Please enter a question' };
  if (mode === MODE_COURSE && !courseId) {
    return { ok: false, error: 'Please select a course' };
  }
  return { ok: true, question: q, courseId: computeTargetCourseId(mode, courseId) };
}

/**
 * Format an ISO timestamp to HH:MM.
 */
export function formatTime(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return '';
  }
}

/**
 * Confidence badge label + variant.
 */
export function confidenceLabel(confidence, isNotFound) {
  if (isNotFound) return { label: 'Not in materials', variant: 'default' };
  if (confidence >= 70) return { label: 'High confidence', variant: 'success' };
  if (confidence >= 40) return { label: 'Partial match', variant: 'warning' };
  return { label: 'Low confidence', variant: 'error' };
}
