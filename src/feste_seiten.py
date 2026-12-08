"""Seiten ohne erzeugte Inhalte: Einstellungen und Playground (nur HTML, die Logik steckt in assets/js)."""

# ------------------------------------------------------------------ Einstellungen (gespeichert nur im eigenen Browser, angewendet von sdpApply im <head>)
_ACC = [("", "Racket-Blau"), ("#0f7c86", "Türkis"), ("#2f7d32", "Grün"), ("#7b3fb5", "Lila"), ("#c4262e", "Racket-Rot"), ("#b85a12", "Orange"), ("#4a5466", "Graphit")]
einstellungen_body = f"""
<h1 class="page-title">Einstellungen</h1>
<p class="lead">Passe die Seite an dich an. Änderungen gelten sofort auf allen Seiten und werden nur in deinem Browser gespeichert.</p>
<div class="settings doc">
<h3>Design</h3>
<div class="seg" data-set="sdp-design"><button type="button" data-v="">Wie System</button><button type="button" data-v="light">Hell</button><button type="button" data-v="dark">Dunkel</button></div>
<h3>Akzentfarbe</h3>
<p class="hint">Farbe für Links, Knöpfe, Markierungen und die hellen Flächen.</p>
<div class="swatches" data-set="sdp-accent">{"".join(f'<button type="button" data-v="{v}" style="--c:{v or '#3e5ba9'}" title="{n}" aria-label="{n}"></button>' for v, n in _ACC)}<label class="custom" title="Eigene Farbe">Eigene: <input type="color" value="#3e5ba9" aria-label="Eigene Akzentfarbe"></label></div>
<h3>Schriftgröße</h3>
<div class="seg" data-set="sdp-font"><button type="button" data-v="0.9">Klein</button><button type="button" data-v="">Normal</button><button type="button" data-v="1.12">Groß</button><button type="button" data-v="1.25">Sehr groß</button></div>
<h3>Playground</h3>
<div class="seg" data-set="sdp-pg-layout"><button type="button" data-v="">Nebeneinander</button><button type="button" data-v="stack">Untereinander (wie DrRacket)</button></div>
<p class="hint">Untereinander: oben der Code (Definitionen), unten die Ausgabe (Interaktionen). Nebeneinander lässt sich die Trennlinie ziehen; die Höhe des Code-Felds änderst du unten rechts am Feld.</p>
<h3>Animationen</h3>
<div class="seg" data-set="sdp-motion"><button type="button" data-v="">Wie System</button><button type="button" data-v="off">Aus</button></div>
<h3>Zurücksetzen</h3>
<p><button type="button" class="chip" data-reset="design">Einstellungen auf Standard</button> <button type="button" class="chip danger" data-reset="all">Alle gespeicherten Daten löschen</button></p>
<p class="hint">„Alle gespeicherten Daten löschen“ entfernt auch deinen Fortschritt, deinen Code und deine Antworten bei den Übungen und im Playground.</p>
</div>"""

# ------------------------------------------------------------------ Playground
playground_body = """
<h1 class="page-title">Playground</h1>
<p class="lead">Programmiere direkt im Browser – fast wie in DrRacket: mit Sprachebene, Signaturprüfung, Stepper, Tests, Bildern und Animationen (<code>big-bang</code>, <code>universe</code>). <strong>Ausführen</strong> (oder Strg+Enter) zeigt die Ergebnisse, Bilder und Testergebnisse; in der Zeile mit „&gt;“ kannst du danach weitere Ausdrücke eintippen wie im Interaktionsfenster. Schon beim Tippen erscheinen passende Befehle als Vorschlag – mit <kbd>Tab</kbd> übernimmst du den markierten. Fehler wie fehlende Klammern, unbekannte Befehle oder fehlende Angaben werden schon beim Tippen rot unterstrichen.</p>
<div class="pg">
<div class="pg-left">
<div class="pg-bar">
<button type="button" id="pg-run" class="pg-run">▶ Ausführen</button><span class="kbd">Strg+Enter</span>
<button type="button" id="pg-step" class="chip" title="Auswertung Schritt für Schritt ansehen – wie der Stepper in DrRacket">👣 Stepper</button>
<select id="pg-level" aria-label="Sprachebene" title="Sprachebene wie in DrRacket unter Sprache → Sprache auswählen…"><option value="beginner">Schreibe Dein Programm! – Anfänger</option><option value="vanilla" selected>Schreibe Dein Programm!</option><option value="advanced">Schreibe Dein Programm! – fortgeschritten</option></select>
<select id="pg-ex" aria-label="Beispiel laden"><option value="">Beispiel laden …</option></select>
<button type="button" id="pg-share" class="chip">🔗 Link teilen</button>
<button type="button" id="pg-dl" class="chip" title="Programm als .rkt-Datei speichern – lässt sich in DrRacket öffnen">⬇ Herunterladen</button>
<button type="button" id="pg-open" class="chip" title="Eine .rkt-Datei von deinem Gerät in den Playground laden">📂 Öffnen</button>
<button type="button" id="pg-img" class="chip" title="Ein Bild (PNG, JPG, GIF …) von deinem Gerät einfügen – wie Einfügen → Bild einfügen… in DrRacket">🖼 Bild einfügen</button>
<input type="file" id="pg-imgfile" accept="image/*" hidden>
<input type="file" id="pg-file" accept=".rkt,.scm,.txt,text/plain" hidden>
<button type="button" id="pg-clear" class="chip">Leeren</button>
<button type="button" id="pg-layout" class="chip" title="Code und Ausgabe nebeneinander oder untereinander (wie DrRacket) – auch unter Einstellungen">⇅ Untereinander</button>
</div>
<textarea id="pg-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Racket-Code"></textarea>
</div>
<div class="pg-split" role="separator" aria-orientation="vertical" aria-label="Breite von Code und Ausgabe ändern" tabindex="0"></div>
<div class="pg-right">
<div class="pg-outhead">Ausgabe</div>
<div id="pg-anim" hidden></div>
<div id="pg-out" aria-live="polite"></div>
<div class="pg-replrow"><span>&gt;</span><textarea id="pg-repl" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Ausdruck eintippen und Enter drücken, z. B. (* 6 7) – Umschalt+Enter für eine neue Zeile" aria-label="Ausdruck auswerten"></textarea></div>
</div>
</div>
<div id="pg-stepper" class="st-overlay" hidden role="dialog" aria-modal="true" aria-label="Stepper">
<div class="st-panel">
<div class="st-head"><strong>👣 Stepper</strong><span class="st-form"></span><button type="button" class="chip st-close" aria-label="Stepper schließen">✕ Schließen</button></div>
<div class="st-ctrl"><button type="button" class="chip st-first" title="Zum Anfang (Pos1)">⏮</button><button type="button" class="chip st-prev" title="Schritt zurück (←)">◀ Zurück</button><span class="st-pos"></span><button type="button" class="chip st-next" title="Nächster Schritt (→)">Weiter ▶</button><button type="button" class="chip st-last" title="Zum Ende (Ende)">⏭</button></div>
<div class="st-note"></div>
<div class="st-panes"><div><div class="st-label">vorher</div><pre class="st-before"></pre></div><div><div class="st-label">nachher</div><pre class="st-after"></pre></div></div>
</div></div>
<details class="loesung" style="border-left-color:var(--accent);margin-top:22px"><summary style="color:var(--accent)">Was geht hier – und was nicht?</summary>
<ul>
<li><strong>Sprachebene</strong> oben wählen wie in DrRacket: „Anfänger“ (Kapitel 1–5), „Schreibe Dein Programm!“ (ab Kapitel 6, mit Listen und <code>let</code>) oder „fortgeschritten“ (mit Symbolen, <code>'</code>, <code>begin</code>, <code>apply</code> und Restparametern). Was es in der gewählten Ebene nicht gibt, wird wie in DrRacket abgelehnt – mit Hinweis, ab welcher Ebene es geht.</li>
<li>Alles aus den Lehrsprachen: <code>define</code>, <code>lambda</code>, <code>cond</code>, <code>if</code>, <code>and</code>/<code>or</code>, <code>let</code>/<code>let*</code>/<code>letrec</code>, <code>define-record</code> (auch mit Signatur-Parametern), <code>define-singleton</code>, <code>match</code>, Signaturen (<code>signature</code>, <code>enum</code>, <code>mixed</code>, <code>predicate</code>, <code>combined</code>, <code>list-of</code>, <code>cons-list-of</code>, <code>integer-from-to</code>, Signatur-Variablen wie <code>%a</code>), exakte Brüche, alle Zahlen-, Zeichenketten- und Listenfunktionen der Doku sowie <code>write-string</code>, <code>write-newline</code> und <code>read</code>.</li>
<li><strong>Signaturen werden geprüft</strong> wie in DrRacket: Passt ein Argument, ein Ergebnis oder ein Record-Feld nicht zur Signatur, erscheint eine Signaturverletzung mit Zeile – das Programm läuft trotzdem weiter.</li>
<li>Tests: <code>check-expect</code>, <code>check-within</code>, <code>check-member-of</code>, <code>check-range</code>, <code>check-satisfied</code>, <code>check-error</code> (auch mit erwarteter Meldung) und <code>check-property</code> mit <code>for-all</code>, <code>==&gt;</code>, <code>expect</code>, <code>expect-within</code>, <code>expect-member-of</code>, <code>expect-range</code>.</li>
<li><strong>Bilder</strong> aus <code>image.rkt</code>: Formen (<code>square</code>, <code>circle</code>, <code>star-polygon</code>, <code>radial-star</code>, <code>rhombus</code>, <code>wedge</code>, <code>triangle/sss</code> …), Text (<code>text</code>, <code>text/font</code>), Kombinieren (<code>above</code>, <code>beside</code>, <code>overlay</code>, <code>underlay</code> samt <code>/align</code>, <code>/offset</code>, <code>/xy</code>), Szenen (<code>empty-scene</code>, <code>place-image</code>, <code>place-images</code>, <code>scene+line</code>, <code>add-line</code>, <code>put-image</code>), Verändern (<code>scale</code>, <code>scale/xy</code>, <code>rotate</code>, <code>flip-…</code>, <code>crop</code>, <code>frame</code>) – die <a href="befehle.html#thema-bilder-teachpack-image-rkt">Befehlssammlung</a> erklärt die wichtigsten.</li>
<li><strong>Animationen</strong> aus <code>universe.rkt</code>: <code>big-bang</code> mit <code>to-draw</code>, <code>on-tick</code> (auch mit Tempo und Grenze), <code>on-key</code>, <code>on-release</code>, <code>on-mouse</code>, <code>stop-when</code> und <code>check-with</code> sowie <code>animate</code>. Die Animation läuft oben in der Ausgabe; klick ins Bild, damit Tasten ankommen. Mit „Stopp“ hältst du sie an, dann siehst du den Endzustand.</li>
<li><kbd>Tab</kbd> und Vorschläge beim Tippen vervollständigen Befehle und deine eigenen Namen (ƒ = eingebaute Funktion, { } = Sonderform wie <code>define</code>, T = Signatur, abc = selbst definiert). ↑/↓ wählt, Tab oder nach ↑/↓ auch Enter übernimmt, Esc schließt.</li>
<li>Schon beim Tippen markiert: fehlende oder überzählige Klammern, nicht geschlossene Zeichenketten, unbekannte Befehle (mit Vorschlag bei Tippfehlern), Befehle aus einer anderen Sprachebene, zu wenige oder zu viele Angaben, leere Klammern und Werte an der Stelle eines Befehls. Ein Klick auf die Meldung springt zur Stelle.</li>
<li>Der Code bleibt in deinem Browser gespeichert. „Link teilen“ erzeugt einen Link mit Code und Sprachebene; „⬇ Herunterladen“ speichert eine <code>.rkt</code>-Datei für DrRacket (<em>Datei → Öffnen…</em>, vorher Sprachebene und Teachpacks wie in der Datei angegeben einstellen), „📂 Öffnen“ lädt eine <code>.rkt</code>-Datei – auch eine, die DrRacket gespeichert hat; die Sprachebene wird dann übernommen.</li>
<li><strong>👣 Stepper</strong> wie in DrRacket: zeigt Schritt für Schritt, wie Racket rechnet (Substitutionsmodell) – links „vorher“ mit dem markierten Teil, der als Nächstes ausgerechnet wird, rechts „nachher“. Mit ← und → blätterst du. Funktionen mit internen Definitionen und Restparametern rechnet er in einem Schritt aus.</li>
<li><strong>Bilder aus Dateien:</strong> „🖼 Bild einfügen“ fügt ein Bild von deinem Gerät als <code>(bitmap "name.png")</code> ein – wie <em>Einfügen → Bild einfügen…</em> in DrRacket. Es bleibt in deinem Browser gespeichert; beim Herunterladen kommt es als eigene Datei mit (in denselben Ordner wie die <code>.rkt</code>-Datei legen). <code>bitmap/url</code> lädt ein Bild von einer Adresse, <code>image-&gt;color-list</code> und <code>color-list-&gt;bitmap</code> zerlegen bzw. bauen Bilder aus Farben.</li>
<li><strong>universe:</strong> Ein Server (<code>universe</code> mit <code>on-new</code>, <code>on-msg</code>, <code>on-tick</code>, <code>on-disconnect</code>, <code>to-string</code>) und mehrere Welten (<code>big-bang</code> mit <code>register</code>, <code>name</code>, <code>on-receive</code>, <code>make-package</code>) laufen gleichzeitig nebeneinander in der Ausgabe; Nachrichten (<code>make-mail</code>, <code>make-bundle</code>) siehst du im Protokoll des Servers. Statt über das Netz laufen alle Welten in diesem Browserfenster.</li>
<li><strong>Komplexe Zahlen</strong> wie <code>3+4i</code> und <code>(sqrt -1)</code> mit <code>real-part</code>, <code>imag-part</code>, <code>magnitude</code>, <code>angle</code>, <code>make-polar</code>.</li>
<li>Das ist ein Nachbau im Browser – im Zweifel gilt, was DrRacket sagt. Mit „Link teilen“ werden eingefügte Bilder nicht mitgeschickt.</li>
</ul></details>
<script src="assets/js/racket.js"></script>
<script src="assets/js/image.js"></script>
<script src="assets/js/pruefer.js"></script>
<script src="assets/js/editor.js"></script>
<script src="assets/js/stepper.js"></script>
<script src="assets/js/playground.js"></script>"""
