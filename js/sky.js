// Sky panels: a fixed day / night sky behind cut-out buildings.
// DMPsky(root) fills root (.skyx) with the sky, ground and a Day / Night switch in any [data-dn] inside it,
// drifts clouds, moon, stars and buildings with the pointer, and at night animates the stars.
// The chosen time of day is shared across pages. A root with [data-header] also flips the header.
(() => {
  const KEY = 'dmp-mode', roots = [];
  const SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mode = () => { try { return localStorage.getItem(KEY) || 'day'; } catch (e) { return 'day'; } };
  const setAll = m => { try { localStorage.setItem(KEY, m); } catch (e) {} roots.forEach(r => r.set(m)); };

  window.DMPsky = (root, o = {}) => {
    root.insertAdjacentHTML('afterbegin', `<div class="sky" aria-hidden="true">
      <div class="day"><span class="glow"></span><div class="cls"><span class="cl" style="left:6%;top:16%;width:340px;height:70px"></span><span class="cl" style="left:58%;top:10%;width:420px;height:80px;animation-duration:120s"></span><span class="cl" style="left:30%;top:34%;width:260px;height:50px;opacity:.4;animation-duration:70s"></span><span class="cl" style="left:78%;top:42%;width:300px;height:60px;opacity:.35;animation-duration:100s"></span></div></div>
      <div class="nit"><canvas class="stars"></canvas><span class="moon"></span></div></div>${o.ground === false ? '' : '<div class="gnd" aria-hidden="true"></div><div class="gnd n" aria-hidden="true"></div>'}`);
    const hd = document.querySelector('header.hd'), head = root.hasAttribute('data-header');
    const sw = [...root.querySelectorAll('[data-dn]')];
    sw.forEach(d => { d.classList.add('dn'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Time of day');
      d.innerHTML = `<i></i><button type="button" data-m="day">${SUN}Day</button><button type="button" data-m="night">${MOON}Night</button>`;
      d.querySelectorAll('button').forEach(b => b.onclick = () => setAll(b.dataset.m)); });
    const set = m => { root.classList.toggle('night', m === 'night');
      if (head && hd) { hd.classList.toggle('dark', m === 'night'); hd.classList.toggle('lite', m !== 'night'); window.DMPhdSolid && DMPhdSolid(); }
      sw.forEach(d => { const bs = [...d.querySelectorAll('button')]; bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
        const on = bs.find(b => b.dataset.m === m), i = d.querySelector('i'); if (d.classList.contains('v')) { i.style.height = on.offsetHeight + 'px'; i.style.transform = `translateY(${on.offsetTop - 4}px)`; }
        else { i.style.width = on.offsetWidth + 'px'; i.style.transform = `translateX(${on.offsetLeft - 4}px)`; } });
      o.onMode && o.onMode(m); };
    roots.push({ set });
    requestAnimationFrame(() => set(mode()));

    // stars
    const cv = root.querySelector('.stars'), cx = cv.getContext('2d'); let SW = 0, SH = 0, ST = [];
    const size = () => { const r = devicePixelRatio || 1; SW = cv.clientWidth; SH = cv.clientHeight; cv.width = SW * r; cv.height = SH * r; cx.setTransform(r, 0, 0, r, 0, 0);
      let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      ST = Array.from({ length: Math.round(SW * SH / 5200) }, () => ({ x: rnd() * SW, y: rnd() ** 1.5 * SH * .8, r: rnd() < .9 ? .5 + rnd() * .6 : 1.1 + rnd() * .5, a: .25 + rnd() * .6, f: 1 + rnd() * 2.5, ph: rnd() * 7 })); };
    size(); addEventListener('resize', size);
    // pointer: parallax depth, sunlight glow by day, star links and shooting stars by night
    let tx = 0, ty = 0, mx = 0, my = 0, px = -999, py = -999, over = false, shoot = null, nextShoot = 0, vis = true;
    root.addEventListener('pointermove', e => { const b = root.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; tx = px / b.width * 2 - 1; ty = py / b.height * 2 - 1; over = true;
      root.style.setProperty('--px', px + 'px'); root.style.setProperty('--py', py + 'px'); });
    root.addEventListener('pointerleave', () => { tx = ty = 0; over = false; px = py = -999; });
    new IntersectionObserver(es => vis = es[0].isIntersecting).observe(root);
    (function tick(now) {
      if (vis) {
        mx += (tx - mx) * .06; my += (ty - my) * .06;
        if (!reduce) { root.style.setProperty('--mx', mx.toFixed(4)); root.style.setProperty('--my', my.toFixed(4)); }
        if (root.classList.contains('night')) {
          const ox = -mx * 16, oy = -my * 8, t = now / 1000, sx = px + 30, sy = py + 30, near = []; cx.clearRect(0, 0, SW, SH);
          for (const s of ST) { const x = s.x + ox, y = s.y + oy, k = over ? Math.max(0, 1 - Math.hypot(x - sx, y - sy) / 160) : 0;
            cx.globalAlpha = Math.min(1, s.a * (.7 + .3 * Math.sin(t * s.f + s.ph)) + k * .8); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, s.r * (1 + k * 1.4), 0, 7); cx.fill();
            if (k > .25) near.push([x, y, k]); }
          cx.strokeStyle = '#F8F0EA'; cx.lineWidth = .6;
          for (let a = 0; a < near.length; a++) for (let b = a + 1; b < near.length; b++) { const d = Math.hypot(near[a][0] - near[b][0], near[a][1] - near[b][1]);
            if (d < 90) { cx.globalAlpha = (1 - d / 90) * Math.min(near[a][2], near[b][2]) * .7; cx.beginPath(); cx.moveTo(near[a][0], near[a][1]); cx.lineTo(near[b][0], near[b][1]); cx.stroke(); } }
          if (over && !shoot && now > nextShoot && !reduce) shoot = { x: SW * (.2 + Math.random() * .6), y: SH * (.05 + Math.random() * .25), t: now };
          if (shoot) { const k = (now - shoot.t) / 900; if (k >= 1) { shoot = null; nextShoot = now + 2500 + Math.random() * 3000; } else {
            const x = shoot.x + k * 260, y = shoot.y + k * 110, g = cx.createLinearGradient(x - 90, y - 38, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.9)');
            cx.globalAlpha = Math.sin(k * Math.PI); cx.strokeStyle = g; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(x - 90, y - 38); cx.lineTo(x, y); cx.stroke(); } }
          cx.globalAlpha = 1; }
      }
      requestAnimationFrame(tick); })(performance.now());
  };
})();
