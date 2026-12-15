# tl Lausanne

Next tl metro and bus departures in Lausanne.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **tl Lausanne** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the **stop** to follow (default `Lausanne, gare`). Optionally set the "departing soon" threshold, the delay threshold and the refresh interval (one minute minimum). Use **Test the stop** to check the name. No account or API key is needed: data comes from the free [transport.opendata.ch](https://transport.opendata.ch) API, so the integration needs Internet access (cloud) and covers Switzerland only.

## Usage

The integration creates one device, **tl departures**: minutes to the next and the second departure, delay and line and destination of the next one. Add it to your dashboards or use it in scenes. One stop is followed; the device stays the same if you change the stop.

## Scenes and dashboards

- Triggers: **Departure soon** (`departure_soon`) and **Departure delayed** (`departure_delayed`), fired once per departure, with the line, destination, minutes and delay as variables. You can filter by line.
- Action: **Refresh departures** reads the board now and returns the number of departures, the minutes, line and destination of the next one. It never fires a trigger.
- Widget: **Next departures** lists the next departures with delays and has a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-tl-lausanne/issues).
