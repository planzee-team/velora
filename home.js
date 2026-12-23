(function(){
  var grid = document.getElementById('grid');
  if (!grid) return;

  var ART = {mark:'#velora-mark', layers:'#art-layers', slice:'#art-slice'};
  var SVGNS = 'http://www.w3.org/2000/svg';
  var phoneIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>';

  function el(tag, cls){ var e = document.createElement(tag); if (cls) e.className = cls; return e; }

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
      var svg = document.createElementNS(SVGNS,'svg');
      svg.setAttribute('viewBox','0 0 100 100');
      var use = document.createElementNS(SVGNS,'use');
      use.setAttribute('href', ART[p.art] || ART.mark);
      svg.appendChild(use);
      art.appendChild(svg);
    }

    var info = el('div');
    var row = el('div','card__row');
    var h = el('h3'); h.textContent = p.name || '—';
    var price = el('span','card__price'); price.textContent = p.price || '';
    row.appendChild(h); row.appendChild(price);
    var sub = el('p','card__sub'); sub.textContent = p.desc || '';
    info.appendChild(row); info.appendChild(sub);

    if (tel){
      var cta = el('a','card__cta');
      cta.href = 'tel:' + tel;
      cta.setAttribute('data-cursor','link');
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

  fetch('products.json', {cache:'no-cache'})
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(data){
      var c = data.contact || {};
      var tel = c.phoneIntl || '';
      var items = data.products || [];
      var cards = items.map(function(p){ return buildCard(p, tel); });
      cards.forEach(function(card){ grid.appendChild(card); });
      if (!items.length){
        var empty = el('p','grid__empty');
        empty.textContent = 'ملف البيانات فاضي — ضيف منتجات في products.json.';
        grid.appendChild(empty);
      }
      setText('cPhone', c.phone);
      setText('cInsta', c.instagram);
      setText('cAddress', c.address);
      setText('cHours', c.hours);
      if (window.Velora) window.Velora.reveal(cards, 3);
    })
    .catch(function(){
      var err = el('p','grid__empty');
      err.textContent = 'تعذّر تحميل ملف البيانات (products.json).';
      grid.appendChild(err);
    });
})();
