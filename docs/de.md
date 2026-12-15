# tl Lausanne

Nächste tl-Metro- und Busabfahrten in Lausanne.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **tl Lausanne** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie die **Haltestelle** ein (Standard `Lausanne, gare`). Optional: Schwelle «Abfahrt bald», Verspätungsschwelle und Aktualisierungsintervall (mindestens eine Minute). **Haltestelle testen** prüft den Namen. Kein Konto und kein API-Schlüssel nötig: Die Daten stammen von der kostenlosen API [transport.opendata.ch](https://transport.opendata.ch). Die Integration braucht daher Internet (Cloud) und deckt nur die Schweiz ab.

## Verwendung

Die Integration erstellt ein Gerät, **tl departures**: Minuten bis zur nächsten und zur zweiten Abfahrt, Verspätung sowie Linie und Ziel der nächsten. Fügen Sie es Dashboards hinzu oder nutzen Sie es in Szenen. Es wird eine Haltestelle verfolgt; das Gerät bleibt gleich, wenn Sie sie ändern.

## Szenen und Dashboards

- Auslöser: **Abfahrt bald** (`departure_soon`) und **Abfahrt verspätet** (`departure_delayed`), einmal pro Abfahrt, mit Linie, Ziel, Minuten und Verspätung als Variablen. Filter nach Linie möglich.
- Aktion: **Abfahrten aktualisieren** liest die Abfahrten jetzt und gibt Anzahl, Minuten, Linie und Ziel der nächsten zurück. Sie löst nie einen Auslöser aus.
- Widget: **Nächste Abfahrten** listet die nächsten Abfahrten mit Verspätungen und hat eine Aktualisieren-Taste.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-tl-lausanne/issues).
