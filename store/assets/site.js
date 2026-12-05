/* =========================================================
   Tiraz Site — يطبق إعدادات site_settings (للموقع العام فقط)
   مافيش أي ضرر لو Supabase مش مربوط (يسيب القيم الثابتة كما هي)
   ========================================================= */
(function(){
  var S = null;

  function setText(sel, val){
    if(!val) return;
    document.querySelectorAll(sel).forEach(function(el){
      if(el.children.length === 0) el.textContent = val;
    });
  }
  function setHTML(sel, val){ document.querySelectorAll(sel).forEach(function(el){ el.innerHTML = val; }); }

  function apply(){
    if(!S) return;

    /* -- البراند -- */
    document.querySelectorAll('.logo-txt b').forEach(function(el){
      if(/طِراز|ط¦راز/.test(el.textContent)) el.textContent = S.brand_name_ar || el.textContent;
    });
    document.title = (S.brand_name_ar ? S.brand_name_ar + ' | ' : '') + document.title.split('|').slice(1).join('|').trim();

    /* -- شريط الإعلان + رقم الواتساب في topbar -- */
    var tb = document.querySelector('.topbar');
    if(tb && S.announcement){
      var spans = tb.querySelectorAll('span');
      if(spans.length >= 2) spans[1].innerHTML = S.announcement;
    }

    /* -- رقم الواتساب في كل الروابط -- */
    if(S.whatsapp){
      var wa = String(S.whatsapp).replace(/[^0-9]/g,'');
      document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function(a){
        a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + wa);
      });
      document.querySelectorAll('a[href*="wa.me/"]').forEach(function(a){
        a.href = a.href.replace(/wa\.me\/(\d+)/, 'wa.me/' + wa);
      });
      /* نصوص على الشاشة زي "واتساب: 9665..." */
      document.querySelectorAll('li').forEach(function(li){
        if(/واتساب/.test(li.textContent) && /\d{9,}/.test(li.textContent)){
          li.innerHTML = li.innerHTML.replace(/\d{9,}/g, wa);
        }
      });
    }

    /* -- إيميل -- */
    if(S.email){
      document.querySelectorAll('li').forEach(function(li){
        if(/✉️/.test(li.textContent)) li.innerHTML = '✉️ ' + S.email;
      });
    }

    /* -- عنوان الهيرو -- (يدعم تنسيق *كلمة* ذهبي) -- */
    if(S.hero_title){
      var h1 = document.querySelector('.hero h1, .page-hero h1');
      if(h1){
        var parts = String(S.hero_title).split('*');
        h1.innerHTML = parts.map(function(p,i){ return i % 2 === 1 ? '<em>' + p + '</em>' : p; }).join('').replace(/\n/g,'<br>');
      }
    }
    if(S.hero_sub){
      var lead = document.querySelector('.hero p.lead, .page-hero p');
      if(lead) lead.textContent = S.hero_sub;
    }

    /* -- الفوتر: سجل / ضريبي -- */
    if(S.cr_number || S.vat_number){
      document.querySelectorAll('.foot-bottom span').forEach(function(sp){
        if(/——|———|سجل/.test(sp.textContent)){
          sp.textContent = 'سجل تجاري: ' + (S.cr_number||'—') + ' · الرقم الضريبي: ' + (S.vat_number||'—');
        }
      });
    }

    /* -- عنوان المتجر والعنوان -- */
    if(S.address){
      document.querySelectorAll('li').forEach(function(li){
        if(/📍/.test(li.textContent)) li.innerHTML = '📍 ' + S.address;
      });
    }

    /* -- الشحن في الـconfig runtime (تستخدمه الصفحات لاحقًا) -- */
    if(window.TIRAZ_CONFIG && S.shipping_makkah){
      TIRAZ_CONFIG.SHIPPING = {
        MAKKAH: Number(S.shipping_makkah) || 25,
        WEST: Number(S.shipping_west) || 30,
        KSA: Number(S.shipping_ksa) || 35,
        FREE_ABOVE: Number(S.free_above) || 300
      };
    }

    /* -- اسم الأدمن في صفحة عن المشغل -- */
    if(S.admin_name){
      document.querySelectorAll('[data-admin-name]').forEach(function(el){ el.textContent = S.admin_name; });
    }
  }

  function boot(){
    if(!window.TirazDB || !TirazDB.enabled()) return;
    TirazDB.getSettings().then(function(s){
      if(s){ S = s; apply(); }
    }).catch(function(){});
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.TirazSite = { getSettings: function(){ return S; }, apply: apply };
})();
