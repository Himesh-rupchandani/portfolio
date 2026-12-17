/* UI layer: binds CONTENT into the glass panels, tracks scroll progress,
   and exposes window.UI for the 3D scene (app.js). Works on its own too
   (fallback mode when WebGL is unavailable). */
(function () {
  "use strict";
  var C = window.CONTENT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // optional sections: a station whose content is missing is removed before anything measures the page
  if (!(C.journey && C.journey.length)) $$("[data-section=journey]").forEach(function (el) { el.parentNode.removeChild(el); });
  if (!(C.cases && C.cases.length)) $$("[data-section=cases]").forEach(function (el) { el.parentNode.removeChild(el); });
  if (!(C.certs && C.certs.length)) $$("[data-section=certs]").forEach(function (el) { el.parentNode.removeChild(el); });
  // number the panels and dots in order, whatever sections exist
  $$(".panel").forEach(function (el, i) { el.setAttribute("data-i", i); var eb = el.querySelector(".eyebrow .num"); if (eb && i) eb.textContent = (i < 10 ? "0" : "") + i; });
  $$(".dots a").forEach(function (a, i) { a.setAttribute("data-go", i); });
  var N = $$(".stop").length;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  $$("[data-bind]").forEach(function (el) { var k = el.getAttribute("data-bind"); if (C[k] != null) el.textContent = C[k]; });

  var ICONS = { Email: ["@", "#d4a373"], LinkedIn: ["in", "#e8e4dc"], GitHub: ["GH", "#e8e4dc"] };
  var lists = {
    about: function (d) { return d.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); },
    stats: function (d) { return d.map(function (s) { return "<li><strong>" + esc(s.value) + "</strong><span>" + esc(s.label) + "</span></li>"; }).join(""); },
    workflow: function (d) { return d.map(function (w) { return "<b>" + esc(w) + "</b>"; }).join("<span aria-hidden=\"true\">→</span>"); },
    journey: function (d) { return d.map(function (j) { return '<li><span class="yr">' + esc(j.year || "") + '</span><div><b>' + esc(j.kind || "") + "</b><strong>" + esc(j.title) + "</strong><span>" + esc(j.org || "") + "</span></div></li>"; }).join(""); },
    certs: function (d) { return d.map(function (c) { return '<li><a href="' + esc(c.file) + '" target="_blank" rel="noopener"><span class="tx"><b>' + esc(c.issuer) + "</b><strong>" + esc(c.title) + "</strong>" + (c.date ? "<span>" + esc(c.date) + "</span>" : "") + '</span><span class="vw">View <span aria-hidden="true">↗</span></span></a></li>'; }).join(""); },
    skills: function (d) { return d.map(function (g) { return '<li><i></i><div><strong>' + esc(g.group) + "</strong><span>" + g.items.map(esc).join(" · ") + "</span></div></li>"; }).join(""); },
    contact: function (d) {
      return d.map(function (c) {
        var ic = ICONS[c.label] || [c.label.slice(0, 2), "#e8e4dc"];
        var ext = /^https?:/.test(c.href);
        return '<li><a href="' + esc(c.href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + '><span class="ic" style="background:' + ic[1] + '">' + esc(ic[0]) +
          '</span><span class="tx"><strong>' + esc(c.label) + "</strong><span>" + esc(c.value) + '</span></span><span class="ar" aria-hidden="true">↗</span></a></li>';
      }).join("");
    }
  };
  if (C.resume) {
    var rbtn = '<a class="glass-btn primary" href="' + esc(C.resume) + '" download="Himesh_Rupchandani_Resume.pdf" type="application/pdf">Download Resume (PDF) <span aria-hidden="true">↓</span></a>';
    ["#resumeSlot", "#introResume"].forEach(function (s) { var el = $(s); if (el) el.innerHTML = rbtn; });
  }
  if (C.profiles && C.profiles.length) { var pr = $("#profilesSlot"); if (pr) pr.innerHTML = C.profiles.map(function (p) { return '<a class="chip" href="' + esc(p.href) + '" target="_blank" rel="noopener">' + esc(p.label) + (p.value ? " · " + esc(p.value) : "") + "</a>"; }).join(""); }
  $$("[data-list]").forEach(function (el) { var k = el.getAttribute("data-list"); if (lists[k] && C[k]) el.innerHTML = lists[k](C[k]); });
  document.title = C.name + " — 3D Portfolio";

  // rotating role line
  var roleEl = $("#role"), ri = 0;
  if (!reduce && C.roles.length > 1) setInterval(function () { ri = (ri + 1) % C.roles.length; roleEl.textContent = C.roles[ri]; }, 2600);

  // ---------- projects ----------
  var proj = 0, listeners = [];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function renderProject() {
    var p = C.projects[proj];
    $(".proj-title").textContent = p.title;
    $("#projDesc").textContent = p.desc;
    $("#projCount").textContent = pad(proj + 1) + " / " + pad(C.projects.length);
    $("#projTags").innerHTML = p.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    $("#projLinks").innerHTML = '<a class="glass-btn primary" href="' + esc(p.link) + '" target="_blank" rel="noopener">View on GitHub <span aria-hidden="true">↗</span></a>' +
      (p.live ? '<a class="glass-btn" href="' + esc(p.live) + '" target="_blank" rel="noopener">Live site <span aria-hidden="true">↗</span></a>' : "");
  }
  function setProject(i, dir) {
    var n = C.projects.length;
    proj = ((i % n) + n) % n;
    renderProject();
    listeners.forEach(function (f) { f(proj, dir || 1); });
  }
  renderProject();
  $("#projPrev").addEventListener("click", function () { setProject(proj - 1, -1); });
  $("#projNext").addEventListener("click", function () { setProject(proj + 1, 1); });


  // ---------- case studies: compact cards in the panel, full story in a dialog ----------
  var caseIdx = -1, caseOpener = null, caseHist = false;
  var caseView = $("#caseView"), caseBody = $("#caseBody");
  function caseCard(c, i) {
    return '<li><button type="button" class="case-card" data-case="' + i + '" aria-haspopup="dialog">' +
      '<span class="case-thumb"><img data-src="' + esc(c.thumb) + '" width="160" height="100" alt="" decoding="async"></span>' +
      '<span class="tx"><b>' + esc(c.kicker) + '</b><strong>' + esc(c.title) + (c.private ? ' <i class="lock" title="Private repository">Private code</i>' : "") + '</strong><span>' + esc(c.tagline) + '</span></span>' +
      '<span class="go" aria-hidden="true">Read <em>→</em></span></button></li>';
  }
  function caseHTML(c) {
    var shots = (c.shots || []).map(function (s) {
      return '<figure class="' + (s.phone ? "shot phone" : "shot") + '"><img src="' + esc(s.src) + '" width="' + s.w + '" height="' + s.h + '" alt="' + esc(s.alt) + '" loading="lazy" decoding="async"><figcaption>' + esc(s.cap) + "</figcaption></figure>";
    }).join("");
    var flow = (c.flow || []).map(function (row, r) {
      return (r ? '<li class="arr" aria-hidden="true">↓</li>' : "") + '<li class="row">' + row.map(function (x) { return (/^[a-z]/.test(x) ? '<span class="d">' : "<span>") + esc(x) + "</span>"; }).join("") + "</li>";
    }).join("");
    var links = (c.links || []).map(function (l) {
      return '<a class="glass-btn' + (l.primary ? " primary" : "") + '" href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.label) + ' <span aria-hidden="true">↗</span></a>';
    });
    if (c.private) links.unshift('<a class="glass-btn primary" href="' + esc((C.codeRequest || "mailto:rupchandanihimesh69@gmail.com?subject=") + encodeURIComponent(c.title)) + '">Code available on request <span aria-hidden="true">✉</span></a>');
    return '<p class="eyebrow">' + esc(c.kicker) + '</p>' +
      '<h3 id="caseTitle">' + esc(c.title) + '</h3><p class="case-tag">' + esc(c.tagline) + '</p>' +
      '<div class="case-shots' + ((c.shots || []).length > 1 ? " two" : "") + '">' + shots + "</div>" +
      '<section><h4>The problem</h4><p>' + esc(c.problem) + "</p></section>" +
      '<section><h4>What I built</h4><p>' + esc(c.built) + "</p></section>" +
      '<section><h4>Key features</h4><ul class="feat">' + c.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></section>" +
      '<section><h4>How it fits together</h4><ol class="flow" aria-label="Architecture, top to bottom">' + flow + "</ol>" + (c.flowNote ? '<p class="note">' + esc(c.flowNote) + "</p>" : "") + "</section>" +
      '<section><h4>Tech stack</h4><ul class="tags">' + c.stack.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></section>" +
      '<div class="case-two"><section><h4>My role</h4><p>' + esc(c.role) + '</p></section><section><h4>Outcome</h4><p>' + esc(c.outcome) + "</p></section></div>" +
      '<div class="case-links">' + links.join("") + "</div>" +
      (c.private ? '<p class="note">The source code is private, so it isn\u2019t linked here. Happy to walk through it on request.</p>' : "");
  }
  function showCase(i) {
    var n = C.cases.length; caseIdx = ((i % n) + n) % n;
    caseBody.innerHTML = caseHTML(C.cases[caseIdx]);
    $("#caseCount").textContent = (caseIdx + 1) + " / " + n;
    caseBody.scrollTop = 0;
  }
  function openCase(i, opener) {
    if (!caseView) return;
    caseOpener = opener || document.activeElement;
    showCase(i);
    caseView.hidden = false;
    document.documentElement.classList.add("case-open");
    requestAnimationFrame(function () { caseView.classList.add("on"); });
    $(".case-sheet", caseView).focus({ preventScroll: true });
    try { history.pushState({ tabCase: caseIdx }, "", "#case-" + C.cases[caseIdx].id); caseHist = true; } catch (_) { caseHist = false; }
    if (typeof stationTick === "function") stationTick();
  }
  function closeCase(fromPop) {
    if (!caseView || caseView.hidden) return;
    caseView.classList.remove("on");
    document.documentElement.classList.remove("case-open");
    setTimeout(function () { if (!caseView.classList.contains("on")) caseView.hidden = true; }, 260);
    if (!fromPop && caseHist) { caseHist = false; try { history.back(); } catch (_) {} }
    caseHist = false;
    if (caseOpener && caseOpener.focus) caseOpener.focus({ preventScroll: true });
  }
  if (C.cases && C.cases.length && caseView) {
    $("#casesList").innerHTML = C.cases.map(caseCard).join("");
    $$(".case-card").forEach(function (b) { b.addEventListener("click", function () { openCase(+b.getAttribute("data-case"), b); }); });
    $$("[data-close]", caseView).forEach(function (b) { b.addEventListener("click", function () { closeCase(false); }); });
    $("#casePrev").addEventListener("click", function () { showCase(caseIdx - 1); try { history.replaceState({ tabCase: caseIdx }, "", "#case-" + C.cases[caseIdx].id); } catch (_) {} });
    $("#caseNext").addEventListener("click", function () { showCase(caseIdx + 1); try { history.replaceState({ tabCase: caseIdx }, "", "#case-" + C.cases[caseIdx].id); } catch (_) {} });
    window.addEventListener("popstate", function () { if (!caseView.hidden) closeCase(true); });
    document.addEventListener("keydown", function (e) {
      if (caseView.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); closeCase(false); }
      else if (e.key === "ArrowRight") showCase(caseIdx + 1);
      else if (e.key === "ArrowLeft") showCase(caseIdx - 1);
      else if (e.key === "Tab") { // keep focus inside the dialog
        var f = $$("button, a[href]", caseView).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    // a shared link straight to a case study (#case-privex) opens it on top of the room
    var m0 = /^#case-([a-z0-9-]+)$/.exec(location.hash);
    if (m0) { var k0 = C.cases.map(function (c) { return c.id; }).indexOf(m0[1]); if (k0 >= 0) { try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {} setTimeout(function () { openCase(k0); }, 400); } }
  }

  // ---------- scroll progress ----------
  // v9.9 smooth scrolling. The page scroll is the one source of truth (keyboard, screen readers, anchors keep working);
  // the 3D scene eases the camera after it with a damped spring (see main.js), so every input feels the same:
  //  - touch: the browser's own momentum swipe with a natural snap (compositor-driven, the smoothest thing a phone can do);
  //  - mouse wheel: one notch = one station; trackpad: follows the fingers, then settles on the station it was heading for;
  //  - keys (arrows, PgUp/PgDn, space, Home/End) and the nav pill jump straight to a station and the camera glides there.
  var stops = $$(".stop");
  var root = document.documentElement;
  var coarse = window.matchMedia("(pointer: coarse)").matches;
  // v9.10: scrollHeight is cached (it only changes on resize/content changes). Reading it every frame right after the panel
  // style writes forced a synchronous layout per frame (classic layout thrash).
  var msCache = -1, msAt = 0;
  function maxScroll() { var now = performance.now(); if (msCache < 0 || now - msAt > 1000) { msCache = Math.max(0, root.scrollHeight - window.innerHeight); msAt = now; } return msCache; }
  window.addEventListener("resize", function () { msCache = -1; });
  function stationTop(i) { var el = stops[Math.max(0, Math.min(N - 1, i))]; return el ? el.offsetTop : 0; }
  function targetProgress() {
    var max = maxScroll();
    if (max <= 0) return 0;
    return Math.min(N - 1, Math.max(0, (window.scrollY / max) * (N - 1)));
  }
  function nearestStation() { return Math.round(targetProgress()); }
  function jump(top) { window.scrollTo({ top: Math.max(0, Math.min(maxScroll(), top)), behavior: "auto" }); }
  function fallbackMode() { return root.classList.contains("fallback"); }
  function go(i) {
    i = Math.max(0, Math.min(N - 1, i));
    if (fallbackMode()) { window.scrollTo({ top: stationTop(i), behavior: reduce ? "auto" : "smooth" }); return; }
    jump(stationTop(i)); // the camera spring does the travelling, along the same path as scrolling
  }
  $$("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); go(+a.getAttribute("data-go")); });
  });
  // does an element under the pointer still have room to scroll this way? (glass panel content, case study)
  function innerScroller(el, dy) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1) {
        var oy = getComputedStyle(el).overflowY;
        if (oy === "auto" || oy === "scroll") { if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return el; }
      }
    }
    return null;
  }
  var wheel = { on: !coarse, start: -1, acc: 0, last: 0, dir: 0, t: 0, lock: 0 };
  if (wheel.on) root.classList.add("js-scroll");
  function settleWheel() {
    wheel.t = 0;
    if (wheel.start < 0) return;
    var vh = maxScroll() / Math.max(1, N - 1), moved = wheel.acc / Math.max(1, vh), s = wheel.start;
    var dest = Math.abs(moved) < 0.06 ? s : s + (moved > 0 ? 1 : -1) * Math.max(1, Math.round(Math.abs(moved)));
    wheel.start = -1; wheel.acc = 0; wheel.lock = performance.now();
    go(dest);
  }
  window.addEventListener("wheel", function (e) {
    if (!wheel.on || e.ctrlKey || fallbackMode() || root.classList.contains("case-open")) return;
    var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (!d || innerScroller(e.target, d)) return;
    e.preventDefault();
    var now = performance.now();
    // the tail of a trackpad's inertia right after a settle should not push one more station
    if (now - wheel.lock < 500 && Math.abs(d) < 40) return;
    if (wheel.start < 0) { wheel.start = nearestStation(); wheel.acc = 0; }
    var notch = e.deltaMode !== 0 || (Math.abs(e.deltaY) >= 80 && e.deltaY % 1 === 0 && e.deltaX === 0);
    wheel.acc += d; wheel.last = now;
    var vh = maxScroll() / Math.max(1, N - 1);
    if (notch) { clearTimeout(wheel.t); wheel.acc = (d > 0 ? 1 : -1) * vh * 0.5; settleWheel(); return; } // a mouse notch: next station now
    // trackpad: the page follows the fingers (the camera eases after it); settle once the gesture goes quiet
    jump(stationTop(wheel.start) + wheel.acc);
    clearTimeout(wheel.t); wheel.t = setTimeout(settleWheel, 200);
  }, { passive: false });
  // keys: one station per press, anything else that scrolls the page (scrollbar, find-in-page) settles on the nearest station
  window.addEventListener("keydown", function (e) {
    if (!wheel.on || fallbackMode() || e.altKey || e.ctrlKey || e.metaKey || root.classList.contains("case-open")) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName) && e.key === " ")) return;
    var cur = nearestStation(), k = e.key, dest = null;
    if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) dest = cur + 1;
    else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) dest = cur - 1;
    else if (k === "Home") dest = 0; else if (k === "End") dest = N - 1;
    if (dest == null || (innerScroller(document.activeElement, k === "ArrowUp" || k === "PageUp" ? -1 : 1) && /^Arrow/.test(k))) return;
    e.preventDefault(); go(dest);
  });
  var idleT = 0;
  window.addEventListener("scroll", function () {
    if (!wheel.on || fallbackMode()) return;
    clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (wheel.start >= 0 || root.classList.contains("case-open")) return;
      var p = targetProgress(), s = Math.round(p);
      if (Math.abs(p - s) > 0.002) go(s);
    }, 220);
  }, { passive: true });
  // glass panels whose content really scrolls keep the swipe to themselves at their ends (no accidental station change)
  function markScrollers() { $$(".lg-scroll, .card").forEach(function (el) { el.classList.toggle("scrolls", el.scrollHeight > el.clientHeight + 2); }); }
  window.addEventListener("load", markScrollers); window.addEventListener("resize", function () { setTimeout(markScrollers, 200); });
  setTimeout(markScrollers, 1200);

  var panels = $$(".panel"), dots = $$(".dots a");
  var lastActive = -1;
  var bar = $("#scrollBar"), lastBar = -1;
  var desk = false;
  function deskCheck() { desk = window.innerWidth >= 900 || (window.innerWidth > window.innerHeight * 1.3 && window.innerHeight <= 520); panels.forEach(function (el) { el.__ts = null; el.__o0 = false; }); }
  deskCheck(); window.addEventListener("resize", deskCheck);
  // v9.10: while the camera travels, the big cards drop the SVG refraction lens (blur + saturation only, same radius) and get it
  // back ~0.2 s after the camera settles: a lens over a moving backdrop is re-filtered every frame, the costliest thing on screen.
  var lastP = null, moveT = 0, moving = false;
  function motion(p) {
    if (lastP !== null && Math.abs(p - lastP) > 2e-4) { moveT = performance.now(); if (!moving) { moving = true; document.body.classList.add("lg-moving"); } }
    else if (moving && performance.now() - moveT > 220) { moving = false; document.body.classList.remove("lg-moving"); }
    lastP = p;
  }
  function render(p) {
    motion(p);
    var active = Math.round(p);
    var pb = N > 1 ? Math.max(0, Math.min(1, p / (N - 1))) : 0;
    if (bar && Math.abs(pb - lastBar) > 0.0005) { lastBar = pb; bar.style.transform = "scaleX(" + pb.toFixed(4) + ")"; }
    panels.forEach(function (el) {
      var i = +el.getAttribute("data-i");
      var d = Math.abs(p - i);
      var o = Math.max(0, Math.min(1, 1 - (d - 0.12) * 3.2));
      // v9.10: write only what changed (this runs every frame; unchanged writes still cost a style pass per panel)
      var os = o.toFixed(3); if (os !== el.__os) { el.__os = os; el.style.opacity = os; }
      if (o > 0 || el.__ts == null || el.__o0 !== true) {
        var y = (p - i) * -40;
        var ts = desk && i !== 0 ? "translateY(calc(-50% + " + y.toFixed(1) + "px)) scale(" + (0.96 + o * 0.04).toFixed(3) + ")"
          : "translateY(" + y.toFixed(1) + "px) scale(" + (0.96 + o * 0.04).toFixed(3) + ")";
        if (ts !== el.__ts) { el.__ts = ts; el.style.transform = ts; }
        el.__o0 = o <= 0;
      }
      el.classList.toggle("live", o > 0.01);
      // v9.9: a panel's pictures load the first time the visitor gets near it (they used to load with the first view)
      if (o > 0.01 && !el.__hyd) { el.__hyd = 1; $$("img[data-src]", el).forEach(function (im) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); }); }
      el.classList.toggle("active", o > 0.6);
    });
    if (active !== lastActive) {
      dots.forEach(function (d, i) { d.classList.toggle("on", i === active); if (i === active) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current"); });
      if (lastActive !== -1 && typeof stationTick === "function") stationTick();
      lastActive = active;
    }
  }

  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
  }


  // ---------- premium micro-interactions ----------
  // split-letter reveal on section titles
  $$(".panel h2").forEach(function (h) {
    var txt = h.textContent, i = 0;
    h.classList.add("split"); h.setAttribute("aria-label", txt);
    h.innerHTML = txt.split(" ").map(function (w) {
      return '<span aria-hidden="true" style="display:inline-block;white-space:nowrap">' + w.split("").map(function (c) { return '<span class="ch" style="--i:' + (i++) + '">' + esc(c) + "</span>"; }).join("") + "</span>";
    }).join('<span class="sp"> </span>');
  });
  // ripple on buttons / links
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".glass-btn, .contact a, .sound, .scroll-hint");
    if (!b) return;
    var r = b.getBoundingClientRect(), s = document.createElement("span"), d = Math.max(r.width, r.height) * 2.2;
    s.className = "ripple"; s.style.width = s.style.height = d + "px"; s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
    if (navigator.vibrate && e.pointerType === "touch") try { navigator.vibrate(8); } catch (_) {}
  });
  function ripple(x, y) {
    var r = document.createElement("div"); r.className = "tap-ring"; r.style.left = x + "px"; r.style.top = y + "px";
    document.body.appendChild(r); setTimeout(function () { r.remove(); }, 600);
  }
  // custom cursor + magnetic buttons (desktop, fine pointer only)
  var fine = window.matchMedia("(pointer: fine)").matches && !reduce;
  if (fine) {
    var cur = $(".cursor"), dot = $(".cursor-dot"), mx = -100, my = -100, cx = -100, cy = -100;
    document.addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; document.body.classList.add("has-cursor"); dot.style.transform = "translate(" + mx + "px," + my + "px)"; }, { passive: true });
    document.addEventListener("mouseleave", function () { document.body.classList.remove("has-cursor"); });
    (function loop() { var nx = cx + (mx - cx) * 0.18, ny = cy + (my - cy) * 0.18; if (Math.abs(nx - cx) > 0.05 || Math.abs(ny - cy) > 0.05) { cx = nx; cy = ny; cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; } requestAnimationFrame(loop); })(); // v9.10: no write when still
    document.addEventListener("mouseover", function (e) { document.body.classList.toggle("cursor-hot", !!(e.target.closest && e.target.closest("a,button"))); });
    $$(".glass-btn, .brand, .sound, .scroll-hint").forEach(magnet);
    document.addEventListener("mouseover", function (e) { var b = e.target.closest && e.target.closest(".glass-btn"); if (b && !b.__mag) magnet(b); });
  }
  function magnet(el) {
    el.__mag = true;
    el.addEventListener("mousemove", function (e) { var r = el.getBoundingClientRect(); var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; el.style.transform = "translate(" + (x * 0.22).toFixed(1) + "px," + (y * 0.3).toFixed(1) + "px)"; });
    el.addEventListener("mouseleave", function () { el.style.transform = ""; });
  }
  // ---------- ambient sound: ON by default ----------
  // A 102.4 s seamless lo-fi hip-hop loop (32 bars at 75 BPM) cut from "Foggy Headed" by Holizna (CC0, public domain;
  // https://opengameart.org/content/lo-fi-and-chill-collection). See audio/CREDITS.txt.
  // Browsers only allow audio after a user gesture, so it fades in on the visitor's first tap / click / key
  // (or scroll, where the browser already counts the visitor as active) unless they muted it before.
  // The file is fetched lazily (after the page has loaded, or on that first gesture) and looped gaplessly
  // through Web Audio: the file carries 0.5 s of loop context on each side so the loop points are seamless.
  var soundBtn = $("#soundBtn"), SKEY = "bn-sound", LOOP = 102.4, LPAD = 0.5, VOL = 0.42;
  var pref = null; try { pref = localStorage.getItem(SKEY); } catch (e) {}
  var wantOn = pref !== "off", requested = false, audio = null, src = null, abP = null, bufP = null, offT = 0;
  var noop = function () {};
  function savePref(v) { try { localStorage.setItem(SKEY, v); } catch (e) {} }
  function setBtn(on) {
    soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    soundBtn.setAttribute("aria-label", on ? "Sound is on. Tap to mute" : "Sound is off. Tap to turn it on");
    soundBtn.title = on ? "Sound on" : "Sound off";
  }
  setBtn(wantOn);
  function audioUrls() {
    var el = document.createElement("audio"), ogg = el.canPlayType && el.canPlayType('audio/ogg; codecs="opus"');
    return ogg ? ["audio/lofi.ogg", "audio/lofi.mp3"] : ["audio/lofi.mp3", "audio/lofi.ogg"];
  }
  function fetchBytes() {
    if (abP) return abP;
    var urls = audioUrls();
    abP = (function next(i) {
      return fetch(urls[i]).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer().then(function (b) { return { url: urls[i], bytes: b, i: i }; }); })
        .catch(function (err) { if (i + 1 < urls.length) return next(i + 1); throw err; });
    })(0);
    abP.catch(function () { abP = null; });
    return abP;
  }
  function decode(ctx, ab) {
    return new Promise(function (res, rej) { var p = ctx.decodeAudioData(ab.slice(0), res, rej); if (p && p.then) p.then(res, rej); });
  }
  // Original procedural ambient soundtrack: warm, low-volume synth pads.
  // Used automatically when the optional lo-fi audio files are not present.
  function makeAmbientBuffer(ctx) {
    var duration = 32, rate = ctx.sampleRate, length = Math.floor(rate * duration);
    var buffer = ctx.createBuffer(2, length, rate);
    var chords = [
      [146.83, 220.00, 277.18, 329.63], // D major 7
      [123.47, 185.00, 220.00, 293.66], // B minor 7
      [98.00, 146.83, 196.00, 246.94],  // G major 7
      [110.00, 164.81, 220.00, 293.66]  // A add 9
    ];
    for (var ch = 0; ch < 2; ch++) {
      var data = buffer.getChannelData(ch);
      for (var i = 0; i < length; i++) {
        var t = i / rate, pos = t % 8, section = Math.floor(t / 8);
        var blend = Math.min(1, pos / 0.65);
        blend = blend * blend * (3 - 2 * blend);
        var edge = Math.min(1, t / 1.1, (duration - t) / 1.1);
        var fade = edge * edge * (3 - 2 * edge), wave = 0;
        for (var n = 0; n < 4; n++) {
          var current = chords[section][n], previous = chords[(section + 3) % 4][n];
          var phase = 2 * Math.PI * current * t, oldPhase = 2 * Math.PI * previous * t;
          var slow = 0.82 + 0.18 * Math.sin(2 * Math.PI * (0.035 + n * 0.009) * t + n);
          var nowTone = Math.sin(phase) * 0.72 + Math.sin(phase * 2) * 0.12;
          var oldTone = Math.sin(oldPhase) * 0.72 + Math.sin(oldPhase * 2) * 0.12;
          wave += (oldTone * (1 - blend) + nowTone * blend) * slow / (n + 1);
        }
        wave += 0.035 * Math.sin(2 * Math.PI * 440 * t + Math.sin(t * 0.17));
        data[i] = wave * fade * 0.105;
      }
    }
    return buffer;
  }
  function loadBuffer(ctx) {
    if (bufP) return bufP;
    bufP = fetchBytes().then(function (got) {
      return decode(ctx, got.bytes).catch(function (err) {
        var other = audioUrls()[got.i ? 0 : 1];
        return fetch(other).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); }).then(function (b) { return decode(ctx, b); });
      });
    }).catch(function () {
      if (window.console) console.info("Using built-in ambient soundtrack; audio files were not found.");
      return makeAmbientBuffer(ctx);
    });
    bufP.catch(function () { bufP = null; });
    return bufP;
  }
  function ensureCtx() {
    if (audio) return audio;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx;
    try { ctx = new AC({ latencyHint: "playback", sampleRate: 32000 }); } catch (e) { try { ctx = new AC(); } catch (e2) { return null; } }
    var master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    var sfx = ctx.createGain(); sfx.gain.value = 1; sfx.connect(ctx.destination);
    audio = { ctx: ctx, master: master, sfx: sfx };
    window.__ambient = { get state() { return ctx.state; }, get playing() { return !!src; }, get on() { return wantOn; }, get gain() { return master.gain.value; } };
    return audio;
  }
  function ramp(to, secs) {
    if (!audio) return;
    var g = audio.master.gain, now = audio.ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + secs);
  }
  function play() {
    var a = ensureCtx(); if (!a) return;
    requested = true; clearTimeout(offT);
    if (a.ctx.state !== "running") { var r = a.ctx.resume(); if (r && r.catch) r.catch(noop); }
    loadBuffer(a.ctx).then(function (buf) {
      if (!wantOn) return;
      if (!src) {
        src = a.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        src.loopStart = LPAD; src.loopEnd = Math.min(buf.duration, LPAD + LOOP);
        src.connect(a.master); src.start(0, LPAD);
      }
      if (!document.hidden) ramp(VOL, 1.5);
    }).catch(function (e) { if (window.console) console.warn("ambient sound unavailable:", e && e.message); });
  }
  function mute() {
    ramp(0, 0.6);
    clearTimeout(offT); offT = setTimeout(function () { if (!wantOn && audio && audio.ctx.state === "running") audio.ctx.suspend().catch(noop); }, 800);
  }
  // first interaction anywhere starts it (the sound button handles its own taps below)
  var GESTURES = ["pointerdown", "touchend", "click", "keydown", "touchstart", "wheel", "scroll"];
  function onGesture(e) {
    if (!wantOn) return disarm();
    var t = e && e.target; if (t && t.closest && t.closest("#soundBtn")) return;
    var ua = navigator.userActivation;
    if (ua && !ua.hasBeenActive) return; // scroll/wheel before any tap: the browser would refuse, wait for a real gesture
    play();
    setTimeout(function () { if (audio && audio.ctx.state === "running") disarm(); }, 400);
  }
  var coarseAudio = window.matchMedia("(pointer: coarse)").matches;
  function arm() { GESTURES.forEach(function (n) { window.addEventListener(n, onGesture, { capture: true, passive: true }); }); }
  function disarm() { GESTURES.forEach(function (n) { window.removeEventListener(n, onGesture, { capture: true, passive: true }); }); }
  if (wantOn) {
    arm();
    // a browser that already allows sound here (some do for returning visitors) starts right away
    try { if (navigator.getAutoplayPolicy && navigator.getAutoplayPolicy("audiocontext") === "allowed") play(); } catch (e) {}
  }
  // warm the file in the background once the page has fully loaded, so the first tap starts quickly
  // v9.9: not before the room is on screen - on a phone the 1 MB loop used to download while the textures still were
  // v9.10: once the room is up, a service worker caches the assets so the next visit starts from the phone's own storage
  window.addEventListener("tab:scene-ready", function () {
    if (!("serviceWorker" in navigator) || /[?&]nosw=1/.test(location.search) || !(location.protocol === "https:" || /[?&]sw=1/.test(location.search))) return;
    setTimeout(function () { navigator.serviceWorker.register("sw.js").catch(noop); }, 4000);
  });
  window.addEventListener("tab:scene-ready", function () {
    var c = navigator.connection; if (!wantOn || (c && (c.saveData || /2g|3g/.test(c.effectiveType || "")))) return;
    setTimeout(function () { fetchBytes().catch(noop); }, coarseAudio ? 8000 : 3500);
  });
  soundBtn.addEventListener("click", function () {
    if (wantOn && !requested) { // shown as on, but the browser had not let it start yet: this tap starts it
      savePref("on"); play(); disarm(); toast("Sound on · tap again to mute"); return;
    }
    wantOn = !wantOn; savePref(wantOn ? "on" : "off"); setBtn(wantOn);
    if (wantOn) { play(); disarm(); } else { mute(); disarm(); }
    toast(wantOn ? "Sound on" : "Sound off");
  });
  document.addEventListener("visibilitychange", function () {
    if (!audio || !src) return;
    if (document.hidden) { ramp(0, 0.25); setTimeout(function () { if (document.hidden && audio.ctx.state === "running") audio.ctx.suspend().catch(noop); }, 300); }
    else if (wantOn) { var r = audio.ctx.resume(); if (r && r.catch) r.catch(noop); ramp(VOL, 1.0); }
  });
  function soundLive() { return wantOn && audio && src && audio.ctx.state === "running" && !document.hidden; }
  // a short wooden/metal "clack" for physics collisions (only when sound is on)
  function clack(vol, kind) {
    if (!soundLive()) return;
    var ctx = audio.ctx, t = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.05);
    var b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
    var s = ctx.createBufferSource(); s.buffer = b;
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = kind === 1 ? 3400 : 1800; f.Q.value = kind === 1 ? 9 : 4;
    var g = ctx.createGain(); g.gain.value = Math.min(1, vol) * 0.9;
    s.connect(f); f.connect(g); g.connect(audio.sfx); s.start(t);
  }
  // a very soft glassy tick when the visitor arrives at a new station
  function stationTick() {
    if (!soundLive()) return;
    var ctx = audio.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(1568, t); o.frequency.exponentialRampToValueAtTime(1175, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(audio.sfx); o.start(t); o.stop(t + 0.25);
  }


  // ---------- v9.5 loader background: drifting dust + a slowly turning wireframe of the room (tiny 2D canvas) ----------
  var ldRun = true;
  function ldStop() { ldRun = false; }
  (function ldBg() {
    var c = document.getElementById("ldBg"); if (!c || !c.getContext) return;
    var g = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 1.5), W2 = 0, H2 = 0, t0 = performance.now();
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function size() { W2 = c.clientWidth; H2 = c.clientHeight; c.width = Math.round(W2 * dpr); c.height = Math.round(H2 * dpr); }
    size(); window.addEventListener("resize", size);
    var P = []; for (var i = 0; i < 70; i++) P.push({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7, s: Math.random() * 6.28 });
    // room (back + left wall, floor) and a desk with a monitor, as line segments in a unit-ish box
    var L = [], q = function (a, b) { L.push([a, b]); };
    var R = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1.3, -1], [1, 1.3, -1], [-1, 1.3, 1]];
    q(0, 1); q(1, 2); q(2, 3); q(3, 0); q(0, 4); q(1, 5); q(3, 6); q(4, 5); q(4, 6);
    var D = R.length; [[-0.55, 0.42, -0.95], [0.55, 0.42, -0.95], [0.55, 0.42, -0.55], [-0.55, 0.42, -0.55], [-0.32, 0.5, -0.9], [0.32, 0.5, -0.9], [0.32, 0.86, -0.9], [-0.32, 0.86, -0.9]].forEach(function (p) { R.push(p); });
    q(D, D + 1); q(D + 1, D + 2); q(D + 2, D + 3); q(D + 3, D); q(D + 4, D + 5); q(D + 5, D + 6); q(D + 6, D + 7); q(D + 7, D + 4);
    function frame(now) {
      if (!ldRun) return;
      var t = (now - t0) / 1000; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W2, H2);
      var a = still ? 0.6 : 0.6 + t * 0.12, ca = Math.cos(a), sa = Math.sin(a), cx = W2 / 2, cy = H2 * 0.42, sc = Math.min(W2, H2) * 0.42;
      g.lineWidth = 1; g.strokeStyle = "rgba(212,163,115,0.075)"; g.beginPath();
      L.forEach(function (e) {
        var p = R[e[0]], r = R[e[1]];
        [p, r].forEach(function (v, k) {
          var x = v[0] * ca - v[2] * sa, z = v[0] * sa + v[2] * ca, y = v[1] - 0.6, f = 3.2 / (3.2 + z + 1.4);
          var X = cx + x * sc * f, Y = cy - y * sc * f + sc * 0.08;
          if (k) g.lineTo(X, Y); else g.moveTo(X, Y);
        });
      });
      g.stroke();
      P.forEach(function (p) {
        var y = (p.y - t * 0.012 * p.z) % 1; if (y < 0) y += 1;
        var x = p.x + Math.sin(t * 0.3 + p.s) * 0.01;
        g.fillStyle = "rgba(" + (p.z > 0.7 ? "232,196,150" : "237,234,228") + "," + (0.12 + 0.35 * p.z * (0.6 + 0.4 * Math.sin(t * 1.3 + p.s))).toFixed(3) + ")";
        g.beginPath(); g.arc(x * W2, y * H2, 0.6 + p.z * 1.3, 0, 6.283); g.fill();
      });
      if (!still) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  var standalone = true; // until the 3D app takes over rendering of panels
  function selfLoop() { if (!standalone) return; render(targetProgress()); requestAnimationFrame(selfLoop); }
  requestAnimationFrame(selfLoop);

  // v9.6: the liquid-glass refraction, rims and spring motion live in liquid-glass.js

  function fallback(reason) {
    standalone = false;
    document.documentElement.classList.add("fallback");
    document.body.classList.add("fallback");
    document.body.classList.remove("is-loading");
    var l = $("#loader"); if (l) l.classList.add("done"); ldStop();
    panels.forEach(function (el) { el.style.opacity = ""; el.style.transform = ""; });
    $$("img[data-src]").forEach(function (im) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); });
    try { window.dispatchEvent(new Event("tab:scene-ready")); } catch (_) {}
    if (reason && window.console) console.warn("3D disabled:", reason);
  }

  // ---------- v9.10 poster-first start on phones ----------
  // On a phone the UI no longer waits for the whole 3D room. A short version of the v9.5 loader (photo ring + name) plays,
  // then the intro card, the nav and every panel are readable and tappable over a still, softly focused photo of the room
  // (img/poster-*.webp, a real render of the intro view, ~30 KB). The 3D streams in behind it; when its first frame is on the
  // canvas the photo dissolves into the live room (no blank frame). A small glass chip shows the 3D progress meanwhile.
  var PF = !/[?&]nopf=1/.test(location.search) && (/[?&]pf=1/.test(location.search) || window.matchMedia("(pointer: coarse), (max-width: 819px)").matches);
  if (PF) root.classList.add("pf"); else { var psx = document.getElementById("poster"); if (psx) psx.remove(); }
  var pfShown = false, pfLiveDone = false;
  function pfReveal() {
    if (pfShown || fallbackMode()) return; pfShown = true;
    window.__uiUsableAt = performance.now();
    document.body.classList.add("is-entering");
    document.body.classList.remove("is-loading");
    var l = $("#loader"); if (l) l.classList.add("done");
    var chip = document.createElement("div"); chip.className = "ld-chip glass pill"; chip.id = "ldChip"; chip.setAttribute("aria-hidden", "true");
    chip.innerHTML = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" class="t"/><circle cx="10" cy="10" r="8" pathLength="100" class="p" id="ldChipRing"/></svg><span>3D room loading</span>';
    if (!pfLiveDone) document.body.appendChild(chip);
    var r0 = $("#loaderRing"); if (r0) { var cr = chip.querySelector(".p"); cr.style.strokeDashoffset = r0.style.strokeDashoffset || "92"; }
    setTimeout(function () { document.body.classList.remove("is-entering"); ldStop(); }, 1400);
    requestAnimationFrame(function () { chip.classList.add("on"); });
  }
  function pfLive() {
    if (pfLiveDone) return; pfLiveDone = true;
    window.__sceneLiveAt = performance.now();
    if (!pfShown) pfReveal();
    var ps = $("#poster"); if (ps) ps.classList.add("gone");
    var chip = $("#ldChip"); if (chip) { chip.classList.remove("on"); chip.classList.add("off"); setTimeout(function () { chip.remove(); }, 700); }
    setTimeout(function () { if (ps) ps.remove(); }, 1400);
  }
  if (PF) {
    // reveal once the poster photo is decoded and the UI font is in (each capped), and not before the name has risen (~1.5 s)
    var t0 = performance.now(), cap = function (p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); };
    var ps0 = $("#poster"), url = ps0 ? (getComputedStyle(ps0).backgroundImage.match(/url\(["']?([^"')]+)/) || [])[1] : null;
    var posterP = url ? new Promise(function (res) { var im = new Image(); im.onload = im.onerror = function () { (im.decode ? im.decode().catch(noop) : Promise.resolve()).then(res); }; im.src = url; }) : Promise.resolve();
    var fontP = document.fonts && document.fonts.load ? document.fonts.load("600 16px Inter").catch(noop) : Promise.resolve();
    Promise.all([cap(posterP, 2200), cap(fontP, 1500)]).then(function () {
      setTimeout(pfReveal, Math.max(0, 1500 - performance.now(), 450 - (performance.now() - t0)));
    });
  }

  window.UI = {
    N: N,
    targetProgress: targetProgress,
    render: function (p) { standalone = false; render(p); },
    go: go,
    setProject: setProject,
    getProject: function () { return proj; },
    onProject: function (f) { listeners.push(f); },
    toast: toast,
    caseOpen: function () { return !!(caseView && !caseView.hidden); },
    openCase: function (i) { if (C.cases && C.cases[i] && caseView) openCase(i, document.getElementById("scene")); },
    ripple: ripple,
    clack: clack,
    fallback: fallback,
    progress: function (frac) { // v9.5: the ring around the photo is the progress bar (no text, no numbers)
      var r = $("#loaderRing"), tip = $("#loaderTip"), p = Math.max(0, Math.min(1, frac));
      if (r) r.style.strokeDashoffset = String(100 - p * 100);
      if (tip) tip.style.setProperty("--a", (p * 360).toFixed(1) + "deg");
      var cr = $("#ldChipRing"); if (cr) cr.style.strokeDashoffset = String(100 - p * 100); // v9.10 poster-first: the small chip
    },
    pf: PF,
    ready: function () {
      window.UI.progress(1);
      try { window.dispatchEvent(new Event("tab:scene-ready")); } catch (_) {}
      if (PF) { pfLive(); return; }
      // one hand-off: the ring closes, then an iris opens from it over the already-drawn room; the bar and intro card ease in.
      // The intro plays at least ~1.3 s so a fast load never flashes.
      var wait = Math.max(0, 1300 - (window.performance ? performance.now() : 1300));
      setTimeout(function () {
        document.body.classList.add("is-entering");
        document.body.classList.remove("is-loading");
        $("#loader").classList.add("done");
        setTimeout(function () { document.body.classList.remove("is-entering"); ldStop(); }, 1600);
      }, wait + 260);
    }
  };
  if (/[?&]clean=1/.test(location.search)) document.body.classList.add("clean");
  window.UI.progress(0.08);
  // If the 3D module never starts (old browser / blocked), fall back after a while.
  window.__uiFallbackTimer = setTimeout(function () { if (!window.__app3d) fallback("module did not start"); }, 20000);
})();
