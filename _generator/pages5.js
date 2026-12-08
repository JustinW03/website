// 8.12.: Spielerstats (spieler.html + spieler.js) und Kontaktformular (kontakt.html)
const { head } = require('./lib.js');

const KONTAKT_MAIL = 'support@justinzockt.de';

// ------------------------------------------------------------------ spieler
const spieler = () => `${head('Community', 'Spielerstats', 'Alle Statistiken aller Spieler – durchsuchbar und sortierbar. Jeder freigeschaltete Spieler hat automatisch sein eigenes Profil. Die Werte kommen etwa alle 15 Minuten vom Server.')}
    <div class="wrap">
      <p class="muted" id="ps-stand" aria-live="polite">Lade Spielerstats …</p>
      <noscript><p class="callout">Für die Spielerstats wird JavaScript benötigt.</p></noscript>
      <div id="ps-list">
        <div class="ps-controls">
          <div class="search" role="search">
            <label for="ps-name" class="sr-only">Spieler suchen</label>
            <span aria-hidden="true">🔎</span>
            <input id="ps-name" type="search" placeholder="Spieler suchen …" autocomplete="off">
          </div>
          <div class="search" role="search">
            <label for="ps-statsuche" class="sr-only">Statistik suchen</label>
            <span aria-hidden="true">📊</span>
            <input id="ps-statsuche" type="search" placeholder="Statistik suchen, z. B. Tode, Mining, Sprünge …" autocomplete="off">
          </div>
        </div>
        <div class="ps-stats" id="ps-stats" role="tablist" aria-label="Statistik wählen"></div>
        <p class="ps-sortline"><button type="button" class="btn btn-ghost btn-sm" id="ps-dir" aria-live="polite">⬇ Höchste zuerst</button> <span class="muted" id="ps-count"></span></p>
        <div id="ps-table"></div>
      </div>
      <div id="ps-profile" hidden></div>
      <p class="muted small">Es erscheinen nur freigeschaltete Spieler, nur mit Namen und Spielwerten (keine Koordinaten, Konten oder Strafen). Klick auf einen Namen öffnet sein Profil – den Link kannst du teilen. Minigame-Welt und Kreativmodus zählen bei Blöcken, XP und Funden nicht mit.</p>
    </div>`;

// ------------------------------------------------------------------ kontakt
const kontakt = () => `${head('Hilfe', 'Kontakt', 'Fragen, Probleme, Kooperationen oder Feedback? Schreib uns – die Nachricht geht per E-Mail an das Team.')}
    <div class="wrap">
      <div class="grid-2">
        <form class="card kontakt-form" action="https://formsubmit.co/${KONTAKT_MAIL}" method="POST" accept-charset="UTF-8">
          <input type="hidden" name="_subject" value="Kontaktformular – JustinZocktCommunity">
          <input type="hidden" name="_template" value="table">
          <input type="hidden" name="_next" value="https://www.justinzockt.de/kontakt.html#gesendet">
          <p class="hp" aria-hidden="true"><label>Nicht ausfüllen <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></p>
          <label for="k-name">Name oder Minecraft-Name <span class="req" aria-hidden="true">*</span></label>
          <input id="k-name" name="name" type="text" required maxlength="80" autocomplete="nickname">
          <label for="k-mail">Deine E-Mail-Adresse <span class="req" aria-hidden="true">*</span></label>
          <input id="k-mail" name="email" type="email" required maxlength="120" autocomplete="email">
          <label for="k-thema">Thema</label>
          <select id="k-thema" name="thema">
            <option>Frage zum Server</option>
            <option>Problem / Fehler</option>
            <option>Premium / Zahlung</option>
            <option>Kooperation / Anfrage</option>
            <option>Feedback</option>
            <option>Sonstiges</option>
          </select>
          <label for="k-text">Nachricht <span class="req" aria-hidden="true">*</span></label>
          <textarea id="k-text" name="nachricht" rows="7" required minlength="10" maxlength="4000"></textarea>
          <label class="check"><input type="checkbox" required><span>Ich habe die <a href="datenschutz.html#kontakt">Datenschutzhinweise</a> gelesen und bin einverstanden, dass meine Angaben zur Beantwortung per E-Mail übermittelt werden.</span></label>
          <button class="btn" type="submit">Nachricht senden</button>
          <p class="muted small">Nach dem Absenden kommt eventuell eine kurze Prüfung („Ich bin kein Roboter“). Antworten kommen an deine E-Mail-Adresse.</p>
        </form>
        <div>
          <div class="callout ok k-ok" id="gesendet" role="status"><p>✅ <strong>Danke!</strong> Deine Nachricht ist angekommen. Wir melden uns per E-Mail.</p></div>
          <div class="card"><span class="icon" aria-hidden="true">✉️</span><h3>Direkt per E-Mail</h3><p><a href="mailto:${KONTAKT_MAIL}">${KONTAKT_MAIL}</a></p></div>
          <div class="card"><span class="icon" aria-hidden="true">🎫</span><h3>Schneller im Discord</h3><p>Hilfe im Spiel, Meldungen, Entbannung und Bewerbungen laufen am schnellsten über den Discord-Kanal <strong>#tickets</strong>.</p></div>
          <div class="card"><span class="icon" aria-hidden="true">🔒</span><h3>Keine Passwörter</h3><p>Schick uns nie Passwörter oder Zahlungsdaten. Das Team fragt nie danach.</p></div>
        </div>
      </div>
    </div>`;

module.exports = { spieler, kontakt, KONTAKT_MAIL };
