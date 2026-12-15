// -----------------------------------------------------------------------------
// Dashboard widget: the next departures of the stop (declarative content,
// rendered by the Gladys core).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getLatestBoard, refreshBoard } from './devices/departures.js';

const logger = createLogger({ name: 'widgets' });

export const NEXT_DEPARTURES_WIDGET = 'next_departures';
const ACTIONS = { REFRESH: 'refresh' };

// The widget serves the cached board when it is younger than this.
const FRESH_MS = 30_000;
// The widget lists at most this many rows (status component cap is 10).
const MAX_ROWS = 6;

const TEXTS = {
  noDeparture: {
    en: 'No departure announced',
    fr: 'Aucun départ annoncé',
    de: 'Keine Abfahrt angekündigt',
    es: 'Sin salidas anunciadas',
  },
  refresh: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
  refreshed: {
    en: 'Departures refreshed',
    fr: 'Départs rafraîchis',
    de: 'Abfahrten aktualisiert',
    es: 'Salidas actualizadas',
  },
};

const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

async function currentBoard(gladys, config) {
  const cached = getLatestBoard();
  if (cached && Date.now() - cached.at < FRESH_MS) {
    return cached;
  }
  try {
    return await refreshBoard(gladys, config, { emit: false });
  } catch (err) {
    logger.error('Widget refresh failed', err);
    // Serve the old board rather than an empty card.
    return cached;
  }
}

function rowOf(departure, config) {
  const late = departure.delay > 0;
  return {
    label: clip(`${departure.line} → ${departure.destination}`, 40),
    icon: 'clock',
    value: late ? `${departure.minutes} min (+${departure.delay})` : `${departure.minutes} min`,
    color:
      departure.delay >= config.delay_minutes
        ? WIDGET_COLORS.DANGER
        : late
          ? WIDGET_COLORS.WARNING
          : WIDGET_COLORS.SUCCESS,
  };
}

export const WIDGETS = {
  [NEXT_DEPARTURES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${NEXT_DEPARTURES_WIDGET}`);
      const board = await currentBoard(gladys, config);
      const rows = (board?.departures ?? []).slice(0, MAX_ROWS).map((d) => rowOf(d, config));
      return {
        ttl_seconds: 60,
        components: [
          { type: 'text', variant: 'heading', text: board?.stop ?? config.stop },
          rows.length > 0
            ? { type: 'status', items: rows }
            : { type: 'text', variant: 'body', text: TEXTS.noDeparture },
          {
            type: 'button',
            label: TEXTS.refresh,
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${NEXT_DEPARTURES_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await refreshBoard(gladys, config, { emit: false });
        return TEXTS.refreshed;
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config change, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
