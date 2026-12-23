(function(){
  var doc = document.documentElement;
  doc.classList.add('js');

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- loader ---------- */
  var loader = document.getElementById('loader'),
      bar = document.getElementById('loadBar'),
      num = document.getElementById('loadNum'),
      DUR = reduced ? 0 : 1000,
      start = performance.now(),
      done = false;

  doc.classList.add('is-locked');

  function finish(){
    if (done) return;
    done = true;
    if (loader) loader.classList.add('is-done');
    doc.classList.remove('is-locked');
    doc.classList.add('is-ready');
    setTimeout(function(){ if (loader) loader.style.display = 'none'; }, 1100);
    document.dispatchEvent(new CustomEvent('velora:ready'));
  }
  function tick(now){
    var p = Math.min(1, (now - start) / DUR), e = 1 - Math.pow(1 - p, 2.2);
    if (bar) bar.style.transform = 'scaleX(' + e + ')';
    if (num) num.textContent = Math.round(e * 100);
    if (p < 1) requestAnimationFrame(tick); else finish();
  }
  if (loader){ requestAnimationFrame(tick); setTimeout(finish, 4500); }
  else { finish(); }

  /* ---------- reveal ---------- */
  function reveal(els, stagger){
    if (!els || !els.length) return;
    [].slice.call(els).forEach(function(el, i){
      el.setAttribute('data-reveal','');
      if (stagger) el.style.transitionDelay = ((i % stagger) * 70) + 'ms';
    });
    if ('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, {rootMargin:'0px 0px -8% 0px', threshold:0.1});
      [].slice.call(els).forEach(function(el){ io.observe(el); });
    } else {
      [].slice.call(els).forEach(function(el){ el.classList.add('in'); });
    }
  }

  /* static reveals already in the markup */
  var groups = [].slice.call(document.querySelectorAll('[data-stagger]'));
  groups.forEach(function(g){
    var kids = [].slice.call(g.children);
    kids.forEach(function(c,i){
      c.setAttribute('data-reveal','');
      c.style.transitionDelay = (i * 70) + 'ms';
    });
  });
  var statics = [].slice.call(document.querySelectorAll('[data-reveal]')),
      masks = [].slice.call(document.querySelectorAll('.mask')),
      rules = [].slice.call(document.querySelectorAll('.rule'));

  if ('IntersectionObserver' in window){
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ en.target.classList.add('in'); io2.unobserve(en.target); }
      });
    }, {rootMargin:'0px 0px -8% 0px', threshold:0.12});
    statics.concat(masks, rules).forEach(function(el){ io2.observe(el); });
  } else {
    statics.concat(masks, rules).forEach(function(el){ el.classList.add('in'); });
  }

  /* hero / above-the-fold reveal after the curtain */
  function revealAboveFold(){
    var els = [].slice.call(document.querySelectorAll('.hero [data-reveal], .hero .mask, .p-hero [data-reveal], .p-hero .mask'));
    els.forEach(function(el,i){ setTimeout(function(){ el.classList.add('in'); }, i * 80); });
  }
  document.addEventListener('velora:ready', function(){ setTimeout(revealAboveFold, 60); });
  if (done) revealAboveFold();

  /* ---------- cursor ---------- */
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var cur = document.getElementById('cursor');
  if (fine && cur){
    var dot = cur.querySelector('.cursor__dot'),
        ring = cur.querySelector('.cursor__ring'),
        mx = innerWidth/2, my = innerHeight/2, rx = mx, ry = my, visible = false;
    document.body.classList.add('no-cursor');
    addEventListener('mousemove', function(e){
      mx = e.clientX; my = e.clientY;
      if (!visible){ visible = true; rx = mx; ry = my; cur.classList.remove('is-hidden'); }
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    }, {passive:true});
    document.addEventListener('mouseleave', function(){ cur.classList.add('is-hidden'); visible = false; });
    document.addEventListener('mouseover', function(e){
      var t = e.target.closest('[data-cursor]');
      cur.classList.toggle('is-view', !!(t && t.getAttribute('data-cursor') === 'view'));
      cur.classList.toggle('is-link', !!(t && t.getAttribute('data-cursor') === 'link'));
    });
    (function loop(){
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- scroll ---------- */
  var pbar = document.getElementById('progressBar'),
      nav = document.getElementById('nav'),
      heroMark = document.querySelector('.hero__mark'),
      heroRing = document.getElementById('heroRing'),
      heroInner = document.querySelector('.hero__inner'),
      ticking = false;

  function onScroll(){
    var y = window.scrollY || window.pageYOffset,
        h = doc.scrollHeight - innerHeight,
        p = h > 0 ? y / h : 0;
    if (pbar) pbar.style.transform = 'scaleX(' + p + ')';
    if (nav) nav.classList.toggle('is-stuck', y > 40);
    if (heroMark && !reduced){
      heroMark.style.transform = 'translate3d(0,' + (y * 0.12) + 'px,0)';
      if (heroRing) heroRing.style.transform = 'translate(-50%,-50%) scale(' + (1 + Math.min(y/1400, .22)) + ')';
      if (heroInner){
        heroInner.style.transform = 'translate3d(0,' + (y * 0.05) + 'px,0)';
        heroInner.style.opacity = String(Math.max(0, 1 - y/620));
      }
    }
    ticking = false;
  }
  addEventListener('scroll', function(){ if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
  onScroll();

  /* ---------- smooth anchors ---------- */
  document.addEventListener('click', function(e){
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id === '#' || id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    window.scrollTo({top: el.getBoundingClientRect().top + window.scrollY - 8, behavior: reduced ? 'auto' : 'smooth'});
  });

  window.Velora = {reveal: reveal, reduced: reduced};
})();
