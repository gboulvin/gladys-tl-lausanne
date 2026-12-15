// Shared fixtures: a transport.opendata.ch board, and a fetch stub (the tests
// never touch the network).
export function boardBody(entries, name = 'Lausanne, gare') {
  return {
    station: { name },
    stationboard: entries.map(({ number, to, departure, delay = null, category = 'M' }) => ({
      category,
      number,
      to,
      stop: { departure: new Date(departure).toISOString(), delay },
    })),
  };
}

export function stubFetch(t, body, status = 200) {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(String(url));
    return { ok: status === 200, status, json: async () => body };
  });
  return urls;
}
