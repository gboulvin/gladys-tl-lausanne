// -----------------------------------------------------------------------------
// Device type: DEPARTURES. One device per integration, following the stop of
// the configuration: minutes to the next two departures, their delay, and the
// line and destination of the next one. Refreshed by polling.
//
// It also fires the `departure_soon` and `departure_delayed` scene triggers,
// once per departure, while polling.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchDepartures } from '../tl.js';

const DEVICE_TYPE = 'departures';
const logger = createLogger({ name: DEVICE_TYPE });

// The id is fixed, NOT derived from the stop name: changing the stop in the
// configuration must keep the history, the scenes and the dashboards.
const PLATFORM_DEVICE_ID = 'main-stop';

const FEATURE = {
  NEXT: 'next_in',
  SECOND: 'second_in',
  DELAY: 'delay',
  LINE: 'line',
  DESTINATION: 'destination',
};

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const DEPARTURE_SOON_TRIGGER = 'departure_soon';
export const DEPARTURE_DELAYED_TRIGGER = 'departure_delayed';

// Departures already announced, per trigger: one event per departure, not one
// per poll. Bounded so a long run never grows it.
const MAX_REMEMBERED = 200;
const announced = {
  [DEPARTURE_SOON_TRIGGER]: new Set(),
  [DEPARTURE_DELAYED_TRIGGER]: new Set(),
};

// Last board read, shared with the widget and the scene action.
let latest = null;

export function getLatestBoard() {
  return latest;
}

/** Forget the cache and the announced departures (tests). */
export function resetDepartures() {
  latest = null;
  for (const set of Object.values(announced)) {
    set.clear();
  }
}

function remember(key, id) {
  const set = announced[key];
  set.add(id);
  if (set.size > MAX_REMEMBERED) {
    set.delete(set.values().next().value);
  }
}

const ids = (gladys) => gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);

async function publishBoard(gladys, board) {
  const featureIds = ids(gladys);
  const [next, second] = board.departures;
  const states = [];
  if (next) {
    states.push(
      { device_feature_external_id: featureIds.feature(FEATURE.NEXT), state: next.minutes },
      { device_feature_external_id: featureIds.feature(FEATURE.DELAY), state: next.delay },
    );
  }
  if (second) {
    states.push({
      device_feature_external_id: featureIds.feature(FEATURE.SECOND),
      state: second.minutes,
    });
  }
  if (states.length > 0) {
    await gladys.publishStates(states);
  }
  if (next) {
    await gladys.publishState(featureIds.feature(FEATURE.LINE), { text: next.line });
    await gladys.publishState(featureIds.feature(FEATURE.DESTINATION), {
      text: next.destination,
    });
  }
}

// One event per departure and per trigger, never one per poll: the core admits
// 300 events a minute. `data` only carries the declared fields and variables.
async function fireTriggers(gladys, board, config) {
  const deviceId = ids(gladys).device;
  for (const departure of board.departures) {
    const data = {
      device: deviceId,
      stop: board.stop,
      line: departure.line,
      destination: departure.destination,
      minutes: departure.minutes,
      delay: departure.delay,
    };
    if (
      departure.minutes <= config.soon_minutes &&
      !announced[DEPARTURE_SOON_TRIGGER].has(departure.id)
    ) {
      remember(DEPARTURE_SOON_TRIGGER, departure.id);
      await gladys.publishSceneEvent(DEPARTURE_SOON_TRIGGER, data);
    }
    if (
      departure.delay >= config.delay_minutes &&
      !announced[DEPARTURE_DELAYED_TRIGGER].has(departure.id)
    ) {
      remember(DEPARTURE_DELAYED_TRIGGER, departure.id);
      await gladys.publishSceneEvent(DEPARTURE_DELAYED_TRIGGER, data);
    }
  }
}

/**
 * Read the board and keep it. `emit` is false for a refresh asked by a scene
 * action or the widget: an action must never fire an event (scene loop).
 */
export async function refreshBoard(gladys, config, { emit = false } = {}) {
  const board = await fetchDepartures(config);
  latest = { ...board, at: Date.now() };
  await publishBoard(gladys, board);
  if (emit) {
    await fireTriggers(gladys, board, config);
  }
  return latest;
}

export const departures = {
  key: DEVICE_TYPE,

  sceneTriggers: [DEPARTURE_SOON_TRIGGER, DEPARTURE_DELAYED_TRIGGER],

  deviceExternalId(gladys) {
    return ids(gladys).device;
  },

  buildDevice(gladys) {
    const featureIds = ids(gladys);
    const minutes = (key, name) => ({
      name,
      external_id: featureIds.feature(key),
      category: DEVICE_FEATURE_CATEGORIES.DURATION,
      type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
      unit: DEVICE_FEATURE_UNITS.MINUTES,
      min: 0,
      max: 1440,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    });
    const text = (key, name) => ({
      name,
      external_id: featureIds.feature(key),
      category: DEVICE_FEATURE_CATEGORIES.TEXT,
      type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
      min: 0,
      max: 0,
      read_only: true,
      has_feedback: false,
    });
    return {
      name: 'tl departures',
      external_id: featureIds.device,
      // The core polls once a minute at best; the user's interval is applied
      // by the poll dispatcher (createPoller).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        minutes(FEATURE.NEXT, 'Next departure (min)'),
        minutes(FEATURE.SECOND, 'Second departure (min)'),
        minutes(FEATURE.DELAY, 'Delay of the next departure (min)'),
        text(FEATURE.LINE, 'Line of the next departure'),
        text(FEATURE.DESTINATION, 'Destination of the next departure'),
      ],
    };
  },

  actions: {
    async test_stop(gladys, { config }) {
      logger.info('Action test_stop -> live request');
      const board = await fetchDepartures(config);
      const next = board.departures[0];
      if (!next) {
        return {
          en: `Stop "${board.stop}" found, but no departure is announced.`,
          fr: `Arrêt « ${board.stop} » trouvé, mais aucun départ n'est annoncé.`,
          de: `Haltestelle «${board.stop}» gefunden, aber keine Abfahrt angekündigt.`,
          es: `Parada «${board.stop}» encontrada, pero no hay salidas anunciadas.`,
        };
      }
      return {
        en: `Stop "${board.stop}" OK: line ${next.line} to ${next.destination} in ${next.minutes} min.`,
        fr: `Arrêt « ${board.stop} » OK : ligne ${next.line} vers ${next.destination} dans ${next.minutes} min.`,
        de: `Haltestelle «${board.stop}» OK: Linie ${next.line} nach ${next.destination} in ${next.minutes} Min.`,
        es: `Parada «${board.stop}» OK: línea ${next.line} a ${next.destination} en ${next.minutes} min.`,
      };
    },
  },

  async onPoll(gladys, config) {
    logger.info('Polling departures...');
    await refreshBoard(gladys, config, { emit: true });
  },
};
