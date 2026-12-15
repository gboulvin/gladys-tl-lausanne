// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. Defaults MUST stay consistent with the manifest `default`s.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // Stop name, as the transport.opendata.ch location search understands it.
  stop: 'Lausanne, gare',
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
  // `departure_soon` fires when a departure is at most this many minutes away.
  soon_minutes: 5,
  // `departure_delayed` fires when a departure is late by at least this.
  delay_minutes: 3,
};

const toNumber = (value, fallback) => {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) ? number : fallback;
};

/**
 * Merge the user config with the defaults, forcing the types (a form can send
 * strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const stop = typeof raw.stop === 'string' ? raw.stop.trim() : '';
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    stop: stop || DEFAULT_CONFIG.stop,
    poll_frequency: Math.max(60, toNumber(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency)),
    soon_minutes: toNumber(raw.soon_minutes, DEFAULT_CONFIG.soon_minutes),
    delay_minutes: toNumber(raw.delay_minutes, DEFAULT_CONFIG.delay_minutes),
  };
}
