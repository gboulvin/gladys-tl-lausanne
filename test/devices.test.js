import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  DEPARTURE_DELAYED_TRIGGER,
  DEPARTURE_SOON_TRIGGER,
  departures,
  resetDepartures,
} from '../src/devices/departures.js';
import { normalizeConfig } from '../src/config.js';
import { boardBody, stubFetch } from './helpers.js';

const config = normalizeConfig();
const inMin = (min) => Date.now() + min * 60_000 + 5_000;

beforeEach(() => resetDepartures());

test('the device is published with the fields Gladys stores NOT NULL', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.features.length, 5);
  for (const feature of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id}: ${key}`);
    }
  }
});

test('the external id does not depend on the configured stop', () => {
  const gladys = createFakeGladys();
  const a = buildDiscoveredDevices(gladys, normalizeConfig({ stop: 'A' }))[0].external_id;
  const b = buildDiscoveredDevices(gladys, normalizeConfig({ stop: 'B' }))[0].external_id;
  assert.equal(a, b);
  assert.ok(findBlueprintByDevice(gladys, { external_id: a }));
});

test('the fake Gladys accepts the publication, and a poll publishes the states', async (t) => {
  stubFetch(
    t,
    boardBody([
      { number: 'm2', to: 'Ouchy', departure: inMin(9) },
      { number: '1', to: 'Renens', departure: inMin(14), delay: 2 },
    ]),
  );
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  const [device] = gladys.fake.discoveredDevices;
  await departures.onPoll(gladys, config);
  const feature = (key) => `${device.external_id}:${key}`;
  assert.equal(gladys.fake.lastState(feature('next_in')), 9);
  assert.equal(gladys.fake.lastState(feature('second_in')), 16);
  assert.equal(gladys.fake.lastState(feature('delay')), 0);
});

test('departure_soon fires once per departure, not once per poll', async (t) => {
  stubFetch(t, boardBody([{ number: 'm2', to: 'Ouchy', departure: inMin(3) }]));
  const gladys = createFakeGladys();
  await departures.onPoll(gladys, config);
  await departures.onPoll(gladys, config);
  const events = gladys.fake.sceneEvents.filter((e) => e.key === DEPARTURE_SOON_TRIGGER);
  assert.equal(events.length, 1);
  assert.equal(events[0].data.line, 'm2');
  assert.equal(events[0].data.destination, 'Ouchy');
});

test('a departure far away fires nothing', async (t) => {
  stubFetch(t, boardBody([{ number: 'm2', to: 'Ouchy', departure: inMin(30) }]));
  const gladys = createFakeGladys();
  await departures.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('departure_delayed fires once, only above the threshold', async (t) => {
  stubFetch(
    t,
    boardBody([
      { number: '1', to: 'Renens', departure: inMin(20), delay: 2 },
      { number: '2', to: 'Bellevaux', departure: inMin(20), delay: 6 },
    ]),
  );
  const gladys = createFakeGladys();
  await departures.onPoll(gladys, config);
  await departures.onPoll(gladys, config);
  const events = gladys.fake.sceneEvents.filter((e) => e.key === DEPARTURE_DELAYED_TRIGGER);
  assert.equal(events.length, 1);
  assert.equal(events[0].data.line, '2');
  assert.equal(events[0].data.delay, 6);
});

test('the test_stop action answers in four languages', async (t) => {
  stubFetch(t, boardBody([{ number: 'm2', to: 'Ouchy', departure: inMin(4) }]));
  const message = await departures.actions.test_stop(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /m2/);
  }
});

test('the poller applies the refresh interval of the config', async (t) => {
  stubFetch(t, boardBody([{ number: 'm2', to: 'Ouchy', departure: inMin(30) }]));
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: DEVICE_BLUEPRINTS[0].deviceExternalId(gladys) };
  const slow = normalizeConfig({ poll_frequency: 600 });
  assert.equal(await poll(gladys, device, slow), true);
  assert.equal(await poll(gladys, device, slow), false);
  assert.equal(await poll(gladys, { external_id: 'other' }, slow), false);
});
