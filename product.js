(function(){
  var params = new URLSearchParams(location.search);
  var id = params.get('id');
  var LOGOV = (function(){
    var l = document.querySelector('link[href*="style.css"]');
    var m = l && l.getAttribute('href').match(/[?&]v=(\d+)/);
    return m ? '?v=' + m[1] : '';
  })();
  var phoneIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>';


  function num(v){
    var m = String(v == null ? '' : v).replace(/[^\d.]/g, '');
    var n = parseFloat(m);
    return isFinite(n) ? n : 0;
  }

  function priceLabel(v){
    var n = num(v);
    if (!n) return String(v == null ? '' : v);
    return 'EGP ' + String(n);
  }

  function discountPct(p){
    var before = num(p.priceBefore), after = num(p.price);
    if (before > 0 && after > 0 && after < before) return Math.round((before - after) / before * 100);
    return 0;
  }

  function fixArabic(t){
    if (!t || !/[\u0600-\u06FF]/.test(t)) return t;
    return String(t)
      .replace(/"([^"]*)"/g, '\u00AB$1\u00BB')
      .replace(/\s-\s/g, ' \u2014 ');
  }

  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function placeholder(tagText){
    var ph = el('div','card__ph');
    var im = el('img');
    im.src = 'logo.jpg' + LOGOV; im.alt = ''; im.decoding = 'async';
    ph.appendChild(im);
    ph.appendChild(el('span', null, tagText || 'Placeholder'));
    return ph;
  }

  function fillMedia(node, p, tagText){
    node.innerHTML = '';
    if (p.image){
      var img = el('img');
      img.src = p.image; img.alt = p.name || ''; img.decoding = 'async';
      node.appendChild(img);
    } else {
      node.appendChild(placeholder(tagText));
    }
  }

  function render(data){
    var products = data.products || [];
    var index = -1;
    for (var i = 0; i < products.length; i++){ if (products[i].id === id){ index = i; break; } }

    if (index < 0){
      document.getElementById('pName').textContent = 'Product not found';
      document.getElementById('pDesc').appendChild(el('p', null, 'This product is not in the data file. Go back to the menu and pick another one.'));
      return;
    }

    var p = products[index];
    var c = data.contact || {};
    var tel = c.phoneIntl || '';

    document.title = (p.name || 'Product') + ' — VELORA';

    document.getElementById('pName').textContent = fixArabic(p.name) || '—';
    document.getElementById('pName').setAttribute('dir','auto');
    var pct = discountPct(p);
    var priceEl = document.getElementById('pPrice');
    priceEl.className = 'p-price price-set';
    priceEl.innerHTML = '';
    if (pct > 0){ var oldP = el('s','price-old'); oldP.textContent = priceLabel(p.priceBefore); priceEl.appendChild(oldP); }
    var nowP = el('span','price-new', priceLabel(p.price)); priceEl.appendChild(nowP);

    var desc = document.getElementById('pDesc');
    desc.innerHTML = '';
    if (p.long) { var lp = el('p', null, fixArabic(p.long)); lp.setAttribute('dir','auto'); desc.appendChild(lp); }
    if (p.desc) { var sp = el('p', null, fixArabic(p.desc)); sp.setAttribute('dir','auto'); desc.appendChild(sp); }
    if (!p.long && !p.desc) desc.appendChild(el('p', null, 'Placeholder description — the real copy goes here.'));

    var mainMedia = document.getElementById('pMain');
    fillMedia(mainMedia, p, 'Placeholder image');
    if (pct > 0){
      var badge = el('span','badge-discount');
      badge.textContent = '\u062E\u0635\u0645 ' + pct + '%';
      badge.setAttribute('dir','rtl');
      badge.setAttribute('lang','ar');
      mainMedia.appendChild(badge);
    }

    /* reserved video slot — stays hidden until products.json carries a video */
    var vwrap = document.getElementById('pVideo');
    var vid = document.getElementById('pVideoEl');
    if (p.video){
      vwrap.hidden = false;
      vid.src = p.video;
      vid.autoplay = true;
      vid.setAttribute('playsinline','');
    }

    var gal = document.getElementById('pGallery');
    gal.innerHTML = '';
    var shots = (p.gallery && p.gallery.length) ? p.gallery : [null, null, null];
    shots.slice(0,3).forEach(function(src){
      var cell = el('div');
      if (src){
        var img = el('img'); img.src = src; img.alt = p.name || ''; img.loading = 'lazy';
        cell.appendChild(img);
      } else {
        cell.appendChild(placeholder('Placeholder'));
      }
      gal.appendChild(cell);
    });

    var btn = document.getElementById('orderBtn');
    var note = document.getElementById('orderNote');
    btn.innerHTML = '<span>Order by Call</span>' + phoneIcon;
    if (tel){
      btn.href = 'tel:' + tel;
      btn.classList.remove('is-off');
      btn.setAttribute('data-cursor','link');
    } else {
      btn.removeAttribute('href');
      btn.classList.add('is-off');
      btn.setAttribute('aria-disabled','true');
      note.textContent = 'Phone number not set in the data file yet';
    }
    document.body.classList.add('has-bar');
    if (window.Velora && window.Velora.initPulse) window.Velora.initPulse();

    var next = products[(index + 1) % products.length];
    var nx = document.getElementById('pNext');
    nx.innerHTML = '';
    var label = el('div');
    label.appendChild(el('small', null, 'Next sweet'));
    var a = el('a', null, next.name || '—');
    a.href = 'product.html?id=' + encodeURIComponent(next.id);
    label.appendChild(a);
    nx.appendChild(label);
    var all = el('a', null, 'All sweets');
    all.href = 'index.html#menu';
    all.style.fontSize = '14px';
    nx.appendChild(all);

    if (window.Velora) window.Velora.reveal([document.getElementById('pPrice'), desc, document.querySelector('.p-specs')], 2);

    var bar = document.getElementById('orderBar');
    if (document.documentElement.classList.contains('is-ready')){
      setTimeout(function(){ bar.classList.add('in'); }, 400);
    } else {
      document.addEventListener('velora:ready', function(){
        setTimeout(function(){ bar.classList.add('in'); }, 400);
      });
    }
  }

  window.Velora.loadProducts()
    .then(render)
    .catch(function(){
      var d = document.getElementById('pDesc');
      if (d) d.appendChild(el('p', null, 'Could not load the data file (products.json).'));
    });
})();
