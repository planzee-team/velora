(function(){
  var grid = document.getElementById('grid');
  if (!grid) return;

  var phoneIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>';


  function num(v){
    var m = String(v == null ? '' : v).replace(/[^\d.]/g, '');
    var n = parseFloat(m);
    return isFinite(n) ? n : 0;
  }

  /* prices are stored as digits; the site shows "EGP 85". Legacy "EGP 85" values are cleaned on read. */
  function priceLabel(v){
    var n = num(v);
    if (!n) return String(v == null ? '' : v);
    return 'EGP ' + String(n);
  }

  /* discount % = round((before - after) / before * 100); 0 when there is no real discount */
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

  function el(tag, cls){ var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  function placeholder(){
    var ph = el('div','card__ph');
    var im = el('img');
    im.src = 'logo.jpg'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
    ph.appendChild(im);
    return ph;
  }

  function buildCard(p, tel){
    var card = el('article','card');
    card.setAttribute('data-cursor','view');

    var link = el('a','card__link');
    link.href = 'product.html?id=' + encodeURIComponent(p.id);
    link.setAttribute('aria-label', p.name || '');
    card.appendChild(link);

    var art = el('div','card__art');
    if (p.image){
      var img = el('img','card__img');
      img.src = p.image; img.alt = p.name || ''; img.loading = 'lazy'; img.decoding = 'async';
      art.appendChild(img);
    } else {
      art.appendChild(placeholder());
    }

    var pct = discountPct(p);
    if (pct > 0){
      var badge = el('span','badge-discount');
      badge.textContent = '\u062E\u0635\u0645 ' + pct + '%';
      badge.setAttribute('dir','rtl');
      badge.setAttribute('lang','ar');
      art.appendChild(badge);
    }

    var info = el('div');
    var row = el('div','card__row');
    var h = el('h3'); h.textContent = fixArabic(p.name) || '—'; h.setAttribute('dir','auto');
    var priceWrap = el('span','price-set');
    if (pct > 0){ var oldP = el('s','price-old'); oldP.textContent = priceLabel(p.priceBefore); priceWrap.appendChild(oldP); }
    var price = el('span','card__price price-new'); price.textContent = priceLabel(p.price);
    priceWrap.appendChild(price);
    row.appendChild(h); row.appendChild(priceWrap);
    var sub = el('p','card__sub'); sub.textContent = fixArabic(p.desc) || ''; sub.setAttribute('dir','auto');
    if (/[\u0600-\u06FF]/.test(p.name || '')) row.setAttribute('dir','rtl');
    info.appendChild(row); info.appendChild(sub);

    if (tel){
      var cta = el('a','card__cta');
      cta.href = 'tel:' + tel;
      cta.setAttribute('data-cursor','link');
      cta.setAttribute('data-pulse','');
      cta.innerHTML = '<span>Order by Call</span>' + phoneIcon;
      info.appendChild(cta);
    } else {
      var off = el('span','card__cta is-off');
      off.textContent = 'Order by Call';
      info.appendChild(off);
    }

    card.appendChild(art); card.appendChild(info);
    return card;
  }

  function setText(id, val){
    var e = document.getElementById(id);
    if (e) e.textContent = val || '—';
  }

  window.Velora.loadProducts()
    .then(function(data){
      if (window.Velora && window.Velora.applyImages) window.Velora.applyImages(data.images);
      var c = data.contact || {};
      var tel = c.phoneIntl || '';
      var items = data.products || [];
      var fresh = [], ordinary = [];
      items.forEach(function(p){ (p.section === 'ordinary' ? ordinary : fresh).push(p); });

      var cards = fresh.map(function(p){ return buildCard(p, tel); });
      cards.forEach(function(card){ grid.appendChild(card); });
      if (!items.length){
        var empty = el('p','grid__empty');
        empty.textContent = 'No products in the data file yet — add them in products.json.';
        grid.appendChild(empty);
      }

      var gridOrd = document.getElementById('gridOrdinary');
      var ordCards = ordinary.map(function(p){ return buildCard(p, tel); });
      if (gridOrd){
        if (ordCards.length){
          ordCards.forEach(function(card){ gridOrd.appendChild(card); });
        } else {
          var note = el('p','grid__empty');
          note.textContent = 'Products for this section will be added here.';
          gridOrd.appendChild(note);
        }
      }
      setText('cPhone', c.phone);
      setText('cAddress', c.address);

      var order = document.getElementById('cOrder');
      var hint = document.getElementById('cOrderHint');
      if (order){
        if (tel){ order.setAttribute('href', 'tel:' + tel); if (hint) hint.parentNode.removeChild(hint); }
        else { order.setAttribute('href', '#contact'); }
      }

      var socials = c.socials || {};
      [].forEach.call(document.querySelectorAll('[data-social]'), function(a){
        var url = socials[a.getAttribute('data-social')] || '';
        var small = a.querySelector('small');
        if (url){
          a.setAttribute('href', url);
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener');
          a.classList.remove('is-placeholder');
          if (small) small.parentNode.removeChild(small);
        } else {
          a.setAttribute('href', '#');
          a.classList.add('is-placeholder');
          a.addEventListener('click', function(ev){ ev.preventDefault(); });
        }
      });
      if (window.Velora) window.Velora.reveal(cards.concat(ordCards), 3);
      if (window.Velora && window.Velora.initPulse) window.Velora.initPulse();
    })
    .catch(function(){
      var err = el('p','grid__empty');
      err.textContent = 'Could not load the data file (products.json).';
      grid.appendChild(err);
    });
})();
