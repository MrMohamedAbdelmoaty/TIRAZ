/* =========================================================
   Tiraz DB helper — Supabase REST via fetch (no SDK, no build)
   ✅ متصل بمشروع School — كل الجداول ببادئة tiraz_
   ========================================================= */
window.TirazDB = (function(){
  function cfg(){ return window.TIRAZ_CONFIG || {}; }
  function enabled(){ var c = cfg(); return !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY); }
  function prefix(){ return (cfg().TABLE_PREFIX || 'tiraz_'); }
  function tbl(name){ return prefix() + name; }
  function adminToken(){ return localStorage.getItem('tiraz_admin_token') || ''; }

  function headers(withToken, minimal){
    var c = cfg();
    var h = {
      'apikey': c.SUPABASE_ANON_KEY,
      'Authorization': 'Bearer ' + c.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      'Prefer': minimal ? 'return=minimal' : 'return=representation'
    };
    if(withToken){ h['x-admin-token'] = adminToken(); }
    return h;
  }

  async function req(method, path, body, opts){
    if(!enabled()) return { ok:false, reason:'not_configured' };
    opts = opts || {};
    try{
      var c = cfg();
      var res = await fetch(c.SUPABASE_URL + '/rest/v1/' + path, {
        method: method,
        headers: headers(!!opts.admin, method === 'POST' && !opts.admin),
        body: body ? JSON.stringify(body) : undefined
      });
      var txt = await res.text();
      var data = null;
      try { data = txt ? JSON.parse(txt) : null; } catch(e){ data = txt; }
      if(!res.ok){ console.warn('[TirazDB]', method, path, res.status, data); return { ok:false, status:res.status, error:data }; }
      return { ok:true, data: data };
    }catch(e){
      console.warn('[TirazDB] network error', e);
      return { ok:false, error:String(e) };
    }
  }

  function makeRef(){
    var d = new Date(); var y = d.getFullYear();
    var rnd = Math.floor(1000 + Math.random()*9000);
    return 'TZ-' + y + '-' + rnd;
  }

  return {
    enabled: enabled,
    makeRef: makeRef,
    table: tbl,
    token: adminToken,
    setToken: function(t){ localStorage.setItem('tiraz_admin_token', t); },
    clearToken: function(){ localStorage.removeItem('tiraz_admin_token'); },

    /* ---------- AUTH ---------- */
    async checkAdmin(tok){
      if(!enabled()) return { ok:false, reason:'not_configured' };
      try{
        var c = cfg();
        var res = await fetch(c.SUPABASE_URL + '/rest/v1/rpc/' + tbl('check_admin'), {
          method:'POST',
          headers:{ apikey:c.SUPABASE_ANON_KEY, Authorization:'Bearer '+c.SUPABASE_ANON_KEY, 'Content-Type':'application/json' },
          body: JSON.stringify({ tok: tok })
        });
        if(!res.ok) return { ok:false, status:res.status };
        var v = await res.json();
        return { ok: !!v, checked:true };
      }catch(e){ return { ok:false, error:'network', detail:String(e) }; }
    },

    /* ---------- تغيير باسورد الأدمن ---------- */
    async changeAdminPassword(oldTok, newTok){
      if(!enabled()) return { ok:false, reason:'not_configured' };
      try{
        var c = cfg();
        var res = await fetch(c.SUPABASE_URL + '/rest/v1/rpc/' + tbl('set_admin_token'), {
          method:'POST',
          headers:{ apikey:c.SUPABASE_ANON_KEY, Authorization:'Bearer '+c.SUPABASE_ANON_KEY, 'Content-Type':'application/json' },
          body: JSON.stringify({ old_tok: oldTok, new_tok: newTok })
        });
        if(!res.ok) return { ok:false, status:res.status };
        var v = await res.json();
        return { ok: !!v };
      }catch(e){ return { ok:false, error:'network' }; }
    },

    /* ---------- PUBLIC (يستخدمها المتجر) ---------- */
    async getSettings(){
      var r = await req('GET', tbl('site_settings') + '?id=eq.1&limit=1');
      if(r.ok && Array.isArray(r.data) && r.data[0]) return r.data[0];
      return null;
    },
    async getProducts(){
      var r = await req('GET', tbl('products') + '?is_active=eq.true&order=sort_order.asc');
      return (r.ok && Array.isArray(r.data)) ? r.data : null;
    },

    /* ---------- ORDERS (زوار) ---------- */
    async saveOrder(order, items){
      var ref = order.order_ref || makeRef();
      order.order_ref = ref;
      /* خزّن العناصر كملخص نصي داخل الطلب (لأن الزائر مالوش صلاحية قراءة ID الطلب بعد الإدخال) */
      if(Array.isArray(items) && items.length){
        order.customer_note = (order.customer_note ? order.customer_note + ' | ' : '') +
          'ITEMS: ' + items.map(function(i){
            return (i.product_name||'') + ' ×' + (i.qty||1) + (i.embroidery_name ? ' (' + i.embroidery_name + ')' : '');
          }).join(', ');
      }
      var r = await req('POST', tbl('orders'), order);
      return { ref: ref, ok: r.ok, status: r.status };
    },
    async saveQuote(q){ return req('POST', tbl('quotes'), q); },
    async saveSubscriber(email, locale){ return req('POST', tbl('subscribers'), { email:email, locale:locale||'ar' }); },

    /* ---------- ADMIN ---------- */
    async adminList(name, query){
      return req('GET', tbl(name) + (query ? ('?' + query) : ''), null, { admin:true });
    },
    async adminUpdate(name, id, patch){
      return req('PATCH', tbl(name) + '?id=eq.' + id, patch, { admin:true });
    },
    async adminDelete(name, id){
      return req('DELETE', tbl(name) + '?id=eq.' + id, null, { admin:true });
    },
    async adminInsert(name, row){
      return req('POST', tbl(name), row, { admin:true });
    },
    async adminUpdateSettings(patch){
      return req('PATCH', tbl('site_settings') + '?id=eq.1', patch, { admin:true });
    }
  };
})();
