import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { resetDepartures } from '../src/devices/departures.js';
import { NEXT_DEPARTURES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { boardBody, stubFetch } from './helpers.js';

const config = normalizeConfig();
const widget = WIDGETS[NEXT_DEPARTURES_WIDGET];
const getContent = (gladys = createFakeGladys()) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });
const inMin = (min) => Date.now() + min * 60_000 + 5_000;

beforeEach(() => resetDepartures());

test('the content lists the departures, with delays, and is valid', async (t) => {
  stubFetch(
    t,
    boardBody([
      { number: 'm2', to: 'Ouchy', departure: inMin(3) },
      { number: '1', to: 'Renens', departure: inMin(7), delay: 5 },
    ]),
  );
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items.length, 2);
  assert.match(status.items[1].value, /\+5/);
  assert.equal(status.items[1].color, 'danger');
});

test('an empty board renders an empty state, and a failure serves the old board', async (t) => {
  stubFetch(t, boardBody([]));
  const empty = await getContent();
  assert.deepEqual(validateWidgetContent(empty), []);
  assert.ok(!empty.components.some((c) => c.type === 'status'));

  resetDepartures();
  stubFetch(t, {}, 500);
  const down = await getContent();
  assert.deepEqual(validateWidgetContent(down), []);
});

test('the refresh button action reads the board and answers a toast', async (t) => {
  const urls = stubFetch(t, boardBody([{ number: 'm2', to: 'Ouchy', departure: inMin(3) }]));
  const gladys = createFakeGladys();
  const content = await getContent(gladys);
  const button = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(toast[lang]);
  }
  assert.equal(urls.length, 2, 'one read for the content, one for the action');
});

test('an unknown widget action fails', async () => {
  await assert.rejects(
    widget.action(createFakeGladys(), { actionKey: 'nope', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
