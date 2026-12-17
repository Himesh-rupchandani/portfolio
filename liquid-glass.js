/* v9.6 — Liquid Glass motion + refraction (Apple iOS 26 style) for every glass surface.
   - Refraction: Chromium can run an SVG filter inside backdrop-filter. For each glass element we draw a displacement map from its
     own size and corner radius (a convex bezel: the backdrop bends toward the centre near the rim, flat in the middle) and feed it to
     feDisplacementMap; desktop adds a tiny per-channel split (chromatic edge). Other browsers keep blur + saturation.
     Phones run the lens only on the small pills (nav, sound, avatar, toast, panel actions); big cards keep the plain blur there.
   - Specular rim: --la (rim angle) and --lx/--ly (sheen centre) per element follow the mouse, or the phone's tilt, or drift slowly.
   - Springs: jelly squash/stretch on press, a droplet morph when a panel opens or closes, a liquid indicator in the nav pill,
     a soft spring lag of the active card when the page scrolls. All of it is off for prefers-reduced-motion. */
(function () {
  "use strict";
  var body = document.body, root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var ua = navigator.userAgent;
  var chromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/OPR\/|SamsungBrowser\/[0-6]\./.test(ua);
  var sup = window.CSS && CSS.supports && (CSS.supports("backdrop-filter", "url(#a)") || CSS.supports("-webkit-backdrop-filter", "url(#a)"));
  var phone = window.innerWidth < 900 || window.matchMedia("(pointer: coarse)").matches;
  var tiny = navigator.deviceMemory && navigator.deviceMemory < 3;
  // v9.10: a 4 GB-or-less device keeps blur + the moving rim + jelly motion but skips the SVG refraction lens entirely
  // (each lens is an extra filter pass over the live 3D canvas on every frame). ?lens=1 forces it on for testing.
  var LITE = !!(navigator.deviceMemory && navigator.deviceMemory <= 4) && !/[?&]lens=1/.test(location.search);
  var REFRACT = !!(chromium && sup && !tiny && !LITE && !/[?&]nolens=1/.test(location.search));
  if (LITE) body.classList.add("lg-lite");
  body.classList.add("lg");
  if (REFRACT) body.classList.add("lg-refract");
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // cards scroll inside an inner box so the rim drawn on the card never scrolls with the text (keeps the v9.1 fix)
  $$(".glass.card").forEach(function (card) {
    if (card.querySelector(":scope > .lg-scroll")) return;
    var sc = document.createElement("div"); sc.className = "lg-scroll";
    while (card.firstChild) sc.appendChild(card.firstChild);
    card.appendChild(sc);
  });

  // ---------------- refraction lens ----------------
  var NS = "http://www.w3.org/2000/svg", defs = document.getElementById("lgDefs"), uid = 0;
  function dispMap(w, h, r, bezel) {
    var s = Math.min(1, 160 / Math.max(w, h)) * 1.0, cw = Math.max(8, Math.round(w * s)), ch = Math.max(8, Math.round(h * s));
    var c = document.createElement("canvas"); c.width = cw; c.height = ch;
    var g = c.getContext("2d"), im = g.createImageData(cw, ch), d = im.data, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    for (var y = 0; y < ch; y++) for (var x = 0; x < cw; x++) {
      var px = (x + 0.5) / s - hw, py = (y + 0.5) / s - hh;
      var qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
      var ox = Math.max(qx, 0), oy = Math.max(qy, 0), out = Math.sqrt(ox * ox + oy * oy);
      var sd = out + Math.min(Math.max(qx, qy), 0) - r, dist = -sd, nx = 0, ny = 0;
      if (qx > 0 && qy > 0) { nx = ox / (out || 1); ny = oy / (out || 1); } else if (qx > qy) nx = 1; else ny = 1;
      nx *= px < 0 ? -1 : 1; ny *= py < 0 ? -1 : 1;
      var t = dist < bezel ? 1 - Math.max(0, dist) / bezel : 0;
      var m = t * t * (1.6 - 0.6 * t);                                      // convex lens profile: strongest right at the rim
      var i = (y * cw + x) * 4;
      d[i] = 128 - nx * m * 127; d[i + 1] = 128 - ny * m * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL("image/png");
  }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function lens(node, opt) {
    if (!REFRACT || !defs) return;
    var st = node.__lg || (node.__lg = { id: "lg-f" + (++uid) });
    var w = Math.round(node.offsetWidth), h = Math.round(node.offsetHeight);
    if (w < 8 || h < 8 || (st.w != null && Math.abs(st.w - w) < 4 && Math.abs(st.h - h) < 4)) return; // v9.10: no re-generation for a few px
    st.w = w; st.h = h;
    var r = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
    if (st.f) st.f.remove();
    var f = el("filter", { id: st.id, x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" }, defs);
    el("feImage", { href: dispMap(w, h, r, opt.bezel), x: 0, y: 0, width: w, height: h, preserveAspectRatio: "none", result: "map" }, f);
    if (opt.chroma) {
      [["R", 1, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"], ["G", 0.94, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"], ["B", 0.88, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"]].forEach(function (c) {
        el("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: (opt.scale * c[1]).toFixed(1), xChannelSelector: "R", yChannelSelector: "G", result: "d" + c[0] }, f);
        el("feColorMatrix", { in: "d" + c[0], type: "matrix", values: c[2], result: "c" + c[0] }, f);
      });
      el("feBlend", { in: "cR", in2: "cG", mode: "screen", result: "rg" }, f);
      el("feBlend", { in: "rg", in2: "cB", mode: "screen" }, f);
    } else el("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: opt.scale, xChannelSelector: "R", yChannelSelector: "G" }, f);
    st.f = f;
    var v = "url(#" + st.id + ") blur(" + opt.blur + "px) saturate(" + opt.sat + "%)";
    node.style.webkitBackdropFilter = v; node.style.backdropFilter = v; node.classList.add("lg-r");
  }
  // v9.10: big cards refract with ONE displacement pass (the per-channel split ran three passes + two blends over the whole
  // card on every frame the room behind it moved); the chromatic edge stays on the small pills, where it reads best.
  var SMALL = { bezel: 14, scale: 26, blur: 3, sat: 175, chroma: !phone }, BIG = { bezel: 22, scale: 46, blur: 12, sat: 165, chroma: false };
  var lensTargets = [];
  function collect() {
    lensTargets = $$(".dots, #soundBtn, .brand, #toast, .scroll-hint, .panel-actions .glass, .panel-actions .glass-btn").map(function (n) { return [n, SMALL]; });
    if (!phone) lensTargets = lensTargets.concat($$(".panel .glass.card").map(function (n) { return [n, BIG]; }));
  }
  function relens() { lensTargets.forEach(function (t) { if (t[0].offsetWidth) lens(t[0], t[1]); }); }
  if (REFRACT) {
    collect(); relens();
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { clearTimeout(ro.t); ro.t = setTimeout(relens, 120); }); lensTargets.forEach(function (t) { ro.observe(t[0]); }); }
    window.addEventListener("resize", function () { setTimeout(relens, 200); });
  }

  // ---------------- specular rim that follows the light ----------------
  // v9.10: the rim is no longer a conic-gradient re-painted from CSS variables every frame (on phones those variables sat on
  // <body>, so the whole page re-styled ~15x a second, forever). Each glass surface now carries one ring-shaped layer
  // (.lg-rim, the same 1.2 px mask) holding a square conic gradient (<i>) that is simply ROTATED - a compositor transform,
  // no style recalc, no repaint. A conic gradient rotated about the centre is exactly the old "from var(--la)" gradient.
  //  - desktop: each rim turns toward the mouse (angles from cached centres, all reads batched before all writes);
  //  - phones: small pills drift with a CSS animation (runs on the compositor, zero JS); with a tilt sensor they follow the tilt;
  //    big cards keep a still rim on phones (one paint, no layer per card).
  var rims = [], lightX = null, lightY = null, tiltA = null, la = -45, lastMove = 0, rectsAt = 0, rectsDirty = true;
  $$(".glass").forEach(function (n) {
    if (n.id === "toast" || n.querySelector(":scope > .lg-rim")) return;
    var r = document.createElement("span"); r.className = "lg-rim"; r.setAttribute("aria-hidden", "true");
    var i = document.createElement("i"); r.appendChild(i); n.appendChild(r);
    var small = n.offsetWidth > 0 && n.offsetWidth < 260 && n.offsetHeight < 90;
    var o = { n: n, i: i, small: small, cx: 0, cy: 0, w: 0, h: 0, a: null, d: 0, panel: n.closest(".panel") };
    if (fine || small) r.classList.add("lg-live");          // gets its own compositor layer (desktop: all; phones: small pills)
    rims.push(o);
  });
  body.classList.add("lg-rims");
  function sizeRims() {   // the square must cover the element at any angle: side = its diagonal (re-done only on resize)
    for (var k = 0; k < rims.length; k++) {
      var o = rims[k], w = o.n.offsetWidth, h = o.n.offsetHeight, d = Math.ceil(Math.sqrt(w * w + h * h)) + 2;
      if (d !== o.d && w) { o.d = d; o.i.style.width = o.i.style.height = d + "px"; o.i.style.margin = (-d / 2) + "px 0 0 " + (-d / 2) + "px"; }
    }
    rectsDirty = true;
  }
  sizeRims();
  if (window.ResizeObserver) { var rro = new ResizeObserver(function () { clearTimeout(rro.t); rro.t = setTimeout(sizeRims, 150); }); rims.forEach(function (o) { rro.observe(o.n); }); }
  function readRects(now) {   // batched reads, at most ~7x a second (panels move a little with the scroll spring; close enough)
    if (!rectsDirty && now - rectsAt < 140) return; rectsAt = now; rectsDirty = false;
    for (var k = 0; k < rims.length; k++) {
      var o = rims[k], b = o.n.getBoundingClientRect();
      o.w = b.width; o.cx = b.left + b.width / 2; o.cy = b.top + b.height / 2; o.vis = b.width > 0 && b.bottom > 0 && b.top < innerHeight;
    }
  }
  window.addEventListener("scroll", function () { rectsDirty = true; }, { passive: true });
  window.addEventListener("resize", function () { rectsDirty = true; });
  function onPointer(e) { if (e.pointerType && e.pointerType !== "mouse") return; lightX = e.clientX; lightY = e.clientY; lastMove = performance.now(); kick(); }
  if (fine && !reduce) window.addEventListener("pointermove", onPointer, { passive: true });
  if (!fine && !reduce) window.addEventListener("deviceorientation", function (e) {
    if (e.gamma == null) return;
    var gx = Math.max(-1, Math.min(1, e.gamma / 35)), gy = Math.max(-1, Math.min(1, ((e.beta || 50) - 50) / 35));
    tiltA = Math.atan2(-gy - 0.6, -gx) * 180 / Math.PI + 90; lastMove = performance.now();
    if (!body.classList.contains("lg-tilt")) body.classList.add("lg-tilt"); // the CSS drift hands over to the sensor
    kick();
  }, { passive: true });
  function rimsFrame(now) {
    if (lightX != null) {
      readRects(now);
      for (var k = 0; k < rims.length; k++) {
        var o = rims[k]; if (!o.vis || (o.panel && !o.panel.classList.contains("live"))) continue;
        var a = Math.atan2(lightY - o.cy, lightX - o.cx) * 180 / Math.PI + 90, cur = o.a == null ? a : o.a;
        var diff = ((a - cur + 540) % 360) - 180; if (Math.abs(diff) < 0.15) continue;
        cur += diff * 0.22; o.a = cur;
        o.i.style.transform = "rotate(" + cur.toFixed(1) + "deg)";   // transform only
      }
    } else if (tiltA != null) {
      var df = ((tiltA - la + 540) % 360) - 180; if (Math.abs(df) < 0.3) return; la += df * 0.3;
      var tr = "rotate(" + la.toFixed(1) + "deg)";
      for (var j = 0; j < rims.length; j++) if (rims[j].small) rims[j].i.style.transform = tr;
    }
  }

  // ---------------- springs ----------------
  var springs = [];
  function Spring(node, prop, k, c) { this.n = node; this.prop = prop; this.k = k; this.c = c; this.x = [1, 1]; this.v = [0, 0]; this.t = [1, 1]; this.on = false; }
  Spring.prototype.set = function (tx, ty, kick) { this.t = [tx, ty]; if (kick) { this.v[0] += kick[0]; this.v[1] += kick[1]; } if (!this.on) { this.on = true; springs.push(this); this.n.style.willChange = "transform"; } kickLoop(); };
  Spring.prototype.step = function (dt) {
    var done = true;
    for (var a = 0; a < 2; a++) {
      var f = this.k * (this.t[a] - this.x[a]) - this.c * this.v[a];
      this.v[a] += f * dt; this.x[a] += this.v[a] * dt;
      if (Math.abs(this.v[a]) > 1e-3 || Math.abs(this.t[a] - this.x[a]) > 1e-3) done = false;
    }
    if (this.prop === "scale") this.n.style.scale = done && this.t[0] === 1 && this.t[1] === 1 ? "" : this.x[0].toFixed(4) + " " + this.x[1].toFixed(4);
    else this.n.style.translate = done && this.t[1] === 0 ? "" : "0 " + this.x[1].toFixed(2) + "px";
    if (done) { this.x = this.t.slice(); this.on = false; this.n.style.willChange = ""; } // a layer only while it moves
    return !done;
  };
  function spr(n, prop, k, c) { var key = "__s" + prop; return n[key] || (n[key] = new Spring(n, prop, k || 520, c || 17)); }

  // jelly press: squash wider + shorter while held, wobble back with overshoot on release
  var JELLY = ".glass-btn, .sound, .brand, .scroll-hint, .dots, .case-card, .certs a, .contact a, .panel-actions .glass";
  if (!reduce) {
    document.addEventListener("pointerdown", function (e) {
      var n = e.target.closest && e.target.closest(JELLY); if (!n) return;
      var big = n.offsetWidth > 220;
      spr(n, "scale", big ? 600 : 520, big ? 22 : 16).set(big ? 1.015 : 1.08, big ? 0.97 : 0.9, [0.6, -0.9]);
      n.__held = true;
    }, { passive: true });
    var release = function () { $$(JELLY).forEach(function (n) { if (n.__held) { n.__held = false; n.__sscale.set(1, 1, [-1.6, 2.2]); } }); };
    document.addEventListener("pointerup", release, { passive: true });
    document.addEventListener("pointercancel", release, { passive: true });
  }

  // droplet morph: a panel's card condenses out of a rounder blob as it opens, and squeezes back as it closes
  function springKeys(from, freq, damp, n) { var out = []; for (var i = 0; i <= n; i++) { var t = i / n, e = Math.exp(-damp * t) * Math.cos(freq * t); out.push(1 - e * (1 - from)); } return out; }
  // v9.10: transform-only (the old one also animated border-radius, i.e. a repaint + a fresh backdrop filter every frame).
  // A non-uniform scale spring still reads as a droplet condensing; WAAPI runs it on the compositor, off the main thread.
  function morphIn(card, strong) {
    if (reduce || !card.animate) return;
    var N = 26, sx = springKeys(strong ? 0.86 : 0.93, 11, 5.2, N), sy = springKeys(strong ? 0.72 : 0.87, 14, 5.6, N), frames = [];
    for (var i = 0; i <= N; i++) frames.push({ offset: i / N, scale: sx[i].toFixed(4) + " " + sy[i].toFixed(4) });
    if (card.__morph) card.__morph.cancel();
    card.__morph = card.animate(frames, { duration: strong ? 900 : 760, easing: "linear" });
  }
  function morphOut(card) {
    if (reduce || !card.animate) return;
    if (card.__morph) card.__morph.cancel();
    card.__morph = card.animate([{ scale: "1 1" }, { scale: "0.965 0.9" }], { duration: 320, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
  }
  if (window.MutationObserver) {
    $$(".panel").forEach(function (p) {
      var card = p.querySelector(".glass.card"); if (!card) return;
      var was = p.classList.contains("active");
      new MutationObserver(function () { var on = p.classList.contains("active"); if (on === was) return; actDirty = true; was = on; if (on) morphIn(card, true); else morphOut(card); }).observe(p, { attributes: true, attributeFilter: ["class"] });
    });
    var cv = document.getElementById("caseView");
    if (cv) { var sheet = cv.querySelector(".case-sheet"), cvOn = false; new MutationObserver(function () { var on = cv.classList.contains("on"); if (on && !cvOn && !phone) morphIn(sheet, false); cvOn = on; }).observe(cv, { attributes: true, attributeFilter: ["class"] }); }
    var toastEl = document.getElementById("toast");
    if (toastEl) { var tOn = false; new MutationObserver(function () { var on = toastEl.classList.contains("show"); if (on && !tOn) morphIn(toastEl, true); tOn = on; }).observe(toastEl, { attributes: true, attributeFilter: ["class"] }); }
  }

  // liquid indicator in the nav pill
  // v9.10: transform-only. The droplet has a fixed 26 px width and stretches with scaleX (it used to write its width every frame
  // and read offsetLeft every frame = a layout per frame). The dots no longer animate their width either: they jump to the new
  // layout once and are FLIP-animated back with transforms (compositor), so the pill looks the same with zero layout per frame.
  var nav = document.querySelector(".dots"), drop = null, dX = 0, dV = 0, dS = 1, dT = 0, dST = 1, DW = 26, dotPos = [];
  if (nav) {
    drop = document.createElement("i"); drop.className = "lg-drop"; drop.setAttribute("aria-hidden", "true"); nav.appendChild(drop);
    var dotsA = $$("a", nav);
    var measure = function () { return dotsA.map(function (a) { return [a.offsetLeft, a.offsetWidth]; }); };
    var target = function () { var a = nav.querySelector("a.on") || dotsA[0]; if (!a) return; dT = a.offsetLeft; dST = Math.max(a.offsetWidth, DW) / DW; };
    target(); dX = dT; dS = dST; dotPos = measure(); drop.style.transform = "translateX(" + dX + "px)";
    var flip = function () {          // one layout read per nav change (not per frame)
      var now = measure();
      if (!reduce && dotPos.length === now.length) dotsA.forEach(function (a, i) {
        var dx = dotPos[i][0] - now[i][0], sx = dotPos[i][1] / Math.max(1, now[i][1]);
        if (Math.abs(dx) < 0.5 && Math.abs(sx - 1) < 0.02) return;
        if (a.__flip) a.__flip.cancel();
        a.__flip = a.animate([{ transform: "translateX(" + dx.toFixed(1) + "px) scaleX(" + sx.toFixed(3) + ")" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.3,.9,.3,1.15)" });
      });
      dotPos = now; target(); kickLoop();
    };
    new MutationObserver(flip).observe(nav, { attributes: true, subtree: true, attributeFilter: ["class"] });
    window.addEventListener("resize", function () { setTimeout(function () { dotPos = measure(); target(); kickLoop(); }, 120); });
  }
  function dropStep(dt) {
    if (!drop) return false;
    if (reduce) { dX = dT; dS = dST; dV = 0; }
    else { var f = 260 * (dT - dX) - 22 * dV; dV += f * dt; dX += dV * dt; dS += (dST - dS) * Math.min(1, dt * 14); }
    var sp = Math.min(1, Math.abs(dV) / 900), stretch = sp * 30, squash = 1 - sp * 0.42;
    var w = dS * DW + stretch, x = dX - (dV > 0 ? stretch * 0.75 : stretch * 0.25);
    drop.style.transform = "translateX(" + x.toFixed(1) + "px) scale(" + (w / DW).toFixed(3) + "," + squash.toFixed(3) + ")";
    return Math.abs(dT - dX) > 0.05 || Math.abs(dV) > 0.5 || Math.abs(dST - dS) > 0.002;
  }

  // spring scroll response: the active card lags a little behind fast scrolling and settles with a soft bounce
  var lastY = window.scrollY, scrollV = 0, lag = 0, lagV = 0, actCard = null, actDirty = true;
  function activeCard() { if (actDirty) { actDirty = false; if (actCard && actCard !== document.querySelector(".panel.active .glass.card")) actCard.style.translate = ""; actCard = document.querySelector(".panel.active .glass.card"); } return actCard; }
  function scrollStep(dt) {
    if (reduce) return false;
    var y = window.scrollY, v = (y - lastY) / Math.max(dt, 1 / 120); lastY = y;
    scrollV += (v - scrollV) * Math.min(1, dt * 12);
    var tgt = Math.max(-16, Math.min(16, -scrollV * 0.018));
    var f = 190 * (tgt - lag) - 15 * lagV; lagV += f * dt; lag += lagV * dt;
    var card = activeCard();
    if (card) card.style.translate = Math.abs(lag) < 0.05 ? "" : "0 " + lag.toFixed(2) + "px";
    return Math.abs(lag) > 0.05 || Math.abs(scrollV) > 2;
  }
  if (!reduce) window.addEventListener("scroll", kickLoop, { passive: true });

  // ---------------- one rAF loop, only while something moves (v9.10: no endless idle loop on phones; paused when hidden) ----------------
  var running = false, tPrev = 0, quietUntil = 0;
  function kick() { quietUntil = performance.now() + 600; kickLoop(); }
  function kickLoop() { if (!running && !document.hidden) { running = true; tPrev = performance.now(); requestAnimationFrame(loop); } }
  function loop(now) {
    if (document.hidden) { running = false; return; }
    var dt = Math.min(0.05, (now - tPrev) / 1000) || 0.016; tPrev = now;
    var busy = false;
    for (var i = springs.length - 1; i >= 0; i--) if (!springs[i].step(dt)) springs.splice(i, 1);
    if (springs.length) busy = true;
    if (dropStep(dt)) busy = true;
    if (scrollStep(dt)) busy = true;
    if (now < quietUntil) { rimsFrame(now); busy = true; }
    if (busy) requestAnimationFrame(loop); else running = false;
  }
  document.addEventListener("visibilitychange", function () { body.classList.toggle("lg-paused", document.hidden); if (!document.hidden) kickLoop(); });
  if (!reduce) kickLoop();
  window.LG = { refract: REFRACT, relens: relens, rims: rims.length, lite: LITE };
})();
