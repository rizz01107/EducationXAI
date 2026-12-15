'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { clampPercent, parseProgressInput } = require('../utils/validation');
const { getJwtSecret } = require('../utils/jwtSecret');

test('clampPercent clamps to 0-100', () => {
  assert.equal(clampPercent(50), 50);
  assert.equal(clampPercent(-50), 0);
  assert.equal(clampPercent(9999), 100);
  assert.equal(clampPercent(33.6), 34);
  assert.equal(clampPercent('75'), 75);
});

test('clampPercent rejects non-numbers', () => {
  assert.equal(clampPercent('abc'), null);
  assert.equal(clampPercent(''), null);
  assert.equal(clampPercent(NaN), null);
  assert.equal(clampPercent(undefined), null);
  assert.equal(clampPercent({}), null);
});

test('parseProgressInput requires a videoId', () => {
  assert.equal(parseProgressInput({}).error, 'videoId required');
  assert.equal(parseProgressInput({ videoId: '   ' }).error, 'videoId required');
  assert.equal(parseProgressInput({ videoId: 42 }).error, 'videoId required');
});

test('parseProgressInput normalises fields', () => {
  const { value, error } = parseProgressInput({
    videoId: ' abc123 ',
    title: '  Intro to ML  ',
    topic: 'ML',
    watched: true,
    percent: 140,
    isAdmin: true, // unknown fields must not pass through
  });
  assert.equal(error, undefined);
  assert.deepEqual(value, {
    videoId: 'abc123',
    title: 'Intro to ML',
    topic: 'ML',
    watched: true,
    percent: 100,
  });
});

test('parseProgressInput defaults and rejects bad percent', () => {
  const { value } = parseProgressInput({ videoId: 'v1' });
  assert.equal(value.percent, 0);
  assert.equal(value.watched, false);
  assert.equal(
    parseProgressInput({ videoId: 'v1', percent: 'lots' }).error,
    'percent must be a number',
  );
});

test('getJwtSecret prefers the environment value', () => {
  assert.equal(getJwtSecret({ JWT_SECRET: 's3cret', NODE_ENV: 'production' }), 's3cret');
});

test('getJwtSecret refuses the dev fallback in production', () => {
  assert.throws(() => getJwtSecret({ NODE_ENV: 'production' }), /JWT_SECRET/);
  assert.equal(getJwtSecret({ NODE_ENV: 'development' }), 'dev_secret');
  assert.equal(getJwtSecret({}), 'dev_secret');
});
