(function(){
  var doc = document.documentElement;
  doc.classList.add('js');

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  if (document.documentElement.classList.contains('is-ready')) revealAboveFold();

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

  /* ---------- pulsing call buttons (IntersectionObserver + CSS) ---------- */
  var pulseLive = [], pulseIO = null;
  function initPulse(){
    if (reduced || !('IntersectionObserver' in window)) return;
    if (!pulseIO){
      pulseIO = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          var t = en.target;
          if (en.isIntersecting){
            if (t.classList.contains('is-off')) return;
            var d = Math.min(pulseLive.length, 5) * 0.18;
            t.style.setProperty('--pulse-delay', d.toFixed(2) + 's');
            t.classList.add('is-pulsing');
            if (pulseLive.indexOf(t) < 0) pulseLive.push(t);
          } else {
            t.classList.remove('is-pulsing');
            var i = pulseLive.indexOf(t);
            if (i > -1) pulseLive.splice(i,1);
          }
        });
      }, {threshold:0.4});
    }
    [].slice.call(document.querySelectorAll('[data-pulse]')).forEach(function(e){
      if (e.getAttribute('data-pulse-on')) return;
      e.setAttribute('data-pulse-on','');
      pulseIO.observe(e);
    });
  }

  /* ---------- products: the admin API first, the bundled file as fallback ---------- */
  var API_BASE = 'https://velora-api-kjlb.onrender.com';
  function loadProducts(){
    function local(){
      return fetch('products.json', {cache:'no-cache'}).then(function(r){
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }
    if (!API_BASE || !('fetch' in window)) return local();
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 2500);
    return fetch(API_BASE.replace(/\/+$/, '') + '/api/products', {signal: ctrl ? ctrl.signal : undefined})
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(data){
        clearTimeout(timer);
        if (!data || !Array.isArray(data.products) || !data.products.length) return local();
        if (data.images && Object.keys(data.images).length) return data;
        return local().then(function(l){ data.images = (l && l.images) || {}; return data; }).catch(function(){ return data; });
      })
      .catch(function(){ clearTimeout(timer); return local(); });
  }


  /* ---------- site images (hero + section slots), managed from the admin panel ---------- */
  function applyImages(images){
    if (!images || typeof images !== 'object') return;
    var hero = images.hero;
    var heroEl = document.querySelector('.hero');
    var bg = document.getElementById('heroBg');
    if (hero && bg && heroEl){
      var pre = new Image();
      pre.onload = function(){
        bg.style.backgroundImage = 'url("' + hero + '")';
        bg.classList.add('is-on');
        heroEl.classList.add('hero--img');
        var lg = heroEl.querySelector('.hero__logo img');
        if (lg && !lg.getAttribute('data-alpha')) {
          lg.setAttribute('data-alpha', '1');
          lg.setAttribute('src', 'logo-alpha.webp');
        }
      };
      pre.src = hero;
    }
    ['menu','story','contact'].forEach(function(key){
      var sec = document.getElementById(key);
      var src = images[key];
      if (sec && src){
        sec.style.setProperty('--band-img','url("' + src + '")');
        sec.classList.add('section--img');
      }
    });
  }

  window.Velora = {reveal: reveal, reduced: reduced, initPulse: initPulse, loadProducts: loadProducts, applyImages: applyImages};
  initPulse();
})();
