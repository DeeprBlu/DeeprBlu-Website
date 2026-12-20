/* Marina: concept demo by DeeprBlu Media. Marina is a fictional business.
   Everything here runs in the browser. Nothing is sent or stored anywhere.
   Re-skin: edit FLEET and PORTS below, then the copy in the HTML pages. */
(function () {
  'use strict';

  /* Analytics switch. To count demo visits, paste the same GA4 measurement ID the rest of
     deeprblu.org uses (it looks like G-XXXXXXXXXX). Leave it empty and nothing loads. */
  var GA_ID = '';
  if (GA_ID) {
    var gs = document.createElement('script');
    gs.async = true;
    gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Data ---------- */
  var FLEET = {
    aurora: {
      name: 'Aurora', kind: 'motor', kindLabel: 'Motor yacht', length: 18, beam: 5.1, draft: 1.4,
      guests: 12, overnight: 6, cabins: 3, crew: 'Skipper and deckhand', speed: '9 knots', day: 2450,
      tagline: 'Space for twelve, with a saloon for when the weather turns.',
      about: 'Aurora is an 18 m flybridge yacht for groups who want room to move. The wide aft deck seats everyone for lunch, the saloon has panoramic windows for grey days, and three cabins make overnight cruises between islands and bays comfortable.',
      included: ['Licensed skipper and a deckhand', 'Fuel for the planned route', 'Insurance for all guests', 'Galley, drinks fridge and Bluetooth speaker', 'Life jackets in every size and towels for swim stops'],
      ideal: ['Company outings', 'Birthdays and anniversaries', 'Overnight cruises'],
      photos: ['aurora', 'aurora-interior', 'on-board'], pos: '50% 62%'
    },
    kestrel: {
      name: 'Kestrel', kind: 'sail', kindLabel: 'Sailing yacht', length: 15, beam: 4.4, draft: 1.9,
      guests: 8, overnight: 6, cabins: 3, crew: 'Skipper', speed: '5 to 7 knots under sail', day: 1650,
      tagline: 'A 15 m cruising sloop. Sail her yourself, or let the skipper.',
      about: 'Kestrel is a comfortable cruising yacht for guests who want to feel the wind. Your skipper does the hard work and hands you the helm whenever you like. Three cabins sleep six on overnight trips.',
      included: ['Licensed skipper', 'Fuel for the planned route', 'Insurance for all guests', 'Galley, cool box and Bluetooth speaker', 'Life jackets, towels and foul-weather jackets'],
      ideal: ['Family days', 'Proposals', 'Small groups who want to sail'],
      photos: ['kestrel', 'kestrel-interior', 'on-board'], pos: '50% 55%'
    },
    merel: {
      name: 'Merel', kind: 'classic', kindLabel: 'Classic salon boat', length: 12, beam: 3.6, draft: 0.9,
      guests: 14, overnight: 0, cabins: 0, crew: 'Skipper', speed: '7 knots', day: 1250,
      tagline: 'A restored Dutch salon boat with a warm wooden interior.',
      about: 'Merel is a restored salon boat with a low profile, a heated saloon and an open aft deck. She is built for relaxed day cruises in sheltered water, such as calm bays, harbours and river mouths, and for long evenings on the water.',
      included: ['Licensed skipper', 'Fuel for the planned route', 'Insurance for all guests', 'Heated saloon in spring and autumn', 'Small galley and drinks fridge'],
      ideal: ['Birthdays', 'Evening cruises', 'Company outings'],
      photos: ['merel', 'merel-interior', 'on-board'], pos: '50% 60%'
    }
  };
  var FACTORS = { half: 0.6, full: 1, overnight: 1.8 };
  var DURATION_LABEL = { half: 'Half day, 4 hours', full: 'Full day, 8 hours', overnight: 'Overnight, one night aboard' };
  var SEASON = [3, 9]; /* April to October */

  /* Areas guests can pick in the enquiry form. "base" is the harbour the yacht waits in. */
  var PORTS = {
    palma:    { name: 'Balearic Islands', base: 'Palma de Mallorca', sea: 'Mediterranean' },
    antibes:  { name: 'French Riviera',   base: 'Antibes',           sea: 'Mediterranean' },
    naples:   { name: 'Amalfi Coast',     base: 'Naples',            sea: 'Mediterranean' },
    olbia:    { name: 'Sardinia',         base: 'Olbia',             sea: 'Mediterranean' },
    split:    { name: 'Dalmatian Coast',  base: 'Split',             sea: 'Mediterranean' },
    portimao: { name: 'Algarve',          base: 'Portim\u00E3o',     sea: 'Atlantic' },
    cascais:  { name: 'Lisbon coast',     base: 'Cascais',           sea: 'Atlantic' },
    funchal:  { name: 'Madeira',          base: 'Funchal',           sea: 'Atlantic' },
    tenerife: { name: 'Canary Islands',   base: 'Tenerife',          sea: 'Atlantic' }
  };

  /* ---------- Helpers ---------- */
  function eur(n) { return '\u20AC' + Math.round(n).toLocaleString('en-GB'); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseISO(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmtDate(s) { return parseISO(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function fmtDay(s) { return parseISO(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function inSeason(d) { var m = d.getMonth(); return m >= SEASON[0] && m <= SEASON[1]; }
  function hash(str) { var h = 5381; for (var i = 0; i < str.length; i++) { h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; } return h; }
  function isBooked(boat, isoDate) {
    var d = parseISO(isoDate), wk = d.getDay() === 0 || d.getDay() === 6;
    return (hash(boat + isoDate) % 100) < (wk ? 52 : 18);
  }
  function price(boat, dur) { return Math.round(FLEET[boat].day * FACTORS[dur] / 10) * 10; }
  function fmtHours(h) {
    var m = Math.round(h * 60 / 5) * 5;
    if (m < 60) return m + ' min';
    var hh = Math.floor(m / 60), mm = m % 60;
    return hh + ' h' + (mm ? ' ' + mm : '');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function param(k) { return new URLSearchParams(location.search).get(k); }

  /* ---------- Photo placeholders ---------- */
  function bindPhoto(ph) {
    var img = $('img', ph);
    if (!img || img.__bound) return;
    img.__bound = true;
    var bad = function () { ph.classList.add('no-photo'); };
    var ok = function () { ph.classList.remove('no-photo'); };
    img.addEventListener('error', bad);
    img.addEventListener('load', ok);
    if (img.complete) { if (img.naturalWidth === 0) bad(); else ok(); }
  }
  function initPhotos(root) { $$('.ph', root).forEach(bindPhoto); }

  /* ---------- Navigation ---------- */
  function initNav() {
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === 'yacht.html') page = 'fleet.html';
    $$('#site-nav a').forEach(function (a) { if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page'); });
    var btn = $('.menu-btn'), nav = $('#site-nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { btn.click(); btn.focus(); }
    });
  }

  /* Line drawings that stand in for photos until real ones are added */
  var DRAW = {
    motor: '<svg class="ph__draw" viewBox="0 0 320 120" aria-hidden="true" focusable="false"><path d="M16 66 H262 Q286 60 300 46 L274 96 H40 Q22 90 16 66 Z"/><path d="M26 78 H280"/><path d="M60 66 L84 40 H200 L226 66"/><path d="M96 48 V60 M126 48 V60 M156 48 V60 M186 48 V60"/><path d="M118 40 L130 22 H176 L188 40"/><path d="M152 22 V6 M142 11 H162"/></svg>',
    sail: '<svg class="ph__draw" viewBox="0 0 320 120" aria-hidden="true" focusable="false"><path d="M22 80 H296 Q282 94 262 96 H52 Q32 94 22 80 Z"/><path d="M152 80 V6"/><path d="M148 10 V74 H62 Z"/><path d="M158 14 V74 H270 Z"/><path d="M62 76 H148"/></svg>',
    classic: '<svg class="ph__draw" viewBox="0 0 320 120" aria-hidden="true" focusable="false"><path d="M14 70 H278 L304 56 L276 96 H36 Q20 90 14 70 Z"/><path d="M46 70 V48 Q46 42 52 42 H236 Q246 42 252 50 L268 70"/><path d="M64 68 V56 Q64 52 69 52 Q74 52 74 56 V68 M96 68 V56 Q96 52 101 52 Q106 52 106 56 V68 M128 68 V56 Q128 52 133 52 Q138 52 138 56 V68 M160 68 V56 Q160 52 165 52 Q170 52 170 56 V68 M192 68 V56 Q192 52 197 52 Q202 52 202 56 V68 M224 68 V56 Q224 52 229 52 Q234 52 234 56 V68"/><path d="M118 42 V28 H134 V42"/><path d="M240 42 V22 M240 22 H254 L248 27 L254 32 H240"/></svg>'
  };

  /* ---------- Fleet cards and filter ---------- */
  function boatCard(id) {
    var f = FLEET[id];
    var cabins = f.cabins ? ', ' + f.cabins + ' cabins' : ', day trips only';
    return '<article class="boat" data-type="' + f.kind + '" data-guests="' + f.guests + '">' +
      '<div class="boat__img ph" data-file="img/' + f.photos[0] + '.webp"><img src="img/' + f.photos[0] + '.webp" alt="' + esc(f.name) + ', ' + f.kindLabel.toLowerCase() + ', on the water" style="object-position:' + f.pos + '" loading="lazy" width="1200" height="900">' + DRAW[f.kind] + '</div>' +
      '<div class="boat__body"><h3><a href="yacht.html?boat=' + id + '">' + f.name + '</a></h3>' +
      '<p class="boat__type">' + f.kindLabel + ', ' + f.length + ' m</p>' +
      '<p class="boat__tag">' + f.tagline + '</p>' +
      '<p class="boat__spec">Up to ' + f.guests + ' guests' + cabins + '</p>' +
      '<p class="boat__price"><span class="price"><small>from </small>' + eur(f.day) + '<small> a day</small></span></p></div></article>';
  }
  function renderFleet() {
    $$('[data-fleet]').forEach(function (box) {
      box.innerHTML = Object.keys(FLEET).map(boatCard).join('');
      initPhotos(box);
    });
  }
  function initFilter() {
    var box = $('[data-fleet="filterable"]');
    if (!box) return;
    var types = $$('input[name="type"]'), guests = $('#guests-filter'), status = $('#filter-status'), empty = $('#fleet-empty');
    function apply() {
      var t = (types.filter(function (r) { return r.checked; })[0] || {}).value || 'all';
      var g = +guests.value || 0, shown = 0, cards = $$('.boat', box);
      cards.forEach(function (c) {
        var ok = (t === 'all' || c.getAttribute('data-type') === t) && (+c.getAttribute('data-guests') >= g);
        c.hidden = !ok;
        if (ok) shown++;
      });
      status.textContent = 'Showing ' + shown + ' of ' + cards.length + ' yachts';
      empty.hidden = shown !== 0;
    }
    types.forEach(function (r) { r.addEventListener('change', apply); });
    guests.addEventListener('change', apply);
    $('#filter-reset').addEventListener('click', function () {
      types[0].checked = true; guests.value = '0'; apply();
    });
    apply();
  }

  /* ---------- Calendar ---------- */
  function Calendar(root, boat, onPick) {
    var t = today(), y = t.getFullYear(), m = t.getMonth();
    if (m < SEASON[0]) m = SEASON[0];
    if (m > SEASON[1]) { y += 1; m = SEASON[0]; }
    var first = y * 12 + m, last = y * 12 + SEASON[1], idx = first, picked = null;
    var title = $('.cal__title', root), grid = $('.cal__grid', root), prev = $('[data-cal="prev"]', root), next = $('[data-cal="next"]', root);
    function draw() {
      var yy = Math.floor(idx / 12), mm = idx % 12, start = new Date(yy, mm, 1), days = new Date(yy, mm + 1, 0).getDate();
      title.textContent = start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      var html = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(function (d) { return '<div class="cal__dow" aria-hidden="true">' + d + '</div>'; }).join('');
      var offset = (start.getDay() + 6) % 7, i;
      for (i = 0; i < offset; i++) html += '<div class="cal__blank"></div>';
      for (i = 1; i <= days; i++) {
        var d = new Date(yy, mm, i), key = iso(d), cls = 'cal__day', dis = '', label = fmtDay(key);
        if (d <= t) { dis = ' disabled'; label += ', past'; }
        else if (isBooked(boat, key)) { cls += ' is-booked'; dis = ' disabled'; label += ', booked'; }
        else label += ', available';
        if (picked === key) cls += ' is-sel';
        html += '<button type="button" class="' + cls + '" data-date="' + key + '"' + dis + ' aria-label="' + label + '"' + (picked === key ? ' aria-pressed="true"' : '') + '>' + i + '</button>';
      }
      grid.innerHTML = html;
      prev.disabled = idx <= first; next.disabled = idx >= last;
    }
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.cal__day');
      if (!b || b.disabled) return;
      picked = b.getAttribute('data-date'); draw(); onPick(picked);
      var again = $('[data-date="' + picked + '"]', grid); if (again) again.focus();
    });
    prev.addEventListener('click', function () { if (idx > first) { idx--; draw(); } });
    next.addEventListener('click', function () { if (idx < last) { idx++; draw(); } });
    draw();
  }

  /* ---------- Yacht page ---------- */
  function initYacht() {
    var root = $('#yacht');
    if (!root) return;
    var id = param('boat'); if (!FLEET[id]) id = 'aurora';
    var f = FLEET[id];
    document.title = f.name + ', ' + f.kindLabel.toLowerCase() + ' | Marina Yacht Charters (concept demo)';
    $('#y-crumb').textContent = f.name;
    $('#y-type').textContent = f.kindLabel + ', ' + f.length + ' m';
    $('#y-name').textContent = f.name;
    $('#y-tag').textContent = f.tagline;
    $('#y-about').textContent = f.about;
    var rows = [['Length', f.length + ' m'], ['Beam', f.beam + ' m'], ['Draft', f.draft + ' m'], ['Guests on day trips', f.guests],
      ['Guests overnight', f.overnight ? f.overnight : 'Day trips only'], ['Cabins', f.cabins ? f.cabins : 'None'], ['Crew', f.crew], ['Cruising speed', f.speed]];
    $('#y-specs').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('');
    $('#y-included').innerHTML = f.included.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    $('#y-ideal').innerHTML = f.ideal.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    $('#y-rates').innerHTML =
      '<dt>Half day<small>4 hours</small></dt><dd>' + eur(price(id, 'half')) + '</dd>' +
      '<dt>Full day<small>8 hours</small></dt><dd>' + eur(price(id, 'full')) + '</dd>' +
      '<dt>Overnight<small>One night aboard</small></dt><dd>' + (f.overnight ? eur(price(id, 'overnight')) : 'Not offered') + '</dd>';
    $('#y-others').innerHTML = Object.keys(FLEET).filter(function (k) { return k !== id; }).map(function (k) {
      return '<li><a href="yacht.html?boat=' + k + '">' + FLEET[k].name + '</a>, ' + FLEET[k].kindLabel.toLowerCase() + ' for up to ' + FLEET[k].guests + ' guests</li>';
    }).join('');
    $('#y-enquire').href = 'enquire.html?boat=' + id;

    /* Gallery */
    var main = $('#g-main'), mainImg = $('img', main), labels = ['Outside', 'Inside', 'On board'];
    var thumbs = $('#g-thumbs');
    thumbs.innerHTML = f.photos.map(function (p, i) {
      return '<button type="button" class="thumb" data-i="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '" aria-label="Show photo: ' + labels[i].toLowerCase() + '"><span class="ph" data-file="img/' + p + '.webp"><img src="img/' + p + '.webp" alt="" ' + (i === 0 ? 'style="object-position:' + f.pos + '" ' : '') + 'loading="lazy" width="600" height="400"></span></button>';
    }).join('');
    initPhotos(thumbs);
    function show(i) {
      var file = 'img/' + f.photos[i] + '.webp';
      main.setAttribute('data-file', file);
      mainImg.alt = f.name + ': ' + labels[i].toLowerCase();
      main.classList.remove('no-photo');
      mainImg.style.objectPosition = i === 0 ? f.pos : '50% 50%';
      mainImg.src = file;
      $$('.thumb', thumbs).forEach(function (t, k) { t.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    }
    thumbs.addEventListener('click', function (e) { var b = e.target.closest('.thumb'); if (b) show(+b.getAttribute('data-i')); });
    mainImg.style.objectPosition = f.pos;
    mainImg.src = 'img/' + f.photos[0] + '.webp'; main.setAttribute('data-file', 'img/' + f.photos[0] + '.webp'); mainImg.alt = f.name + ': outside';
    main.insertAdjacentHTML('afterbegin', DRAW[f.kind]);
    bindPhoto(main);

    /* Availability */
    var pick = $('#y-pick'), cta = $('#y-request');
    Calendar($('#cal'), id, function (d) {
      pick.textContent = fmtDate(d);
      cta.removeAttribute('aria-disabled');
      cta.href = 'enquire.html?boat=' + id + '&date=' + d;
    });
  }

  /* ---------- Enquiry ---------- */
  function initEnquiry() {
    var form = $('#enquiry-form');
    if (!form) return;
    var steps = $$('.step', form), items = $$('#stepper li'), cur = 0;
    var boatBox = $('#boat-pick');
    boatBox.innerHTML = '<legend>Yacht</legend>' + Object.keys(FLEET).map(function (k, i) {
      var f = FLEET[k];
      return '<label><input type="radio" name="boat" value="' + k + '"' + (i === 0 ? ' checked' : '') + '><span class="opt"><strong>' + f.name + '</strong><span>' + f.kindLabel + ', up to ' + f.guests + ' guests</span></span></label>';
    }).join('');

    var q = function (n) { return form.elements[n]; };
    function val(n) { var e = form.elements[n]; if (!e) return ''; if (e.length && e[0] && e[0].type === 'radio') { for (var i = 0; i < e.length; i++) if (e[i].checked) return e[i].value; return ''; } return e.value; }
    function setRadio(n, v) { var e = form.elements[n]; for (var i = 0; i < e.length; i++) e[i].checked = e[i].value === v; }
    var minDate = new Date(today().getTime() + 86400000);
    q('date').min = iso(minDate);

    /* Areas: grouped by sea */
    var destSel = q('dest');
    ['Mediterranean', 'Atlantic'].forEach(function (sea) {
      var g = document.createElement('optgroup'); g.label = sea;
      Object.keys(PORTS).filter(function (k) { return PORTS[k].sea === sea; }).forEach(function (k) {
        var o = document.createElement('option'); o.value = k; o.textContent = PORTS[k].name + ', from ' + PORTS[k].base; g.appendChild(o);
      });
      destSel.appendChild(g);
    });

    /* Prefill from the URL */
    var p = new URLSearchParams(location.search);
    if (FLEET[p.get('boat')]) setRadio('boat', p.get('boat'));
    if (p.get('date') && /^\d{4}-\d{2}-\d{2}$/.test(p.get('date'))) q('date').value = p.get('date');
    if (FACTORS[p.get('duration')]) setRadio('duration', p.get('duration'));
    if (PORTS[p.get('dest')]) q('dest').value = p.get('dest');
    if (+p.get('guests') > 0) q('guests').value = Math.min(14, +p.get('guests'));

    function sync() {
      var boat = val('boat'), f = FLEET[boat], ov = form.elements.duration;
      for (var i = 0; i < ov.length; i++) { if (ov[i].value === 'overnight') { ov[i].disabled = !f.overnight; if (!f.overnight && ov[i].checked) setRadio('duration', 'full'); } }
      var cap = val('duration') === 'overnight' ? f.overnight : f.guests;
      q('guests').max = cap;
      $('#guests-hint').textContent = f.name + ' carries up to ' + f.guests + ' guests on a day trip' + (f.overnight ? ' and ' + f.overnight + ' overnight.' : '. She does not sail overnight.');
      summary();
    }
    function summary() {
      var boat = val('boat'), f = FLEET[boat], dur = val('duration') || 'full', d = val('date');
      var dest = val('dest');
      var rows = [['Yacht', f.name], ['Date', d ? fmtDay(d) + ' ' + parseISO(d).getFullYear() : 'Not chosen yet'], ['Length', DURATION_LABEL[dur].split(',')[0]],
        ['Guests', val('guests') || '-'], ['Area', PORTS[dest] ? PORTS[dest].name + ', from ' + PORTS[dest].base : 'Open to suggestions']];
      $('#sum-rows').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
      $('#sum-est').textContent = 'from ' + eur(price(boat, dur));
    }
    function fail(name, msg) {
      var field = q(name) && (q(name).closest ? q(name).closest('.field, .pick, .check-wrap') : null);
      if (!field && q(name) && q(name).length) field = q(name)[0].closest('.field, .pick');
      if (field) { field.classList.add('invalid'); var e = $('.err', field); if (e) e.textContent = msg; }
    }
    function clear(stepEl) { $$('.invalid', stepEl).forEach(function (n) { n.classList.remove('invalid'); }); }
    function validate(i) {
      var el = steps[i], ok = true; clear(el);
      if (i === 0) {
        var boat = val('boat'), f = FLEET[boat], d = val('date');
        if (!d) { fail('date', 'Pick a date for the charter.'); ok = false; }
        else {
          var dd = parseISO(d);
          if (isNaN(dd.getTime()) || dd < minDate) { fail('date', 'Pick a date from tomorrow onwards.'); ok = false; }
          else if (!inSeason(dd)) { fail('date', 'We sail from April to October. Pick a date in that season.'); ok = false; }
          else if (isBooked(boat, d)) { fail('date', f.name + ' is already booked on ' + fmtDay(d) + '. Try another date or another yacht.'); ok = false; }
        }
        var g = +val('guests'), cap = val('duration') === 'overnight' ? f.overnight : f.guests;
        if (!g || g < 1) { fail('guests', 'Enter how many guests are coming.'); ok = false; }
        else if (g > cap) { fail('guests', f.name + ' carries up to ' + cap + ' guests for this length of charter.'); ok = false; }
      }
      if (i === 2) {
        if (!val('name').trim()) { fail('name', 'Enter your name.'); ok = false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))) { fail('email', 'Enter an email address like name@example.com.'); ok = false; }
        if (!q('consent').checked) { var w = q('consent').closest('.field'); w.classList.add('invalid'); ok = false; }
      }
      if (!ok) { var firstBad = $('.invalid input, .invalid select', el); if (firstBad) firstBad.focus(); }
      return ok;
    }
    function go(n, initial) {
      cur = n;
      steps.forEach(function (s, k) { s.hidden = k !== n; });
      items.forEach(function (li, k) {
        li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n);
        if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      if (initial) return;
      var h = $('h2', steps[n]); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      window.scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + window.scrollY - 150), behavior: 'auto' });
    }
    form.addEventListener('change', sync);
    form.addEventListener('input', summary);
    $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (validate(cur)) go(cur + 1); }); });
    $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(cur - 1); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cur < steps.length - 1) { if (validate(cur)) go(cur + 1); return; }
      if (!validate(cur)) return;
      var boat = val('boat'), dur = val('duration'), f = FLEET[boat], first = val('name').trim().split(/\s+/)[0];
      $('#done-name').textContent = first;
      $('#done-text').textContent = f.name + ', ' + fmtDate(val('date')) + ', ' + DURATION_LABEL[dur].toLowerCase() + ', ' + val('guests') + ' guests. Indicative price from ' + eur(price(boat, dur)) + ' excluding VAT.';
      form.hidden = true; $('#summary-box').hidden = true; $('#stepper').hidden = true;
      var done = $('#done'); done.hidden = false;
      var h = $('h2', done); h.setAttribute('tabindex', '-1'); h.focus();
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
    sync(); go(0, true);
  }

  /* ---------- Contact ---------- */
  function initContact() {
    var form = $('#quick-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('.invalid', form).forEach(function (n) { n.classList.remove('invalid'); });
      [['q-name', function (v) { return v.trim().length > 0; }], ['q-email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }], ['q-msg', function (v) { return v.trim().length > 4; }]].forEach(function (r) {
        var inp = $('#' + r[0]);
        if (!r[1](inp.value)) { inp.closest('.field').classList.add('invalid'); ok = false; }
      });
      if (!ok) { var b = $('.invalid input, .invalid textarea', form); if (b) b.focus(); return; }
      form.hidden = true;
      var d = $('#quick-done'); d.hidden = false; var h = $('h3', d); h.setAttribute('tabindex', '-1'); h.focus();
    });
  }

  /* ---------- Start ---------- */
  function start() {
    initNav();
    renderFleet();
    initFilter();
    initPhotos(document);
    initYacht();
    initEnquiry();
    initContact();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
