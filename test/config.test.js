import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig fills the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig forces the types and a blank stop falls back', () => {
  const config = normalizeConfig({ stop: '  ', poll_frequency: '120', soon_minutes: 'x' });
  assert.equal(config.stop, DEFAULT_CONFIG.stop);
  assert.equal(config.poll_frequency, 120);
  assert.equal(config.soon_minutes, DEFAULT_CONFIG.soon_minutes);
});

test('the poll interval never goes under one minute', () => {
  assert.equal(normalizeConfig({ poll_frequency: 5 }).poll_frequency, 60);
});
