/* ============================================================
   PRELOADER  —  isolated component (timing only)
   ------------------------------------------------------------
   Shows the logo, then opens the page. Deliberately short:
   it waits for the window to finish loading, with a hard cap,
   so it never holds the page hostage.

   Swap the animation itself in preloader.css / the .loader markup;
   this file only decides when the curtain goes up.
   ============================================================ */
(function(){
  var doc = document.documentElement;
  var loader = document.getElementById('loader');
  var done = false;

  function finish(){
    if (done) return;
    done = true;
    if (loader) loader.classList.add('is-done');
    doc.classList.remove('is-locked');
    doc.classList.add('is-ready');
    setTimeout(function(){ if (loader) loader.style.display = 'none'; }, 900);
    document.dispatchEvent(new CustomEvent('velora:ready'));
  }

  if (!loader){ finish(); return; }

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  doc.classList.add('is-locked');

  if (reduced){ finish(); return; }

  var t0 = performance.now();
  (function waitOpen(){
    var elapsed = performance.now() - t0;
    if ((elapsed > 600 && document.readyState === 'complete') || elapsed > 1200) finish();
    else requestAnimationFrame(waitOpen);
  })();
})();
