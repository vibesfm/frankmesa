/* Website-only analytics. No form values, contact details, or native app content. */
(function () {
  'use strict';
  var config = {"hosts":["frankmesa.com","www.frankmesa.com"],"paths":["/","/frank","/frank/index","/frank/index.html","/frank/privacy","/frank/privacy.html","/frank/writing/what-25-years-in-business-taught-me-before-becoming-a-founder","/frank/writing/what-25-years-in-business-taught-me-before-becoming-a-founder.html","/old","/privacy","/writing/what-25-years-in-business-taught-me-before-becoming-a-founder"]};
  if (config.hosts.indexOf(location.hostname) < 0 || window.__franklySiteAnalytics) return;
  window.__franklySiteAnalytics = true;
  function cleanPath(value) {
    try {
      var url = new URL(value, location.origin);
      if (config.hosts.indexOf(url.hostname) < 0) return null;
      var path = url.pathname.replace(/\/$/, '') || '/';
      if (config.paths.indexOf(path) < 0) return null;
      return url.origin + path;
    } catch (_) { return null; }
  }
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', function (event) {
    var url = cleanPath(event.url);
    return url ? Object.assign({}, event, { url: url }) : null;
  });
  if (!document.querySelector('script[src="/_vercel/insights/script.js"]')) {
    var script = document.createElement('script');
    script.src = '/_vercel/insights/script.js';
    script.defer = true;
    document.head.appendChild(script);
  }
  var lastKey = '', lastAt = 0;
  document.addEventListener('click', function (event) {
    var anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!anchor || !cleanPath(location.href)) return;
    var target;
    try { target = new URL(anchor.href, location.origin); } catch (_) { return; }
    var name, destination;
    if (target.hostname === 'apps.apple.com') { name = 'app_store_click'; destination = 'apple'; }
    else if (target.hostname === 'play.google.com' && target.pathname === '/store/apps/details') { name = 'app_store_click'; destination = 'google_play'; }
    else if (target.protocol === 'mailto:') { name = 'contact_click'; destination = 'email'; }
    else if (target.protocol === 'tel:') { name = 'contact_click'; destination = 'phone'; }
    else return;
    var key = name + ':' + destination + ':' + location.pathname;
    if (key === lastKey && Date.now() - lastAt < 1000) return;
    lastKey = key; lastAt = Date.now();
    window.va('event', { name: name, data: { destination: destination, page: new URL(cleanPath(location.href)).pathname } });
  });
})();
