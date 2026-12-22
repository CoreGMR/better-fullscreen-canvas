# Triple Canvas

Eine Spicetify-Erweiterung für Spotify Desktop mit drei synchronen Canvas-Flächen, einer Cover-Ansicht und einer schlanken Vollbildsteuerung.

## Funktionen

- Drei Ausschnitte desselben Canvas-Frames, gerendert mit maximal 20 Bildern pro Sekunde.
- Cover, Künstlerbild und dekorativer Equalizer, wenn kein Video verfügbar ist.
- Automatisch ausgeblendete Steuerung und Randtexte. Mausbewegung oder Tastatur blendet sie wieder ein.
- Optionaler Lauftext an beiden Rändern mit entgegengesetzter Richtung. Die Einstellung wird lokal gespeichert.
- Optionale Spotify-Songtexte mit Hervorhebung der aktuellen Zeile, sofern Spotify zeitlich synchronisierte Texte liefert. Funktioniert in Video- und Cover-Ansicht.
- Wiedergabe, Springen, Shuffle, Wiederholen und Speichern direkt im Vollbild.

## Voraussetzungen

- Spotify Desktop und eine funktionierende Spicetify-Installation.
- Aktivierte Canvas-Funktion in Spotify für Canvas-Videos.
- Node.js 20 oder neuer für die lokalen Tests. Für die Erweiterung selbst ist Node.js nicht erforderlich.

Spicetify installieren und einrichten: [offizielle Anleitung](https://spicetify.app/docs/getting-started).

## Installation

Spotify kann geöffnet bleiben. Nach dem Anwenden Spotify vollständig beenden und erneut öffnen.

### Windows

Im Projektordner PowerShell öffnen und ausführen:

```powershell
.\install.ps1
```

### Linux und macOS

```sh
sh install.sh
```

Vorhandene Spicetify-Sicherungen werden wiederverwendet. Fehlt die Sicherung, erstellen die Skripte sie vor dem Anwenden. Bei einer veralteten Sicherung zeigt Spicetify seine eigene Fehlermeldung an.

Die Skripte kopieren die Erweiterung in den von Spicetify verwendeten Konfigurationsordner, sichern eine vorhandene gleichnamige Datei und wenden die Konfiguration an. Sie installieren Spotify oder Spicetify nicht automatisch.

## Bedienung

Über **Triple Canvas** in der oberen Spicetify-Leiste oder über die erkannte Spotify-Vollbildansicht öffnen. Die Schaltflächen für Lauftext und Songtexte befinden sich in der unteren Steuerung. Mit **T** lässt sich der Lauftext und mit **L** die Lyrics-Anzeige umschalten. **Leertaste** pausiert oder setzt fort, die Pfeiltasten wechseln den Titel und **Esc** schließt die Ansicht.

Songtexte werden erst nach dem Einschalten über Spotifys eigenen Lyrics-Dienst geladen. Verfügbarkeit und Synchronisation hängen vom Titel und Spotify ab. Bei unsynchronisierten Texten lässt sich im Textfeld scrollen.

## Entwicklung

```sh
node --check src/triple-canvas.js
node tests/triple-canvas.test.cjs
```

Die Tests simulieren Spotify und prüfen unter anderem das Ausblenden, die Schalter und die zeitliche Lyrics-Auswahl. Sie ersetzen keinen Test im Spotify-Client. Die Erweiterung verwendet DOM- und Spicetify-APIs und benötigt keinen Build-Schritt.

## Deinstallation

Die Erweiterung aus Spicetify entfernen und Änderungen anwenden:

```sh
spicetify config extensions triple-canvas.js-
spicetify -n apply
```

Danach Spotify neu starten. Eine zuvor vorhandene Datei kann aus der vom Installer angelegten Sicherung wiederhergestellt werden.

## Hinweise

Dieses Projekt ist unabhängig von Spotify. Spicetify und Spotify können ihre internen Schnittstellen ändern. Die Videoanzeige verwendet bevorzugt den von Spotify geladenen Canvas-Player. Die Videoauflösung und Dekodierung bestimmt Spotify.

Für eine öffentliche Veröffentlichung sollte der Projektinhaber eine passende Lizenz auswählen. Dieses Repository enthält derzeit keine Lizenzfreigabe.
