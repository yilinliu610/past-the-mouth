(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (x) => x * x * (3 - 2 * x);
  const ease = (cur, tgt, dt, rate) => cur + (tgt - cur) * (1 - Math.exp(-dt * rate));
  const hashI = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const notes = [...document.querySelectorAll('#notelist li')];
  document.querySelectorAll('a.fn').forEach((a) => {
    a.href = '#'; a.setAttribute('role', 'button'); a.setAttribute('aria-label', 'Note ' + a.dataset.n);
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const id = 'fnbox-' + a.dataset.n, open = document.getElementById(id);
      if (open) { open.remove(); a.classList.remove('open'); return; }
      const li = notes[a.dataset.n - 1], box = document.createElement('span');
      box.className = 'fnbox' + (li.classList.contains('todo') ? ' todo' : '');
      box.id = id; box.innerHTML = a.dataset.n + '. ' + li.innerHTML;
      a.closest('p').after(box); a.classList.add('open');
    });
  });

  const SPECIES = {
    LB: { name: 'L. delbrueckii subsp. bulgaricus', short: 'L. bulgaricus', type: 0, kim: false },
    ST: { name: 'Streptococcus thermophilus', short: 'S. thermophilus', type: 1, kim: false },
    LM: { name: 'Leuconostoc mesenteroides', short: 'Leuconostoc', type: 1, kim: true },
    LP: { name: 'Lactiplantibacillus plantarum', short: 'L. plantarum', type: 0, kim: true },
  };
  const R = (a, b) => a + Math.random() * (b - a);
  const orgs = [];
  const plan = [...Array(18).fill('LB'), ...Array(14).fill('ST'), ...Array(12).fill('LM'), ...Array(9).fill('LP')];
  plan.forEach((sp, i) => {
    const s = SPECIES[sp];
    const r = Math.sqrt(Math.random()) * .82, th = Math.random() * Math.PI * 2;
    const o = {
      i, sp, s, kim: s.kim,
      x: Math.cos(th) * r, y: Math.sin(th) * r, z: Math.random(),
      a: Math.random() * Math.PI, va: R(-.08, .08), vx: 0, vy: 0,
      len: s.type === 0 ? (sp === 'LB' ? R(.07, .13) : R(.035, .055)) : 0,
      rad: sp === 'LB' ? .016 : sp === 'LP' ? .022 : .019,
      beads: sp === 'ST' ? Math.floor(R(3, 8)) : sp === 'LM' ? 2 : 1,
      id: '', order: Math.random(),
    };
    orgs.push(o);
  });
  let nY = 0, nK = 0;
  orgs.forEach((o) => {
    o.id = o.kim ? `K-${o.sp}.${String(++nK).padStart(2, '0')}` : `${o.sp}-041.${String(++nY).padStart(2, '0')}`;
  });
  [false, true].forEach((k) => {
    const g = orgs.filter((o) => o.kim === k).sort((a, b) => a.order - b.order);
    g.forEach((o, j) => { o.rank = (j + .5) / g.length; });
  });
  const SLIDES = [
    { key: 'A', name: 'Yogurt', field: 'yogurt · batch 41', card: { tag: 'Slide A', id: 'YOGURT · BATCH 41', rows: [['mount', 'wet, under coverslip'], ['image', 'pattern extraction, 2023'], ['culture', 'starter, back-slopped'], ['state', 'living']] } },
    { key: 'B', name: 'Kimchi', field: 'kimchi · no starter', card: { tag: 'Slide B', id: 'KIMCHI · NO STARTER', rows: [['mount', 'cabbage tissue, stained'], ['image', 'micrograph, 2023'], ['culture', 'none added'], ['state', 'living']] } },
  ];

  function recordOf(o, decay) {
    const rows = o.kim ? [
      ['organism', o.s.name],
      ['source', 'cabbage, garlic'],
      ['timing', 'unrecorded'],
    ] : [
      ['organism', o.s.name],
      ['source', 'starter, batch 41'],
      ['origin', 'Lao Beijing yogurt'],
      ['chosen by', 'father'],
    ];
    if (decay <= 0) return rows;
    return rows.map(([k, v], r) => [k, k === 'organism' ? v : erode(v, decay, r * 31 + o.i)]);
  }
  function erode(v, p, seed) {
    if (p >= .999) return '—';
    return [...v].map((ch, i) => (ch !== ' ' && hashI(i + seed * 7) < p * 1.1 ? '░' : ch)).join('');
  }

  const card = $('#card'), cardTag = $('#card-tag'), cardId = $('#card-id'), cardBody = $('#card-body');
  const SECTION_CARDS = {
    record:    { tag: 'Record', id: 'FOOTAGE_2023', rows: [['format', 'video, phone'], ['shows', 'making process of home-made kimchi'], ['how long', '13:41']] },
  };
  let cardKey = '';
  function setCard(key, tag, id, rows) {
    const k = key + '|' + rows.map((r) => r[1]).join('|');
    if (k === cardKey) return; cardKey = k;
    cardTag.textContent = tag; cardId.textContent = id;
    cardBody.innerHTML = '';
    rows.forEach(([a, b]) => {
      const dt = document.createElement('dt'); dt.textContent = a;
      const dd = document.createElement('dd'); dd.textContent = b;
      if (b === 'NULL' || b === 'unrecorded' || b === '—' || b.includes('░') || b === 'batch 1 not kept') dd.classList.add('null');
      cardBody.append(dt, dd);
    });
  }

  const intro = $('#intro'), stmts = [...document.querySelectorAll('.stmt')];
  const sections = [...document.querySelectorAll('.essay section')];
  const essay = $('#essay');
  const SECT = {
    record:    { y: 'footage',  k: 'footage',      stage: 1, light: 1, fixed: 1, orgs: 0, open: 0, focus: .5 },
    starter:   { y: 'pattern8', k: 'kimchi-02835', stage: 1, orgs: 1, open: 0, focus: .35 },
    retention: { y: 'pattern3', k: 'kimchi-02841', stage: 1, orgs: 1, open: 0, focus: .7 },
    body:      { y: 'pattern9', k: 'kimchi-02837', stage: 'melt', orgs: 1, open: 'melt', focus: .5 },
    labour:    { y: 'pattern2', k: 'pattern2', stage: 0, fixed: 1, scan: 1, orgs: 0, open: 1, focus: .5 },
    end:       { y: 'pattern7', k: 'kimchi-02835', stage: 0, orgs: 0, open: 1, dim: 1, fixed: 1, focus: .5 },
    notes:     { y: 'pattern7', k: 'kimchi-02835', stage: 0, orgs: 0, open: 1, dim: 1, fixed: 1, focus: .5 },
  };
  const T = {};
  const SCANS = ['afm-1', 'afm-2', 'afm-3', 'afm-4'];
  function readScroll() {
    const vh = innerHeight;
    const ir = intro.getBoundingClientRect();
    T.layout = 'hero'; T.light = 0; T.fixed = 0; T.scan = 0; T.dim = 0;
    if (ir.top > vh * .5) {
      Object.assign(T, { key: 'hero', y: 'pattern1', k: 'kimchi-02837', stage: 0, orgs: 1, open: 0, decay: 0, idx: 0, focus: .5 + .2 * Math.sin(now * .0003) });
      stmts.forEach((s) => s.classList.remove('on'));
      return;
    }
    if (ir.bottom > vh * .55) {
      const p = clamp(-ir.top / (ir.height - vh));
      Object.assign(T, { key: 'intro', y: 'pattern1', k: 'kimchi-02837', orgs: 1, open: 0, decay: 0 });
      T.stage = smooth(clamp((p - .1) / .55));
      T.idx = clamp((p - .05) / .7);
      T.focus = .3 + p * .4;
      let on = -1; stmts.forEach((s, i) => { if (p >= +s.dataset.at) on = i; });
      if (p > .985) on = -1;
      stmts.forEach((s, i) => s.classList.toggle('on', i === on));
      return;
    }
    stmts.forEach((s) => s.classList.remove('on'));
    T.layout = 'essay';
    let sec = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top < vh * .55) sec = s;
    const k = sec.dataset.k, c = SECT[k];
    T.key = k; T.y = c.y; T.k = c.k; T.orgs = c.orgs; T.focus = c.focus; T.light = c.light || 0; T.fixed = c.fixed || 0; T.scan = c.scan || 0; T.dim = c.dim || 0;
    if (c.scan) {
      const r = sec.getBoundingClientRect();
      const p = clamp((vh * .62 - r.top) / (r.height * .92));
      const n = SCANS.length, f = p * n;
      T.scanI = Math.min(n - 1, Math.floor(f));
      T.scanPos = T.scanI === n - 1 && p >= 1 ? 1 : clamp((f - T.scanI) * 1.18);
    }
    const idx = sections.indexOf(sec);
    if (c.stage === 'melt') {
      const r = sec.getBoundingClientRect();
      const p = clamp((vh * .55 - r.top) / (r.height * .75));
      T.melt = p;
      T.stage = 1 - smooth(p);
      T.open = smooth(clamp((p - .15) / .7));
      T.decay = p;
    } else {
      T.melt = idx > 3 ? 1 : 0;
      T.stage = c.stage; T.open = c.open; T.decay = idx > 3 ? 1 : 0;
    }
    T.idx = 1;
  }

  const ptr = { x: innerWidth * .6, y: innerHeight * .5, nx: 0, ny: 0, in: false };
  let hover = null, pinned = null;

  const PI = Math.PI;
  const BASE = PI / 4;
  const dial = { v: 0, t: 0, drag: false, last: 0, moved: 0, ring: null };
  const slideOf = (a) => ((Math.round(a / PI) % 2) + 2) % 2;
  function goSlide(s) {
    if (slideOf(dial.t) === s) return;
    dial.t = (Math.round(dial.t / PI) + 1) * PI;
    pinned = null;
  }
  const ringHit = (x, y) => {
    const g = dial.ring; if (!g || !g.on) return false;
    const d = Math.hypot(x - g.cx, y - g.cy);
    return d > g.r + 24 && d < g.r + 62;
  };
  const angAt = (x, y) => Math.atan2(y - dial.ring.cy, x - dial.ring.cx);
  addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !ringHit(e.clientX, e.clientY) || e.target.closest('a,button,.card,nav,.essay,.hud')) return;
    e.preventDefault();
    document.body.style.userSelect = 'none';
    dial.drag = true; dial.moved = 0; dial.last = angAt(e.clientX, e.clientY);
  });
  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true;
    if (!dial.drag) return;
    const a = angAt(e.clientX, e.clientY);
    let d = a - dial.last; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI;
    dial.last = a; dial.t += d; dial.v = dial.t; dial.moved += Math.abs(d);
  });
  addEventListener('pointerup', (e) => {
    if (!dial.drag) return;
    dial.drag = false;
    document.body.style.userSelect = '';
    if (dial.moved < .02) {
      const g = dial.ring, a = angAt(e.clientX, e.clientY);
      const dA = Math.abs(Math.atan2(Math.sin(a - g.aA), Math.cos(a - g.aA)));
      goSlide(dA < PI / 2 ? 0 : 1);
    } else {
      dial.t = Math.round(dial.t / PI) * PI;
    }
  });
  document.addEventListener('pointerleave', () => { ptr.in = false; });
  document.addEventListener('selectstart', (e) => { if (dial.drag) e.preventDefault(); });
  addEventListener('click', (e) => {
    const b = e.target.closest('[data-slide]');
    if (b) { e.preventDefault(); goSlide(+b.dataset.slide); return; }
    if (e.target.closest('a,button,.card,nav,.essay,.hud') || dial.moved > .02 || ringHit(e.clientX, e.clientY)) return;
    pinned = hover && hover !== pinned ? hover : null;
  });
  addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea')) return;
    if (e.key === 'a' || e.key === 'A') goSlide(0);
    if (e.key === 'b' || e.key === 'B') goSlide(1);
  });

  const drift = document.createElement('div');
  drift.className = 'drift';
  document.body.insertBefore(drift, document.querySelector('main'));
  const FRAGS = [
    { src: 'frag-IMG_0404', crop: [.1, .36, .9, .58], at: [.42, .36], size: .4, z: .8, paras: [0, 4], inv: 1 },
    { src: 'frag-IMG_0406', crop: [.0, .26, .78, .54], at: [.78, .68], size: .26, z: .35, paras: [0], inv: 1 },
    { src: 'frag-IMG_2554', crop: [.2, .04, .6, .92], at: [.2, .74], size: .26, z: .55, paras: [0, 3] },
    { src: 'pattern1', crop: [.1, .1, .6, .6], at: [.3, .3], size: .3, z: .45, paras: [1] },
    { src: 'kimchi-02837', crop: [.2, .2, .6, .6], at: [.72, .58], size: .32, z: .7, paras: [1] },
    { src: 'frag-IMG_0393', crop: [.1, .15, .8, .6], at: [.5, .8], size: .22, z: .25, paras: [1, 2] },
    { src: 'pattern8', crop: [.15, .2, .6, .55], at: [.26, .62], size: .3, z: .6, paras: [2] },
    { src: 'afm-3', crop: [.1, .1, .7, .7], at: [.7, .3], size: .28, z: .4, paras: [2] },
    { src: 'frag-IMG_0395', crop: [.05, .1, .9, .8], at: [.8, .78], size: .2, z: .3, paras: [2] },
    { src: 'frag-IMG_2552', crop: [.3, .04, .58, .92], at: [.66, .36], size: .3, z: .75, paras: [3] },
    { src: 'frag-IMG_2546', crop: [.05, .48, .9, .34], at: [.3, .5], size: .2, z: .4, paras: [3] },
    { src: 'frag-IMG_0417', crop: [.1, .15, .8, .6], at: [.55, .8], size: .22, z: .3, paras: [3] },
  ];
  function stipple(img, crop, outW, seed, inv) {
    const [cx, cy, cw, ch] = crop;
    const sw = img.naturalWidth * cw, sh = img.naturalHeight * ch;
    const outH = Math.round(outW * sh / sw);
    const c = document.createElement('canvas'); c.width = outW; c.height = outH;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, img.naturalWidth * cx, img.naturalHeight * cy, sw, sh, 0, 0, outW, outH);
    const d = x.getImageData(0, 0, outW, outH), px = d.data;
    const L = new Float32Array(outW * outH);
    let lo = 1, hi = 0;
    for (let i = 0; i < L.length; i++) {
      let v = (px[i * 4] * .3 + px[i * 4 + 1] * .55 + px[i * 4 + 2] * .15) / 255;
      if (inv) v = 1 - v;
      L[i] = v; if (v < lo) lo = v; if (v > hi) hi = v;
    }
    const span = Math.max(.05, hi - lo);
    const nz = (u, v) => Math.sin(u * 7.1 + seed) * .5 + Math.sin(v * 6.3 - seed * 1.7) * .5 + Math.sin((u - v) * 13.7 + seed * 3.1) * .3;
    for (let j = 0; j < outH; j++) for (let i = 0; i < outW; i++) {
      const u = (i / outW - .5) * 2, v = (j / outH - .5) * 2;
      const r = Math.pow(Math.pow(Math.abs(u), 3.2) + Math.pow(Math.abs(v), 3.2), 1 / 3.2) + nz(u, v) * .07;
      const edge = Math.min(1, Math.max(0, (1 - r) / .22));
      const k = j * outW + i;
      L[k] = Math.pow((L[k] - lo) / span, 1.25) * edge;
    }
    for (let j = 0; j < outH; j++) for (let i = 0; i < outW; i++) {
      const k = j * outW + i, old = L[k], nw = old > .5 ? 1 : 0, e = old - nw;
      L[k] = nw;
      if (i + 1 < outW) L[k + 1] += e * 7 / 16;
      if (j + 1 < outH) { if (i > 0) L[k + outW - 1] += e * 3 / 16; L[k + outW] += e * 5 / 16; if (i + 1 < outW) L[k + outW + 1] += e / 16; }
    }
    for (let k = 0; k < L.length; k++) { px[k * 4] = 236; px[k * 4 + 1] = 235; px[k * 4 + 2] = 230; px[k * 4 + 3] = L[k] > .5 ? 255 : 0; }
    x.putImageData(d, 0, 0);
    return c.toDataURL('image/png');
  }
  FRAGS.forEach((f, n) => {
    f.el = document.createElement('img');
    f.el.alt = ''; f.el.decoding = 'async';
    drift.appendChild(f.el);
    f.o = 0; f.focus = 0; f.phase = n * 2.39; f.speed = .22 + (n % 5) * .035;
    const im = new Image();
    im.onload = () => { f.el.src = stipple(im, f.crop, 300, n + 1, f.inv); f.ready = true; };
    im.src = 'assets/' + f.src + '.jpg';
  });
  const endSec = document.querySelector('[data-k="end"]');
  const endParas = [...endSec.querySelectorAll('p')];
  let dPrev = performance.now(), dT = 0, holding = null;
  function driftFrame(ts) {
    const dt = Math.min(.05, (ts - dPrev) / 1000); dPrev = ts; dT += dt;
    const active = T.key === 'end';
    drift.style.opacity = active || T.key === 'notes' ? 1 : 0;
    let para = -1;
    if (active) endParas.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .6) para = i; });
    const lastLine = para === endParas.length - 1;
    const left = innerWidth <= 860 ? 0 : essay.getBoundingClientRect().right;
    const W = innerWidth - left, H = innerHeight;
    const mx = ptr.in ? (ptr.x / innerWidth - .5) : 0, my = ptr.in ? (ptr.y / innerHeight - .5) : 0;
    holding = null;
    if (active && ptr.in && ptr.x > left) {
      let best = 0;
      FRAGS.forEach((f) => {
        if (f.o < .25 || !f.box) return;
        const b = f.box;
        if (ptr.x > b.l && ptr.x < b.r && ptr.y > b.t && ptr.y < b.b && f.z >= best) { best = f.z; holding = f; }
      });
    }
    FRAGS.forEach((f) => {
      const gate = active && f.paras.includes(lastLine ? 4 : Math.min(para, 3)) ? 1 : 0;
      const breath = lastLine ? .55 : Math.max(0, Math.min(1, .5 + Math.sin(dT * f.speed + f.phase) * .9));
      const target = f === holding ? 1 : gate * breath * (lastLine ? .6 : 1);
      f.o += (target - f.o) * (1 - Math.exp(-dt * (target > f.o ? 1.1 : .7)));
      f.focus += ((f === holding ? 1 : 0) - f.focus) * (1 - Math.exp(-dt * 5));
      const size = f.size * H * (.8 + .4 * f.z) * (1 + f.focus * .04);
      const x = left + f.at[0] * W - size / 2 + mx * (f.z - .45) * 70 + Math.sin(dT * .07 + f.phase) * 8;
      const y = f.at[1] * H - size / 2 + my * (f.z - .45) * 50 + Math.cos(dT * .06 + f.phase) * 10;
      const blur = (1 - f.focus) * Math.abs(f.z - .65) * 3.2;
      const el = f.el;
      el.style.width = size + 'px';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = f.ready ? (f.o * (.55 + .45 * f.z) + f.focus * .3).toFixed(3) : 0;
      el.style.filter = blur > .05 ? `blur(${blur.toFixed(2)}px)` : 'none';
      f.box = { l: x, t: y, r: x + size, b: y + size * (el.naturalHeight / (el.naturalWidth || 1) || 1) };
    });
    if (active) document.body.style.cursor = holding ? 'zoom-in' : '';
    requestAnimationFrame(driftFrame);
  }
  requestAnimationFrame(driftFrame);

  const cv = $('#gl'), ov = $('#ov'), g2 = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false });
  let now = 0;
  if (!gl) { document.body.classList.add('nogl'); return; }

  const VS = `#version 300 es
  in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

  const N = orgs.length;
  const SCENE = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform sampler2D YA, YB, KA, KB; uniform float abY, abK, aY0, aY1, aK0, aK1, w, rot, mid, t, bgAmt, R; uniform vec2 C, par;
  uniform sampler2D SA, SB; uniform float scanOn, scanPos, RS;
  uniform vec4 mA[${N}], mB[${N}], mC[${N}];
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  vec2 fit(vec2 q, float a){ return a >= 1. ? vec2(q.x/a, q.y) + .5 : vec2(q.x, q.y*a) + .5; }
  float img(sampler2D S, vec2 q, float a, float blur){ vec2 u = fit(q, a); return dot(texture(S, vec2(u.x, 1.-u.y), blur).rgb, vec3(.3,.55,.15)); }
  void main(){
    vec2 p = gl_FragCoord.xy;
    vec2 q = (p - C) / (R * 2.25);
    float cr = cos(rot), sr = sin(rot);
    q = vec2(cr*q.x - sr*q.y, sr*q.x + cr*q.y);
    q += par * .010;
    q += (vec2(n(q*2.6 + t*.045), n(q*2.6 + 7.1 - t*.04)) - .5) * .028;
    float blur = mid * 5.;
    float Ly = mix(img(YA, q, aY0, blur), img(YB, q, aY1, blur), abY);
    float Lk = mix(img(KA, q, aK0, blur), img(KB, q, aK1, blur), abK);
    Lk = clamp((Lk - .52) * 2.1 + .42, 0., 1.);
    float L = mix(Ly, Lk, w) * bgAmt * (1. - mid * .85);
    if (scanOn > .001) {
      vec2 su = (p - C) / (RS * 2.) + par * .006 + .5;
      float inside = step(0., su.x) * step(su.x, 1.) * step(0., su.y) * step(su.y, 1.);
      float row = 1. - su.y;
      float fresh = dot(texture(SB, vec2(su.x, row)).rgb, vec3(.3,.55,.15));
      float before = dot(texture(SA, vec2(su.x, row)).rgb, vec3(.3,.55,.15));
      float done = step(row, scanPos);
      float Ls = mix(before * .28, fresh * 1.15, done);
      Ls += exp(-abs(row - scanPos) * 900.) * step(scanPos, .999) * .8;
      L = mix(L, Ls * inside, scanOn);
    }
    float hi = 0.;
    for (int i = 0; i < ${N}; i++) {
      vec4 a = mA[i], b = mB[i], c = mC[i];
      if (c.z < .01) continue;
      vec2 d = p - a.xy;
      float bound = b.x + b.y + c.x*2. + 3.;
      if (dot(d,d) > bound*bound) continue;
      vec2 r = vec2(dot(d, a.zw), dot(d, vec2(-a.w, a.z)));
      vec2 ctr;
      if (b.z < .5) { ctr = vec2(clamp(r.x, -b.x, b.x), 0.); }
      else { float sp = b.y*1.85; float off = c.w*sp*.5; float k = clamp(floor((r.x + off)/sp + .5), 0., c.w);
             ctr = vec2(k*sp - off, 0.); }
      float sd = length(r - ctr) - b.y;
      float w = c.x + .8;
      float inside = smoothstep(w, -w, sd);
      float u = clamp((sd + b.y) / b.y, 0., 1.);
      float nz = sqrt(max(0., 1. - u*u));
      vec2 nxy = normalize(r - ctr + 1e-4) * u;
      vec3 nrm = vec3(nxy.x*a.z - nxy.y*a.w, nxy.x*a.w + nxy.y*a.z, nz);
      float lam = max(0., dot(nrm, normalize(vec3(-.5, .55, .66))));
      float sh = .16 + .62*lam + .38*pow(u, 5.);
      sh = mix(sh, .5, clamp(c.x / (b.y*1.2), 0., .75));
      L = mix(L, sh, inside * c.z);
      hi = max(hi, inside * c.y);
    }
    o = vec4(L, hi, 0., 1.);
  }`;

  const COMP = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform sampler2D S, ATL; uniform vec2 res, C; uniform float cell, stage, R, ringA, t, lod, sceneScale, nChars, light;
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  vec2 sc(vec2 fc){ return texture(S, fc / res).rg; }
  void main(){
    vec2 fc = gl_FragCoord.xy;
    vec2 id = floor(fc / cell), cu = fract(fc / cell), cc = (id + .5) * cell;
    vec2 s0 = (sc(cc + vec2(-.25,-.25)*cell) + sc(cc + vec2(.25,-.25)*cell) + sc(cc + vec2(-.25,.25)*cell) + sc(cc + vec2(.25,.25)*cell)) * .25;
    float rnd = h(id);
    float a = smoothstep(.5 + rnd*.38, .62 + rnd*.38, stage);
    float ps = max(1., floor(cell * smoothstep(0., .5, stage) + .5));
    vec2 pf = ps > 1.5 ? (floor(fc / ps) + .5) * ps : fc;

    vec2 px = sc(pf);
    float g = px.x + (h(fc + fract(t)*97.) - .5) * .035;
    vec3 blue = vec3(.25,.39,1.);
    vec3 living = mix(vec3(g) * vec3(1., .99, .965), blue * (.4 + g), px.y * .8);

    float m = (sc(cc + vec2(-3., -3.)*cell).x + sc(cc + vec2(3., -3.)*cell).x + sc(cc + vec2(-3., 3.)*cell).x + sc(cc + vec2(3., 3.)*cell).x
             + sc(cc + vec2(0., 4.)*cell).x + sc(cc + vec2(0., -4.)*cell).x + sc(cc + vec2(4., 0.)*cell).x + sc(cc + vec2(-4., 0.)*cell).x) / 8.;
    float v = s0.x + (s0.x - m) * 1.7;
    float L = pow(smoothstep(.05, .86, v), .9);
    float gi = floor(L * (nChars - .01));
    float ga = textureLod(ATL, vec2((gi + cu.x) / nChars, 1. - cu.y), lod).a;
    vec3 ink = mix(vec3(.30), vec3(.96,.95,.92), smoothstep(.1, .9, L));
    ink = mix(ink, blue * 1.25, step(.35, s0.y));
    vec3 record = ink * ga;

    vec3 col = mix(living, record, a);
    if (light > 0.) {
      vec2 pc = sc(fc);
      vec3 clear = vec3(pc.x + (h(fc + fract(t)*97.) - .5) * .03) * vec3(1., .99, .965);
      col = mix(col, clear * .88 + record * .22, light);
    }

    float d = length(fc - C);
    col *= 1. - smoothstep(R - 1.5, R + 1.5, d);
    float ring = (1. - smoothstep(0., 1.2, abs(d - R - 6.))) * .45;
    float ang = atan(fc.y - C.y, fc.x - C.x) / 6.2831853 + .5;
    float f72 = fract(ang * 120.), f12 = fract(ang * 12.);
    float tw = 1. / (6.2831853 * (R + 14.)) * 120.;
    float tick = step(min(f72, 1. - f72), tw * .6) * step(R + 12., d) * step(d, R + 17.)
               + step(min(f12, 1. - f12), tw * .06) * step(R + 12., d) * step(d, R + 26.);
    col += vec3(.55) * (ring + tick * .6) * ringA;
    o = vec4(col, 1.);
  }`;

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(fs) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const nm = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u }; }
  const scene = prog(SCENE), comp = prog(COMP);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function tex(min = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t; }

  const RAMP = " .':;t%SX8@#";
  const TILE = 64;
  const ac = document.createElement('canvas'); ac.width = TILE * RAMP.length; ac.height = TILE;
  const actx = ac.getContext('2d');
  actx.fillStyle = '#fff'; actx.textAlign = 'center'; actx.textBaseline = 'middle';
  actx.font = '500 52px ui-monospace,"SF Mono",Menlo,monospace';
  [...RAMP].forEach((c, i) => actx.fillText(c, i * TILE + TILE / 2, TILE / 2 + 3));
  const atlas = tex(gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ac);
  gl.generateMipmap(gl.TEXTURE_2D);

  const IMGS = {};
  const black = new Uint8Array([0, 0, 0, 255]);
  ['pattern1', 'pattern2', 'pattern3', 'pattern7', 'pattern8', 'pattern9', 'footage', 'kimchi-02835', 'kimchi-02837', 'kimchi-02841', 'afm-1', 'afm-2', 'afm-3', 'afm-4'].forEach((name) => {
    const t = tex(gl.LINEAR_MIPMAP_LINEAR, gl.MIRRORED_REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, black);
    IMGS[name] = { t, a: 1 };
    const im = new Image();
    im.onload = () => { IMGS[name].a = im.width / im.height; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); };
    im.src = 'assets/' + name + '.jpg';
  });

  let dpr = 1, W = 0, H = 0, sW = 0, sH = 0, sTex = null, sFbo = null;
  const SS = .5;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    ov.width = W; ov.height = H;
    sW = Math.round(W * SS); sH = Math.round(H * SS);
    if (sTex) { gl.deleteTexture(sTex); gl.deleteFramebuffer(sFbo); }
    sTex = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, sW, sH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    sFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, sFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sTex, 0);
  }
  resize(); addEventListener('resize', resize);

  const cur = { stage: 0, orgs: 0, open: 0, decay: 0, focus: .5, cx: innerWidth * .66, cy: innerHeight * .48, r: 10, px: 0, py: 0, idx: 0, light: 0 };
  const fade = { y: { a: 'pattern1', b: 'pattern1', m: 0 }, k: { a: 'kimchi-02837', b: 'kimchi-02837', m: 0 } };
  function stepFade(f, target, dt) {
    if (target !== f.b && f.m < .001) f.b = target;
    if (f.b !== f.a) { f.m = Math.min(1, f.m + dt * 1.2); if (f.m >= 1) { f.a = f.b; f.m = 0; } }
  }
  const mA = new Float32Array(N * 4), mB = new Float32Array(N * 4), mC = new Float32Array(N * 4);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prev = performance.now(), tt = 0;
  const rField = $('#r-field'), rFocus = $('#r-focus'), rIndex = $('#r-index'), rState = $('#r-state');

  function frame(ts) {
    now = ts;
    const dt = Math.min(.05, (ts - prev) / 1000); prev = ts; tt += reduce ? dt * .15 : dt;
    readScroll();

    const mobile = innerWidth <= 860;
    const leftEdge = mobile ? 0 : (T.layout === 'essay' ? essay.getBoundingClientRect().right : innerWidth * .40);
    const avail = innerWidth - leftEdge;
    const scopeR = mobile ? Math.min(innerWidth * .36, innerHeight * .26) : Math.min(innerHeight * .32, avail * .34);
    const tcx = mobile ? innerWidth / 2 : leftEdge + avail / 2;
    const tcy = mobile ? innerHeight * .36 : innerHeight * .45;
    const openR = Math.hypot(innerWidth, innerHeight) * 1.05;

    cur.stage = ease(cur.stage, T.stage, dt, 9);
    cur.orgs = ease(cur.orgs, T.orgs, dt, 3);
    cur.open = ease(cur.open, T.open, dt, 7);
    cur.decay = ease(cur.decay, T.decay, dt, 9);
    cur.light = ease(cur.light, T.light, dt, 6);
    cur.fixed = ease(cur.fixed || 0, T.fixed, dt, 6);
    cur.scanOn = ease(cur.scanOn || 0, T.scan, dt, 4);
    cur.dim = ease(cur.dim || 0, T.dim, dt, 2.5);
    cur.cx = ease(cur.cx, tcx, dt, 6); cur.cy = ease(cur.cy, tcy, dt, 6);
    cur.r = ease(cur.r, scopeR + (openR - scopeR) * smooth(cur.open), dt, 7);
    cur.idx = ease(cur.idx, T.idx, dt, 10);

    if (!dial.drag) dial.v = ease(dial.v, dial.t, dt, 5.5);
    const rot = dial.v;
    const kw = smooth(clamp((.35 - Math.cos(rot)) / .7));
    const mid = Math.pow(Math.sin(rot), 2);
    const slide = slideOf(dial.t);
    const ringOn = T.key !== 'record' && cur.open < .3 && cur.orgs > .3;
    dial.ring = { on: ringOn, cx: cur.cx, cy: cur.cy, r: cur.r, aA: rot + BASE, aB: rot + BASE + PI };
    const overRing = !dial.drag && ptr.in && ringHit(ptr.x, ptr.y);
    stepFade(fade.y, T.y, dt); stepFade(fade.k, T.k, dt);

    const tx = ptr.in ? (ptr.x / innerWidth - .5) * 2 : 0, ty = ptr.in ? (ptr.y / innerHeight - .5) * 2 : 0;
    cur.px = ease(cur.px, tx, dt, 4); cur.py = ease(cur.py, ty, dt, 4);

    const posR = Math.min(cur.r, scopeR * 1.9);
    const spread = 1 + smooth(cur.open) * .9;
    let best = null, bestD = 1e9;
    const pointerOnField = ptr.in && !dial.drag && !overRing && (mobile || ptr.x > leftEdge) && !(T.layout === 'hero' && ptr.x < innerWidth * .4);
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (const o of orgs) {
      o.vx += (Math.random() - .5) * .02 * dt; o.vy += (Math.random() - .5) * .02 * dt;
      o.vx *= .985; o.vy *= .985;
      o.x += o.vx * dt * 4; o.y += o.vy * dt * 4; o.a += o.va * dt * .5;
      const rr = Math.hypot(o.x, o.y); if (rr > .86) { o.x *= .86 / rr; o.y *= .86 / rr; o.vx *= -.5; o.vy *= -.5; }
      const depth = .7 + .6 * o.z;
      const ox = o.kim ? -o.x : o.x, oy = o.kim ? -o.y : o.y;
      const rx = cr * ox - sr * oy, ry = sr * ox + cr * oy;
      o.sx = cur.cx + rx * posR * spread + cur.px * (o.z - .4) * 46;
      o.sy = cur.cy + ry * posR * spread + cur.py * (o.z - .4) * 46;
      o.sa = o.a + rot;
      o.sr = o.rad * posR * depth;
      o.sl = o.len * posR * depth;
      o.alpha = (o.kim ? kw : 1 - kw) * cur.orgs;
      if (pointerOnField && o.alpha > .5) {
        const reach = (o.s.type === 0 ? o.sl : o.sr * o.beads) + o.sr + 10;
        const d = Math.hypot(ptr.x - o.sx, ptr.y - o.sy);
        if (d < reach && d - o.z * 6 < bestD) { bestD = d - o.z * 6; best = o; }
      }
    }
    hover = best;
    if (pinned && pinned.alpha < .3) pinned = null;
    const target = hover || pinned;
    cur.focus = ease(cur.focus, target ? target.z : T.focus, dt, target ? 5 : 1.5);
    if (T.key !== 'end') document.body.style.cursor = dial.drag ? 'grabbing' : overRing ? 'grab' : hover ? 'pointer' : '';

    const k = SS * dpr;
    orgs.forEach((o, i) => {
      mA[i * 4] = o.sx * k; mA[i * 4 + 1] = (innerHeight - o.sy) * k;
      mA[i * 4 + 2] = Math.cos(-o.sa); mA[i * 4 + 3] = Math.sin(-o.sa);
      mB[i * 4] = o.sl * k; mB[i * 4 + 1] = o.sr * k; mB[i * 4 + 2] = o.s.type; mB[i * 4 + 3] = 0;
      o.blur = Math.abs(o.z - cur.focus) * posR * .05 + mid * posR * .06;
      mC[i * 4] = o.blur * k; mC[i * 4 + 1] = o === target ? 1 : 0; mC[i * 4 + 2] = o.alpha; mC[i * 4 + 3] = o.s.type === 1 ? o.beads - 1 : 0;
    });

    gl.useProgram(scene.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sFbo); gl.viewport(0, 0, sW, sH);
    [['YA', fade.y.a], ['YB', fade.y.b], ['KA', fade.k.a], ['KB', fade.k.b]].forEach(([u, name], i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, IMGS[name].t); gl.uniform1i(scene.u[u], i);
    });
    gl.uniform1f(scene.u.abY, smooth(fade.y.m)); gl.uniform1f(scene.u.abK, smooth(fade.k.m));
    gl.uniform1f(scene.u.aY0, IMGS[fade.y.a].a); gl.uniform1f(scene.u.aY1, IMGS[fade.y.b].a);
    gl.uniform1f(scene.u.aK0, IMGS[fade.k.a].a); gl.uniform1f(scene.u.aK1, IMGS[fade.k.b].a);
    gl.uniform1f(scene.u.w, kw * (1 - cur.fixed)); gl.uniform1f(scene.u.rot, rot - PI * slide * cur.fixed); gl.uniform1f(scene.u.mid, mid * (1 - cur.fixed));
    const si = T.scan ? T.scanI : 0;
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, IMGS[SCANS[Math.max(0, si - 1)]].t); gl.uniform1i(scene.u.SA, 4);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, IMGS[SCANS[si]].t); gl.uniform1i(scene.u.SB, 5);
    gl.uniform1f(scene.u.scanOn, cur.scanOn); gl.uniform1f(scene.u.scanPos, T.scan ? T.scanPos : 1);
    gl.uniform1f(scene.u.RS, scanSide() * k);
    gl.uniform1f(scene.u.t, tt);
    gl.uniform1f(scene.u.bgAmt, (T.key === 'record' ? 1 : .82 - .08 * cur.stage) * (1 - .85 * (cur.dim || 0)));
    gl.uniform1f(scene.u.R, cur.r * k);
    gl.uniform2f(scene.u.C, cur.cx * k, (innerHeight - cur.cy) * k);
    gl.uniform2f(scene.u.par, cur.px, -cur.py);
    gl.uniform4fv(scene.u.mA, mA); gl.uniform4fv(scene.u.mB, mB); gl.uniform4fv(scene.u.mC, mC);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const cell = Math.round((mobile ? 8 : 10) * dpr);
    gl.useProgram(comp.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sTex); gl.uniform1i(comp.u.S, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(comp.u.ATL, 1);
    gl.uniform2f(comp.u.res, W, H);
    gl.uniform2f(comp.u.C, cur.cx * dpr, (innerHeight - cur.cy) * dpr);
    gl.uniform1f(comp.u.R, cur.r * dpr);
    gl.uniform1f(comp.u.ringA, 1 - smooth(cur.open));
    gl.uniform1f(comp.u.cell, cell);
    gl.uniform1f(comp.u.stage, cur.stage);
    gl.uniform1f(comp.u.t, tt);
    gl.uniform1f(comp.u.lod, Math.max(0, Math.log2(TILE / cell)));
    gl.uniform1f(comp.u.nChars, RAMP.length);
    gl.uniform1f(comp.u.light, cur.light);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    drawOverlay(target, rot, slide, ringOn, overRing);
    updateReadouts(target, posR, slide);
    requestAnimationFrame(frame);
  }

  function scanSide() { return Math.min(innerHeight * .33, (innerWidth - (innerWidth <= 860 ? 0 : essay.getBoundingClientRect().right)) * .4); }

  function drawOverlay(target, rot, slide, ringOn, overRing) {
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    g2.clearRect(0, 0, innerWidth, innerHeight);
    g2.font = '500 9.5px ui-monospace,"SF Mono",Menlo,monospace';
    g2.textBaseline = 'middle';

    const ra = cur.ringA = ease(cur.ringA || 0, ringOn ? 1 : 0, 1 / 60, 8);
    if (ra > .02) {
      const cx = cur.cx, cy = cur.cy, R0 = cur.r + 34, R1 = cur.r + 52;
      const hot = overRing || dial.drag;
      g2.save();
      g2.globalAlpha = ra;
      g2.strokeStyle = hot ? 'rgba(236,235,230,.55)' : 'rgba(236,235,230,.28)';
      g2.lineWidth = 1;
      g2.beginPath();
      for (let i = 0; i < 96; i++) {
        const a = rot + i * PI / 48;
        const long = i % 8 === 0;
        const r0 = R0 + (long ? 0 : 4), r1 = R1 - (long ? 0 : 4);
        g2.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        g2.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      }
      g2.stroke();
      g2.strokeStyle = 'rgba(236,235,230,.22)';
      g2.beginPath(); g2.arc(cx, cy, R0, 0, 2 * PI); g2.stroke();
      g2.beginPath(); g2.arc(cx, cy, R1, 0, 2 * PI); g2.stroke();
      g2.fillStyle = '#3f63ff';
      { const c = Math.cos(BASE), s = Math.sin(BASE), px = -s, py = c, r4 = R1 + 4, r12 = R1 + 13;
        g2.beginPath(); g2.moveTo(cx + c * r4, cy + s * r4);
        g2.lineTo(cx + c * r12 + px * 5, cy + s * r12 + py * 5); g2.lineTo(cx + c * r12 - px * 5, cy + s * r12 - py * 5); g2.closePath(); g2.fill(); }
      [[0, 'A', 'YOGURT'], [1, 'B', 'KIMCHI']].forEach(([s, k, name]) => {
        const a = rot + BASE + s * PI, mx = cx + Math.cos(a) * (R0 + R1) / 2, my = cy + Math.sin(a) * (R0 + R1) / 2;
        const active = s === slide;
        const txt = `${k} · ${name}`;
        const w = g2.measureText(txt).width + 12;
        const lx = mx + Math.cos(a) * 30 - (Math.cos(a) < -.3 ? w : Math.cos(a) > .3 ? 0 : w / 2);
        const ly = my + Math.sin(a) * 22;
        g2.fillStyle = active ? '#3f63ff' : '#151514';
        g2.fillRect(lx, ly - 8, w, 16);
        if (!active) { g2.strokeStyle = '#3a3a38'; g2.strokeRect(lx + .5, ly - 7.5, w - 1, 15); }
        g2.fillStyle = active ? '#fff' : 'rgba(236,235,230,.75)';
        g2.fillText(txt, lx + 6, ly + .5);
        g2.fillStyle = active ? '#3f63ff' : 'rgba(236,235,230,.6)';
        g2.beginPath(); g2.arc(mx, my, active ? 3.5 : 2.5, 0, 2 * PI); g2.fill();
      });
      if (hot) {
        g2.fillStyle = 'rgba(236,235,230,.6)';
        g2.fillText('DRAG TO TURN', cx - 34, cy + R1 + 18);
      }
      g2.restore();
    }

    if ((cur.scanOn || 0) > .05) {
      const h = scanSide(), x0 = cur.cx - h, y0 = cur.cy - h, x1 = cur.cx + h, y1 = cur.cy + h, c = 10;
      g2.save(); g2.globalAlpha = cur.scanOn;
      g2.strokeStyle = 'rgba(236,235,230,.6)'; g2.lineWidth = 1;
      g2.beginPath();
      g2.moveTo(x0 - 6, y0 - 6 + c); g2.lineTo(x0 - 6, y0 - 6); g2.lineTo(x0 - 6 + c, y0 - 6);
      g2.moveTo(x1 + 6 - c, y0 - 6); g2.lineTo(x1 + 6, y0 - 6); g2.lineTo(x1 + 6, y0 - 6 + c);
      g2.moveTo(x0 - 6, y1 + 6 - c); g2.lineTo(x0 - 6, y1 + 6); g2.lineTo(x0 - 6 + c, y1 + 6);
      g2.moveTo(x1 + 6 - c, y1 + 6); g2.lineTo(x1 + 6, y1 + 6); g2.lineTo(x1 + 6, y1 + 6 - c);
      g2.stroke();
      g2.fillStyle = 'rgba(236,235,230,.55)';
      g2.font = '500 10px ui-monospace,"SF Mono",Menlo,monospace';
      g2.fillText('AFM HEIGHT MAPS OF THE YOGURT', x0 - 6, y1 + 24);
      g2.fillText('FROM SAMPLES SENT TO A LAB FOR TESTING, 2023', x0 - 6, y1 + 38);
      g2.font = '500 9.5px ui-monospace,"SF Mono",Menlo,monospace';
      if (T.scan && T.scanPos < .999) {
        const y = y0 + T.scanPos * 2 * h;
        g2.fillStyle = '#3f63ff';
        g2.beginPath(); g2.moveTo(x1 + 10, y); g2.lineTo(x1 + 18, y - 5); g2.lineTo(x1 + 18, y + 5); g2.closePath(); g2.fill();
      }
      g2.restore();
    }

    const inScope = (o) => Math.hypot(o.sx - cur.cx, o.sy - cur.cy) < cur.r - 6;
    for (const o of orgs) {
      if (o.rank > cur.idx || o.alpha < .3 || !inScope(o) || o === target) continue;
      const sharp = clamp(1 - o.blur / 6);
      const a = o.alpha * (.25 + .55 * sharp) * (1 - cur.decay * .55);
      if (a < .03 || cur.decay > .98) continue;
      const label = cur.decay > 0 ? erode(o.id, cur.decay, o.i) : o.id;
      g2.fillStyle = `rgba(236,235,230,${a})`;
      g2.fillRect(o.sx - 1.5, o.sy - 1.5, 3, 3);
      g2.fillText(label, o.sx + 7, o.sy - 9);
    }

    if (target && inScope(target)) {
      const ext = (target.s.type === 0 ? target.sl : target.sr * target.beads) + target.sr + 10;
      const x0 = target.sx - ext, y0 = target.sy - ext, x1 = target.sx + ext, y1 = target.sy + ext, c = 7;
      g2.strokeStyle = '#3f63ff'; g2.lineWidth = 1;
      g2.beginPath();
      g2.moveTo(x0, y0 + c); g2.lineTo(x0, y0); g2.lineTo(x0 + c, y0);
      g2.moveTo(x1 - c, y0); g2.lineTo(x1, y0); g2.lineTo(x1, y0 + c);
      g2.moveTo(x0, y1 - c); g2.lineTo(x0, y1); g2.lineTo(x0 + c, y1);
      g2.moveTo(x1 - c, y1); g2.lineTo(x1, y1); g2.lineTo(x1, y1 - c);
      g2.stroke();
      const id = cur.decay > .02 ? erode(target.id, cur.decay, target.i) : target.id;
      const txt = `${id}  ${target.s.short}`;
      const w = g2.measureText(txt).width + 12;
      g2.fillStyle = '#3f63ff'; g2.fillRect(x0, y0 - 18, w, 15);
      g2.fillStyle = '#fff'; g2.fillText(txt, x0 + 6, y0 - 10.5);
      if (target === pinned) { g2.fillStyle = '#3f63ff'; g2.fillRect(x1 + 4, y0, 3, 3); }
    }
  }

  const slideBtns = [...document.querySelectorAll('.hud [data-slide]')];
  const hud = $('#hud');
  function updateReadouts(target, posR, slide) {
    const z = (cur.focus * 24).toFixed(1);
    rFocus.textContent = `z ${z} µm`;
    const sl = SLIDES[slide];
    rField.textContent = T.key === 'record' ? 'footage, 2023' : T.dim ? 'body' : T.scan ? `AFM height · ${T.scanI + 1} / ${SCANS.length}` : sl.field;
    slideBtns.forEach((b) => b.classList.toggle('blue', +b.dataset.slide === slide));
    hud.classList.toggle('noslide', !!T.fixed);
    const live = orgs.filter((o) => o.alpha > .3);
    const total = live.length;
    const idxd = cur.decay > .98 ? 0 : Math.round(live.filter((o) => o.rank <= cur.idx).length * (1 - cur.decay));
    rIndex.textContent = `${idxd} / ${total}`;
    rState.textContent = cur.decay > .02 && cur.decay < .98 ? 'ingesting' : cur.decay >= .98 ? 'incorporated' : cur.stage > .6 ? 'record' : cur.stage > .1 ? 'recording' : 'living';

    card.style.opacity = (target && target.alpha > .3) || SECTION_CARDS[T.key] ? 1 : 0;
    if (target && target.alpha > .3) {
      const rows = recordOf(target, cur.decay);
      setCard('o' + target.i, target === pinned ? 'Pinned' : 'Focus', cur.decay > .98 ? '— — —' : erode(target.id, cur.decay, target.i), rows);
    } else {
      const sc = SECTION_CARDS[T.key];
      if (sc) setCard(T.key, sc.tag, sc.id, sc.rows);
      else setCard(T.key + slide, sl.card.tag, sl.card.id,
        [...sl.card.rows.slice(0, -1), ['organisms', String(total)], ['indexed', rIndex.textContent], ['state', rState.textContent]]);
    }
  }

  requestAnimationFrame(frame);
})();
