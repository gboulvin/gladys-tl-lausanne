// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Scene TRIGGERS are fired by the device (src/devices/departures.js).
// A scene action never fires a scene event: a scene bound to it would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshBoard } from './devices/departures.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the board now, publish the states, return the next departure.
  async refresh_departures(gladys, { config }) {
    logger.info('Scene action refresh_departures');
    const board = await refreshBoard(gladys, config, { emit: false });
    const next = board.departures[0];
    return {
      departures_count: board.departures.length,
      next_minutes: next ? next.minutes : -1,
      next_line: next ? next.line : '',
      next_destination: next ? next.destination : '',
    };
  },
};
