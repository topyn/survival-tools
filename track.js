/*
 * track.js — shared visit + outbound-link tracking for tools.survivalstorehouse.com
 *
 * 1. Analytics: loads Cloudflare Web Analytics (free, cookieless, no consent
 *    banner needed) once CF_BEACON_TOKEN is set below. Empty token = nothing loads.
 *    Get the token: Cloudflare dashboard → Analytics & Logs → Web Analytics →
 *    Add a site → tools.survivalstorehouse.com → copy the "token" from the snippet.
 *
 * 2. Outbound links: when a visitor clicks through to the shop, the wiki or an
 *    app store, the link is tagged at click time so the destination can tell the
 *    visit came from the tools (works for links the tools build in JavaScript too).
 *      shop / wiki  → utm_source=tools&utm_medium=<direct|embed>&utm_campaign=<page>
 *      Google Play  → referrer=utm_source%3Dtools%26utm_medium%3D...  (Play Console → Acquisition)
 *      App Store    → ct=tools-<page>  (App Store Connect campaign; needs pt= provider token to report)
 *    utm_medium is "embed" when the tool is running inside an iframe on
 *    survivalstorehouse.com, "direct" when opened on tools.survivalstorehouse.com.
 */
(function () {
  var CF_BEACON_TOKEN = 'ed484d6f5b8b437189c7542176ad1350'; // public by design (Cloudflare Web Analytics, added 1 Jan 2027)
  var APPLE_PROVIDER_TOKEN = ''; // ← optional: App Store Connect "pt" value

  if (CF_BEACON_TOKEN) {
    var s = document.createElement('script');
    s.type = 'module'; // as in Cloudflare's own snippet
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_BEACON_TOKEN }));
    document.head.appendChild(s);
  }

  var embedded = false;
  try { embedded = window.top !== window.self; } catch (e) { embedded = true; }
  var medium = embedded ? 'embed' : 'direct';
  var page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';

  function tag(a) {
    if (!a || !a.href || a.getAttribute('data-tagged')) return;
    var url;
    try { url = new URL(a.href); } catch (e) { return; }
    var host = url.hostname.replace(/^www\./, '');
    var p = url.searchParams;

    if (host === 'survivalstorehouse.com.au' || host === 'survivalstorehouse.com' || host === 'wiki.survivalstorehouse.com') {
      if (p.has('utm_source')) return;
      p.set('utm_source', 'tools');
      p.set('utm_medium', medium);
      p.set('utm_campaign', page);
    } else if (host === 'play.google.com') {
      if (p.has('referrer')) return;
      p.set('referrer', 'utm_source=tools&utm_medium=' + medium + '&utm_campaign=' + page);
    } else if (host === 'apps.apple.com') {
      if (p.has('ct')) return;
      p.set('ct', 'tools-' + page);
      if (APPLE_PROVIDER_TOKEN) p.set('pt', APPLE_PROVIDER_TOKEN);
    } else {
      return;
    }
    a.href = url.toString();
    a.setAttribute('data-tagged', '1');
  }

  function onClick(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    tag(a);
  }
  // Capture phase, before navigation; mousedown/auxclick also cover
  // middle-click and "open in new tab".
  document.addEventListener('mousedown', onClick, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
  document.addEventListener('touchstart', onClick, { capture: true, passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter') onClick(e); }, true);
})();
