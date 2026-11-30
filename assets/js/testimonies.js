/* =====================================================================
   testimonies.js - testimonies.html: every alumni testimony in full, from
   content/testimonies.json. The home page's niches show the opening of a
   long one with a Read more button to its place here. The footer's contact
   lines come from program.json.
   ===================================================================== */
(function () {
  "use strict";

  var slot = function (name) { return document.querySelector('[data-slot="' + name + '"]'); };

  var ICONS = {
    home:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
    mail:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="M4 7l8 6 8-6"/></svg>',
    arrow: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
    quote: '<svg class="tstm__mark" viewBox="0 0 40 32" fill="currentColor" aria-hidden="true"><path d="M0 32V19C0 8 6 1.5 16 0l1.6 4C11.6 5.8 9 9.4 8.8 14H16v18H0zm22 0V19C22 8 28 1.5 38 0l1.6 4C33.6 5.8 31 9.4 30.8 14H38v18H22z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/></svg>'
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function el(tag, className, html) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function isTodo(s) { return /^\s*TODO\b/i.test(String(s || "")); }

  function loadJSON(path) {
    return fetch(path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(path + " -> HTTP " + r.status);
      return r.json();
    });
  }

  /* --------------------------- the testimonies -------------------------- */
  // Each testimony's id: its name and year as a slug (zawjah-umar-2019),
  // numbered on a clash. main.js works out the Read more links the same
  // way; keep the two in step.
  function testimonySlugs(list) {
    var seen = {};
    return list.map(function (t) {
      var base = (String(t.name || "") + " " + String(t.graduated || "")).normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "testimony";
      seen[base] = (seen[base] || 0) + 1;
      return seen[base] > 1 ? base + "-" + seen[base] : base;
    });
  }

  function renderTestimonies(data) {
    var kicker = slot("testimonies-kicker");
    if (kicker) kicker.textContent = data.kicker || "";
    if (data.heading) slot("testimonies-heading").textContent = data.heading;

    var list = (data.testimonies || []).filter(function (t) { return !isTodo(t.quote); });
    var slugs = testimonySlugs(data.testimonies || []);
    var mount = slot("testimonies");
    mount.textContent = "";
    list.forEach(function (t) {
      var fig = el("figure", "tstm-item", ICONS.quote);
      fig.id = slugs[data.testimonies.indexOf(t)];
      // A line break in the quote starts a new paragraph.
      var q = el("blockquote", "tstm-item__quote");
      String(t.quote || "").split(/\s*\n+\s*/).filter(Boolean).forEach(function (para) {
        q.appendChild(el("p", "", esc(para)));
      });
      fig.appendChild(q);
      fig.appendChild(el("figcaption", "tstm-item__cite",
        "<b>" + esc(t.name) + "</b>" + (t.graduated && !isTodo(t.graduated) ? "<span>Class of " + esc(t.graduated) + "</span>" : "")));
      mount.appendChild(fig);
    });

    // The way on to every graduate, as under the home page's niches.
    var ctaSlot = slot("testimonies-cta");
    var cta = data.cta;
    ctaSlot.textContent = "";
    ctaSlot.hidden = !(cta && cta.label && cta.href);
    if (!ctaSlot.hidden) {
      var a = el("a", "btn btn--gold", esc(cta.label) + " " + ICONS.arrow);
      a.href = cta.href;
      ctaSlot.appendChild(a);
    }

    // A Read more link (testimonies.html#zawjah-umar-2019) lands once it is drawn.
    if (location.hash) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  }

  /* ------------------------------ footer ------------------------------ */
  function renderFooter(footer) {
    var mount = slot("footer-contact");
    if (!mount || !footer) return;
    mount.textContent = "";
    function line(icon, html) {
      mount.appendChild(el("span", "site-footer__line", '<i aria-hidden="true">' + icon + "</i>" + html));
    }
    // The address opens the map and the number dials: on a phone these are
    // the two lines most people want to tap.
    if (footer.address) {
      line(ICONS.home, isTodo(footer.address) ? esc(footer.address)
        : '<a href="https://www.google.com/maps/search/?api=1&amp;query=' +
          encodeURIComponent(footer.address) + '" target="_blank" rel="noopener">' + esc(footer.address) + "</a>");
    }
    if (footer.email) {
      line(ICONS.mail, isTodo(footer.email) ? esc(footer.email)
        : '<a href="mailto:' + esc(footer.email) + '">' + esc(footer.email) + "</a>");
    }
    if (footer.phone) {
      line(ICONS.phone, isTodo(footer.phone) ? esc(footer.phone)
        : '<a href="tel:' + footer.phone.replace(/[^\d+]/g, "") + '">' + esc(footer.phone) + "</a>");
    }
  }

  /* -------------------------------- boot -------------------------------- */
  var yearSlot = slot("year");
  if (yearSlot) yearSlot.textContent = String(new Date().getFullYear());

  Promise.all([
    loadJSON("content/testimonies.json").then(renderTestimonies),
    loadJSON("content/program.json").then(function (data) { renderFooter(data.footer); })
  ]).catch(function (err) {
    console.error("Content failed to load.", err);
  });
})();
