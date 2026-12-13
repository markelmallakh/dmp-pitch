// Shared footer: shown as a "coming soon" skeleton until the footer is designed.
(() => {
  const f = document.querySelector('footer.ft'); if (!f) return;
  f.className = 'tz tz-ft'; f.setAttribute('aria-label', 'Footer, coming soon');
  f.innerHTML = `<div class="wrap"><div class="tz-box"><div class="skl" aria-hidden="true"><div class="ftop"><div class="col"><i class="sb h"></i><i class="sb h s"></i></div><i class="sb btn"></i></div><div class="cols4"><div class="col"><i class="sb h xs"></i><i class="sb l s"></i><i class="sb l s"></i><i class="sb l xs"></i></div><div class="col"><i class="sb h xs"></i><i class="sb l s"></i><i class="sb l s"></i><i class="sb l xs"></i></div><div class="col"><i class="sb h xs"></i><i class="sb l s"></i><i class="sb l s"></i><i class="sb l xs"></i></div><div class="col"><i class="sb h xs"></i><i class="sb l s"></i><i class="sb l s"></i><i class="sb l xs"></i></div></div></div><div class="tz-m" role="status"><span class="tz-st">Footer</span><h3>The finest details are saved for last.</h3></div></div></div>`;
})();
