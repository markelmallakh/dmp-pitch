// Expands <a class="afb">Label</a> into the arrow-fill markup (label, fill, hover label, arrow chip).
(()=>{const A='<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>';
document.querySelectorAll('.afb').forEach(b=>{if(b.querySelector('.afb-c'))return;const t=b.textContent.trim();
b.innerHTML=`<span class="afb-l">${t}</span><span class="afb-f" aria-hidden="true"></span><span class="afb-t" aria-hidden="true">${t}</span><span class="afb-c" aria-hidden="true"><i class="afb-i"><svg viewBox="0 0 24 24">${A}</svg></i><i class="afb-o"><svg viewBox="0 0 24 24">${A}</svg></i></span>`;});})();
// Deterministic hover driver for frame-by-frame video renders: p = 0 (rest) … 1 (fully hovered).
window.afbProgress=(el,p)=>{
  const e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2, q=1-e, cs=getComputedStyle(el);
  const h=el.offsetHeight, w=el.offsetWidth, c=parseFloat(cs.getPropertyValue('--c')), ir=parseFloat(cs.getPropertyValue('--ir'));
  const T=(h-c)/2*q, R=ir*q, L=(w-ir-c)*q;
  const f=el.querySelector('.afb-f'), t=el.querySelector('.afb-t'), i=el.querySelector('.afb-i'), o=el.querySelector('.afb-o');
  [f,t,i,o].forEach(n=>n.style.transition='none');
  f.style.top=f.style.bottom=T+'px'; f.style.right=R+'px'; f.style.left=L+'px'; f.style.opacity=p>0?1:0;
  t.style.clipPath=`inset(${T}px ${R}px ${T}px ${L}px round 999px)`; t.style.opacity=p>0?1:0;
  i.style.transform=`translateX(${-120*q}%) scale(${e})`; i.style.opacity=e;
  o.style.transform=`translateX(${70*e}%) scale(${q})`; o.style.opacity=q;
};
