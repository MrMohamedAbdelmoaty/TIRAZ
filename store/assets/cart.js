/* Tiraz store — shared cart state across pages (localStorage) */
(function(){
  var KEY = 'tiraz_cart_v1';
  window.TirazCart = {
    get: function(){
      try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ return []; }
    },
    set: function(arr){ localStorage.setItem(KEY, JSON.stringify(arr)); },
    count: function(){ return this.get().reduce(function(a,b){ return a + (b.qty||1); }, 0); },
    total: function(){ return this.get().reduce(function(a,b){ return a + (b.price||0); }, 0); },
    fmt: function(n){ return n.toLocaleString('ar-EG') + ' ر.س'; },
    renderBadge: function(){
      var el = document.getElementById('cartCount');
      if(el){ el.textContent = this.count(); }
    },
    renderDrawer: function(itemsBoxId, totalBoxId){
      var cart = this.get();
      var box = document.getElementById(itemsBoxId);
      var totalEl = document.getElementById(totalBoxId);
      this.renderBadge();
      if(!box) return;
      if(cart.length === 0){
        box.innerHTML = '<p class="empty">السلة فاضية — ابدأ بتصميم طلبك ✨</p>';
        if(totalEl) totalEl.textContent = '0 ر.س';
        return;
      }
      var self = this;
      box.innerHTML = cart.map(function(it, i){
        return '<div class="c-item">' +
          '<span class="c-swatch"><span style="width:22px;height:22px;border-radius:50%;display:block;background:' + (it.color||'#e8cf8f') + ';border:1px solid #ddd"></span></span>' +
          '<span><b>' + it.product + '</b>' +
          '<span>الاسم: ' + (it.name||'—') + ' · ' + (it.colorName||'') + ' · ×' + it.qty + '</span>' +
          '<button class="c-remove" onclick="TirazCart.remove(' + i + ');TirazCart.refreshDrawer()">حذف</button></span>' +
          '<span class="c-price">' + self.fmt(it.price) + '</span>' +
        '</div>';
      }).join('');
      if(totalEl) totalEl.textContent = this.fmt(this.total());
    },
    refreshDrawer: function(){ this.renderDrawer('cartItems','cartTotal'); },
    remove: function(i){ var c = this.get(); c.splice(i,1); this.set(c); this.renderBadge(); },
    add: function(item){ var c = this.get(); c.push(item); this.set(c); this.renderBadge(); },
    checkoutWA: function(phone){
      var cart = this.get();
      if(cart.length === 0) return false;
      var lines = cart.map(function(it){
        return '• ' + it.product + ' — الاسم: ' + (it.name||'—') + ' — ' + (it.colorName||'') + ' ×' + it.qty + ' = ' + it.price + ' ر.س';
      });
      var msg = 'السلام عليكم 🌿\nأريد إتمام الطلب من طِراز:\n\n' + lines.join('\n') + '\n\nالإجمالي: ' + this.fmt(this.total());
      window.open('https://wa.me/' + (phone||'966500000000') + '?text=' + encodeURIComponent(msg), '_blank');
      return true;
    }
  };
})();
