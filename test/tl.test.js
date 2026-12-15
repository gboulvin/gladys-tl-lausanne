import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchDepartures, minutesUntil, parseBoard } from '../src/tl.js';
import { boardBody, stubFetch } from './helpers.js';

const NOW = Date.parse('2026-12-15T10:00:00Z');
const at = (min) => NOW + min * 60_000;

test('minutesUntil rounds down and never goes negative', () => {
  assert.equal(minutesUntil(new Date(at(4.9)).toISOString(), NOW), 4);
  assert.equal(minutesUntil(new Date(at(-3)).toISOString(), NOW), 0);
  assert.equal(minutesUntil('nope', NOW), null);
});

test('parseBoard adds the delay to the timetable and sorts by real departure', () => {
  const body = boardBody([
    { number: '1', to: 'Renens', departure: at(3), delay: 5 },
    { number: 'm2', to: 'Ouchy', departure: at(6), delay: null },
  ]);
  const [first, second] = parseBoard(body, NOW);
  assert.equal(first.line, 'm2');
  assert.equal(first.minutes, 6);
  assert.equal(first.delay, 0);
  assert.equal(second.line, '1');
  assert.equal(second.minutes, 8);
  assert.equal(second.delay, 5);
});

test('parseBoard skips entries without a usable time and survives an empty body', () => {
  assert.deepEqual(parseBoard({ stationboard: [{ number: '1', stop: {} }] }, NOW), []);
  assert.deepEqual(parseBoard(undefined, NOW), []);
});

test('fetchDepartures queries the stop and names it from the answer', async (t) => {
  const urls = stubFetch(
    t,
    boardBody([{ number: 'm2', to: 'Ouchy', departure: Date.now() + 120_000 }], 'Lausanne, gare'),
  );
  const board = await fetchDepartures({ stop: 'Lausanne, gare' });
  assert.match(urls[0], /station=Lausanne%2C%20gare/);
  assert.equal(board.stop, 'Lausanne, gare');
  assert.equal(board.departures.length, 1);
});

test('fetchDepartures rejects on an HTTP error', async (t) => {
  stubFetch(t, {}, 503);
  await assert.rejects(fetchDepartures({ stop: 'x' }), /HTTP 503/);
});
