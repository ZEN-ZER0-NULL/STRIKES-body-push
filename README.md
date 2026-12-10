<p align="center">
  <img src="docs/banner.svg" alt="STRIKES – Body Push App: tägliche Bewegung mit Streaks" width="100%">
</p>

<p align="center">
  <a href="https://zen-zer0-null.github.io/STRIKES-body-push/"><img src="https://img.shields.io/badge/Zur_App-öffnen-a6e3a1?style=for-the-badge&labelColor=1e1e2e" alt="Zur App"></a>
</p>

<p align="center">
  <a href="https://github.com/ZEN-ZER0-NULL/STRIKES-body-push/actions/workflows/pages.yml"><img src="https://github.com/ZEN-ZER0-NULL/STRIKES-body-push/actions/workflows/pages.yml/badge.svg" alt="Veröffentlichung"></a>
  <a href="https://github.com/ZEN-ZER0-NULL/STRIKES-body-push/actions/workflows/ci.yml"><img src="https://github.com/ZEN-ZER0-NULL/STRIKES-body-push/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
  <img src="https://img.shields.io/badge/Übungen-mit_Quellen_belegt-a6e3a1?labelColor=1e1e2e" alt="Übungen mit Quellen belegt">
  <img src="https://img.shields.io/badge/funktioniert-offline-a6e3a1?labelColor=1e1e2e" alt="Funktioniert offline">
  <img src="https://img.shields.io/badge/Tracking-keins-a6e3a1?labelColor=1e1e2e" alt="Kein Tracking">
  <img src="https://img.shields.io/badge/Code-MIT-6c7086?labelColor=1e1e2e" alt="Code: MIT">
</p>

<p align="center">
  <em>Diese App wurde gebaut, damit tägliche Bewegung so wenig Aufwand wie möglich kostet:<br>ein kurzer Ablauf, ein Timer, der durchführt, und eine Streak, die auch an schlechten Tagen hält.</em>
</p>

---

**STRIKES** ist ein Streak-Tracker für eine kurze Bewegungsroutine im Browser. Pro Tag zwei Durchgänge aus lockerem Ergometer, ein paar Kraftübungen im Stehen mit Halt und einer ruhigen Atemübung zum Schluss. Der Timer führt durch jeden Schritt, zeigt eine animierte Figur und sagt an, wann die Seite gewechselt wird. Für Tage mit wenig Energie gibt es einen Mini-Modus, der die Streak trotzdem hält.

Alles läuft lokal im Browser. Es gibt kein Konto, keinen Server und kein Tracking, die Daten bleiben auf dem Gerät.

> [!IMPORTANT]
> **Kein Ersatz für ärztlichen oder physiotherapeutischen Rat.** Die Übungsauswahl stützt sich auf Studien, die meisten davon mit älteren Erwachsenen. Ob die Effekte für jede Person gelten, ist nicht geprüft. Bei Schmerzen oder Unsicherheit die Übung weglassen und fachlich abklären.

<p align="center">
  <img src="docs/screenshot-start.webp" alt="Startseite mit Streak-Banner, Tagesfortschritt und Start-Knöpfen" width="250">
  &nbsp;&nbsp;
  <img src="docs/screenshot-uebung.webp" alt="Übung „Bein seitlich abspreizen“ mit animierter Figur und Timer" width="250">
  &nbsp;&nbsp;
  <img src="docs/screenshot-kalender.webp" alt="Kalender mit vollen Tagen, Mini-Tagen und Statistik" width="250">
</p>

## Ablauf

| Phase | Was passiert |
| :---: | --- |
| 1 | **Ergometer:** 7 Minuten locker treten, mit Timer |
| 2 | **Kraftblock:** kurze Übungen im Stehen mit Halt an Ergometer oder Wand. Aufhören, wenn noch 2–3 Wiederholungen gingen. Zwischen den Übungen eine kurze Pause mit Vorschau. |
| 3 | **Abschluss:** einmal am Ende eine geführte Atemübung, etwa 60 Sekunden, 4 s ein und 6 s aus. Während der Übungen gibt es keine Atemanleitung. |
| 4 | **Gespeichert:** XP, Tagesfortschritt und Streak werden aktualisiert. |

Der Timer wechselt automatisch zum nächsten Schritt, mit kurzem Ton und Ansage. Ein Durchgang dauert mit den Standardwerten etwa 13 Minuten, der Mini-Modus etwa 6.

## Übungen

| Übung | Ausführung | Standard | Evidenz |
| --- | --- | :---: | --- |
| **Kniebeuge mit Halt** | Hüfte nach hinten, Knie leicht beugen, Rücken gerade | ✅ | Otago-Programm, Cochrane-Review |
| **Wadenheben mit Halt** | langsam auf die Zehenspitzen und zurück | ✅ | Otago-Programm |
| **Bein seitlich abspreizen** | gestrecktes Bein zur Seite, Oberkörper aufrecht, je Seite | ✅ | Otago-Programm |
| **Ferse zum Gesäß** | Knie beugen, Oberschenkel bleibt senkrecht, je Seite | ✅ | Otago-Programm |
| **Wandsitz (kurz)** | Rücken flach an der Wand, 30 s halten | ✅ | Netzwerk-Meta-Analyse, isometrisches Training |
| **Zehen anheben** | Fußspitzen hoch, Fersen bleiben unten | ⚪ | Otago-Programm |
| **Liegestütz an der Wand** | Körper gerade, Brust zur Wand | ⚪ | nur indirekt belegt |

**Kugelhantel-Block** (optional, in den Einstellungen einschaltbar, Gewicht einstellbar, Voreinstellung 12 kg), vor allem für die Rückenmuskulatur:

| Übung | Ausführung | Standard im Block | Evidenz |
| --- | --- | :---: | --- |
| **Kreuzheben mit Kugelhantel** | Hüftbeuge aus dem Stand bis Kniehöhe, Rücken gerade | ✅ | indirekt: Krafttraining bei Kreuzschmerz, Kreuzheben-RCT |
| **Rudern einarmig mit Abstützung** | eine Hand am Halt, Hantel zur Hüfte ziehen, keine Rotation | ✅ | indirekt: Krafttraining bei Kreuz- und Nackenschmerz |
| **Goblet Squat** | Hantel vor der Brust, Hocke nur so tief, wie der Rücken gerade bleibt | ⚪ | sehr schwach |

Swings, Snatches und Get-ups sind bewusst nicht drin: Sie sind ballistisch oder enthalten Rotation.

✅ standardmäßig an · ⚪ optional, in den Einstellungen zuschaltbar

Kriterien für die Auswahl: ohne Geräte machbar, neutrale Wirbelsäule, keine Rotation, kein Rundrücken, kein Hohlkreuz, keine Pressatmung. Übungen ohne Beleg sind nicht drin. Studien, Populationen, Effektgrößen und Schwächen stehen in **[docs/evidenz.md](docs/evidenz.md)**.

## Funktionen

| Funktion | Was sie leistet | Stand |
| --- | --- | :---: |
| **Geführter Timer** | Automatischer Wechsel, Wiederholungszähler, Pause, Weiter, Abbrechen. Der Bildschirm bleibt an. | ✅ |
| **Animierte Figuren** | Jede Übung als Strichfigur, die genau die Bewegung aus dem Text zeigt, bei einseitigen Übungen mit Seitenangabe | ✅ |
| **Töne und Ansagen** | Kurzer Ton bei jedem Wechsel, Ansage von Übung und Seitenwechsel über eine lokale Gerätestimme | ✅ |
| **Streak** | Ein Tag zählt, wenn alle Durchgänge erledigt sind. Banner mit aktueller und bester Streak. | ✅ |
| **Mini-Modus** | Verkürzter Durchgang für schlechte Tage. Zählt für die Streak, im Kalender gelb gestrichelt. | ✅ |
| **Kalender** | Monatsansicht mit vollen Tagen, Mini-Tagen und angefangenen Tagen, dazu eine Statistik | ✅ |
| **XP und Level** | XP pro Durchgang, Bonus für volle Tage, Level mit steigender Schwelle. Keine Punktabzüge. | ✅ |
| **Erfolge** | 11 Erfolge, z. B. 3, 7, 14, 30 und 100 Tage Streak, erster Mini-Tag, Comeback nach einer Pause | ✅ |
| **Einstellungen** | Durchgänge pro Tag, Dauer, Tempo, Pausen, Wiederholungen, Übungen an/aus, Atemrhythmus, Inhalt des Mini-Modus | ✅ |
| **Sicherung** | Export und Import als JSON-Datei | ✅ |
| **Erinnerung** | Lokale Erinnerung zu einer festen Uhrzeit | 🚧 |
| **Kugelhantel-Block** | Optionaler Block für die Rückenmuskulatur mit einstellbarem Gewicht | ✅ |
| **Mehr Übungen** | Weitere Übungen, sobald eine belastbare Studienlage gefunden ist | 🚧 |

✅ nutzbar · 🚧 geplant

## Datenschutz

| | |
| --- | --- |
| **Nichts verlässt das Gerät** | Fortschritt und Einstellungen liegen nur im `localStorage` des Browsers. Eine Content-Security-Policy (`connect-src 'none'`) verbietet der Seite technisch, Verbindungen zu Servern aufzubauen. Ein automatischer Test prüft das bei jeder Änderung. |
| **Kein Konto, keine Cookies** | Keine Anmeldung, keine Cookies, keine Analyse. „Alle Daten löschen“ in den Einstellungen entfernt alles. |
| **Keine Drittanbieter** | Keine Schriften von außen, keine CDNs, keine Bibliotheken. |
| **Ansagen nur lokal** | Für Sprachansagen werden nur Stimmen genutzt, die auf dem Gerät installiert sind. Ohne deutsche Gerätestimme gibt es nur Töne. |
| **Offline nutzbar** | Nach dem ersten Aufruf läuft die App über einen Service Worker auch ohne Netz und lässt sich auf den Startbildschirm legen. |
| **Hosting** | GitHub Pages. GitHub erhebt beim Aufruf der Seite technische Zugriffsdaten wie die IP-Adresse. Die Trainingsdaten bekommt GitHub nicht. |

## Mitmachen

Fehler gefunden oder eine Idee? [Öffne ein Issue](https://github.com/ZEN-ZER0-NULL/STRIKES-body-push/issues).

Am meisten hilft gerade:

- [ ] **Fachliches Feedback** aus Physiotherapie oder Sportwissenschaft zu Auswahl, Ausführung und Dosierung
- [ ] **Studien** zu Übungen im Stehen mit Halt, die über das Otago-Programm hinausgehen, besonders für jüngere Erwachsene
- [ ] **Rückmeldung zu den Figuren:** Passt jede Animation genau zum Text?
- [ ] **Testen auf iOS** (Ton, Ansagen, Installation)

## Entstehung

> [!NOTE]
> Diese App entsteht mit Unterstützung von **Claude**, einer KI von Anthropic. Die KI ist für dieses Projekt verändert und auf wissenschaftliches Arbeiten ausgelegt.

- **Belege zuerst:** Jede Übung stützt sich bevorzugt auf Meta-Analysen und systematische Reviews mit DOI. Was sich nicht belegen ließ, ist weggelassen oder als indirekt gekennzeichnet.
- **Wenig Aufwand:** Ein Knopf startet den Durchgang, der Timer erledigt den Rest. Große Touch-Flächen, ruhige Farben, keine Ablenkung.
- **Druck rausnehmen:** Mini-Modus statt verlorener Streak, keine Punktabzüge, keine Bestenlisten.

Die Idee, die Ziele und die Entscheidungen kommen von einem Menschen. Code und Texte schreibt die KI, ein Mensch prüft sie und gibt sie frei. Auch so können Fehler drinstecken. Wenn dir etwas falsch vorkommt, [öffne ein Issue](https://github.com/ZEN-ZER0-NULL/STRIKES-body-push/issues). Hinweise mit Quelle helfen am meisten.

## Für Entwickler

<details>
<summary><strong>Lokal starten</strong></summary>

Kein Build-Schritt nötig. Für den Service Worker braucht es `http://localhost` oder HTTPS:

```bash
python3 -m http.server 8080
```

Dann http://localhost:8080 öffnen.
</details>

<details>
<summary><strong>Tests</strong></summary>

Voraussetzung: Node.js 22 oder neuer und Python 3.

```bash
npm install
npx playwright install chromium
npm test
```

Die Tests laufen in Handy- und Desktop-Größe und prüfen unter anderem:

- zwei Durchgänge ergeben einen vollen Tag und eine Streak
- der Mini-Modus zählt und wird im Kalender anders markiert
- der Timer wechselt automatisch, auch beim Seitenwechsel
- Einstellungen bleiben gespeichert
- die App läuft offline und setzt keine Cookies
- die Seite fragt keine fremden Server an
</details>

<details>
<summary><strong>Technik</strong></summary>

Vanilla HTML, CSS und JavaScript ohne Abhängigkeiten. Die Figuren sind SVG-Strichfiguren, deren Gelenkwinkel per JavaScript animiert werden (`js/figures.js`). Töne kommen aus der Web Audio API, Ansagen aus der Web Speech API. Übungen, Standardwerte und Erfolge stehen in `js/data.js`, die Logik in `js/app.js`. Farben: Catppuccin Mocha über CSS-Variablen, Systemschrift, Touch-Ziele ab 56 px. Die Seite wird über GitHub Actions automatisch auf GitHub Pages veröffentlicht, Tests und Doku gehen dabei nicht mit.

```
index.html            Oberfläche
css/style.css         Gestaltung
js/data.js            Übungen, Standardwerte, Erfolge
js/figures.js         animierte Figuren
js/audio.js           Töne und Ansagen
js/app.js             Ablauf, Streak, Kalender, Einstellungen
sw.js                 Service Worker
manifest.webmanifest  PWA-Manifest
docs/evidenz.md       Übungsauswahl und Quellen
tests/                Playwright-Tests
```
</details>

<details>
<summary><strong>Eigene Kopie betreiben</strong></summary>

Repository forken, unter **Settings → Pages** als Quelle **GitHub Actions** wählen, fertig.
</details>

## Lizenz

| Was | Lizenz |
| --- | --- |
| Code, Texte, Grafiken | [MIT](LICENSE): frei nutzbar, auch kommerziell, Copyright-Hinweis bleibt erhalten |
| Zitierte Studien | bei den jeweiligen Rechteinhabern; im Projekt stehen nur bibliografische Angaben |
| Farben | [Catppuccin](https://catppuccin.com) Mocha (MIT) |
| Schrift | Systemschriften des Geräts, keine eingebundenen Schriftdateien |
