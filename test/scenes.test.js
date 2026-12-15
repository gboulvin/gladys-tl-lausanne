import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { resetDepartures } from '../src/devices/departures.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { boardBody, stubFetch } from './helpers.js';

const config = normalizeConfig();
beforeEach(() => resetDepartures());

test('refresh_departures returns the next departure and fires no event', async (t) => {
  // Within the "soon" threshold and delayed: a poll would fire, an action must not.
  stubFetch(
    t,
    boardBody([{ number: 'm2', to: 'Ouchy', departure: Date.now() + 65_000, delay: 4 }]),
  );
  const gladys = createFakeGladys();
  const out = await SCENE_ACTIONS.refresh_departures(gladys, { fields: {}, config });
  assert.equal(out.departures_count, 1);
  assert.equal(out.next_line, 'm2');
  assert.equal(out.next_destination, 'Ouchy');
  assert.ok(out.next_minutes >= 4);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no loop through a scene event');
});

test('refresh_departures reports -1 when nothing is announced', async (t) => {
  stubFetch(t, boardBody([]));
  const out = await SCENE_ACTIONS.refresh_departures(createFakeGladys(), { fields: {}, config });
  assert.deepEqual(out, {
    departures_count: 0,
    next_minutes: -1,
    next_line: '',
    next_destination: '',
  });
});

test('refresh_departures fails when the service is down', async (t) => {
  stubFetch(t, {}, 500);
  await assert.rejects(
    SCENE_ACTIONS.refresh_departures(createFakeGladys(), { fields: {}, config }),
  );
});
