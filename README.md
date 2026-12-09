# STRIKES – Body Push App

Kurze tägliche Bewegungsroutine als Progressive Web App, mit Streaks, Kalender und Erfolgen.
Open Source, offline nutzbar, ohne Tracking.

## Datenschutz

- kein Server, kein Konto, keine Cookies, kein Tracking, keine Analyse
- keine externen Requests: keine CDNs, keine externen Schriften, keine Bilder von Drittseiten
- alle Daten liegen ausschließlich im `localStorage` des Browsers
- eine Content-Security-Policy (`connect-src 'none'`) unterbindet Netzwerkanfragen aus dem Code
- Sprachansagen nutzen nur lokal installierte Stimmen des Geräts
- Sicherung und Wiederherstellung über eine JSON-Datei, die nur lokal gespeichert wird

## Ablauf

Pro Tag zwei Durchgänge (einstellbar). Ein Durchgang besteht aus:

1. **Ergometer**, 7 Minuten locker (Timer)
2. **Kraftblock**: kurze Übungen im Stehen mit Halt an Ergometer oder Wand. Wiederholungen einstellbar, aufhören, wenn noch 2–3 Wiederholungen möglich wären
3. **Abschluss**: geführte Atemübung, ca. 60 Sekunden, langsames Atmen (4 s ein, 6 s aus)

Der Timer wechselt automatisch zum nächsten Schritt, mit kurzem Ton und Ansage, auch beim Seitenwechsel.

Standardübungen: Kniebeuge mit Halt, Wadenheben, Bein seitlich abspreizen, Ferse zum Gesäß, Wandsitz.
Optional: Zehen anheben, Liegestütz an der Wand.
Begründung und Quellen: [docs/evidenz.md](docs/evidenz.md).

## Streak

- Ein Tag zählt, wenn alle Durchgänge des Tages erledigt sind.
- **Mini-Modus** für schlechte Tage: verkürzter Durchgang (3 Min. Ergometer, 2 Übungen, Atmung). Zählt für die Streak und wird im Kalender gelb gestrichelt markiert.
- Kalender mit Markierung für volle Tage, Mini-Tage und angefangene Tage.

## Gamification

Bewusst ohne Druck: Es gibt keine Punktabzüge und keine Bestenlisten.

- Erfahrungspunkte (XP) pro Durchgang, Bonus für vollständige Tage
- Level mit steigender Schwelle
- Erfolge, z. B. für 3, 7, 14, 30 und 100 Tage Streak, für den ersten Mini-Tag oder für ein Comeback nach einer Pause

## Einstellungen

Alles ist änderbar: Durchgänge pro Tag, Ergometerdauer, Tempo pro Wiederholung, Pausen, Wiederholungen und Haltezeiten je Übung, Übungen an/aus, Atemdauer und Atemrhythmus, Inhalt des Mini-Modus, Töne und Ansagen.

## Nutzung

Die App ist statisch und braucht keinen Build-Schritt.

```sh
# lokal starten
python3 -m http.server 8080
# dann http://localhost:8080 öffnen
```

Für die Installation als App (Service Worker) ist HTTPS oder `localhost` nötig, z. B. über GitHub Pages. Danach im Browser „Zum Startbildschirm hinzufügen" wählen.

## Technik

- Vanilla HTML, CSS und JavaScript, keine Abhängigkeiten
- Farbschema Catppuccin Mocha über CSS-Variablen, Systemschrift
- Touch-Ziele mindestens 56 px
- Strichfiguren als SVG, per JavaScript animiert
- `sw.js` speichert alle Dateien für den Offline-Betrieb

```
index.html            Oberfläche
css/style.css         Gestaltung
js/data.js            Übungen, Standardwerte, Erfolge
js/figures.js         Animierte Figuren
js/audio.js           Töne und Ansagen
js/app.js             Logik: Ablauf, Streak, Kalender, Einstellungen
sw.js                 Service Worker
manifest.webmanifest  PWA-Manifest
docs/evidenz.md       Übungsauswahl und Quellen
```

## Hinweis

Die App ersetzt keine medizinische oder physiotherapeutische Beratung.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
