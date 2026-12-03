# Racket lernen mit „Schreibe Dein Programm!“

**Zur Seite: <https://elreqanolo.github.io/racket-lernen/>**

Eine Lernhilfe für DrRacket mit der Sprachebene „Schreibe Dein Programm! – Anfänger“ und den Teachpacks `image.rkt` und `universe.rkt` – mit Erklärungen, Befehlssammlung, Glossar, Fehlermeldungen, 125 Übungen mit Online-Prüfung und einem Playground.

## Seiten

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite mit allen Kapiteln (Kachel anklicken öffnet die Links zum Kapitel) |
| `lernen.html` | Lernübersicht: beginnt mit „Erste Schritte“ für alle ohne Vorwissen (inkl. DrRacket-Installation), dann Erklärungen Kapitel für Kapitel; Fachwörter mit Kurzerklärung zum Antippen, „▶ Im Playground ausprobieren“ bei den Codebeispielen, Volltextsuche, Links zu den passenden Übungen |
| `befehle.html` | Befehlssammlung, filterbar nach Kapitel („nur“ oder „bis“ Kapitel) |
| `glossar.html` | Glossar A–Z, filterbar nach Kapitel |
| `fehler.html` | Fehlermeldungen und typische Fehler, nach Kapitel |
| `uebungen.html` | Übungen Kapitel für Kapitel: jede Aufgabe wird direkt abgegeben (Code-Editor, Auswahlfragen oder Eingabefelder) und bei richtiger Lösung automatisch abgehakt; gestufte Tipps, Link zur Lernübersicht, Musterlösung pro Aufgabe |
| `einstellungen.html` | Einstellungen: Design (hell/dunkel/wie System), Akzentfarbe (Vorgaben oder eigene), Schriftgröße, Animationen aus, alles zurücksetzen |
| `playground.html` | Racket-Code direkt im Browser ausführen, mit Bildern, Tests und Eingabezeile; Sprachebenen wie in DrRacket, Signaturprüfung, Stepper, Animationen mit `big-bang` und `universe`, Bilder aus Dateien, komplexe Zahlen, Tab-Vervollständigung und Fehlermarkierung beim Tippen; Zeilennummern; Ergebnisse (auch Bilder) per Knopf in den Code oder als `check-expect` übernehmen; Code und Ausgabe nebeneinander (Trennlinie ziehbar) oder untereinander wie in DrRacket, Höhe des Code-Felds einstellbar |

## Ordnerstruktur

```
├── docs/                         die veröffentlichte Website (GitHub Pages: Branch main, Ordner /docs)
│   ├── index.html, lernen.html, …  die Seiten (von src/build.py erzeugt – nicht von Hand ändern)
│   ├── .nojekyll                 GitHub Pages liefert die Dateien unverändert aus
│   └── assets/
│       ├── css/style.css         Gestaltung aller Seiten (hell/dunkel, Handy)
│       ├── js/                   JavaScript (wird direkt so ausgeliefert)
│       │   ├── app.js            Filter, Suche, Kapitelwahl, Fortschritt, Kopfzeile, Einstellungen, Fachwort-Erklärungen
│       │   ├── racket.js         Racket-Interpreter für die Lehrsprachen (Sprachebenen, Signaturen, Animationen)
│       │   ├── image.js          Bilder für den Interpreter (Teilmenge von 2htdp/image)
│       │   ├── pruefer.js        prüft Abgaben gegen die Musterlösung (feste Tests + Zufallstests) und formuliert Hinweise
│       │   ├── editor.js         Code-Editor: Syntaxfarben, Zeilennummern, Vorschläge, Fehlermarkierung; gemeinsame Helfer
│       │   ├── uebungen.js       Abgabe, Auswahlfragen und Musterlösung auf der Übungsseite
│       │   ├── stepper.js        Stepper: Auswertung Schritt für Schritt im Substitutionsmodell
│       │   └── playground.js     der Playground (Ausführen, Animationen, universe, Bilder, Stepper-Fenster)
│       ├── fonts/                Schriften Bricolage Grotesque, Instrument Sans, JetBrains Mono (SIL OFL, liegt bei)
│       └── katex/                Schrift und CSS für die Formeln der Lernübersicht (KaTeX, MIT-Lizenz, liegt bei)
├── src/                          Quellen: daraus entstehen die Seiten
│   ├── build.py                  Generator – erzeugt die HTML-Seiten in docs/
│   ├── vorlage.py                Seitenrahmen (Kopfzeile, Navigation, Fußzeile) und kleine Helfer
│   ├── feste_seiten.py           Einstellungen und Playground (nur HTML)
│   ├── beginner.py               Einsteigerhilfen: „Ausprobieren“-Knöpfe, Fachwort-Erklärungen
│   ├── erste_schritte.py         Kapitel „Erste Schritte“ (mit DrRacket-Installation)
│   ├── check_try.js              entfernt „Ausprobieren“-Knöpfe, deren Code nicht läuft
│   ├── katex_render.js           rendert die Formeln beim Erstellen
│   ├── highlight.js              färbt den Racket-Code beim Erstellen (gleiche Farben wie im Playground)
│   └── inhalt/                   die Inhalte
│       ├── lernuebersicht.html   Erklärungen Kapitel für Kapitel
│       ├── uebungen.html         Aufgaben mit Musterlösungen
│       ├── befehle.html, glossar.html, fehlermeldungen.html
│       ├── tipps.py              Tipps zu allen 125 Aufgaben
│       └── aufgaben_extra.py     Auswahlfragen, Eingabefelder und Sonderregeln für die Prüfung
├── tests/                        automatische Tests (siehe unten)
├── .github/workflows/pruefen.yml prüft bei jedem Push: Seiten aktuell gebaut, alle Tests grün
├── package.json                  Befehle: npm run build, npm test, npm run test:browser
├── requirements.txt              Python-Paket für die Browsertests (Playwright)
└── LICENSE                       CC BY-SA 4.0
```

Die Seite ist rein statisch: kein Server, keine Datenbank, keine Cookies, kein Tracking. Fortschritt, Code und Antworten speichert nur der eigene Browser (`localStorage`). Sie funktioniert auch offline, wenn man `docs/index.html` direkt öffnet.

## Gestaltung

Modern und nach Programmieren aussehend, angelehnt an DrRacket: Racket-Blau und -Rot aus dem Racket-Logo, das Logo der Seite ist ein `(λ)`. Aller Racket-Code ist eingefärbt (Schlüsselwörter, Zeichenketten, Zahlen, Kommentare, Klammern je nach Tiefe) – auf den Seiten und beim Tippen im Playground. Fährt man über eine Klammer, wird wie in DrRacket der ganze zugehörige Ausdruck schattiert. Der Stepper nutzt die Farben aus DrRacket: grün, was als Nächstes ausgerechnet wird, lila das Ergebnis. Auf der Startseite rechnet ein Editorfenster einmal eine Aufgabe Schritt für Schritt vor. Weitere Bewegung gibt es nur als Antwort auf eine Handlung (Haken bei gelösten Aufgaben, neuer Schritt im Stepper). Wer im Betriebssystem „Bewegung reduzieren“ eingestellt hat, sieht alles ohne Animation. Schriften: Bricolage Grotesque (Überschriften), Instrument Sans (Text), JetBrains Mono (Code) – alle unter der SIL Open Font License, die Lizenztexte liegen in `docs/assets/fonts/`.

## Ändern, erstellen, testen

- **Texte, Aufgaben oder Tipps ändern:** Dateien in `src/inhalt/` bearbeiten, dann `npm run build` (bzw. `python3 src/build.py`). Braucht Python 3, Node.js und das npm-Paket `katex` (`npm install`).
- **JavaScript oder CSS ändern:** direkt in `docs/assets/` – danach trotzdem `npm run build`, damit die Seiten die neue Version laden (Versionsnummer `?v=…` gegen alte Browser-Caches).
- **Tests:** `npm test` prüft ohne Browser den Interpreter, die Online-Prüfung aller 125 Musterlösungen, die Fehlermarkierung, den Stepper, alle Codebeispiele und alle Links und Anker. `npm run test:browser` (braucht Playwright: `pip install -r requirements.txt` und einmal `playwright install chromium`) prüft die Seiten im echten Browser am Computer und auf dem Handy: Laden ohne Fehler, Suche, alle Übungen richtig und falsch abgeben, Playground mit allen Beispielen, Stepper, Animationen, `universe` und Bild einfügen.

## So wird bei den Übungen geprüft

- **Programmieraufgaben:** Die `check-expect`-Tests der Musterlösung laufen gegen deine Funktionen. Dazu kommen Zufallstests: Deine Funktion und die Musterlösung bekommen dieselben Eingaben (passend zur Signatur, mit Grenzwerten aus dem Code). Deine eigenen Tests laufen mit.
- **Aufgaben ohne Programmieren:** Auswahlfragen oder Eingabefelder; bei Beweisen werden die entscheidenden Schritte abgefragt.
- **Rückmeldung:** Eingabe, erwartetes und tatsächliches Ergebnis und ein Hinweis, woran es liegen könnte (z. B. „Um genau 1 daneben – prüfe die Grenzen“). Bei Bildaufgaben werden die Bilder nebeneinander gezeigt.
- **Grenzen:** Beim Prüfen der Übungen werden Signaturen nicht geprüft und Animationen nicht gestartet; im Playground geht beides. Mehrere `universe`-Welten laufen im selben Browserfenster statt über das Netz. Der Interpreter ist ein Nachbau – im Zweifel gilt, was DrRacket sagt.

## Links mit Filter

- `befehle.html?kap=6&modus=bis` – alle Befehle bis Kapitel 6
- `glossar.html?kap=9` – Begriffe aus Kapitel 9
- `fehler.html?q=nicht definiert` – Suche nach einer Fehlermeldung
- `uebungen.html?kap=2&sterne=3` – schwere Aufgaben aus Kapitel 2

## Hinweis

Inoffizielle Lernhilfe zum Buch „Schreibe Dein Programm!“ von Michael Sperber und Herbert Klaeren (Tübingen University Press 2023, Open Access). Das Buch und sein Quelltext stehen unter der Lizenz CC BY-SA 4.0: <https://github.com/deinprogramm/schreibe-dein-programm>.

Diese Lernhilfe steht ebenfalls unter CC BY-SA 4.0 (siehe `LICENSE`); Schriften und KaTeX haben eigene Lizenzen, die bei den Dateien liegen.
