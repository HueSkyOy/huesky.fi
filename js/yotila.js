/* HueSky – yötila
   1. Päivä/yö-nappi: valinta talteen, vaihto hämärän siirtymällä
   2. Hero seuraa Helsingin taivasta: auringon korkeus lasketaan tässä, ei verkkokutsuja
   3. Kuvien valo: korttien kuvien värit hehkuna yötilassa
   Tyylit ovat tiedoston css/style.css osiossa "Yötila". Ilman tätä skriptiä sivu
   seuraa silti laitteen vaaleaa tai tummaa asetusta. Tekstit tulevat sivun kielen mukaan. */
(function () {
  'use strict';
  var root = document.documentElement;
  var EN = (root.lang || 'fi').slice(0, 2) === 'en';
  var T = EN ? {
    toNight: 'Switch to night mode', toDay: 'Switch to day mode',
    sky: 'Helsinki sky right now: ', sep: ':',
    day: 'day', golden: 'golden hour', blue: 'blue hour', night: 'night',
    rises: 'sunrise at ', sets: 'sunset at ', rose: 'sun rose at '
  } : {
    toNight: 'Vaihda yötilaan', toDay: 'Vaihda päivätilaan',
    sky: 'Helsingin taivas nyt: ', sep: '.',
    day: 'päivä', golden: 'kultainen hetki', blue: 'sininen hetki', night: 'yö',
    rises: 'aurinko nousee klo ', sets: 'aurinko laskee klo ', rose: 'aurinko nousi klo '
  };

  /* ---------- 1. Päivä ja yö ---------- */
  var KEY = 'hs-theme';                           // sama avain kuin sivun <head>-osan rivissä
  var mqDark = window.matchMedia('(prefers-color-scheme: dark)');
  var mqCalm = window.matchMedia('(prefers-reduced-motion: reduce)');

  function osTheme() { return mqDark.matches ? 'dark' : 'light'; }
  function theme() { return root.dataset.theme || osTheme(); }

  function apply(value) {                         // 'light' | 'dark' | null = laitteen mukaan
    if (value) root.dataset.theme = value; else root.removeAttribute('data-theme');
    try { if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY); } catch (e) {}
    syncToggles();
  }

  var run = 0;
  function setTheme(value) {
    var from = theme(), to = value || osTheme();
    if (from === to || !document.startViewTransition || mqCalm.matches) { apply(value); return; }
    var id = ++run, applied = false;
    var change = function () { applied = true; apply(value); };
    var done = function () { if (id === run) root.removeAttribute('data-vt'); };
    root.dataset.vt = to;                         // dark: yö laskeutuu ylhäältä, light: aamu nousee alhaalta
    try { document.startViewTransition(change).finished.then(done, done); }
    catch (e) { done(); if (!applied) apply(value); }
  }

  /* Nappi vaihtaa päivän ja yön välillä. Jos valinta on sama kuin laitteen asetus,
     oma valinta poistetaan ja sivu seuraa taas laitetta. */
  function toggle() {
    var next = theme() === 'dark' ? 'light' : 'dark';
    setTheme(next === osTheme() ? null : next);
  }

  function syncToggles() {
    var dark = theme() === 'dark';
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.hidden = false;                           // HTML:ssä piilotettu, jotta nappi ei näy ilman skriptiä
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
      b.title = dark ? T.toDay : T.toNight;
    });
  }

  /* Toisella välilehdellä tai toisella sivulla tehty valinta voimaan myös täällä
     (selaimen takaisin-painike palauttaa sivun muistista sellaisena kuin se jäi). */
  function fromStore() {
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    if (v !== 'light' && v !== 'dark') v = null;
    if (v) root.dataset.theme = v; else root.removeAttribute('data-theme');
    syncToggles();
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.theme-toggle')) toggle();
  });
  if (mqDark.addEventListener) mqDark.addEventListener('change', syncToggles);
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) fromStore(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { fromStore(); paintSky(); } });
  syncToggles();

  /* ---------- 2. Helsingin taivas ---------- */
  var LAT = 60.1699, LON = 24.9384, RISE = -0.833;

  /* Auringon korkeus asteina. Almanakan matalan tarkkuuden kaavat, virhe noin 0,01 astetta. */
  function sunAltitude(ms) {
    var rad = Math.PI / 180;
    var d = ms / 864e5 - 10957.5;                 // päiviä hetkestä J2000.0
    var g = (357.529 + 0.98560028 * d) * rad;
    var L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad;
    var e = (23.439 - 0.00000036 * d) * rad;
    var ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
    var dec = Math.asin(Math.sin(e) * Math.sin(L));
    var ha = ((18.697374558 + 24.06570982441908 * d) * 15 + LON) * rad - ra;
    return Math.asin(Math.sin(LAT * rad) * Math.sin(dec) + Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
  }

  /* Valokuvaajan jako: päivä yli 6°, kultainen hetki horisontista 6 asteeseen,
     sininen hetki horisontista −6 asteeseen, yö sen alla. */
  function phaseOf(alt) { return alt > 6 ? 'day' : alt > RISE ? 'golden' : alt > -6 ? 'blue' : 'night'; }
  function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  var clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Helsinki', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
  });
  function helsinki(ms) {
    var o = {};
    clock.formatToParts(new Date(ms)).forEach(function (p) { if (p.type !== 'literal') o[p.type] = +p.value; });
    return o;
  }
  function dayStart(ms) {                         // Helsingin vuorokauden alku
    var p = helsinki(ms), utc = Date.UTC(p.year, p.month - 1, p.day), q = helsinki(utc);
    return utc - q.hour * 36e5 - q.minute * 6e4;
  }
  function hhmm(ms) { var p = helsinki(ms + 3e4); return p.hour + T.sep + ('0' + p.minute).slice(-2); }

  function sunTimes(ms) {                         // nousu, lasku ja korkein kohta sille vuorokaudelle, johon ms kuuluu
    var t0 = dayStart(ms), prev = sunAltitude(t0), top = -90, out = { start: t0 };
    for (var i = 1; i <= 1440; i++) {
      var t = t0 + i * 6e4, a = sunAltitude(t);
      if (a > top) { top = a; out.noon = t; }
      if ((prev < RISE) !== (a < RISE)) out[a > prev ? 'rise' : 'set'] = t - 6e4 * (a - RISE) / (a - prev);
      prev = a;
    }
    return out;
  }

  function sunNote(ms) {                          // "aurinko laskee klo 15.14"
    var d = sunTimes(ms);
    if (d.rise && ms < d.rise) return T.rises + hhmm(d.rise);
    if (d.set && ms > d.set) { var n = sunTimes(d.start + 26 * 36e5); return n.rise ? T.rises + hhmm(n.rise) : ''; }
    if (d.set && ms > d.noon) return T.sets + hhmm(d.set);
    return d.rise ? T.rose + hhmm(d.rise) : '';
  }

  /* Taivaskerros heroon tekstin alle (videosivulla videon ja sen varjostuksen päälle).
     gt, bt = kultaisen ja sinisen hetken sävy · d, gg, bg = päivän, kultaisen ja sinisen
     hetken hehku · n = yön tummennus · f = yötilan häivytys heron alareunassa. */
  var hero = document.querySelector('.hero');
  if (hero) {
    var layer = document.createElement('div');
    layer.className = 'hs-sky';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<i class="gt"></i><i class="bt"></i><i class="d"></i><i class="gg"></i><i class="bg"></i><i class="n"></i><i class="f"></i>';
    hero.insertBefore(layer, hero.querySelector('.container'));
  }
  /* Taivasrivi alatunnisteeseen. */
  var foot = document.querySelector('.site-footer .container'), line = null;
  if (foot) { line = document.createElement('p'); line.className = 'sky-line'; foot.insertBefore(line, foot.firstChild); }

  function paintSky() {
    var ms = Date.now(), a = sunAltitude(ms), phase = phaseOf(a), s = root.style;
    root.dataset.sky = phase;
    s.setProperty('--sky-day', smooth(0, 10, a).toFixed(3));
    s.setProperty('--sky-golden', (smooth(-5, 1, a) * (1 - smooth(4, 12, a))).toFixed(3));
    s.setProperty('--sky-blue', (smooth(-12, -6, a) * (1 - smooth(-4, 0.5, a))).toFixed(3));
    s.setProperty('--sky-night', (1 - smooth(-10, -5, a)).toFixed(3));
    s.setProperty('--stars', (1 - smooth(-8, 1, a)).toFixed(3));
    if (line) {
      var note = sunNote(ms), b = document.createElement('b');
      b.textContent = T[phase];
      line.textContent = '';
      line.append(T.sky, b, note ? ' · ' + note : '');
    }
  }
  paintSky();
  setInterval(paintSky, 6e4);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paintSky(); });

  /* ---------- 3. Kuvien valo ---------- */
  function tone(d, x0, x1) {                      // sarakkeiden x0..x1 keskiväri: kylläisempänä, valoisuus rajattuna
    var r = 0, g = 0, b = 0, n = 0;
    for (var y = 0; y < 3; y++) for (var x = x0; x < x1; x++) { var i = (y * 8 + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    r /= n * 255; g /= n * 255; b /= n * 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, c = max - min, h = 0;
    var s = c === 0 ? 0 : c / (1 - Math.abs(2 * l - 1));
    if (c !== 0) h = max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
    return 'hsl(' + Math.round(h * 60) + ' ' + Math.round(Math.min(88, s * 135 + 6)) + '% ' + Math.round(Math.min(52, Math.max(34, l * 100))) + '%)';
  }
  function glow(img) {
    var card = img.closest('.card');
    if (!card) return;
    try {
      var c = document.createElement('canvas'); c.width = c.height = 8;
      var ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 8, 8);
      var d = ctx.getImageData(0, 5, 8, 3).data;  // kuvan alin kolmannes
      card.style.setProperty('--g1', tone(d, 0, 4));
      card.style.setProperty('--g2', tone(d, 2, 6));
      card.style.setProperty('--g3', tone(d, 4, 8));
    } catch (e) { /* kuvaa ei voi lukea (esim. vieras palvelin): kortti jää ilman hehkua */ }
  }
  document.querySelectorAll('.card-img img').forEach(function (img) {
    if (img.complete && img.naturalWidth) glow(img);
    else img.addEventListener('load', function () { glow(img); }, { once: true });
  });
})();
