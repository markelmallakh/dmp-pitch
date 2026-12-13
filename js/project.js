// Single project page: bottom project bar, unit types (stack + compare), payment calculator, location tabs, interest form.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ic = window.DMPicon, egp = v => 'EGP ' + Math.round(v).toLocaleString('en-US');

  // ---------- bottom project bar: shows after the film starts, tracks the section in view ----------
  const pbar = $('#pbar'), links = $$('#pbar nav a'), ind = $('#ind'), cam = $('#top');
  const secs = links.map(a => $(a.getAttribute('href')));
  const moveInd = a => { if (!a) { ind.style.width = 0; return; } ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; };
  const onScroll = () => {
    const y = scrollY, h = innerHeight, camEnd = cam.offsetTop + cam.offsetHeight - h, foot = ($('#interest') || $('footer')).offsetTop;
    pbar.classList.toggle('show', secs[0].getBoundingClientRect().top < h * .6 && y + h < foot + 80 && !tray.classList.contains('show'));
    let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < h * .45) cur = i; });
    if (y < camEnd) cur = -1;
    if (lock >= 0) cur = lock;
    links.forEach((a, i) => a.classList.toggle('on', i === cur)); moveInd(links[cur]);
  };
  let lock = -1;
  addEventListener('scroll', onScroll, { passive: true });

  // ---------- in-page links glide to their section (ease in-out, length scales with distance; a wheel or touch takes over) ----------
  let raf = 0;
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; lock = -1; } };
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, stop, { passive: true }));
  const glide = y => { stop(); const y0 = scrollY, d = y - y0; if (Math.abs(d) < 2) { lock = -1; return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { scrollTo(0, y); lock = -1; return; }
    const dur = Math.min(1500, 650 + Math.abs(d) * .12), t0 = performance.now();
    const ez = k => k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2; // ease-in-out quart
    const step = now => { const k = Math.min(1, (now - t0) / dur); scrollTo(0, y0 + d * ez(k));
      if (k < 1) raf = requestAnimationFrame(step); else { raf = 0; lock = -1; onScroll(); } };
    raf = requestAnimationFrame(step); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
    const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault();
    const i = secs.indexOf(el); glide(el.getBoundingClientRect().top + scrollY); lock = i; onScroll();
    history.replaceState(null, '', a.getAttribute('href')); });

  // ---------- unit types: stacked cards ----------
  const U = [
    { n: 'Retail shop', ut: 'retail', tag: 'Retail', loc: 'Ground and first floor', img: ['r1', 'r3', 'r4'], d: 'Double-height shopfronts facing the plaza, with mezzanine options.', f: [['45–120 m²', 'Area'], ['5.2 m', 'Ceiling'], ['6–14 m', 'Frontage']], pr: 9.8e6 },
    { n: 'Medical clinic', ut: 'clinics', tag: 'Clinics', loc: 'Floors 2 to 4', img: ['c3', 'c1', 'c4'], d: 'Fitted for medical use, with water points, drainage and a separate patient lift.', f: [['38–90 m²', 'Area'], ['3.4 m', 'Ceiling'], ['Patient lift', 'Access']], pr: 6.5e6 },
    { n: 'Administrative office', ut: 'offices', tag: 'Offices', loc: 'Floors 5 to 12', img: ['o1', 'o2', 'o4'], d: 'Open-plan floors with full-height glazing and raised floors.', f: [['60–180 m²', 'Area'], ['3.2 m', 'Ceiling'], ['Open plan', 'Layout']], pr: 7.2e6 },
    { n: 'F&B unit', ut: 'retail', tag: 'F&B', loc: 'Ground floor, with terrace', img: ['f1', 'f4', 'f3'], d: 'Corner restaurants and cafés with outdoor terraces and kitchen extraction.', f: [['80–220 m²', 'Area'], ['30–60 m²', 'Terrace'], ['Provided', 'Extraction']], pr: 14e6 }
  ];
  const TOP = 96, STEP = 16, H = 440, stack = $('#ustack');
  stack.innerHTML = U.map((u, i) => `<article class="uc" style="top:${TOP + i * STEP}px;z-index:${i + 1}"><div class="ub">
    <div class="gal"><div class="strip">${u.img.map(f => `<img src="assets/units/${f}.jpg" alt="${u.n} interior" loading="lazy">`).join('')}</div>
      <span class="ctr">1 / ${u.img.length}</span><div class="nv"><button type="button" class="pv" aria-label="Previous photo">${ic('arrow', 'style="transform:rotate(180deg)"')}</button><button type="button" class="nx" aria-label="Next photo">${ic('arrow')}</button></div></div>
    <div class="uinf"><span class="loc"><span class="ut ut-${u.ut} ${u.ut}">${u.tag}</span>${u.loc}</span><h3>${u.n}</h3><p>${u.d}</p>
      <div class="ufx">${u.f.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      <div class="uact"><div class="pr"><span>Starting from</span><b>${egp(u.pr)}</b></div>
        <div class="r"><button type="button" class="cmpb" data-i="${i}"><span class="ico"><svg class="p" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><svg class="s" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-opacity=".3"/><path d="M12 3a9 9 0 019 9"/></svg><svg class="c" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="t">Compare</span></button>
        <a class="afb s" href="#interest" data-unit="${i}">Explore</a></div></div></div>
  </div><div class="dim"></div></article>`).join('');
  DMPbuttons(stack);
  const cards = $$('.uc', stack);
  cards.forEach((c, ci) => { let k = 0; const n = U[ci].img.length, strip = $('.strip', c), ctr = $('.ctr', c);
    const go = d => { k = (k + d + n) % n; strip.style.transform = `translateX(${-k * 100}%)`; ctr.textContent = `${k + 1} / ${n}`; };
    $('.nx', c).onclick = () => go(1); $('.pv', c).onclick = () => go(-1); });
  const stackUpdate = () => cards.forEach((c, i) => { const nx = cards[i + 1]; let k = 0;
    if (nx) { const a = c.getBoundingClientRect().top, b = nx.getBoundingClientRect().top; k = Math.max(0, Math.min(1, (a + H - b) / (H - STEP))); }
    $('.ub', c).style.transform = $('.dim', c).style.transform = `scale(${1 - .045 * k})`; $('.dim', c).style.opacity = .16 * k; });
  addEventListener('scroll', stackUpdate, { passive: true });

  // compare: plus → loading → check, tray at the bottom
  document.body.insertAdjacentHTML('beforeend', `<div class="tray" id="tray"><div class="tt">Compare<small id="trS"></small></div><div class="its" id="trI"></div><a class="afb w s" id="trC" href="#interest">Compare</a></div>`);
  const tray = $('#tray'); DMPbuttons(tray); const sel = [];
  const renderTray = () => { $('#trI').innerHTML = sel.map(i => `<span class="it"><img src="assets/units/${U[i].img[0]}.jpg" alt="">${U[i].n}</span>`).join('') + (sel.length < 2 ? '<span class="slot">Add one more</span>' : '');
    $('#trS').textContent = sel.length < 2 ? 'Pick a second unit type' : sel.length + ' unit types'; DMPlabel($('#trC'), sel.length < 2 ? 'Compare' : `Compare ${sel.length}`);
    tray.classList.toggle('show', sel.length > 0); onScroll(); };
  $$('.cmpb', stack).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i, k = sel.indexOf(i);
    if (k >= 0) { sel.splice(k, 1); b.classList.remove('added'); $('.t', b).textContent = 'Compare'; renderTray(); return; }
    if (sel.length >= 3) return; b.classList.add('loading');
    setTimeout(() => { b.classList.remove('loading'); b.classList.add('added'); $('.t', b).textContent = 'Added to compare'; sel.push(i); renderTray(); }, 650); }));

  // ---------- payment calculator ----------
  const S = { t: 0, down: 10, years: 6 };
  $('#cType').innerHTML = U.map((u, i) => `<button type="button" class="chip ut-${u.ut}" aria-pressed="${i === 0}" data-i="${i}">${u.n.replace('Administrative o', 'O')}</button>`).join('');
  // sliders snap to stops; every stop is a dash with its value under it
  const sl = (id, k, a, b, st, lab) => { const r = $(id), n = (b - a) / st;
    r.insertAdjacentHTML('afterbegin', `<span class="trk"></span><span class="fil"></span><span class="st">${Array.from({ length: n + 1 }, (_, i) => `<i style="left:${i / n * 100}%"></i>`).join('')}<em style="left:0">${lab(a)}</em><em>${lab(b)}</em></span>`);
    r.setAttribute('aria-valuemin', a); r.setAttribute('aria-valuemax', b);
    const set = x => { const bx = r.getBoundingClientRect(); S[k] = a + Math.round(Math.min(1, Math.max(0, (x - bx.left) / bx.width)) * n) * st; calc(); };
    r.addEventListener('pointerdown', e => { set(e.clientX); const mv = ev => set(ev.clientX); addEventListener('pointermove', mv); addEventListener('pointerup', () => removeEventListener('pointermove', mv), { once: true }); });
    r.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { S[k] = Math.min(b, Math.max(a, S[k] + (e.key === 'ArrowRight' ? st : -st))); calc(); e.preventDefault(); } });
    return () => { const p = (S[k] - a) / (b - a) * 100; $('.th', r).style.left = p + '%'; r.setAttribute('aria-valuenow', S[k]);
      $$('.st i', r).forEach((d, i) => d.classList.toggle('on', a + i * st <= S[k])); $('.fil', r).style.width = p + '%'; }; };
  const drawD = sl('#rDown', 'down', 5, 50, 5, v => v + '%'), drawY = sl('#rYears', 'years', 1, 8, 1, v => v + (v > 1 ? ' years' : ' year'));
  const calc = () => { const price = U[S.t].pr, down = price * S.down / 100, rest = price - down;
    $('#vPrice').textContent = Math.round(price).toLocaleString('en-US'); $('#vDown').textContent = `${S.down}% · ${egp(down)}`; $('#vYears').textContent = S.years + (S.years > 1 ? ' years' : ' year');
    $('#oMonth').textContent = egp(rest / (S.years * 12)); $('#oDown').textContent = egp(down); $('#oQ').textContent = egp(rest / (S.years * 4)); $('#oTot').textContent = egp(price);
    $$('#cType .chip').forEach((c, i) => c.setAttribute('aria-pressed', i === S.t)); drawD(); drawY(); };
  $$('#cType .chip').forEach(c => c.onclick = () => { S.t = +c.dataset.i; calc(); });
  calc();

  // ---------- location tabs ----------
  const L = [['default', 'Sokhna Road', '1.2 km · 2 min'], ['gov', 'Government District', '2.5 km · 5 min'], ['park', 'Family Park', '3 km · 6 min'], ['arts', 'City of Arts and Culture', '4 km · 8 min']];
  $('#loct').innerHTML = L.map(([k, n, d], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-k="${i}"><b>${n}</b><span>${d}</span></button>`).join('');
  $('#lmap').insertAdjacentHTML('afterbegin', L.map(([k, n], i) => `<img src="assets/img/loc-${k}.jpg" alt="Route from The Boulevard to ${n}" class="${i === 0 ? 'show' : ''}" loading="lazy">`).join(''));
  $$('#loct button').forEach(b => b.onclick = () => { const k = +b.dataset.k; $$('#loct button').forEach(x => x.setAttribute('aria-selected', x === b)); $$('#lmap img').forEach((im, i) => im.classList.toggle('show', i === k)); });

  // ---------- interest form ----------
  $('#fType').innerHTML = U.map((u, i) => `<button type="button" class="lf-chip" aria-pressed="${i === 0}" style="--c:${{ retail: '#775E37', clinics: '#E3CFBF', offices: '#151F6D' }[u.ut]}">${u.tag}</button>`).join('');
  // a navy pill glides to the chosen chip; the tick grows in once it lands
  const fT = $('#fType'); fT.classList.add('js'); fT.insertAdjacentHTML('afterbegin', '<span class="lf-ind" aria-hidden="true"></span>');
  const fInd = $('.lf-ind', fT), moveFInd = () => { const c = $('.lf-chip[aria-pressed="true"]', fT); if (!c) return;
    fInd.style.width = c.offsetWidth + 'px'; fInd.style.height = c.offsetHeight + 'px'; fInd.style.transform = `translate(${c.offsetLeft}px,${c.offsetTop}px)`; };
  const pickT = c => { $$('#fType .lf-chip').forEach(x => x.setAttribute('aria-pressed', x === c)); requestAnimationFrame(moveFInd); };
  $$('#fType .lf-chip').forEach(c => c.onclick = () => pickT(c));
  fInd.style.transition = 'none'; moveFInd(); requestAnimationFrame(() => fInd.style.transition = '');
  addEventListener('resize', moveFInd); document.fonts && document.fonts.ready.then(moveFInd);
  $$('[data-seg]').forEach(g => $$('button', g).forEach(b => b.onclick = () => $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b))));
  $$('[data-unit]').forEach(a => a.addEventListener('click', () => pickT($$('#fType .lf-chip')[+a.dataset.unit])));
  // country code picker: flag + code, searchable list under the field
  (() => { const btn = $('#ccBtn'); if (!btn) return; const fld = btn.closest('.mob');
    const C = [['eg','Egypt','20'],['sa','Saudi Arabia','966'],['ae','United Arab Emirates','971'],['kw','Kuwait','965'],['qa','Qatar','974'],['bh','Bahrain','973'],['om','Oman','968'],['jo','Jordan','962'],['lb','Lebanon','961'],['iq','Iraq','964'],['ly','Libya','218'],['sd','Sudan','249'],['ma','Morocco','212'],['tn','Tunisia','216'],['dz','Algeria','213'],['tr','Türkiye','90'],['gb','United Kingdom','44'],['de','Germany','49'],['fr','France','33'],['it','Italy','39'],['es','Spain','34'],['nl','Netherlands','31'],['ch','Switzerland','41'],['us','United States','1'],['ca','Canada','1'],['au','Australia','61'],['cn','China','86'],['in','India','91']];
    const pop = document.createElement('div'); pop.className = 'ccp'; pop.innerHTML = '<div class="q"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="text" placeholder="Search country or code" aria-label="Search country" autocomplete="off"></div><ul role="listbox" id="ccList" aria-label="Country code"></ul><div class="none">No matches</div>';
    document.body.appendChild(pop); const q = $('input', pop), ul = $('ul', pop); let sel = 'eg', act = 0, rows = [];
    btn.setAttribute('aria-controls', 'ccList');
    const draw = () => { const t = q.value.trim().toLowerCase().replace(/^\+/, '');
      rows = C.filter(c => !t || c[1].toLowerCase().includes(t) || c[2].startsWith(t));
      ul.innerHTML = rows.map((c, i) => `<li role="option" id="cc-${c[0]}" aria-selected="${c[0] === sel}" data-i="${i}"><img src="https://flagcdn.com/${c[0]}.svg" alt="" loading="lazy"><span>${c[1]}</span><em>+${c[2]}</em></li>`).join('');
      pop.classList.toggle('empty', !rows.length); act = Math.max(0, rows.findIndex(c => c[0] === sel)); mark(); };
    const mark = () => { $$('li', ul).forEach((l, i) => l.classList.toggle('act', i === act)); const l = ul.children[act]; if (l) { if (l.offsetTop < ul.scrollTop) ul.scrollTop = l.offsetTop; else if (l.offsetTop + l.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = l.offsetTop + l.offsetHeight - ul.clientHeight; q.setAttribute('aria-activedescendant', l.id); } };
    const place = () => { const r = fld.getBoundingClientRect(); pop.style.left = r.left + scrollX + 'px'; pop.style.top = r.bottom + scrollY + 6 + 'px'; pop.style.width = r.width + 'px'; };
    const open = () => { q.value = ''; draw(); place(); pop.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); setTimeout(() => q.focus({ preventScroll: true }), 30); };
    const close = (back) => { pop.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus({ preventScroll: true }); };
    const pick = c => { sel = c[0]; $('#ccv').textContent = '+' + c[2]; $('#ccFlag').src = `https://flagcdn.com/${c[0]}.svg`; btn.setAttribute('aria-label', `Country code: ${c[1]} +${c[2]}`); close(); $('#fm').focus({ preventScroll: true }); };
    btn.addEventListener('click', () => pop.classList.contains('open') ? close() : open());
    q.addEventListener('input', draw);
    q.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (rows.length) { act = (act + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length; mark(); } }
      else if (e.key === 'Enter') { e.preventDefault(); rows[act] && pick(rows[act]); } else if (e.key === 'Escape') close(true); else if (e.key === 'Tab') close(); });
    ul.addEventListener('mousemove', e => { const l = e.target.closest('li'); if (l && +l.dataset.i !== act) { act = +l.dataset.i; $$('li', ul).forEach((x, i) => x.classList.toggle('act', i === act)); } });
    ul.addEventListener('click', e => { const l = e.target.closest('li'); l && pick(rows[+l.dataset.i]); });
    document.addEventListener('pointerdown', e => { if (pop.classList.contains('open') && !pop.contains(e.target) && !btn.contains(e.target)) close(); });
    addEventListener('resize', () => pop.classList.contains('open') && place());
    addEventListener('scroll', () => pop.classList.contains('open') && place(), { passive: true });
  })();
  $('#leadForm').addEventListener('submit', e => { e.preventDefault(); const f = e.target; let ok = true;
    ['#fn', '#fe', '#fm'].forEach(id => { const el = $(id), v = el.value.trim(), bad = !v || (id === '#fe' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)); el.closest('.fld').classList.toggle('bad', bad); if (bad) ok = false; });
    if (ok) f.classList.add('sent'); });
  onScroll(); stackUpdate();
})();
