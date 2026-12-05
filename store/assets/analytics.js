/* =========================================================
   Tiraz Analytics — مجاني بالكامل
   - GA4: حط Measurement ID في تريجز الـscript تحت (G-XXXXXXX)
   - Meta Pixel: حط ID (اختياري)
   - بدون أي ID = بيشتغل صامت
   - Special events: add_to_cart / b2b_quote / checkout_whatsapp
   ========================================================= */
(function(){
  var GA4_ID = "";      // مثال: "G-ABC123XYZ"
  var META_ID = "";     // مثال: "123456789012345"

  /* ---- GA4 ---- */
  if(GA4_ID){
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA4_ID);
  }

  /* ---- Meta Pixel ---- */
  if(META_ID){
    !function(f,b,e,v,n,t,s){
      if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)
    }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', META_ID);
    fbq('track', 'PageView');
  }

  /* ---- unified event ---- */
  window.tirazTrack = function(eventName, params){
    params = params || {};
    if(window.gtag) gtag('event', eventName, params);
    if(window.fbq){
      var map = {
        add_to_cart: 'AddToCart',
        begin_checkout: 'InitiateCheckout',
        b2b_quote: 'Lead',
        checkout_whatsapp: 'Contact'
      };
      if(map[eventName]) fbq('track', map[eventName], params);
    }
  };
})();
