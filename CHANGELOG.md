# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-15

### Added

- First version of the tl Lausanne integration: next metro and bus departures of a Lausanne stop, read from the free transport.opendata.ch API (cloud, Switzerland only).
- Device **tl departures**: minutes to the next two departures, delay, line and destination of the next one.
- Scene triggers `departure_soon` and `departure_delayed`, fired once per departure.
- Scene action `refresh_departures` and dashboard widget `next_departures`.
- Descriptions and texts in English, French, German and Spanish; cover image.

### Changed

- Checked the SDK `@gladysassistant/integration-sdk`: `0.16.1` is already the latest version.

### Removed

- The demonstration devices, weather driver, trigger, action and widget of the template.

[Unreleased]: https://github.com/gboulvin/gladys-tl-lausanne/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-tl-lausanne/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-tl-lausanne/releases/tag/v1.1.0
