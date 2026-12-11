// First visit (SPAR-335): where this browser first arrived from. One cookie that spartansystems.us, the catalog and the
// app all read, written once and never overwritten. The app has the same code in government-data's
// src/utils/firstTouch.ts, and the catalog loads this file: change both together.
(function () {
  'use strict';
  var NAME = 'sp_ft';
  try {
    if (document.cookie.split('; ').some(function (c) { return c.indexOf(NAME + '=') === 0; })) return;

    var query = new URLSearchParams(location.search);
    // Lower-case letters, digits and the separators campaign tools use. Anything else, an email address included, is dropped.
    var tag = function (name) {
      var value = (query.get(name) || '').trim().toLowerCase();
      return value.length <= 100 && /^[a-z0-9][a-z0-9 _.+\-]*$/.test(value) ? value : '';
    };
    var referrer = '';
    try { referrer = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch (e) { /* not a URL */ }

    var touch = {
      v: 1,
      t: Date.now(),
      r: referrer,
      h: location.hostname.toLowerCase(),
      // The path alone, and no link token: a long segment with a digit, a capital or an underscore.
      p: location.pathname.replace(/\/(?=[a-z\-]*[A-Z0-9_])[A-Za-z0-9_\-]{20,}/g, '/:token').slice(0, 200),
      s: tag('utm_source'),
      m: tag('utm_medium'),
      c: tag('utm_campaign'),
      k: tag('utm_term'),
      n: tag('utm_content'),
      // Whether an ad click id was there. The id itself is not kept.
      a: ['gclid', 'gbraid', 'wbraid', 'gad_source', 'msclkid'].some(function (id) { return query.has(id); }) ? 1 : 0
    };

    var domain = /(^|\.)spartansystems\.us$/.test(location.hostname) ? '; Domain=.spartansystems.us' : '';
    document.cookie = NAME + '=' + encodeURIComponent(JSON.stringify(touch)) + '; Path=/; Max-Age=31536000; SameSite=Lax' +
      domain + (location.protocol === 'https:' ? '; Secure' : '');
  } catch (e) { /* cookies blocked */ }
})();
