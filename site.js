/* Greening Watch Co. Built by tools/build-site/build.py. Edit the template, not the built file. */
(function () {
  "use strict";
  var PRICES = {"first-light": [650, 950], "firmament": [750, 1100], "hearth": [700, 1000], "equinox": [1200, 1750], "homeward-gmt": [950, 1350], "bastion": [700, 1000], "vanguard": [650, 950], "apex": [850, 1200], "overdrive": [825, 1200], "velocity": [850, 1200], "origin": [700, 1000], "north-star": [700, 1000], "continuum": [1750, 2500]};
  var NAMES = {"first-light": "First Light", "firmament": "Firmament", "hearth": "Hearth", "equinox": "Equinox", "homeward-gmt": "Homeward GMT", "bastion": "Bastion", "vanguard": "Vanguard", "apex": "Apex", "overdrive": "Overdrive", "velocity": "Velocity", "origin": "Origin", "north-star": "North Star", "continuum": "Continuum"};
  var WAIT_URL = "/wait-list/";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Menu ---------- */
  var nav = $("#nav"), menuBtn = $(".menu"), megaBtn = $(".nav-btn"), mega = $("#mega");
  function setMega(open) {
    if (!mega) return;
    mega.hidden = !open;
    megaBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuBtn) menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) setMega(false);
  });
  if (megaBtn) {
    megaBtn.addEventListener("click", function () { setMega(mega.hidden); });
    document.addEventListener("click", function (e) {
      if (!mega.hidden && !mega.contains(e.target) && !megaBtn.contains(e.target)) setMega(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mega.hidden) { setMega(false); megaBtn.focus(); }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  $$("[data-r]").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); });

  /* ---------- Sheen that follows the pointer across a plate ---------- */
  document.addEventListener("pointermove", function (e) {
    var p = e.target.closest && e.target.closest(".plate");
    if (!p) return;
    var r = p.getBoundingClientRect();
    p.style.setProperty("--sheen", ((e.clientX - r.left) / r.width * 80 - 40).toFixed(1) + "%");
  }, { passive: true });

  /* ---------- Growth ring texture ---------- */
  $$("[data-rings]").forEach(function (svg) {
    var out = "";
    for (var i = 1; i <= 17; i++) {
      var r = 12 + i * 10.5;
      out += '<ellipse cx="200" cy="200" rx="' + (r * (1 + 0.035 * Math.sin(i * 1.3))).toFixed(1) + '" ry="' + (r * (1 - 0.03 * Math.cos(i * 1.9))).toFixed(1) +
        '" transform="rotate(' + (i * 23) + ' 200 200)" fill="none" stroke="' + (i === 11 ? "#c69349" : "#f3eee3") + '" stroke-width="' + (i === 11 ? 0.9 : 0.5) + '"/>';
    }
    svg.innerHTML = out;
  });

  /* ---------- Pre-heading dials: the hand moves one hour forward per section ---------- */
  $$("main .label").forEach(function (el, i) { el.style.setProperty("--h", ((i % 12 + 1) * 30) + "deg"); });

  /* ---------- Hero background dial ---------- */
  $$("[data-dial]").forEach(function (svg) {
    var s = '<g fill="none" stroke="currentColor"><circle cx="500" cy="500" r="494" stroke-width="3"/><circle cx="500" cy="500" r="470" stroke-width="1.5"/>';
    for (var i = 0; i < 60; i++) {
      var five = i % 5 === 0;
      s += '<line x1="500" y1="30" x2="500" y2="' + (five ? 62 : 47) + '" stroke-width="' + (five ? 3.5 : 1.5) + '" transform="rotate(' + (i * 6) + ' 500 500)"/>';
    }
    s += '</g><g fill="currentColor">';
    for (var h = 0; h < 12; h++) {
      var rot = ' transform="rotate(' + (h * 30) + ' 500 500)"';
      if (h === 0) s += '<polygon points="472,84 528,84 500,134"' + rot + '/>';
      else if (h === 3) s += '<rect x="476" y="88" width="48" height="40" fill="none" stroke="currentColor" stroke-width="3"' + rot + '/>';
      else if (h === 6 || h === 9) s += '<rect x="492" y="84" width="16" height="52"' + rot + '/>';
      else s += '<circle cx="500" cy="108" r="17"' + rot + '/>';
    }
    s += '<polygon class="hand hr" points="500,235 514,470 500,530 486,470"/>';
    s += '<polygon class="hand mn" points="500,110 511,470 500,530 489,470"/>';
    s += '<g class="hand sec"><rect x="499" y="62" width="2.5" height="520"/><circle cx="500" cy="500" r="9"/></g></g>';
    svg.innerHTML = s;
  });

  /* The dial shows the visitor's own clock time. It reads the device clock only: nothing is requested, stored or sent. */
  var dialbox = $(".dialbox"), hr = $(".dialbox .hr"), mn = $(".dialbox .mn"), sc = $(".dialbox .sec"), clockTimer = null;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function setHands() {
    var n = new Date(), s = n.getSeconds(), m = n.getMinutes() + s / 60, h = (n.getHours() % 12) + m / 60;
    hr.style.transform = "rotate(" + (h * 30).toFixed(2) + "deg)";
    mn.style.transform = "rotate(" + (m * 6).toFixed(2) + "deg)";
    sc.style.transform = "rotate(" + (s * 6) + "deg)";
  }
  function runClock() {
    clearTimeout(clockTimer);
    if (!hr || document.hidden) return;
    setHands();
    var now = Date.now();
    clockTimer = setTimeout(runClock, (still ? 60000 - now % 60000 : 1000 - now % 1000) + 20);
  }
  if (hr) { document.addEventListener("visibilitychange", runClock); runClock(); }

  /* On phones and portrait tablets the dial fills the space from the top of the hero down to the photo. */
  var narrow = window.matchMedia ? window.matchMedia("(max-width: 900px)") : null;
  function fitDial() {
    if (!dialbox || !narrow) return;
    if (!narrow.matches) { dialbox.style.removeProperty("--d"); return; }
    var wrap = $(".hero .wrap"), pic = $(".hero .pic");
    var h = wrap.offsetTop + pic.offsetTop;
    if (h > 200) dialbox.style.setProperty("--d", Math.round(h) + "px");
  }
  if (dialbox) {
    window.addEventListener("resize", fitDial);
    window.addEventListener("load", fitDial);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDial);
    fitDial();
  }

  /* ---------- Veterans page: filter by branch ---------- */
  var filters = $$("[data-branch-btn]");
  filters.forEach(function (b) {
    b.addEventListener("click", function () {
      var want = b.getAttribute("data-branch-btn");
      filters.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$("[data-branch]").forEach(function (t) { t.hidden = want !== "all" && t.getAttribute("data-branch") !== want; });
    });
  });

  /* ---------- Handover calculator ---------- */
  var age = $("#calc-age"), hand = $("#calc-hand"), out = $("#calc-out"), csvg = $("#calc-svg"), note = "";
  function calc() {
    var a = Math.max(0, Math.min(40, parseInt(age.value, 10) || 0));
    var target = parseInt(hand.value, 10), years = target - a, now = new Date().getFullYear();
    var ink = "rgba(243,238,227,.62)", gold = "#c69349", T = function (x, y, s, fill, size, anchor) {
      return '<text x="' + x + '" y="' + y + '" fill="' + fill + '" font-family="Jost, sans-serif" font-size="' + size + '" text-anchor="' + anchor + '">' + s + "</text>";
    };
    if (years <= 0) {
      out.innerHTML = "They're already old enough. It could be theirs <b>from the first day</b>.";
      note = "My child, as soon as it's built";
      csvg.innerHTML = '<line x1="200" y1="52" x2="200" y2="84" stroke="' + gold + '" stroke-width="2"/><circle cx="200" cy="44" r="4" fill="' + gold + '"/>' + T(200, 108, "Today", gold, 15, "middle");
      return;
    }
    var year = now + years, days = Math.round(years * 365.25 / 100) * 100;
    out.innerHTML = "You'd hand it over around <b>" + year + "</b>. Until then it's on your wrist for <b>" + years + (years === 1 ? " year" : " years") + "</b>, about <b>" + days.toLocaleString("en-CA") + " days</b>.";
    note = "My child, when they turn " + target + " (around " + year + ")";
    var x0 = 14, x1 = 386, step = (x1 - x0) / years, every = years <= 10 ? 1 : 5, s = '<line x1="' + x0 + '" y1="84" x2="' + x1 + '" y2="84" stroke="' + ink + '" stroke-width="1"/>';
    for (var i = 0; i <= years; i++) {
      var x = (x0 + i * step).toFixed(1), end = i === years, first = i === 0, tall = end || first;
      s += '<line x1="' + x + '" y1="' + (tall ? 44 : 64) + '" x2="' + x + '" y2="84" stroke="' + (end ? gold : ink) + '" stroke-width="' + (end ? 2 : 1) + '"/>';
      if (!tall && (a + i) % every === 0 && x - x0 > 64 && x1 - x > 72) s += T(x, 106, a + i, ink, 13, "middle");
    }
    s += '<circle cx="' + x1 + '" cy="36" r="4" fill="' + gold + '"/>';
    s += T(x0, 108, "Age " + a, "#f3eee3", 16, "start") + T(x0, 128, "Today", ink, 13, "start");
    s += T(x1, 108, "Age " + target, gold, 16, "end") + T(x1, 128, "Around " + year, ink, 13, "end");
    csvg.innerHTML = s;
  }
  if (age && hand) {
    age.addEventListener("input", calc); hand.addEventListener("input", calc); hand.addEventListener("change", calc);
    calc();
    $("#calc-go").addEventListener("click", function () {
      /* The note is kept in this browser tab only, so it can be shown on the wait list page. */
      try { window.sessionStorage.setItem("greening-for", note); } catch (e) {}
      location.href = WAIT_URL;
    });
  }

  /* ---------- Wait list form ---------- */
  var form = $("#wl-form"), done = $("#wl-done"), sel = $("#wl-model");
  if (form) {
    var m = /[?&]watch=([a-z0-9-]+)/.exec(location.search);
    if (m && PRICES[m[1]]) sel.value = m[1];
    try {
      var kept = window.sessionStorage.getItem("greening-for");
      if (kept) { $("#wl-for").value = kept; window.sessionStorage.removeItem("greening-for"); }
    } catch (e) {}
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#wl-name"), email = $("#wl-email"), ok = true;
      $("#wl-name-err").textContent = ""; $("#wl-email-err").textContent = "";
      if (!name.value.trim()) { $("#wl-name-err").textContent = "Add your name so we know who to write to."; ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { $("#wl-email-err").textContent = "Enter an email address we can reach you at."; ok = false; }
      if (!ok) { (name.value.trim() ? email : name).focus(); return; }
      var w = NAMES[sel.value];
      $("#wl-done-h").textContent = w ? "You're on the Wait List for " + w : "You're on the Wait List";
      $("#wl-done-p").textContent = "Thanks, " + name.value.trim() + ". We'll email " + email.value.trim() + " when your build can start.";
      form.hidden = true; done.hidden = false; done.focus();
    });
  }

  /* ---------- Currency: US dollars by default, Canadian dollars on request ---------- */
  var CURS = { USD: "US dollars", CAD: "Canadian dollars" }, cur = "USD";
  try { var saved = window.localStorage.getItem("greening-currency"); if (saved && CURS[saved]) cur = saved; } catch (e) {}
  function amount(n) { return "$" + n.toLocaleString("en-US") + " " + cur; }
  function money(id) { var p = PRICES[id]; return p ? amount(cur === "CAD" ? p[1] : p[0]) : ""; }
  var curBox = $("[data-cur]"), curBtn = $(".cur-btn"), curMenu = $(".cur-menu"), curOpts = $$("[data-cur-opt]");
  function paintCurrency() {
    document.documentElement.setAttribute("data-currency", cur);
    $$("[data-price]").forEach(function (el) { var v = money(el.getAttribute("data-price")); if (v) el.textContent = v; });
    $$("[data-price-label]").forEach(function (el) { var id = el.getAttribute("data-price-label"); if (PRICES[id]) el.setAttribute("aria-label", NAMES[id] + ", " + money(id)); });
    $$("option[data-opt]").forEach(function (o) { var id = o.getAttribute("data-opt"); if (PRICES[id]) o.textContent = NAMES[id] + " (" + money(id) + ")"; });
    var i = cur === "CAD" ? 1 : 0, all = Object.keys(PRICES).map(function (k) { return PRICES[k][i]; });
    $$("[data-price-min]").forEach(function (el) { el.textContent = amount(Math.min.apply(null, all)); });
    $$("[data-price-max]").forEach(function (el) { el.textContent = amount(Math.max.apply(null, all)); });
    $$("[data-cur-name]").forEach(function (el) { el.textContent = CURS[cur]; });
    var hid = $("#wl-cur"); if (hid) hid.value = cur;
    if (curBtn) {
      $(".cur-code", curBtn).textContent = cur;
      curBtn.setAttribute("aria-label", "Currency, " + CURS[cur] + ". Change currency");
      curOpts.forEach(function (o) { o.setAttribute("aria-selected", o.getAttribute("data-cur-opt") === cur ? "true" : "false"); });
    }
  }
  function setCurrency(c) {
    if (!CURS[c] || c === cur) return;
    cur = c;
    try { window.localStorage.setItem("greening-currency", cur); } catch (e) {}
    paintCurrency();
    /* Hook for the checkout forms: listen for this event to swap the USD and CAD form. */
    try { document.dispatchEvent(new CustomEvent("greening:currency", { detail: { currency: cur } })); } catch (e) {}
  }
  function openCur(open, focusOpt) {
    if (!curMenu) return;
    curMenu.hidden = !open;
    curBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && focusOpt) (curOpts.filter(function (o) { return o.getAttribute("aria-selected") === "true"; })[0] || curOpts[0]).focus();
  }
  if (curBox) {
    curBtn.addEventListener("click", function () { openCur(curMenu.hidden, true); });
    curBtn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openCur(true, true); } });
    curOpts.forEach(function (o, i) {
      o.addEventListener("click", function () { setCurrency(o.getAttribute("data-cur-opt")); openCur(false); curBtn.focus(); });
      o.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); curOpts[(i + (e.key === "ArrowDown" ? 1 : curOpts.length - 1)) % curOpts.length].focus(); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); o.click(); }
        else if (e.key === "Escape") { openCur(false); curBtn.focus(); }
        else if (e.key === "Tab") { openCur(false); }
      });
    });
    document.addEventListener("click", function (e) { if (!curBox.contains(e.target)) openCur(false); });
  }
  paintCurrency();
})();
