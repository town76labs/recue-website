/* Recue landing page: the hero's loop (idle, listening, thinking, the result), the red waveform and the orbs.
   Needs orb.js (window.paintOrb) and window.RECUE_HERO = { words, word, labels: [idle, listening, thinking, result] }. */
(function () {
  'use strict';
  var cfg = window.RECUE_HERO;
  if (!cfg) return;
  var T = { listen: 800, word: cfg.word, think: 7300, result: 8200, card1: 8500, card2: 8900, loop: 13000 };
  var words = cfg.words.split(' ');
  var $ = function (id) { return document.getElementById(id); };
  var orb = $('orb'), orbWidget = $('orb-widget'), orbEnd = $('orb-end'), waveEl = $('wave');
  var label = $('hero-label'), head = $('hero-head'), tail = $('hero-tail'), card1 = $('card1'), card2 = $('card2');

  // The recording: Recue's level meter while someone speaks, RATE bars a second. Speech rises and falls by syllable:
  // a quick rise and a slower fall, the stressed syllable of a word louder; inside a phrase the level dips but never
  // dies, between phrases there is a real pause; a fine flutter on top.
  var hash = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  var RATE = 44, syl = [], phrases = [], at = 0.1, k = 0, from = at;
  while (at < 8) {
    var count = 1 + Math.floor(hash(k * 2.3 + 1) * 2.7), stress = Math.floor(hash(k * 4.1 + 2) * count), d = 0;
    for (var j = 0; j < count; j++) {
      d = 0.09 + 0.25 * Math.pow(hash(k * 7.7 + j * 3.3 + 5), 1.6);
      syl.push({ a: at, d: d, skew: 0.45 + 0.5 * hash(k * 3.9 + j * 1.1 + 11),
        p: j === stress ? 0.62 + 0.38 * hash(k * 1.3 + j + 6) : 0.22 + 0.36 * hash(k * 6.1 + j + 7) });
      at += d * 0.8;
    }
    at += d * 0.2;
    if (hash(k * 9.9 + 8) < 0.2) { phrases.push({ a: from, b: at }); at += 0.26 + 0.22 * hash(k * 1.7 + 9); from = at; }
    else at += 0.05 * hash(k * 5.3 + 10);
    k++;
  }
  phrases.push({ a: from, b: at });
  var samples = [];
  for (var n = 0; n < 8 * RATE; n++) {
    var time = n / RATE, e = 0, floor = 0;
    for (var i = 0; i < syl.length; i++) {
      var u = (time - syl[i].a) / syl[i].d;
      if (u > 0 && u < 1) e = Math.max(e, syl[i].p * Math.pow(Math.sin(Math.PI * Math.pow(u, syl[i].skew)), 1.2));
    }
    for (var q = 0; q < phrases.length; q++) {
      var edge = Math.min(time - phrases[q].a, phrases[q].b - time) / 0.07;
      if (edge > 0) floor = Math.max(floor, 0.11 * Math.min(1, edge));
    }
    var flutter = 0.8 + 0.2 * (0.5 + 0.5 * Math.sin(time * 82 + 1.6 * Math.sin(time * 19)));
    var level = Math.max(e * flutter, floor * (0.7 + 0.6 * hash(n * 2.71 + 3))) * (0.9 + 0.2 * hash(n * 1.37 + 0.5));
    samples.push(Math.min(1, Math.pow(level, 0.85)));
  }

  // The red waveform, as a voice recorder draws it: the newest sound enters on the right and the recording slides
  // left; silence is a row of dots; it stops when Recue stops listening.
  function wave(t) {
    if (!waveEl) return;
    var cw = waveEl.clientWidth, ch = waveEl.clientHeight;
    if (!cw || !ch) return;
    if (waveEl.width !== cw * 2 || waveEl.height !== ch * 2) { waveEl.width = cw * 2; waveEl.height = ch * 2; }
    var ctx = waveEl.getContext('2d'), W = waveEl.width, H = waveEl.height;
    var narrow = cw < 520, bw = narrow ? 6 : 8, step = narrow ? 12 : 16;
    var p = Math.max(0, Math.min(T.think - T.listen, t - T.listen)) / 1000 * RATE;
    var out = Math.max(0, Math.min(1, (t - (T.loop - 600)) / 450));
    var keep = 1 - out * out * (3 - 2 * out);
    var newest = Math.floor(p), slots = Math.ceil(W / step) + 2;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#E5484D';
    ctx.lineWidth = bw;
    ctx.lineCap = 'round';
    ctx.globalAlpha = t >= T.result ? 0.72 : 1;
    for (var m = newest; m > newest - slots; m--) {
      var x = W + step / 2 - (p - m) * step;
      var lv = m >= 0 ? (samples[m] || 0) : 0;
      var grow = Math.max(0, Math.min(1, (p - m) / 1.4));
      var h = Math.max(0.01, lv * grow * keep * (H - bw));
      ctx.beginPath();
      ctx.moveTo(x, (H - h) / 2);
      ctx.lineTo(x, (H + h) / 2);
      ctx.stroke();
    }
  }

  var shown = {};
  function set(el, key, value, apply) { if (el && shown[key] !== value) { shown[key] = value; apply(el, value); } }
  var text = function (el, v) { el.textContent = v; };
  var card = function (el, on) { el.style.opacity = on ? '1' : '0'; el.style.transform = on ? 'translateY(0px)' : 'translateY(16px)'; };

  function texts(t) {
    var listening = t >= T.listen && t < T.think, after = t >= T.think;
    var n = Math.max(0, Math.min(words.length, Math.floor((t - T.listen) / T.word) + 1)), cut = Math.max(0, n - 3);
    set(label, 'label', t < T.listen ? cfg.labels[0] : (listening ? cfg.labels[1] : (t < T.result ? cfg.labels[2] : cfg.labels[3])), text);
    set(head, 'head', after ? '“' + words.join(' ') + '”' : words.slice(0, cut).join(' '), text);
    set(tail, 'tail', after ? '' : words.slice(cut, n).join(' '), text);
    set(card1, 'c1', t >= T.card1, card);
    set(card2, 'c2', t >= T.card2, card);
  }

  // Draw only what can be seen.
  var visible = { hero: true, widget: true, end: true };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.getAttribute('data-orb-area')] = en.isIntersecting; });
    }, { rootMargin: '120px' });
    [['hero', orb], ['widget', orbWidget], ['end', orbEnd]].forEach(function (pair) {
      if (pair[1]) { pair[1].setAttribute('data-orb-area', pair[0]); io.observe(pair[1]); }
    });
  }

  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var t0 = performance.now(), start = Date.now(), widgetDrawn = false;
  function frame() {
    var t = still ? 10000 : (Date.now() - start) % T.loop;
    var P = window.paintOrb;
    if (visible.hero) { texts(t); wave(t); }
    if (typeof P === 'function') {
      var sec = still ? 2.0 : (performance.now() - t0) / 1000;
      var design = (t >= T.listen && t < T.think) ? 'listening' : ((t >= T.think && t < T.result) ? 'solving' : 'composing');
      if (orb && visible.hero) P(orb, design, sec, true);
      if (orbWidget && !widgetDrawn) { P(orbWidget, 'composing', 2.0, true); widgetDrawn = true; } // a widget's orb is one still frame
      if (orbEnd && visible.end) P(orbEnd, 'composing', sec, true);
    }
    if (!still) requestAnimationFrame(frame);
  }
  if (still) { texts(10000); }
  requestAnimationFrame(frame);
  if (still) window.addEventListener('resize', function () { wave(10000); });
})();
