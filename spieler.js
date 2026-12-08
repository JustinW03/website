/* Spielerstats (spieler.html) – liest daten/spieler.json, die der Minecraft-Server automatisch hochlaedt.
   Liste: Statistik waehlen (auch suchen), Spieler suchen, Richtung umschalten. Profil: spieler.html#spieler=Name */
(function () {
  'use strict';
  var doc = document;
  var $ = function (s) { return doc.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (n) { return Number(n || 0).toLocaleString('de-DE'); };
  var norm = function (s) { return String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'); };
  var MC_NAME = /^[A-Za-z0-9_]{3,16}$/;
  var PAGE = 100;

  var fmt = {
    zahl: num,
    level: function (v) { return 'Level ' + num(v); },
    zeit: function (s) { var h = Math.floor(s / 3600); return num(h) + ' Std. ' + Math.floor((s % 3600) / 60) + ' Min.'; },
    jc: function (v) { return num(v) + ' JC'; },
    herz: function (v) { return num(v) + ' ❤'; },
    meter: function (m) { return m >= 1000 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : num(m) + ' m'; }
  };
  var date = function (ms) { try { return new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { return '–'; } };
  var head = function (n, size) {
    var img = MC_NAME.test(n) ? '<img src="https://mc-heads.net/avatar/' + encodeURIComponent(n) + '/' + size + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">' : '';
    return '<span class="ps-head" aria-hidden="true">' + esc(String(n).charAt(0).toUpperCase()) + img + '</span>';
  };
  var link = function (n) { return '#spieler=' + encodeURIComponent(n); };

  var D = null, fields = [], byKey = {}, ranks = {}, cur = null, desc = true, shown = PAGE;

  // Felder: Grundwerte aus der Datei + je Minigame (Siege, Gespielt, Punkte)
  function buildFields() {
    fields = (D.felder || []).slice();
    var games = D.spiele || {};
    Object.keys(games).forEach(function (id) {
      [['siege', 'Siege', 1], ['gespielt', 'Gespielt', 0], ['punkte', 'Punkte', 2]].forEach(function (x) {
        fields.push({ k: 'mg.' + id + '.' + x[0], name: games[id] + ' · ' + x[1], gruppe: 'Je Minigame', art: 'zahl', mg: id, idx: x[2] });
      });
    });
    fields.forEach(function (f) { byKey[f.k] = f; });
  }
  function val(p, f) {
    if (f.mg) { var a = p.mg && p.mg[f.mg]; return a ? (a[f.idx] || 0) : 0; }
    return (p.s && p.s[f.k]) || 0;
  }
  function rankOf(f) {
    if (ranks[f.k]) return ranks[f.k];
    var list = D.spieler.filter(function (p) { return val(p, f) > 0; }).sort(function (a, b) { return val(b, f) - val(a, f); });
    var r = { list: list, pos: {} };
    var last = null, place = 0;
    list.forEach(function (p, i) { var v = val(p, f); if (v !== last) { place = i + 1; last = v; } r.pos[p.n] = place; });
    return (ranks[f.k] = r);
  }

  // ---------------------------------------------------------------- Liste
  function renderChips() {
    var q = norm($('#ps-statsuche').value.trim());
    var groups = {};
    var order = [];
    fields.forEach(function (f) {
      if (q && norm(f.name + ' ' + f.gruppe).indexOf(q) < 0) return;
      if (!groups[f.gruppe]) { groups[f.gruppe] = []; order.push(f.gruppe); }
      groups[f.gruppe].push(f);
    });
    var html = order.map(function (g) {
      var chips = groups[g].map(function (f) {
        var on = cur && cur.k === f.k;
        return '<button type="button" role="tab" class="ps-chip' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-k="' + esc(f.k) + '">' + esc(f.name) + '</button>';
      }).join('');
      var inner = '<div class="ps-chips">' + chips + '</div>';
      if (g === 'Je Minigame' && !q && !(cur && cur.mg)) return '<details class="ps-group"><summary>' + esc(g) + ' (' + groups[g].length + ')</summary>' + inner + '</details>';
      return '<div class="ps-group"><h2 class="ps-gtitle">' + esc(g) + '</h2>' + inner + '</div>';
    }).join('');
    $('#ps-stats').innerHTML = html || '<p class="muted">Keine Statistik passt zur Suche.</p>';
  }
  function renderTable() {
    if (!cur) return;
    var q = norm($('#ps-name').value.trim());
    var r = rankOf(cur);
    var rows = r.list.slice();
    if (!desc) rows.reverse();
    if (q) rows = rows.filter(function (p) { return norm(p.n).indexOf(q) >= 0 || (p.clan && norm(p.clan).indexOf(q) >= 0); });
    // ohne Wert (0): bei Namenssuche trotzdem zeigen
    if (q) D.spieler.forEach(function (p) { if (!r.pos[p.n] && norm(p.n).indexOf(q) >= 0) rows.push(p); });
    $('#ps-count').textContent = num(rows.length) + ' Spieler' + (q ? ' gefunden' : ' mit Wert');
    $('#ps-dir').textContent = desc ? '⬇ Höchste zuerst' : '⬆ Niedrigste zuerst';
    var f = fmt[cur.art] || num;
    var body = rows.slice(0, shown).map(function (p) {
      var v = val(p, cur);
      return '<tr><td class="num">' + (r.pos[p.n] ? r.pos[p.n] + '.' : '–') + '</td><td><a class="ps-name" href="' + link(p.n) + '">' + head(p.n, 32) + esc(p.n) + '</a>'
        + (p.clan ? ' <span class="badge gray">[' + esc(p.clan) + ']</span>' : '') + '</td><td class="num">' + esc(v ? f(v) : '–') + '</td></tr>';
    }).join('');
    var more = rows.length > shown ? '<p><button type="button" class="btn btn-ghost" id="ps-more">Mehr anzeigen (' + num(rows.length - shown) + ' weitere)</button></p>' : '';
    $('#ps-table').innerHTML = rows.length
      ? '<div class="table-wrap" role="region" aria-label="' + esc(cur.name) + '" tabindex="0"><table><caption>' + esc(cur.name) + '</caption><thead><tr><th scope="col" class="num">Platz</th><th scope="col">Spieler</th><th scope="col" class="num">Wert</th></tr></thead><tbody>' + body + '</tbody></table></div>' + more
      : '<p class="muted">Niemand gefunden.</p>';
  }
  function select(k) { cur = byKey[k] || cur; shown = PAGE; renderChips(); renderTable(); }

  // ---------------------------------------------------------------- Profil
  function renderProfile(name) {
    var p = null;
    D.spieler.forEach(function (x) { if (x.n.toLowerCase() === name.toLowerCase()) p = x; });
    var box = $('#ps-profile');
    if (!p) { box.innerHTML = '<p class="callout warn">Spieler „' + esc(name) + '“ nicht gefunden (nur freigeschaltete Spieler).</p><p><a class="btn btn-ghost" href="#">← Alle Spieler</a></p>'; return; }
    var total = D.spieler.length;
    var groups = {}, order = [];
    fields.forEach(function (f) {
      if (f.mg) return;
      if (!groups[f.gruppe]) { groups[f.gruppe] = []; order.push(f.gruppe); }
      groups[f.gruppe].push(f);
    });
    var cards = order.map(function (g) {
      var rows = groups[g].map(function (f) {
        var v = val(p, f), r = rankOf(f), pos = r.pos[p.n];
        return '<tr data-q="' + esc(norm(f.name + ' ' + g)) + '"><th scope="row">' + esc(f.name) + '</th><td class="num">' + esc(v ? (fmt[f.art] || num)(v) : '–') + '</td><td class="num muted">'
          + (pos ? '<a href="#" data-stat="' + esc(f.k) + '">Platz ' + pos + '</a> von ' + r.list.length : '') + '</td></tr>';
      }).join('');
      return '<section class="card ps-card"><h2>' + esc(g) + '</h2><div class="table-wrap"><table><tbody>' + rows + '</tbody></table></div></section>';
    }).join('');
    var games = D.spiele || {};
    var mgRows = Object.keys(p.mg || {}).sort(function (a, b) { return (p.mg[b][0] || 0) - (p.mg[a][0] || 0); }).map(function (id) {
      var a = p.mg[id];
      return '<tr data-q="' + esc(norm((games[id] || id) + ' minigame')) + '"><th scope="row">' + esc(games[id] || id) + '</th><td class="num">' + num(a[0]) + '</td><td class="num">' + num(a[1]) + '</td><td class="num">' + num(a[2]) + '</td></tr>';
    }).join('');
    var mg = mgRows ? '<section class="card ps-card ps-wide"><h2>Je Minigame</h2><div class="table-wrap"><table><thead><tr><th scope="col">Spiel</th><th scope="col" class="num">Gespielt</th><th scope="col" class="num">Siege</th><th scope="col" class="num">Punkte</th></tr></thead><tbody>' + mgRows + '</tbody></table></div></section>' : '';
    var skin = MC_NAME.test(p.n) ? '<img class="ps-skin" src="https://mc-heads.net/body/' + encodeURIComponent(p.n) + '/180" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">' : '';
    box.innerHTML = '<p><a class="btn btn-ghost btn-sm" href="#">← Alle Spieler</a></p>'
      + '<div class="ps-hero card">' + skin + '<div><h2 class="ps-title">' + head(p.n, 48) + esc(p.n) + (p.clan ? ' <span class="badge">[' + esc(p.clan) + ']</span>' : '') + '</h2>'
      + '<p class="muted">' + (p.seit ? 'Dabei seit ' + date(p.seit) : '') + (p.zuletzt ? ' · zuletzt online ' + date(p.zuletzt) : '') + ' · einer von ' + num(total) + ' Spielern</p></div></div>'
      + '<div class="search" role="search"><label for="ps-psuche" class="sr-only">Statistik im Profil suchen</label><span aria-hidden="true">📊</span><input id="ps-psuche" type="search" placeholder="Statistik suchen …" autocomplete="off"></div>'
      + '<div class="grid-2 ps-cards">' + cards + mg + '</div>';
    doc.title = p.n + ' – Spielerstats – JustinZocktCommunity';
    $('#ps-psuche').addEventListener('input', function () {
      var q = norm(this.value.trim());
      Array.prototype.forEach.call(box.querySelectorAll('tr[data-q]'), function (tr) { tr.hidden = q && tr.getAttribute('data-q').indexOf(q) < 0; });
    });
    box.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-stat]');
      if (!a) return;
      e.preventDefault();
      cur = byKey[a.getAttribute('data-stat')];
      $('#ps-name').value = p.n;
      location.hash = '';
    });
  }

  function route() {
    var m = /^#spieler=(.+)$/.exec(location.hash);
    var list = $('#ps-list'), prof = $('#ps-profile');
    if (m) {
      list.hidden = true; prof.hidden = false;
      renderProfile(decodeURIComponent(m[1]));
      window.scrollTo(0, 0);
    } else {
      prof.hidden = true; list.hidden = false;
      doc.title = 'Spielerstats – JustinZocktCommunity';
      renderChips(); renderTable();
    }
  }

  function start(d) {
    D = d;
    if (!D || !Array.isArray(D.spieler)) throw new Error('ungueltig');
    buildFields();
    cur = byKey.spielzeit || fields[0];
    var min = Math.round((Date.now() - (D.stand || 0)) / 60000);
    $('#ps-stand').textContent = num(D.spieler.length) + ' Spieler · Stand: ' + (D.stand ? (min < 1 ? 'gerade eben' : 'vor ' + num(min) + ' Min.') : 'unbekannt');
    $('#ps-stats').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-k]');
      if (b) select(b.getAttribute('data-k'));
    });
    $('#ps-statsuche').addEventListener('input', renderChips);
    $('#ps-name').addEventListener('input', function () { shown = PAGE; renderTable(); });
    $('#ps-dir').addEventListener('click', function () { desc = !desc; renderTable(); });
    $('#ps-table').addEventListener('click', function (e) { if (e.target.id === 'ps-more') { shown += PAGE; renderTable(); } });
    window.addEventListener('hashchange', route);
    route();
  }

  var url = 'daten/spieler.json';
  fetch(url + '?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(start)
    .catch(function () {
      $('#ps-stand').textContent = 'Die Spielerstats sind gerade nicht verfügbar. Sie werden automatisch vom Server hochgeladen – schau gleich nochmal vorbei.';
    });
})();
