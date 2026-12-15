'use strict';

/** Input validation helpers shared by the API routes (pure, unit-tested). */

function cleanString(value, maxLength) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : undefined;
}

/**
 * Normalise a watch-progress percentage.
 * Returns null for anything that is not a finite number, otherwise the
 * value clamped to 0-100 (the route previously stored -50 or 9999 as-is).
 */
function clampPercent(value) {
  const num = typeof value === 'string' && value.trim() !== ''
    ? Number(value)
    : value;
  if (typeof num !== 'number' || !Number.isFinite(num)) return null;
  return Math.min(100, Math.max(0, Math.round(num)));
}

/**
 * Validate a POST /api/progress body.
 * Returns { error } or { value } with only the fields that may be stored.
 */
function parseProgressInput(body = {}) {
  const videoId = cleanString(body.videoId, 100);
  if (!videoId) return { error: 'videoId required' };

  let percent = 0;
  if (body.percent !== undefined) {
    percent = clampPercent(body.percent);
    if (percent === null) return { error: 'percent must be a number' };
  }

  return {
    value: {
      videoId,
      title: cleanString(body.title, 300),
      topic: cleanString(body.topic, 100),
      watched: body.watched === true,
      percent,
    },
  };
}

module.exports = { cleanString, clampPercent, parseProgressInput };
