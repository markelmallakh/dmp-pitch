// Shared site behaviour: header (projects menu, search), arrow-fill buttons, entrance layer.
(() => {
  const P = DMP.projects, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // liquid glass: an SVG lens that bends the backdrop near a pill's edges (Chromium applies it; others keep the plain blur)
  (() => { if (document.getElementById('lgx')) return;
    // displacement map for a rounded rectangle: pixels near the edge sample inward, like light bending through a lens
    const map = (W, H, r, band) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const px = x + .5, py = y + .5, cx = Math.min(Math.max(px, r), W - r), cy = Math.min(Math.max(py, r), H - r);
        let dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy), inside, nx, ny;
        if (d > 0) { inside = r - d; nx = dx / d; ny = dy / d; }
        else { const e = [px - r, W - r - px, py - r, H - r - py], m = Math.min(...e), k = e.indexOf(m); inside = r + m; nx = k === 0 ? -1 : k === 1 ? 1 : 0; ny = k === 2 ? -1 : k === 3 ? 1 : 0; }
        const t = Math.max(0, 1 - inside / band), s = t * t * (3 - 2 * t), i = (y * W + x) * 4;
        im.data[i] = 128 - nx * s * 127; im.data[i + 1] = 128 - ny * s * 127; im.data[i + 2] = 128; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0); return cv.toDataURL(); };
    const ch = (sc, c, m) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="d${c}"/><feColorMatrix in="d${c}" type="matrix" values="${m}" result="${c}"/>`;
    const filt = (id, url, [a, b, c]) => `<filter id="${id}" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage href="${url}" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="m"/>`
      + ch(a, 'r', '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0') + ch(b, 'g', '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0') + ch(c, 'b', '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0')
      + '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>';
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute';
    svg.innerHTML = filt('lgx', map(440, 96, 48, 44), ['.16', '.19', '.22']) + filt('lgr', map(440, 116, 18, 30), ['.06', '.072', '.084']);
    document.body.appendChild(svg); })();
  const I = {
    chev: '<path d="M6 9l6 6 6-6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>',
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chat: '<path d="M21 12a8 8 0 01-11.8 7L4 20l1.1-4.6A8 8 0 1121 12z"/>', crane: '<path d="M4 21V5h10l6 4M4 9h16M8 21v-4h4v4M14 9v4"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
  };
  const svg = (k, a = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${a}>${I[k]}</svg>`;
  window.DMPicon = svg;
  const page = document.body.dataset.page || '';

  // ---------- header ----------
  const hd = $('header.hd');
  if (hd) {
    hd.innerHTML = `<div class="in">
      <a class="logo" href="index.html" aria-label="Deyar Misr Properties home"><img class="lb" src="assets/brand/logo-blue.png" alt="dmp Deyar Misr Properties"><img class="lw" src="assets/brand/logo-white.png" alt=""></a>
      <nav aria-label="Main">
        <button type="button" id="navProjects" aria-expanded="false" aria-controls="mega" class="${/project/.test(page) ? 'cur' : ''}">Projects ${svg('chev')}</button>
        <a href="about.html" class="${page === 'about' ? 'cur' : ''}">About Us</a><a href="media.html" class="${page === 'media' ? 'cur' : ''}">Media Center</a><a href="faqs.html" class="${page === 'faq' ? 'cur' : ''}">FAQs</a>
      </nav>
      <div class="tools">
        <button type="button" class="ib" id="openSearch" aria-label="Search">${svg('search')}</button>
        <a class="ib tel" href="tel:16718" aria-label="Hotline 16718">${svg('phone')}<span class="ph-n">16718</span></a>
        <a class="afb s" href="contact.html">Contact Us</a>
      </div>
      </div>`;
    document.body.insertAdjacentHTML('afterbegin', '<a class="skip" href="#main">Skip to content</a>');
    // projects mega menu
    document.body.insertAdjacentHTML('beforeend', `<div class="mega" id="mega" role="region" aria-label="Projects"><div class="in">
      <div><h6>Our projects</h6>${P.map((p, i) => `<a class="mi" href="${p.href}" data-i="${i}"><img src="${p.img}" alt="" loading="lazy" style="object-position:${p.crop || 'center'}"><span><b>${p.n}</b><small>${p.d}</small></span><span class="st">${p.st === 'New launch' ? 'New' : ''}</span></a>`).join('')}
        <a class="tl-link" href="projects.html" style="margin:12px 10px 0;display:inline-block">All projects</a></div>
      <div class="mprev" id="mprev">${P.map(p => `<img src="${p.hero}" alt="" loading="lazy">`).join('')}<div class="tx"><div><span class="lbl" id="mpTag"></span><h4 id="mpN"></h4><p id="mpT"></p></div><a class="afb w s" id="mpGo" href="#">View project</a></div></div>
    </div></div>
    <div class="scrim" id="scrim"></div>
    <div class="pal" id="pal" role="dialog" aria-modal="true" aria-label="Search"><div class="q">${svg('search')}<input id="q" placeholder="Search projects, unit types, pages" autocomplete="off" aria-label="Search"><kbd>ESC</kbd></div><div class="res" id="res"></div>
      <div class="ft"><span>↑↓ to move</span><span>↵ to open</span><span>Esc to close</span></div></div>`);
    const mega = $('#mega'), btn = $('#navProjects'), imgs = $$('#mprev img');
    const show = i => { const p = P[i]; imgs.forEach((im, k) => im.classList.toggle('show', k === i)); $$('.mi').forEach(m => m.classList.toggle('on', +m.dataset.i === i));
      $('#mpTag').textContent = p.st + ' · ' + p.d; $('#mpN').textContent = p.n; $('#mpT').textContent = p.t; $('#mpGo').href = p.href; };
    show(1);
    let closeT;
    const open = v => { clearTimeout(closeT); mega.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); hd.classList.toggle('menu-open', v); };
    btn.addEventListener('click', () => open(!mega.classList.contains('open')));
    btn.addEventListener('mouseenter', () => open(true));
    [btn, mega].forEach(el => el.addEventListener('mouseleave', () => { closeT = setTimeout(() => open(false), 220); }));
    mega.addEventListener('mouseenter', () => clearTimeout(closeT));
    $$('.mi').forEach(m => { m.addEventListener('mouseenter', () => show(+m.dataset.i)); m.addEventListener('focus', () => show(+m.dataset.i)); });
    window.DMPmenu = { open, show };
    // solid on scroll (dark header sits over a photograph until the page moves)
    // .dark = white text over a photo, .lite = navy text over a light hero; both stay clear until the hero ends
    const solid = () => hd.classList.toggle('solid', !(hd.classList.contains('dark') || hd.classList.contains('lite')) || scrollY > (window.__heroEnd || 40));
    addEventListener('scroll', solid, { passive: true }); solid(); window.DMPhdSolid = solid;
    // contrast check: sample what sits under the sticky header; over a dark band it flips to a dark glass with white text
    const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b, a = 1] = m.map(Number); if (a < .5) return null;
      const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    // one tone per section (decided once, not per pixel): a full-bleed photo or a dark background makes it dark; data-hd="dark|light" overrides
    let tones = new WeakMap(); const media = 'img,canvas,video,picture,[class*="bg"]';
    const sectionTone = sec => { if (tones.has(sec)) return tones.get(sec); let dark;
      if (sec.dataset.hd) dark = sec.dataset.hd === 'dark';
      else { const R = sec.getBoundingClientRect(), A = R.width * Math.min(R.height, innerHeight * 1.5);
        const photo = [...sec.querySelectorAll(media)].some(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
          if (!/^(IMG|CANVAS|VIDEO|PICTURE)$/.test(e.tagName) && !/url\(/.test(cs.backgroundImage) && !e.querySelector('img')) return false;
          return r.width >= R.width * .9 && r.height >= Math.min(R.height, innerHeight) * .6; });
        let l = null; for (let e = sec; e && l == null; e = e.parentElement) l = lum(getComputedStyle(e).backgroundColor);
        dark = photo || (l != null && l < .38); }
      tones.set(sec, dark); return dark; };
    let cq = false; const tone = () => { cq = false; if (!hd.classList.contains('solid')) { hd.classList.remove('inv'); return; }
      const y = hd.offsetHeight * .6, el = document.elementsFromPoint(innerWidth / 2, y).find(e => !hd.contains(e) && !e.closest('.mega,#pal,#scrim,.pbar'));
      const sec = el && el.closest('main>section,main>div>section,section,footer'); hd.classList.toggle('inv', !!sec && sectionTone(sec)); };
    addEventListener('scroll', () => { if (!cq) { cq = true; requestAnimationFrame(tone); } }, { passive: true }); addEventListener('resize', () => { tones = new WeakMap(); tone(); }); addEventListener('load', tone); tone();

    // search palette
    const pal = $('#pal'), scrim = $('#scrim'), q = $('#q'), res = $('#res');
    const items = [...P.map(p => ({ g: 'Projects', n: p.n, s: p.d + ' · ' + p.uses.join(', '), href: p.href, img: p.img })),
      ...['Retail shops', 'Medical clinics', 'Administrative offices', 'F&B units'].map(n => ({ g: 'Unit types', n, s: 'The Boulevard and Kanyon series', href: 'project.html#units', ic: 'grid' })),
      ...DMP.pages.map(p => ({ g: 'Pages', n: p.n, s: p.s, href: p.href, ic: p.ic }))];
    let sel = 0, list = [];
    const hl = (t, w) => w ? t.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>') : t;
    const render = () => { const w = q.value.trim(); list = items.filter(it => !w || (it.n + ' ' + it.s).toLowerCase().includes(w.toLowerCase())); sel = Math.min(sel, Math.max(0, list.length - 1));
      let g = ''; res.innerHTML = list.length ? list.map((it, i) => (it.g !== g ? `<h6>${g = it.g}</h6>` : '') + `<a class="pr ${i === sel ? 'on' : ''}" href="${it.href}" data-i="${i}">${it.img ? `<img src="${it.img}" alt="">` : `<span class="ic">${svg(it.ic)}</span>`}<span><b>${hl(it.n, w)}</b><small>${hl(it.s, w)}</small></span></a>`).join('') : '<p class="note" style="padding:18px 12px">Nothing matches. Try a project name or "clinic".</p>';
      $$('.pr', res).forEach(a => a.addEventListener('mouseenter', () => { sel = +a.dataset.i; $$('.pr', res).forEach(x => x.classList.toggle('on', x === a)); })); };
    const openPal = v => { pal.classList.toggle('open', v); scrim.classList.toggle('open', v); if (v) { open(false); q.value = ''; sel = 0; render(); setTimeout(() => q.focus(), 30); } };
    window.DMPsearch = { open: openPal, render, q };
    $('#openSearch').addEventListener('click', () => openPal(true)); scrim.addEventListener('click', () => openPal(false));
    q.addEventListener('input', () => { sel = 0; render(); });
    addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPal(!pal.classList.contains('open')); }
      else if (e.key === 'Escape') { openPal(false); open(false); }
      else if (pal.classList.contains('open') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length; render(); }
      else if (pal.classList.contains('open') && e.key === 'Enter' && list[sel]) location.href = list[sel].href;
    });
  }

  // ---------- arrow-fill buttons ----------
  window.DMPbuttons = (root = document) => $$('.afb', root).forEach(b => { if ($('.afb-c', b)) return; const t = b.textContent.trim();
    b.innerHTML = `<span class="afb-l">${t}</span><span class="afb-f" aria-hidden="true"></span><span class="afb-t" aria-hidden="true">${t}</span><span class="afb-c" aria-hidden="true"><i class="afb-i">${svg('arrow')}</i><i class="afb-o">${svg('arrow')}</i></span>`; });
  DMPbuttons();
  window.DMPlabel = (b, t) => $$('.afb-l,.afb-t', b).forEach(e => e.textContent = t);

  // ---------- entrance layer (once per element) ----------
  $$('[data-rise]').forEach(h => { let i = 0; const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.append(' '); return; }
        const o = document.createElement('span'); o.className = 'rw'; const s = document.createElement('span'); s.textContent = w; o.style.setProperty('--i', i++); o.firstChild; o.append(s); s.style.setProperty('--i', i); f.append(o); }); c.replaceWith(f); }
      else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c); }); walk(h); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('[data-rise],[data-reveal],[data-up]').forEach(el => io.observe(el));
  window.DMPenter = el => { el.querySelectorAll ? [...el.querySelectorAll('[data-rise],[data-reveal],[data-up]')].forEach(x => io.observe(x)) : 0; };
})();
