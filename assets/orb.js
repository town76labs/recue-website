// Port of the ThinkingOrbs geometry (MIT, Haplo LLC / Jakub Antalik) for this mockup:
// regular (64 pt) presets of breathing, listening, solving, working, composing.
var PI = Math.PI;
function jsRound(x) { return Math.floor(x + 0.5); }
function hashD(a, b) { var h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); }
function fibDir(i, n) { var g = PI * (3 - Math.sqrt(5)); var y = 1 - (2 * (i + 0.5)) / n; var rad = Math.sqrt(1 - y * y); var a = i * g; return [rad * Math.cos(a), y, rad * Math.sin(a)]; }
function projector(yaw, tilt, cx, cy, scale) {
  var st = Math.sin(tilt), ct = Math.cos(tilt), sy = Math.sin(yaw), cyw = Math.cos(yaw);
  return function (x, y, z) {
    var x1 = x * cyw + z * sy, z1 = -x * sy + z * cyw;
    var y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
    return [cx + x1 * scale, cy - y1 * scale, z2];
  };
}
function finalize(dots, rMin) {
  var vis = [];
  for (var i = 0; i < dots.length; i++) { var d = dots[i]; if (d.a >= 0.02) { d.r = Math.max(rMin, d.r); d.i = i; vis.push(d); } }
  vis.sort(function (p, q) { return p.z !== q.z ? p.z - q.z : p.i - q.i; });
  return vis;
}
function ribbon(size, t, o) {
  var cx = size / 2, cy = size / 2, R = (size / 2) * 0.78, camTilt = 0.3;
  var pt = projector(t * 0.1 * o.spin, camTilt, cx, cy, 1);
  var rs = Math.pow(size / 300, 0.6);
  var dots = [], i, d, p, depth;
  for (i = 0; i < o.ghostN; i++) {
    d = fibDir(i, o.ghostN); p = pt(d[0] * R, d[1] * R, d[2] * R); depth = (p[2] / R + 1) / 2;
    dots.push({ x: p[0], y: p[1], z: p[2], r: 0.8 * rs, white: 0.78, a: 0.1 + 0.22 * depth });
  }
  var ya = t * 0.24 * o.spin;
  var ta = o.faceOn ? -camTilt : 0.55 + 0.3 * Math.sin(t * 0.18) * o.spin;
  var ux = Math.cos(ya), uy = 0, uz = Math.sin(ya);
  var vx = -uz * Math.sin(ta), vy = Math.cos(ta), vz = ux * Math.sin(ta);
  var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  var wobAmp = 0.23 * o.wobMul;
  var baseR = o.faceOn ? R / (1 + 0.85 * wobAmp) : R;
  var lanes = Math.max(1, jsRound(o.lanes * o.bandMul)), mid = (lanes - 1) / 2;
  for (var w = 0; w < lanes; w++) {
    var laneOff = (w - mid) * 0.075, edge = Math.abs(w - mid) / Math.max(1, mid);
    for (var k = 0; k < o.segs; k++) {
      var a = (k / o.segs) * 2 * PI;
      var wob = (0.16 * Math.sin(a * 3 - t * 1.7 + w * 0.22) + 0.07 * Math.sin(a * 5 + t * 1.1)) * o.wobMul;
      var radial = o.faceOn ? 1 + wob : 1, off = o.faceOn ? laneOff : laneOff + wob;
      var x = ux * Math.cos(a) + vx * Math.sin(a) + nx * off;
      var y = uy * Math.cos(a) + vy * Math.sin(a) + ny * off;
      var z = uz * Math.cos(a) + vz * Math.sin(a) + nz * off;
      var l = Math.sqrt(x * x + y * y + z * z), rr = baseR * radial;
      p = pt((x / l) * rr, (y / l) * rr, (z / l) * rr); depth = (p[2] / R + 1) / 2;
      dots.push({ x: p[0], y: p[1], z: p[2], r: (o.rBase + o.rDepth * depth) * (1 - 0.25 * edge) * rs, white: 0.52 - 0.44 * depth + 0.18 * edge, a: 0.4 + 0.6 * depth });
    }
  }
  return finalize(dots, 0.3);
}
function wave(size, t) {
  var rings = 9, lonDensity = 23, rBase = 0.6, rDepth = 1.7;
  var cx = size / 2, cy = size / 2, R = (size / 2) * 0.874;
  var pt = projector(t * 0.18, 0.38, cx, cy, 1), rs = Math.pow(size / 300, 0.6), dots = [];
  for (var ri = 0; ri <= rings; ri++) {
    var lat = -PI / 2 + (ri / rings) * PI, cosLat = Math.cos(lat), sinLat = Math.sin(lat);
    var w = 0.62 * Math.sin(t * 2.1 - ri * 0.52) + 0.38 * Math.sin(t * 1.27 + ri * 0.83);
    var rr = R * (0.88 + 0.105 * w), lonCount = Math.max(1, jsRound(Math.abs(cosLat) * lonDensity));
    for (var lj = 0; lj < lonCount; lj++) {
      var lon = (lj / lonCount) * 2 * PI;
      var p = pt(cosLat * Math.cos(lon) * rr, sinLat * rr, cosLat * Math.sin(lon) * rr);
      var depth = (p[2] / R + 1) / 2, crest = Math.max(0, w);
      dots.push({ x: p[0], y: p[1], z: p[2], r: (rBase + rDepth * depth) * (1 + 0.4 * crest) * rs, white: 0.66 - 0.56 * depth - 0.1 * crest, a: 1 });
    }
  }
  return finalize(dots, 0.3);
}
function rubik(size, t) {
  var latRings = 9, lonDensity = 24, moveCount = 14, rBase = 0.63, rDepth = 1.785, rActive = 0.315, inkFar = 0.62, inkSpan = 0.54;
  var cx = size / 2, cy = size / 2, R = (size / 2) * 0.82;
  var pt = projector(t * 0.55, 0.35 + 0.1 * Math.sin(t * 0.9), cx, cy, R), rs = Math.pow(size / 300, 0.6);
  var moves = [], i;
  for (i = 0; i < moveCount; i++) {
    var lo = -1 + 0.5 * Math.min(3, Math.floor(hashD(i, 5.9) * 4));
    moves.push({ axis: Math.min(2, Math.floor(hashD(i, 2.3) * 3)), lo: lo, hi: lo + 0.5, ang: ((hashD(i, 7.7) < 0.5 ? 1 : -1) * PI) / 2 });
  }
  var slotDur = 0.42, rest = 1.2, cyc = 2 * moveCount * slotDur + rest, tc = t % cyc; if (tc < 0) tc += cyc;
  var amount = [], active = -1; for (i = 0; i < moveCount; i++) amount.push(0);
  if (tc < 2 * moveCount * slotDur) {
    var slot = Math.floor(tc / slotDur), pp = (tc - slot * slotDur) / slotDur, cl = Math.min(1, pp / 0.7), ep = 1 - Math.pow(1 - cl, 3);
    if (slot < moveCount) { for (i = 0; i < slot; i++) amount[i] = 1; amount[slot] = ep; active = slot; }
    else { var u = 2 * moveCount - 1 - slot; for (i = 0; i < u; i++) amount[i] = 1; amount[u] = 1 - ep; active = u; }
  }
  var dots = [];
  for (var li = 0; li <= latRings; li++) {
    var lat = -PI / 2 + (li / latRings) * PI, cosLat = Math.cos(lat), sinLat = Math.sin(lat);
    var lonCount = Math.max(1, jsRound(Math.abs(cosLat) * lonDensity));
    for (var lj = 0; lj < lonCount; lj++) {
      var lon = (lj / lonCount) * 2 * PI, x = cosLat * Math.cos(lon), y = sinLat, z = cosLat * Math.sin(lon), inAct = false;
      for (i = 0; i < moveCount; i++) {
        if (amount[i] <= 0) continue;
        var mv = moves[i], coord = mv.axis === 0 ? x : mv.axis === 1 ? y : z;
        if (coord < mv.lo || coord >= mv.hi) continue;
        if (i === active) inAct = true;
        var a = mv.ang * amount[i], ca = Math.cos(a), sa = Math.sin(a), n2;
        if (mv.axis === 0) { n2 = y * ca - z * sa; z = y * sa + z * ca; y = n2; }
        else if (mv.axis === 1) { n2 = x * ca + z * sa; z = -x * sa + z * ca; x = n2; }
        else { n2 = x * ca - y * sa; y = x * sa + y * ca; x = n2; }
      }
      var p = pt(x, y, z), depth = (p[2] + 1) / 2;
      dots.push({ x: p[0], y: p[1], z: p[2], r: (rBase + rDepth * depth + (inAct ? rActive : 0)) * rs, white: inkFar - inkSpan * depth - (inAct ? 0.14 : 0), a: 1 });
    }
  }
  return finalize(dots, 0.3);
}
function orbits(size, t) {
  var cx = size / 2, cy = size / 2, R = (size / 2) * 0.82;
  var pt = projector(t * 0.12, 0.3, cx, cy, 1), rs = Math.pow(size / 300, 0.6), dots = [];
  for (var orb = 0; orb < 12; orb++) {
    var h1 = hashD(orb, 1.7), h2 = hashD(orb, 5.2), h3 = hashD(orb, 8.9);
    var ro = R * (0.45 + 0.52 * h1), th = h1 * 2 * PI, phi = Math.acos(2 * h2 - 1);
    var nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
    var ux = -ny, uy = nx, uz = 0, ul = Math.max(1e-6, Math.sqrt(ux * ux + uy * uy)); ux /= ul; uy /= ul;
    var vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    var speed = (0.25 + 0.55 * h3) * (h3 > 0.5 ? 1 : -1), a, p, depth;
    for (var k = 0; k < 40; k++) {
      a = (k / 40) * 2 * PI;
      p = pt((ux * Math.cos(a) + vx * Math.sin(a)) * ro, (uy * Math.cos(a) + vy * Math.sin(a)) * ro, (uz * Math.cos(a) + vz * Math.sin(a)) * ro);
      depth = (p[2] / ro + 1) / 2;
      dots.push({ x: p[0], y: p[1], z: p[2], r: 0.9 * rs, white: 0.72, a: 0.5 * (0.4 + 0.6 * depth) });
    }
    for (var m = 0; m < 3; m++) {
      a = t * speed + (m / 3) * 2 * PI + h2 * 6;
      p = pt((ux * Math.cos(a) + vx * Math.sin(a)) * ro, (uy * Math.cos(a) + vy * Math.sin(a)) * ro, (uz * Math.cos(a) + vz * Math.sin(a)) * ro);
      depth = (p[2] / ro + 1) / 2;
      dots.push({ x: p[0], y: p[1], z: p[2], r: (1.2 + 1.6 * depth) * rs, white: 0.3 - 0.22 * depth, a: 1 });
    }
  }
  return finalize(dots, 0.3);
}
// design name -> frame at `sec` seconds on the orb clock (tuned speeds from OrbPresets, regular size)
function orbFrame(design, sec) {
  if (design === 'breathing') return ribbon(64, sec * 3.24, { lanes: 3, segs: 44, ghostN: 0, faceOn: true, spin: 0, bandMul: 3.627, wobMul: 0.368, rBase: 1.1 * 0.956, rDepth: 1.7 * 0.956 });
  if (design === 'composing') return ribbon(64, sec * 2.34, { lanes: 3, segs: 44, ghostN: 38, faceOn: false, spin: 0, bandMul: 3.9, wobMul: 1, rBase: 1.1 * 0.85, rDepth: 1.7 * 0.85 });
  if (design === 'listening') return wave(64, sec * 4.388);
  if (design === 'working') return orbits(64, sec * 1.885);
  return rubik(64, sec * 1.82);
}
function parseInk(s) {
  var m; s = String(s).replace(/\s+/g, '');
  if ((m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(s))) return [parseInt(m[1] + m[1], 16), parseInt(m[2] + m[2], 16), parseInt(m[3] + m[3], 16)];
  if ((m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(s))) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
  if ((m = /^rgba?\(([\d.]+),([\d.]+),([\d.]+)/i.exec(s))) return [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])];
  return null;
}
function paintOrb(canvas, design, sec, dark, tint, mono) {
  // tint: none (or the `mono` ink) = the library's own grayscale; one colour = that ink; 'a,b,c' = inks swept around the ring
  var ctx = canvas.getContext('2d'), k = canvas.width / 64, dots = orbFrame(design, sec);
  var far = dark ? 0 : 255, stops = [], i, c;
  var list = tint ? String(tint).split(/,(?![^()]*\))/) : [];
  for (i = 0; i < list.length; i++) { c = parseInk(list[i]); if (!c) { stops = []; break; } stops.push(c); }
  var base = mono ? parseInk(mono) : null;
  if (stops.length === 1 && base && stops[0][0] === base[0] && stops[0][1] === base[1] && stops[0][2] === base[2]) stops = [];
  var tinted = stops.length > 0;
  if (!tinted) stops = [dark ? [255, 255, 255] : [0, 0, 0]];
  // a tinted orb keeps the library's relative shading, re-based so its strongest dots are the pure ink at full opacity
  var w0 = 0, a1 = 1;
  if (tinted) { w0 = 1; a1 = 0; for (i = 0; i < dots.length; i++) { w0 = Math.min(w0, dots[i].white); a1 = Math.max(a1, dots[i].a); } }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(k, 0, 0, k, 0, 0);
  for (i = 0; i < dots.length; i++) {
    var d = dots[i], w = Math.min(1, Math.max(0, d.white - w0));
    c = stops[0];
    if (stops.length > 1) {
      var u = (Math.atan2(d.y - 32, d.x - 32) / (2 * PI) + 1.25) % 1 * stops.length, j = Math.floor(u) % stops.length, f = u - Math.floor(u), a = stops[j], b = stops[(j + 1) % stops.length];
      c = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    }
    ctx.globalAlpha = Math.min(1, d.a / a1);
    ctx.fillStyle = 'rgb(' + Math.round(c[0] + (far - c[0]) * w) + ',' + Math.round(c[1] + (far - c[1]) * w) + ',' + Math.round(c[2] + (far - c[2]) * w) + ')';
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 2 * PI); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
