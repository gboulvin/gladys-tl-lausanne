// -----------------------------------------------------------------------------
// Driver: next departures of a stop, from the free transport.opendata.ch API
// (Swiss public transport, no API key). Cloud only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'tl' });

const API_URL = 'https://transport.opendata.ch/v1/stationboard';
// Enough to find the next departure of every line, not a whole timetable.
const BOARD_LIMIT = 10;

/**
 * Minutes from `now` to an ISO date, rounded down, never negative.
 */
export function minutesUntil(isoDate, now = Date.now()) {
  const time = Date.parse(isoDate);
  if (Number.isNaN(time)) {
    return null;
  }
  return Math.max(0, Math.floor((time - now) / 60_000));
}

/**
 * Turn the raw API board into plain departures, soonest first.
 * `departure` is the TIMETABLE time and `delay` the lateness in minutes (0 when
 * on time or unknown): the real departure is `departure + delay`.
 * @param {object} body response of the stationboard endpoint
 * @param {number} [now] epoch ms, injectable for the tests
 */
export function parseBoard(body, now = Date.now()) {
  const departures = [];
  for (const entry of body?.stationboard ?? []) {
    const stop = entry.stop ?? {};
    const delay = Math.max(0, Number(stop.delay) || 0);
    const planned = Date.parse(stop.departure);
    if (Number.isNaN(planned)) {
      continue;
    }
    const minutes = minutesUntil(new Date(planned + delay * 60_000).toISOString(), now);
    departures.push({
      // Stable per run of a vehicle: used to fire a trigger once per departure.
      id: `${entry.category ?? ''}${entry.number ?? ''}-${entry.to ?? ''}-${stop.departure}`,
      line: String(entry.number || entry.name || '').trim(),
      category: String(entry.category ?? ''),
      destination: String(entry.to ?? ''),
      planned: stop.departure,
      delay,
      minutes,
    });
  }
  return departures.sort((a, b) => a.minutes - b.minutes);
}

/**
 * Fetch the next departures of a stop.
 * @param {{ stop: string }} config
 * @returns {Promise<{ stop: string, departures: ReturnType<typeof parseBoard> }>}
 */
export async function fetchDepartures({ stop }) {
  const url = `${API_URL}?station=${encodeURIComponent(stop)}&limit=${BOARD_LIMIT}`;
  logger.debug('transport.opendata.ch request ->', url);
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`transport.opendata.ch HTTP ${response.status}`);
  }
  const body = await response.json();
  return { stop: body.station?.name ?? stop, departures: parseBoard(body) };
}
