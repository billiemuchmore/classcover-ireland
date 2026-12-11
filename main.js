/* ============================================================
   ClassCover Ireland — main.js
   Vanilla JS only. No jQuery.
   ============================================================ */

// ----------------------------------------------------------
// Google Tag Manager — auto-inject if not already in page
// ----------------------------------------------------------
(function () {
  if (!document.querySelector('script[src*="gtm.js?id=GTM-NZ52F3ND"]')) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var f = document.getElementsByTagName('script')[0];
    var j = document.createElement('script');
    j.async = true;
    j.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NZ52F3ND';
    f.parentNode.insertBefore(j, f);
  }
})();

// ----------------------------------------------------------
// CookieYes consent — auto-inject if not already in page (fallback).
// The hardcoded head snippet is preferred (it loads earlier and gates
// GTM/GA from first paint); this is a safety net so a page that forgets
// it still surfaces a consent banner.
// ----------------------------------------------------------
(function () {
  if (!document.getElementById('cookieyes')) {
    var s = document.createElement('script');
    s.id = 'cookieyes';
    s.type = 'text/javascript';
    s.src = 'https://cdn-cookieyes.com/client_data/10929c6c8f533925aae98aa2a8da772b/script.js';
    var first = document.getElementsByTagName('script')[0];
    first.parentNode.insertBefore(s, first);
  }
})();

(function () {
  'use strict';

  // ----------------------------------------------------------
  // Hamburger menu
  // ----------------------------------------------------------
  const toggle = document.querySelector('.nav-toggle');
  const drawer = document.querySelector('.nav-drawer');

  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close drawer when a link inside it is clicked
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close drawer on outside click
    document.addEventListener('click', function (e) {
      if (!toggle.contains(e.target) && !drawer.contains(e.target)) {
        drawer.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ----------------------------------------------------------
  // FAQ accordion
  // ----------------------------------------------------------
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');

      // Close all open items
      document.querySelectorAll('.faq-item.is-open').forEach(function (openItem) {
        openItem.classList.remove('is-open');
        openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      // Open the clicked item if it was closed
      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ----------------------------------------------------------
  // Smooth scroll for anchor links (supplements CSS scroll-behavior
  // for browsers that don't support it, and handles nav offset)
  // ----------------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const id = anchor.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });


  // ----------------------------------------------------------
  // Australia geolocation popup
  // Country is set as a cookie by Vercel Edge Middleware (middleware.ts)
  // from the x-vercel-ip-country header. No external fetch needed.
  // ----------------------------------------------------------
  if (!localStorage.getItem('au-popup-dismissed')) {
    var match = document.cookie.match(/(?:^|;\s*)visitor-country=([^;]+)/);
    if (match && match[1] === 'AU') {
      setTimeout(showAuPopup, 3000);
    }
  }

  function showAuPopup() {
    var popup = document.createElement('div');
    popup.className = 'au-popup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-modal', 'true');
    popup.setAttribute('aria-label', 'Visit ClassCover Australia');
    popup.innerHTML =
      '<div class="au-popup-box">' +
        '<button class="au-popup-close" aria-label="Close">&#x2715;</button>' +
        '<div class="au-popup-flag">🇦🇺</div>' +
        '<h3>Looks like you\'re in Australia</h3>' +
        '<p>You\'re on the ClassCover Ireland site. The Australian site might be what you\'re looking for.</p>' +
        '<a href="https://www.classcover.com.au/" target="_blank" rel="noopener" class="btn">Go to ClassCover Australia</a>' +
      '</div>';
    document.body.appendChild(popup);

    requestAnimationFrame(function () {
      popup.classList.add('is-visible');
    });

    popup.querySelector('.au-popup-close').addEventListener('click', function () {
      dismissAuPopup(popup);
    });

    popup.addEventListener('click', function (e) {
      if (e.target === popup) dismissAuPopup(popup);
    });

    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape') {
        dismissAuPopup(popup);
        document.removeEventListener('keydown', onKey);
      }
    });
  }

  function dismissAuPopup(popup) {
    popup.classList.remove('is-visible');
    localStorage.setItem('au-popup-dismissed', '1');
    setTimeout(function () { popup.remove(); }, 300);
  }

})();

// ----------------------------------------------------------
// Conversion tracking — EOI Typeform popups + GA4 + Meta Pixel
// Fires ONE conversion per genuine EOI completion, on the page
// where the visitor (and their ad UTMs) actually are — not on a
// thank-you-page view. Meta Pixel is consent-gated via CookieYes;
// GA4 rides the existing CookieYes Consent Mode setup.
// ----------------------------------------------------------
(function () {
  'use strict';

  var META_PIXEL_ID = '2735393030169285';

  // Live Typeform vanity IDs (as linked in the HTML) -> embed form id + segment.
  // Only these two EOI forms are turned into popups; other Typeforms
  // (contact message, data-rights, infopack, calculator) are left alone.
  // NOTE: createPopup() needs the FORM id (the vanity id in the form URL,
  // rtcon.typeform.com/to/<id>), NOT the long data-tf-live embed id — the
  // latter loads Typeform's marketing page instead of the form.
  var FORMS = {
    EHewmpE4: { id: 'EHewmpE4', type: 'school_pilot', name: 'Ireland Schools Pilot' },
    ipkaJI47: { id: 'ipkaJI47', type: 'waitlist',     name: 'Ireland Waitlist' },
    cgg2vCHU: { id: 'cgg2vCHU', type: 'webinar_feedback', name: 'Webinar Feedback' }
    // School training access (KLkgh47M) and the demo gate (xCXgyhcg) moved to
    // HubSpot in Dec 2026. See the HubSpot school forms block below.
  };

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

  // --- Capture UTMs, persist across internal navigation (sessionStorage) ---
  function captureUtms() {
    var params = new URLSearchParams(window.location.search);
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem('cc_utms') || '{}'); } catch (e) {}
    var out = {}, found = false;
    UTM_KEYS.forEach(function (k) {
      var v = params.get(k);
      if (v) { out[k] = v; found = true; }
    });
    if (found) {
      try { sessionStorage.setItem('cc_utms', JSON.stringify(out)); } catch (e) {}
      return out;
    }
    return stored;
  }
  var UTMS = captureUtms();

  // --- Consent: has the visitor accepted the "advertisement" category? ---
  function adConsentGranted() {
    var m = document.cookie.match(/cookieyes-consent=([^;]+)/);
    return !!m && /advertisement:yes/.test(decodeURIComponent(m[1]));
  }

  // --- Meta Pixel: load + base PageView only once ad consent exists ---
  var pixelLoaded = false;
  function loadPixel() {
    if (pixelLoaded || !adConsentGranted()) return;
    pixelLoaded = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ?
        n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
      n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  if (adConsentGranted()) loadPixel();
  document.addEventListener('cookieyes_consent_update', loadPixel);

  // --- Cookie reader (for the Meta _fbp / _fbc match keys sent to CAPI) ---
  function getCookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
    return m ? decodeURIComponent(m[1]) : '';
  }

  // --- Shared event id so the browser Pixel and the server CAPI event
  //     deduplicate into ONE conversion (Meta matches on event_id). ---
  function newEventId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'eoi-' + Date.now() + '-' + Math.round(Math.random() * 1e9);
  }

  // --- EOI submit: stash the pending conversion, then send the visitor to
  //     the on-site /thank-you page, where the single conversion actually
  //     fires. Firing on the stable landing page (not mid-redirect) is what
  //     makes both the Pixel and the CAPI call reliable. Both EOI Typeforms
  //     (sub waitlist + school pilot) come through here. ---
  function fireConversion(cfg) {
    var pending = {
      type: cfg.type,
      name: cfg.name,
      eventId: newEventId(),
      utms: UTMS,
      ts: Date.now()
    };
    try { sessionStorage.setItem('cc_pending_eoi', JSON.stringify(pending)); } catch (e) {}
    window.location.assign('/thank-you');
  }

  // --- Server-side Conversions API. Collects NO PII: matches on the
  //     _fbp/_fbc cookies plus the IP + User-Agent the server sees. Sends the
  //     same event_id as the Pixel so Meta dedupes the browser+server pair. ---
  function sendCapi(payload) {
    try {
      payload.fbp = getCookie('_fbp');
      payload.fbc = getCookie('_fbc');
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/capi', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('/api/capi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: body,
          keepalive: true
        });
      }
    } catch (e) {}
  }

  // --- /thank-you: fire the ONE conversion for the EOI just completed.
  //     Reads the pending marker set at submit, fires once, then clears it so
  //     a refresh or back-button cannot double-count. A /thank-you visit with
  //     no pending marker (bookmark, direct hit) fires nothing. ---
  function fireThankYouConversion() {
    if (!/^\/thank-you(?:\.html)?(?:\/|$)/.test(location.pathname)) return;
    var pending = null;
    try { pending = JSON.parse(sessionStorage.getItem('cc_pending_eoi') || 'null'); } catch (e) {}
    if (!pending || !pending.eventId) return;
    try { sessionStorage.removeItem('cc_pending_eoi'); } catch (e) {}

    var eventId = pending.eventId;

    // GA4 — event name stays "conversion" (the dashboard keys on it).
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'conversion', {
        event_category: 'form',
        event_label: 'eoi_' + pending.type,
        signup_type: pending.type,
        event_id: eventId
      });
    }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'eoi_conversion', signup_type: pending.type, event_id: eventId });

    // Meta — only when the advertisement category is consented.
    if (adConsentGranted()) {
      loadPixel();
      if (window.fbq) {
        window.fbq('track', 'CompleteRegistration',
          { content_name: pending.name },
          { eventID: eventId });
      }
      sendCapi({
        event_name: 'CompleteRegistration',
        event_id: eventId,
        event_source_url: location.href,
        signup_type: pending.type,
        utms: pending.utms || {}
      });
    }
  }
  fireThankYouConversion();

  // --- Typeform popup CSS. The next/embed SDK does NOT auto-inject its
  //     popup stylesheet when invoked programmatically (createPopup). Without
  //     it the popup opens as a tiny unstyled iframe while still locking page
  //     scroll — i.e. an invisible form on a frozen page. Load it explicitly. ---
  function ensurePopupCss() {
    if (document.querySelector('link[href*="embed.typeform.com/next/css/popup.css"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://embed.typeform.com/next/css/popup.css';
    document.head.appendChild(l);
  }

  // --- Typeform embed SDK loader (don't double-load: infopack/calculator already use it) ---
  function withEmbedSdk(cb) {
    ensurePopupCss();
    if (window.tf && window.tf.createPopup) return cb();
    var existing = document.querySelector('script[src*="embed.typeform.com/next/embed.js"]');
    if (existing) {
      var poll = setInterval(function () {
        if (window.tf && window.tf.createPopup) { clearInterval(poll); cb(); }
      }, 100);
      return;
    }
    var s = document.createElement('script');
    s.src = 'https://embed.typeform.com/next/embed.js';
    s.async = true;
    s.onload = cb;
    document.head.appendChild(s);
  }

  // --- Rewire EOI links into popups that fire the conversion on submit ---
  function wirePopups() {
    var links = document.querySelectorAll('a[href*="typeform.com/to/"]');
    Array.prototype.forEach.call(links, function (a) {
      var m = (a.getAttribute('href') || '').match(/typeform\.com\/to\/([A-Za-z0-9]+)/);
      var cfg = m && FORMS[m[1]];
      if (!cfg) return; // only our two EOI forms
      a.addEventListener('click', function (e) {
        e.preventDefault();
        withEmbedSdk(function () {
          if (!a._ccPopup) {
            var opts = { hidden: UTMS };
            if (cfg.redirectTo) {
              // Redirect the parent window, not the popup iframe. Typeform's own
              // "redirect on completion" would navigate inside the iframe.
              opts.onSubmit = function () { window.location.href = cfg.redirectTo; };
            } else if (cfg.type !== 'webinar_feedback') {
              opts.onSubmit = function () { fireConversion(cfg); };
            }
            a._ccPopup = window.tf.createPopup(cfg.id, opts);
          }
          a._ccPopup.open();
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wirePopups);
  } else {
    wirePopups();
  }

  // --- Webinar registration conversion ---
  // The /info-session/registered/ page is reached only via WebinarGeek's
  // post-sign-up redirect, so landing there = a completed registration.
  // DELIBERATELY uses its OWN event names (GA4 "webinar_registration", Meta
  // "Schedule") so webinar regs are NOT lumped into the main EOI sign-up
  // conversion ("conversion" / "CompleteRegistration"). Fires once per session
  // so a refresh doesn't double-count. Base Meta PageView already builds the
  // retargeting audience on this page.
  function fireWebinarConversion() {
    if (!/^\/info-session\/registered(\/|$)/.test(location.pathname)) return;
    try {
      if (sessionStorage.getItem('cc_webinar_conv')) return;
      sessionStorage.setItem('cc_webinar_conv', '1');
    } catch (e) {}
    var eventId = newEventId();
    // GA4 — distinct event name; mark "webinar_registration" as a key event
    // in GA4 if you want it counted as a conversion.
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'webinar_registration', {
        event_category: 'webinar',
        event_label: 'ireland_info_session',
        signup_type: 'webinar',
        event_id: eventId
      });
    }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'webinar_registration', signup_type: 'webinar', event_id: eventId });
    // Meta — "Schedule" (registered for a timed event), distinct from the EOI
    // "CompleteRegistration". Consent-gated; shares event_id with GA4.
    if (adConsentGranted()) {
      loadPixel();
      if (window.fbq) {
        window.fbq('track', 'Schedule',
          { content_name: 'Ireland Info Session' },
          { eventID: eventId });
      }
    }
  }
  fireWebinarConversion();

  // --- App-store click-out conversion (subs/SNA download CTA) ---
  // The subs waitlist Typeform is retired; the measurable subs conversion is
  // now a click-out to the App Store / Google Play (links on /subs/download/
  // and /subs/launch/). Fires GA4 "app_store_click" (mark it a key event in
  // GA4 to import into Google Ads) and Meta "Lead" + CAPI with a shared
  // event_id for dedupe. Counted once per store per session so repeat taps
  // don't inflate numbers. sendBeacon survives the same-tab navigation to
  // the store. iOS strips referrer/params at the store door, so this click
  // is the last attributable moment on the web side.
  function wireStoreClicks() {
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      var a = e.target.closest('a[href*="apps.apple.com"], a[href*="play.google.com"]');
      if (!a) return;
      var store = /apps\.apple\.com/.test(a.href) ? 'ios' : 'android';
      // School app downloads (/schools/app/) are not a sub/SNA lead. They get
      // their own GA4 event and never fire app_store_click or Meta "Lead".
      if (a.getAttribute('data-app-audience') === 'school') {
        var schoolKey = 'cc_school_store_click_' + store;
        try {
          if (sessionStorage.getItem(schoolKey)) return;
          sessionStorage.setItem(schoolKey, '1');
        } catch (err) {}
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'school_app_store_click', {
            event_category: 'app',
            event_label: store,
            store: store,
            page_path: location.pathname
          });
        }
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'school_app_store_click', store: store });
        return;
      }
      var onceKey = 'cc_store_click_' + store;
      var repeat = false;
      try {
        repeat = !!sessionStorage.getItem(onceKey);
        sessionStorage.setItem(onceKey, '1');
      } catch (err) {}
      if (repeat) return;
      var eventId = newEventId();
      // GA4 — distinct event name, one per store per session.
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'app_store_click', {
          event_category: 'app',
          event_label: store,
          store: store,
          signup_type: 'sub_app_download',
          event_id: eventId
        });
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'app_store_click', store: store, event_id: eventId });
      // Meta — "Lead" (intent), distinct from the schools "CompleteRegistration".
      if (adConsentGranted()) {
        loadPixel();
        if (window.fbq) {
          window.fbq('track', 'Lead',
            { content_name: 'ClassCover app ' + (store === 'ios' ? 'App Store' : 'Google Play') + ' click', content_category: 'app_download' },
            { eventID: eventId });
        }
        sendCapi({
          event_name: 'Lead',
          event_id: eventId,
          event_source_url: location.href,
          signup_type: 'sub_app_download',
          store: store,
          utms: UTMS
        });
      }
    }, true); // capture phase: fires even if another handler stops propagation
  }
  wireStoreClicks();

  // --- School sign-up click-out conversion (schools CTA) ---
  // "Create your school account" links go to booking.classcoverapp.com/
  // welcome-onboard, where sign-up finishes inside the web app. This click is
  // the last moment the site can see, so it is the schools conversion. Fires
  // GA4 "school_signup_click" (mark it a key event in GA4 to import into
  // Google Ads) and Meta "SubmitApplication" + CAPI with a shared event_id.
  // Distinct from the EOI "CompleteRegistration" and the subs "Lead". Counted
  // once per session so repeat clicks don't inflate numbers.
  function wireSchoolSignupClicks() {
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      var a = e.target.closest('a[href*="booking.classcoverapp.com/welcome-onboard"]');
      if (!a) return;
      var repeat = false;
      try {
        repeat = !!sessionStorage.getItem('cc_school_signup_click');
        sessionStorage.setItem('cc_school_signup_click', '1');
      } catch (err) {}
      if (repeat) return;
      var eventId = newEventId();
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'school_signup_click', {
          event_category: 'signup',
          event_label: location.pathname,
          signup_type: 'school_account',
          event_id: eventId
        });
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'school_signup_click', event_id: eventId });
      if (adConsentGranted()) {
        loadPixel();
        if (window.fbq) {
          window.fbq('track', 'SubmitApplication',
            { content_name: 'School account sign-up click', content_category: 'school_signup' },
            { eventID: eventId });
        }
        sendCapi({
          event_name: 'SubmitApplication',
          event_id: eventId,
          event_source_url: location.href,
          signup_type: 'school_account',
          utms: UTMS
        });
      }
    }, true);
  }
  wireSchoolSignupClicks();

  // --- Report downloads (plain link tracking, not a conversion) ---
  // Any link carrying data-report-download (e.g. the Morning Scramble
  // report PDF on /morning-scramble/) fires GA4 "report_download" with
  // the file name and which button was used (the attribute's value:
  // hero, hero-cover, closing). Every click counts, so the totals are
  // download clicks. No Meta event: the report is free and ungated, so
  // it is deliberately not a lead. GA4's own automatic file_download
  // event may also fire; report this one, which carries the placement.
  function wireReportDownloads() {
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      var a = e.target.closest('a[data-report-download]');
      if (!a) return;
      var file = (a.getAttribute('href') || '').split('/').pop();
      var placement = a.getAttribute('data-report-download') || 'unknown';
      var params = {
        event_category: 'report',
        event_label: file,
        file_name: file,
        link_placement: placement,
        page_path: location.pathname,
        transport_type: 'beacon'
      };
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'report_download', params);
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'report_download', file_name: file, link_placement: placement });
    }, true);
  }
  wireReportDownloads();
})();

// ------------------------------------------------------------
// Reviews carousel
// ------------------------------------------------------------
(function () {
  'use strict';

  const carousels = document.querySelectorAll('.reviews-carousel');
  if (!carousels.length) return;

  carousels.forEach(function (root) {
    const track = root.querySelector('.rc-track');
    const prev = root.querySelector('.rc-prev');
    const next = root.querySelector('.rc-next');
    const card = track && track.querySelector('.review-card');
    if (!track || !card) return;

    const dots = root.parentElement.querySelector('.rc-dots');
    const cards = track.querySelectorAll('.review-card');

    // How many cards are on show at the current breakpoint. Measured off the
    // track's content box, not clientWidth, which includes the inline padding
    // that holds the card shadow.
    function perPage() {
      const cs = getComputedStyle(track);
      const gap = parseFloat(cs.columnGap || '20') || 20;
      const w = card.getBoundingClientRect().width + gap;
      const inner = track.clientWidth
        - (parseFloat(cs.paddingLeft) || 0)
        - (parseFloat(cs.paddingRight) || 0);
      return Math.max(1, Math.round(inner / w));
    }

    // Advance by exactly the number of cards on show, so each click or dot
    // turns a clean page and cards always come to rest on the content edge.
    function step() {
      const gap = parseFloat(getComputedStyle(track).columnGap || '20') || 20;
      return perPage() * (card.getBoundingClientRect().width + gap);
    }

    function buildDots() {
      if (!dots) return;
      const per = perPage();
      const total = Math.ceil(cards.length / per);
      if (dots.childElementCount === total) return;
      dots.textContent = '';
      for (let i = 0; i < total; i++) {
        const first = i * per + 1;
        const last = Math.min(cards.length, (i + 1) * per);
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'rc-dot';
        dot.setAttribute('aria-label',
          first === last ? 'Show review ' + first
                         : 'Show reviews ' + first + ' to ' + last);
        dot.addEventListener('click', function () {
          track.scrollTo({ left: i * step(), behavior: 'smooth' });
        });
        dots.appendChild(dot);
      }
    }

    function syncDots() {
      if (!dots || !dots.childElementCount) return;
      const active = Math.min(
        dots.childElementCount - 1,
        Math.round(track.scrollLeft / step())
      );
      Array.prototype.forEach.call(dots.children, function (dot, i) {
        if (i === active) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    }

    function syncButtons() {
      // scroll-snap parks the first card just past the track's side padding,
      // so compare with a tolerance rather than against an exact 0.
      const EPS = 12;
      const max = track.scrollWidth - track.clientWidth;
      if (prev) prev.disabled = track.scrollLeft <= EPS;
      if (next) next.disabled = track.scrollLeft >= max - EPS;
    }

    if (prev) prev.addEventListener('click', function () {
      track.scrollBy({ left: -step(), behavior: 'smooth' });
    });
    if (next) next.addEventListener('click', function () {
      track.scrollBy({ left: step(), behavior: 'smooth' });
    });

    track.addEventListener('scroll', function () {
      syncButtons();
      syncDots();
    }, { passive: true });
    window.addEventListener('resize', function () {
      buildDots();
      syncButtons();
      syncDots();
    });

    // Keyboard support when the track has focus
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        track.scrollBy({ left: step(), behavior: 'smooth' });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        track.scrollBy({ left: -step(), behavior: 'smooth' });
      }
    });

    buildDots();
    syncButtons();
    syncDots();
  });
})();

// ------------------------------------------------------------
// Tawk.to live chat
// Consent-gated behind the CookieYes "functional" category, the same way
// the Meta Pixel is gated behind "advertisement". Tawk drops cookies to
// keep a chat session alive, so on an EU site it cannot load before the
// visitor has accepted. Loads immediately once consent is given, without
// needing a page reload.
// ------------------------------------------------------------
(function () {
  'use strict';

  var TAWK_SRC = 'https://embed.tawk.to/6a5875d00380e71d525229cf/1jtkooe1p';
  var loaded = false;

  function functionalConsentGranted() {
    var m = document.cookie.match(/cookieyes-consent=([^;]+)/);
    return !!m && /functional:yes/.test(decodeURIComponent(m[1]));
  }

  function loadTawk() {
    if (loaded || !functionalConsentGranted()) return;
    loaded = true;
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();
    var s = document.createElement('script');
    s.async = true;
    s.src = TAWK_SRC;
    s.charset = 'UTF-8';
    s.setAttribute('crossorigin', '*');
    var first = document.getElementsByTagName('script')[0];
    first.parentNode.insertBefore(s, first);
  }

  loadTawk();
  document.addEventListener('cookieyes_consent_update', loadTawk);
})();

// ------------------------------------------------------------
// Reliable on-load anchor jump
// The site sets `scroll-behavior: smooth` on <html>, which is right for
// in-page clicks but unreliable for a shared link that arrives with a hash:
// the smooth scroll starts before images and embeds have settled, layout
// shifts under it, and the browser often lands short or not at all. Re-apply
// the jump once after load, instantly, so links like
// /subs/how-to/#set-up-your-profile land on the right video every time.
// ------------------------------------------------------------
(function () {
  'use strict';

  if (!window.location.hash || window.location.hash.length < 2) return;

  var settled = false;

  function jump() {
    if (settled) return;
    var id = decodeURIComponent(window.location.hash.slice(1));
    var target = document.getElementById(id);
    if (!target) return;
    settled = true;
    // 'instant' deliberately: the browser has already tried and failed to
    // animate this, a second animation from a half-scrolled position is worse.
    try {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    } catch (e) {
      target.scrollIntoView(true);
    }
  }

  // Give layout a moment to settle, then correct the position.
  window.addEventListener('load', function () {
    setTimeout(jump, 60);
  });

  // If the visitor scrolls first, leave them alone.
  window.addEventListener('wheel', function () { settled = true; }, { passive: true, once: true });
  window.addEventListener('touchstart', function () { settled = true; }, { passive: true, once: true });
})();

// ---------------------------------------------------------------------------
// Vimeo video engagement -> GA4
// ---------------------------------------------------------------------------
// The Academy gate counts Typeform submissions, which is who asked for
// training, not who did any. These events measure the watching: a start, then
// 25/50/75% milestones, then a completion. Together they answer "did schools
// actually train" and "which feature do people re-watch", which the gate
// cannot.
//
// GA4's recommended video schema is used (video_start / video_progress /
// video_complete with video_title, video_provider, video_percent), so the
// events slot into GA4 reporting without custom definitions. Mark video_start
// as a key event if you want it in Google Ads.
//
// Runs on any page with a Vimeo embed: the training tracks, /demo/watch/,
// /subs/how-to/ and the homepage. The player.js SDK is only fetched when the
// page actually has an embed. Titles come from Vimeo itself, falling back to
// the iframe title attribute, so a renamed video reports its new name without
// a code change. Milestones fire once each per player per page view, so
// scrubbing back does not inflate the counts.
(function () {
  var frames = document.querySelectorAll('iframe[src*="player.vimeo.com"]');
  if (!frames.length) return;

  var sdk = document.createElement('script');
  sdk.src = 'https://player.vimeo.com/api/player.js';
  sdk.async = true;
  sdk.onload = function () {
    if (!window.Vimeo || !window.Vimeo.Player) return;
    Array.prototype.forEach.call(frames, wire);
  };
  document.head.appendChild(sdk);

  function send(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
    window.dataLayer = window.dataLayer || [];
    var payload = { event: name };
    for (var k in params) { if (params.hasOwnProperty(k)) payload[k] = params[k]; }
    window.dataLayer.push(payload);
  }

  function wire(frame) {
    var player;
    try { player = new window.Vimeo.Player(frame); } catch (err) { return; }

    var title = frame.getAttribute('title') || 'Untitled video';
    var duration = 0;
    var started = false;
    var hit = {};

    player.getVideoTitle().then(function (t) { if (t) title = t; }).catch(function () {});
    player.getDuration().then(function (d) { duration = Math.round(d); }).catch(function () {});

    function base() {
      return {
        video_title: title,
        video_provider: 'vimeo',
        video_duration: duration,
        page_path: window.location.pathname
      };
    }

    player.on('play', function () {
      if (started) return;
      started = true;
      send('video_start', base());
    });

    player.on('timeupdate', function (data) {
      var pct = Math.floor((data.percent || 0) * 100);
      [25, 50, 75].forEach(function (m) {
        if (pct >= m && !hit[m]) {
          hit[m] = true;
          var p = base();
          p.video_percent = m;
          send('video_progress', p);
        }
      });
    });

    player.on('ended', function () {
      if (hit.done) return;
      hit.done = true;
      var p = base();
      p.video_percent = 100;
      send('video_complete', p);
    });
  }
})();

// ----------------------------------------------------------
// HubSpot school forms (Dec 2026). Replace the school-side Typeforms.
// Any element with data-hs-form="<key>" opens a branded modal holding the
// HubSpot form. Portal 443147068 lives in HubSpot's ap1 (Australia) region.
//
// - Uses the v2 embed (hbspt.forms.create). These are legacy-editor forms
//   (built through the Forms API), which the v4 embed cannot load: it
//   returns "Form not found". v2 draws the form in a same-origin iframe;
//   css: '' drops HubSpot's theme and styleFrame() links /hubspot-form.css
//   in instead. The modal around it is .hsm in styles.css.
// - The HubSpot script loads only when a visitor clicks to open a form, so
//   nothing from HubSpot runs on page load (consent stays with CookieYes).
// - Hidden UTM fields are filled from sessionStorage cc_utms, falling back
//   to the URL query string. lead_magnet is prefilled inside each form.
// - Each form redirects after submit from its own HubSpot settings. Do not
//   add a redirect here.
// - After a successful submit, posts form + school + county (nothing else)
//   to /api/form-alert, which sends the Slack alert.
// - Schools only. Never point a sub or SNA journey at these forms.
// ----------------------------------------------------------
(function () {
  'use strict';

  var PORTAL_ID = '443147068';
  var REGION = 'ap1';
  var SCRIPT_SRC = 'https://js-' + REGION + '.hsforms.net/forms/embed/v2.js';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

  var HS_FORMS = {
    infopack:   { id: 'd38a6561-5c70-4db9-8872-391531b1d6df', title: 'Get the infopack' },
    demo:       { id: '4829ede3-5fd5-4e36-a54b-64a106eec257', title: 'Watch the demo' },
    calculator: { id: '7eeacad4-cd9b-439b-8ce2-48be3eef1a11', title: 'Run the numbers' },
    training:   { id: '784b8531-6c73-49b7-8f09-68860784f07c', title: 'Get access to training' },
    replay:     { id: '66e313a9-2325-484a-b04b-cdc329730d04', title: 'Watch the replay' }
  };

  function utmValues() {
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem('cc_utms') || '{}') || {}; } catch (e) {}
    var params = new URLSearchParams(window.location.search);
    var out = {};
    UTM_KEYS.forEach(function (k) {
      var v = stored[k] || params.get(k);
      if (v) out[k] = String(v).slice(0, 250);
    });
    return out;
  }

  // --- Load the v2 embed script once, on first open ---
  var scriptState = 'idle'; // idle | loading | loaded | failed
  var waiting = [];
  function withHubSpot(cb, onFail) {
    if (scriptState === 'loaded') return cb();
    if (scriptState === 'failed') return onFail();
    waiting.push(cb);
    if (scriptState === 'loading') return;
    scriptState = 'loading';
    var s = document.createElement('script');
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = function () {
      scriptState = 'loaded';
      waiting.splice(0).forEach(function (fn) { fn(); });
    };
    s.onerror = function () { scriptState = 'failed'; waiting = []; onFail(); };
    document.head.appendChild(s);
  }

  var dialogs = {};
  function buildDialog(key, cfg) {
    var dlg = document.createElement('dialog');
    dlg.className = 'hsm';
    dlg.setAttribute('aria-labelledby', 'hsm-title-' + key);
    dlg.innerHTML =
      '<div class="hsm-card">' +
        '<div class="hsm-head">' +
          '<h2 class="hsm-title" id="hsm-title-' + key + '"></h2>' +
          '<button type="button" class="hsm-close" aria-label="Close">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="hsm-body">' +
          '<div class="hsm-skeleton" aria-hidden="true"><span></span><span></span><span></span><span></span><span class="hsm-skel-btn"></span></div>' +
          '<div class="hsm-error" hidden>The form didn’t load. Please refresh the page and try again.</div>' +
          '<div class="hsm-form" id="hsm-form-' + key + '"></div>' +
        '</div>' +
      '</div>';
    dlg.querySelector('.hsm-title').textContent = cfg.title;
    dlg.querySelector('.hsm-close').addEventListener('click', function () { dlg.close(); });
    // A click on the backdrop (outside the card) closes.
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('hsm-lock');
      if (dlg._trigger && dlg._trigger.focus) dlg._trigger.focus({ preventScroll: true });
    });
    document.body.appendChild(dlg);
    return dlg;
  }

  function showFailed(dlg) {
    if (dlg.classList.contains('is-ready')) return;
    dlg.classList.add('is-failed');
    dlg.querySelector('.hsm-error').hidden = false;
  }

  // The v2 embed draws the form inside a same-origin iframe, so page CSS
  // can't reach it. Link Poppins and /hubspot-form.css into that iframe.
  function styleFrame(formEl) {
    var doc = formEl && formEl.ownerDocument;
    if (!doc || doc === document || doc.getElementById('cc-hsf-css')) return;
    [
      'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
      location.origin + '/hubspot-form.css'
    ].forEach(function (href, i) {
      var l = doc.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      if (i === 1) l.id = 'cc-hsf-css';
      doc.head.appendChild(l);
    });
    // HubSpot sizes the iframe before our styles land, and again only on its
    // own events. Keep it matched to the form so nothing is clipped (error
    // messages included).
    var frame = doc.defaultView && doc.defaultView.frameElement;
    if (frame && doc.body && 'ResizeObserver' in window) {
      new ResizeObserver(function () {
        requestAnimationFrame(function () {
          frame.style.height = doc.body.scrollHeight + 'px';
        });
      }).observe(doc.body);
    }
  }

  function markReady(dlg, formEl) {
    styleFrame(formEl);
    // Escape inside the iframe never reaches the dialog, so close it here.
    var doc = formEl.ownerDocument;
    if (doc !== document && !doc._ccEsc) {
      doc._ccEsc = true;
      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') dlg.close();
      });
    }
    var utms = utmValues();
    Object.keys(utms).forEach(function (k) {
      var input = formEl.querySelector('input[name="' + k + '"]');
      if (input) {
        input.value = utms[k];
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    dlg.classList.add('is-ready');
    dlg.classList.remove('is-failed');
    dlg.querySelector('.hsm-error').hidden = true;
    var first = formEl.querySelector('input:not([type="hidden"]), select, textarea');
    if (first && dlg.open) first.focus({ preventScroll: true });
  }

  function renderForm(key, cfg, dlg) {
    if (dlg._rendered) return;
    dlg._rendered = true;
    window.hbspt.forms.create({
      region: REGION,
      portalId: PORTAL_ID,
      formId: cfg.id,
      target: '#hsm-form-' + key,
      css: '',
      onFormReady: function (form) {
        // v2 hands over a jQuery object or a plain element, depending on
        // whether jQuery is on the page.
        var el = form && form.jquery ? form[0] : form;
        if (el) markReady(dlg, el);
      },
      // Read the two alert fields just before HubSpot sends the form...
      onFormSubmit: function (form) {
        var el = form && form.jquery ? form[0] : form;
        dlg._alert = readAlertFields(el);
      },
      // ...and alert Slack only once HubSpot confirms a successful submit.
      onFormSubmitted: function (form, data) {
        var vals = data && data.submissionValues;
        var a = dlg._alert || {};
        if (vals) a = { school: vals.company || a.school, county: vals.county || a.county };
        sendAlert(key, a);
      }
    });
  }

  function readAlertFields(el) {
    if (!el || !el.querySelector) return {};
    var school = el.querySelector('[name="company"]');
    var county = el.querySelector('[name="county"]');
    return { school: school ? school.value : '', county: county ? county.value : '' };
  }

  // Slack alert via /api/form-alert. Form + school + county ONLY: never a
  // person's name, email or phone. Once per page load per form. sendBeacon
  // survives HubSpot's redirect straight after submit.
  var alerted = {};
  function sendAlert(key, a) {
    if (alerted[key] || !a || !a.school) return;
    alerted[key] = true;
    var payload = { form: key, school: String(a.school).slice(0, 200) };
    if (key !== 'training' && a.county) payload.county = String(a.county);
    var body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/form-alert', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('/api/form-alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: body,
          keepalive: true
        });
      }
    } catch (e) {}
  }

  function openForm(key, trigger) {
    var cfg = HS_FORMS[key];
    if (!cfg) return;
    var dlg = dialogs[key] || (dialogs[key] = buildDialog(key, cfg));
    dlg._trigger = trigger;
    document.documentElement.classList.add('hsm-lock');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    withHubSpot(function () { renderForm(key, cfg, dlg); }, function () { showFailed(dlg); });
    // HubSpot can also fail after its script loads (blocked request, outage).
    // If the form isn't ready in 15s, say so rather than shimmer forever.
    if (!dlg._timer) {
      dlg._timer = setTimeout(function () { showFailed(dlg); }, 15000);
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-hs-form]');
    if (!t) return;
    e.preventDefault();
    openForm(t.getAttribute('data-hs-form'), t);
  });
})();
