// Scroll camera for the single project page: one fly-through video scrubbed by the page scroll.
// The film is split into chapters; each chapter gets the same scroll length, so the text has time to read,
// and each chapter swaps the caption plus its own side panel (floor stack, outdoor features, unit card).
(() => {
  const CH = [
    { t: [0, 2.2], rail: 'Overview', eb: 'The Boulevard · Downtown, New Administrative Capital', h: 'A G+12 building with a <s>garden</s> on the roof',
      p: 'Retail, clinics and offices on one Downtown block.' },
    { t: [2.2, 4.0], rail: 'Floors', h: 'Each floor has <s>one use</s>',
      p: 'Shops on the ground and first floors, clinics on floors two to four, offices from five to twelve.' },
    { t: [4.0, 7.0], rail: 'The plaza', h: 'A fountain plaza at <s>street level</s>',
      p: 'Café terraces and shopfronts open onto the plaza, with shaded seating around the water.' },
    { t: [7.0, 10.0], rail: 'Inside', h: 'Offices with daylight and a <s>lobby café</s>',
      p: 'Reception, meeting rooms and open-plan floors behind full-height glass.' }
  ];
  const FLOORS = [['Roof', 'Garden & terraces', '#0B351F'], ['5–12', 'Administrative offices', '#151F6D'], ['2–4', 'Medical clinics', '#E3CFBF'], ['1', 'Retail & showrooms', '#775E37'], ['G', 'Retail, cafés & lobby', '#775E37']];
  const OUTDOOR = ['Fountain plaza', 'Café terraces', 'Shaded seating', 'Planted edges'];
  const N = CH.length, HOLD = .5;
  const cam = document.getElementById('top'); cam.style.setProperty('--stages', N + HOLD);
  const $ = id => document.getElementById(id), canvas = $('fly'), ctx = canvas.getContext('2d');
  // fly-through as a preloaded frame sequence (48 fps, 1920×1080): smoother than seeking a <video> on every scroll tick
  const FR = { n: 477, dur: 10.03, src: i => `assets/frames/boulevard/${String(i).padStart(4, '0')}.webp` };
  const imgs = new Array(FR.n), ready = new Uint8Array(FR.n);
  const order = []; for (const st of [16, 8, 4, 2, 1]) for (let i = 0; i < FR.n; i += st) if (!order.includes(i)) order.push(i);
  let qi = 0; const pump = () => { if (qi >= order.length) return; const i = order[qi++], im = new Image(); im.decoding = 'async';
    im.onload = () => { ready[i] = 1; imgs[i] = im; if (i === 0 || Math.abs(i - lastIdx) < 20) drawn = -1; pump(); }; im.onerror = pump; im.src = FR.src(i); };
  for (let k = 0; k < 6; k++) pump();
  let drawn = -1, lastIdx = 0;
  const nearest = i => { for (let d = 0; d < FR.n; d++) { if (i - d >= 0 && ready[i - d]) return i - d; if (i + d < FR.n && ready[i + d]) return i + d; } return -1; };
  const fit = () => { const r = Math.min(devicePixelRatio || 1, 2); canvas.width = innerWidth * r; canvas.height = innerHeight * r; drawn = -1; };
  fit(); addEventListener('resize', fit);
  const draw = i => { const k = nearest(i); if (k < 0 || k === drawn) return; drawn = k; const im = imgs[k], cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / im.width, ch / im.height), w = im.width * s, h = im.height * s; ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h); };
  window.__frames = { ready, n: FR.n };
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, eo = t => 1 - Math.pow(1 - cl(t), 3);

  $('fl').innerHTML = FLOORS.map(([b, s, c]) => `<div class="fr"><b>${b}</b><span>${s}</span><i style="background:${c};box-shadow:0 0 0 2px rgba(255,255,255,.5)"></i></div>`).join('');
  $('od').innerHTML = OUTDOOR.map((s, i) => `<div class="odi"><b>0${i + 1}</b>${s}</div>`).join('');
  const frs = [...document.querySelectorAll('.fr')], ods = [...document.querySelectorAll('.odi')];
  const words = html => html.replace(/<s>(.*?)<\/s>/g, (_, t) => `<span class="ser">${t}</span>`)
    .replace(/(<[^>]+>)|([^<\s]+)/g, (m, tag, w) => tag ? tag : `<span class="w"><i>${w}</i></span>`);
  const caps = CH.map(c => { const d = document.createElement('div'); d.className = 'cap';
    d.innerHTML = (c.eb ? `<span class="lbl">${c.eb}</span>` : '') + `<h2>${words(c.h)}</h2>` + (c.p ? `<p>${c.p.replace(/ (\S+)$/, '\u00a0$1')}</p>` : '');
    $('caps').appendChild(d); return { el: d, w: [...d.querySelectorAll('.w>i')], x: [...d.querySelectorAll('.lbl,p')] }; });
  const rail = CH.map((c, i) => { const a = document.createElement('a'); a.innerHTML = `<i></i>${c.rail}`; a.onclick = () => go(i); $('rail').appendChild(a); return a; });

  let top = 0, len = 1;
  const measure = () => { top = cam.getBoundingClientRect().top + scrollY; len = cam.offsetHeight - innerHeight; };
  measure(); addEventListener('resize', measure); addEventListener('load', measure);
  const go = i => { const y = top + ((i + .25) / (N + HOLD)) * len; scrollTo({ top: y, behavior: 'smooth' }); };

  let vt = 0; const t0 = performance.now();
  // render for a scroll position; `exact` seeks the video directly (used when recording), otherwise it eases toward the target
  window.camRender = (y, now = performance.now(), exact = false) => {
    const prog = cl((y - top) / len), P = prog * (N + HOLD);
    const c = Math.min(N - 1, Math.floor(P)), f = P - c, ch = CH[c];
    const target = ch.t[0] + (ch.t[1] - ch.t[0]) * cl(f);
    vt = exact ? target : vt + (target - vt) * .2;
    lastIdx = Math.max(0, Math.min(FR.n - 1, Math.round(vt / FR.dur * (FR.n - 1)))); draw(lastIdx);
    canvas.style.transform = `scale(${1.01 + .025 * prog})`;
    const T0 = window.__camT0 ?? t0;
    caps.forEach((cp, k) => {
      let a = 0, h = 0;
      if (k === c) { a = k === 0 ? eo((now - T0 - 250) / 1300) : eo((f - .03) / .16); h = k < N - 1 ? io(cl((f - .8) / .15)) : 0; }
      cp.el.style.visibility = a > 0 && h < 1 ? 'visible' : 'hidden';
      cp.w.forEach((w, n) => { const an = k === 0 ? eo((now - T0 - 250 - n * 80) / 1100) : eo((f - .03 - n * .014) / .16); w.style.transform = `translateY(${(1 - (k === c ? an : 0)) * 110 - h * 110}%)`; });
      cp.x.forEach(x => { x.style.opacity = a * (1 - h); x.style.transform = `translateY(${(1 - a) * 16 - h * 12}px)`; });
    });
    // chapter side panels
    const sideA = k => k !== c ? 0 : eo((f - .08) / .16) * (k < N - 1 ? 1 - io(cl((f - .8) / .15)) : 1);
    [['floors', 1], ['outdoor', 2], ['unit', 3]].forEach(([id, k]) => { const o = sideA(k), el = $(id);
      el.style.opacity = o; el.style.transform = `translateY(${(1 - o) * 20}px)`; el.style.pointerEvents = o > .5 ? 'auto' : 'none'; });
    const fi = Math.min(FLOORS.length - 1, Math.floor(cl((f - .1) / .75) * FLOORS.length));   // camera descends: roof → ground
    frs.forEach((r, k) => r.classList.toggle('on', c === 1 && k === fi));
    ods.forEach((r, k) => { const o = c === 2 ? eo((f - .14 - k * .06) / .14) : 1; r.style.opacity = o; r.style.transform = `translateX(${(1 - o) * 12}px)`; });
    rail.forEach((a, k) => a.classList.toggle('on', k === c));
    $('rail').style.opacity = cl((P - .3) / .3) * (1 - cl((y - top - len) / 200));
    $('prog').style.width = (prog * 100) + '%';
    $('cue').style.opacity = 1 - cl(P / .25);
    window.__heroEnd = top + len - 80;
  };

  window.__heroEnd = top + len - 80;
  if (!window.__video) { const loop = now => { camRender(scrollY, now); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
})();
