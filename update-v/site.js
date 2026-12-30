/* Greening Watch Co. site behaviour: views, watch tiles, detail drawer, handover calculator, wait list form. */
(function () {
  "use strict";

  var COLLECTIONS = [
    { id: "reverence", name: "Reverence", line: "The things worth cherishing.", note: ["Glass Back on All 4", "Turn any Reverence watch over and you can see the movement working through the glass."], span: "" },
    { id: "pursuit", name: "Pursuit", line: "The things worth chasing.", note: ["Solid Steel Back on All 6", "Every Pursuit watch has a steel back with the oak in the centre. Homeward GMT has a red 24-hour hand, Bastion has an elapsed-time bezel, and Apex, Overdrive and Velocity are chronographs."], span: "s3" },
    { id: "dynasty", name: "Dynasty", line: "The things worth passing down.", note: ["Worn First, Given Later", "These three are made for someone who plans to wear a watch for years and then give it away. You decide who gets it."], span: "s2" }
  ];

  /* Movement figures are the makers' published specifications (Seiko Time Module and Miyota technical sheets). */
  var MOVES = {
    nh35: { name: "Seiko NH35", kind: "automatic", does: "Automatic with a date", beat: "21,600 vph (3 Hz)", run: "More than 41 hours", jewels: "24", acc: "-20 to +40 seconds a day", wind: "Self-winding, also winds by hand. The seconds hand stops for setting.", fn: "Hours, minutes, seconds, date" },
    nh34: { name: "Seiko NH34", kind: "automatic GMT", does: "Automatic with a date and a 24-hour hand", beat: "21,600 vph (3 Hz)", run: "About 41 hours", jewels: "24", acc: "-20 to +40 seconds a day", wind: "Self-winding, also winds by hand. The seconds hand stops for setting.", fn: "Hours, minutes, seconds, date, 24-hour hand" },
    vk63: { name: "Seiko VK63", kind: "quartz chronograph", does: "Quartz chronograph with a mechanical stopwatch reset", beat: "Quartz, 32,768 Hz", run: "Battery, about 3 years", jewels: "", acc: "Within 20 seconds a month", wind: "SR936SW battery. No winding needed.", fn: "Stopwatch to 1/5 of a second, elapsed minutes, 24-hour dial, running seconds" },
    m9122: { name: "Miyota 9122", kind: "automatic calendar", does: "Automatic with weekday, month and date", beat: "28,800 vph (4 Hz)", run: "More than 40 hours", jewels: "26", acc: "-10 to +30 seconds a day", wind: "Self-winding, also winds by hand. The seconds hand stops for setting.", fn: "Hours, minutes, seconds, weekday, month, date" },
    ne20: { name: "Seiko NE20", kind: "automatic with power reserve", does: "Automatic with power reserve, weekday and date", beat: "28,800 vph (4 Hz)", run: "More than 45 hours", jewels: "29", acc: "-15 to +25 seconds a day", wind: "Self-winding, also winds by hand. The seconds hand stops for setting.", fn: "Hours, minutes, seconds, power reserve, weekday, date" }
  };
  var MOVE_ORDER = ["nh35", "nh34", "vk63", "m9122", "ne20"];

  var WATCHES = [
    { id: "first-light", col: "reverence", name: "First Light", kk: "One Year in the Oak", usd: 650, cad: 950,
      desc: "Among the fine grey growth rings on the ivory dial, one gold line picks out a single year. The ring is the same on every First Light, and the year it stands for is yours to choose. A long blue minute hand reaches past it.",
      mov: "nh35", cs: "39 mm steel", thick: "12.2 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Blue lume on the markers", bezel: "", band: ["Bracelet", "Steel"], back: "Glass" },
    { id: "firmament", col: "reverence", name: "Firmament", kk: "Three Stars on the Horizon", usd: 750, cad: 1100,
      desc: "After a few minutes in the dark, more stars come into view. Firmament is drawn from that slow change. Gold points stand out among faint specks on midnight blue, and three stars sit on a shallow gold arc below the hands.",
      mov: "nh35", cs: "39 mm two-tone", thick: "12.2 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Blue lume on the markers", bezel: "", band: ["Bracelet", "Two-tone"], back: "Glass" },
    { id: "hearth", col: "reverence", name: "Hearth", kk: "A Doorway in Burgundy", usd: 700, cad: 1000,
      desc: "Two fine arches curve above the oak and trace the shape of a doorway. It suits a first home or a first anniversary. The warm gold outline stands out against burgundy.",
      mov: "nh35", cs: "39 mm two-tone", thick: "12.2 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Blue lume on the markers", bezel: "", band: ["Bracelet", "Two-tone"], back: "Glass" },
    { id: "equinox", col: "reverence", name: "Equinox", kk: "The Line Between Day and Night", usd: 1200, cad: 1750,
      desc: "The calendar gives equal space to the weekday and the month, with the date below. A fine gold line runs between the two counters and separates two shades of ivory, the way light and dark trade places through the year.",
      mov: "m9122", cs: "Gold-tone, size being confirmed", thick: "", lugs: "", l2l: "", crystal: "Sapphire", lume: "", bezel: "", band: ["Strap", "Brown leather"], back: "Glass" },
    { id: "homeward-gmt", col: "pursuit", name: "Homeward GMT", kk: "The Path Home", usd: 950, cad: 1350,
      desc: "Two gold edges trace a winding road across the black dial, from five towards eleven. It's there as a reminder to always make your way back home. The red hand reads the hour against the 24-hour bezel.",
      mov: "nh34", cs: "40 mm steel", thick: "13.5 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Green lume on the markers, C3 on the hands", bezel: "24-hour scale, 120 clicks", band: ["Strap", "Black rubber"], back: "Solid steel" },
    { id: "bastion", col: "pursuit", name: "Bastion", kk: "Ridgeline", usd: 700, cad: 1000,
      desc: "Two ridges meet above six o'clock. A sliver of gold catches the light along the far crest, like the last sun on a mountainside. Broad silver hands cross an open field of pine green.",
      mov: "nh35", cs: "40 mm two-tone", thick: "13.2 mm", lugs: "20 mm", l2l: "46.5 mm", crystal: "Sapphire", lume: "Green lume on the markers, C3 on the hands", bezel: "Elapsed-time scale", band: ["Bracelet", "Two-tone"], back: "Solid steel" },
    { id: "vanguard", col: "pursuit", name: "Vanguard", kk: "A Contour Across the Dial", usd: 650, cad: 950,
      desc: "A fine silver line runs from the eight o'clock marker across a printed map and bends around the centre of the black dial. Pale luminous dots and an orange seconds hand keep the time easy to read.",
      mov: "nh35", cs: "39 mm steel", thick: "12.2 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Green lume on the markers, C3 on the hands", bezel: "", band: ["Bracelet", "Steel"], back: "Solid steel" },
    { id: "apex", col: "pursuit", name: "Apex", kk: "Three Rings for Three Counters", usd: 850, cad: 1200,
      desc: "Navy, oxblood and green give each counter its own colour, and three narrow gold rings tie them together. A dark stopwatch hand crosses the ivory dial, ready for the next lap.",
      mov: "vk63", cs: "40 mm steel", thick: "15.5 mm", lugs: "20 mm", l2l: "", crystal: "Coated mineral", lume: "Lume batons", bezel: "", band: ["Bracelet", "Steel"], back: "Solid steel" },
    { id: "overdrive", col: "pursuit", name: "Overdrive", kk: "Silver Under the Scales", usd: 825, cad: 1200,
      desc: "Three silver counters break up the black dial, each with its own fine scale. Orange timing marks stand out above the pale hands.",
      mov: "vk63", cs: "39.3 mm steel", thick: "13 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Lume batons", bezel: "", band: ["Strap", "Black rubber"], back: "Solid steel" },
    { id: "velocity", col: "pursuit", name: "Velocity", kk: "Three Lines in the Ice", usd: 850, cad: 1200,
      desc: "Three short streaks of silver run across the ice-blue dial and pick up the thin edges of the dark counters. Red ticks near one o'clock add a flash of colour above the silver hands.",
      mov: "vk63", cs: "39.3 mm steel", thick: "13 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Lume batons", bezel: "", band: ["Bracelet", "Steel"], back: "Solid steel" },
    { id: "origin", col: "dynasty", name: "Origin", kk: "Where the Roots Begin", usd: 700, cad: 1000,
      desc: "On a green dial, a single line runs down from the hands and divides into the roots of an oak. Fine gold branches reach towards the hour marks. Follow them back and they meet at one point, just below the hands.",
      mov: "nh35", cs: "39 mm steel", thick: "12.2 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Blue lume on the markers", bezel: "", band: ["Strap", "Dark brown leather"], back: "Glass" },
    { id: "north-star", col: "dynasty", name: "North Star", kk: "A Bearing to Keep", usd: 700, cad: 1000,
      desc: "Eight points in warm gold form a compass star above six o'clock. Blue hands pass over it, a small reminder of someone whose advice still comes to mind at a crossroads.",
      mov: "nh35", cs: "39 mm steel", thick: "12.2 mm", lugs: "20 mm", l2l: "", crystal: "Sapphire", lume: "Blue lume on the markers", bezel: "", band: ["Strap", "Cognac leather"], back: "Glass" },
    { id: "continuum", col: "dynasty", name: "Continuum", kk: "The Hours Still to Come", usd: 1750, cad: 2500,
      desc: "The arc on the left shows how much running time is left before the watch needs winding. Two circles count the weekday and the date. A gold line outlines all three against deep blue oak rings.",
      mov: "ne20", cs: "Gold-tone, size being confirmed", thick: "", lugs: "", l2l: "", crystal: "Sapphire", lume: "", bezel: "", band: ["Strap", "Brown leather"], back: "Glass" }
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var byId = {};
  WATCHES.forEach(function (w) { byId[w.id] = w; });
  /* ---------- Currency: US dollars by default, Canadian dollars on request ---------- */
  var CURS = { USD: "US dollars", CAD: "Canadian dollars" }, cur = "USD";
  try { var saved = window.localStorage.getItem("greening-currency"); if (saved && CURS[saved]) cur = saved; } catch (e) {}
  function amount(n) { return "$" + n.toLocaleString("en-US") + " " + cur; }
  function money(w) { return amount(cur === "CAD" ? w.cad : w.usd); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Watch tiles ---------- */
  var cols = $("#cols");
  cols.innerHTML = COLLECTIONS.map(function (c) {
    var list = WATCHES.filter(function (w) { return w.col === c.id; });
    var tiles = list.map(function (w, i) {
      var big = i === 0;
      return '<button type="button" class="tile' + (big ? " big" : "") + '" data-open="' + w.id + '" data-r aria-label="See ' + esc(w.name) + ', ' + money(w) + '">' +
        '<span class="plate" style="display:block"><img loading="lazy" src="/assets/' + w.id + '.jpg" width="760" height="855" alt="Greening ' + esc(w.name) + '"></span>' +
        '<span class="nm">' + esc(w.name) + '</span><span class="kk">' + esc(w.kk) + '</span>' +
        (big ? '<span class="ds">' + esc(w.desc) + '</span>' : "") +
        '<span class="pr"><span data-price="' + w.id + '">' + money(w) + '</span><i>Wait List Open</i></span></button>';
    }).join("");
    return '<section class="col" id="col-' + c.id + '"><div class="col-head" data-r><h2>' + c.name + '</h2><p>' + c.line + " " + list.length + ' watches.</p></div>' +
      '<div class="tiles">' + tiles + '<div class="note ' + c.span + '" data-r><b>' + c.note[0] + '</b>' + c.note[1] + '</div></div></section>';
  }).join("");

  /* ---------- Specifications: drawer rows, the full table and the movement cards ---------- */
  function specRows(w) {
    var m = MOVES[w.mov], quartz = w.mov === "vk63", r = [];
    r.push(["Movement", m.name + ", " + m.kind]);
    r.push([quartz ? "Oscillator" : "Beat rate", m.beat]);
    r.push([quartz ? "Battery life" : "Running time", quartz ? "About 3 years (SR936SW)" : m.run]);
    r.push(["Maker's accuracy range", m.acc]);
    if (m.jewels) r.push(["Jewels", m.jewels]);
    r.push(["Functions", m.fn]);
    r.push(["Case", w.cs + (w.thick ? ", " + w.thick + " thick" : "")]);
    if (w.lugs) r.push(["Lug width", w.lugs]);
    if (w.l2l) r.push(["Lug to lug", w.l2l]);
    if (w.bezel) r.push(["Bezel", w.bezel]);
    r.push(["Crystal", w.crystal]);
    if (w.lume) r.push(["Lume", w.lume]);
    r.push(w.band);
    r.push(["Back", w.back]);
    r.push(["Water resistance", "Pressure tested. Rating to follow."]);
    return r;
  }
  var specBody = $("#spec-body");
  if (specBody) specBody.innerHTML = WATCHES.map(function (w) {
    var m = MOVES[w.mov], pend = "Being confirmed";
    var cells = [m.name, m.beat, m.run, w.thick ? w.cs + ", " + w.thick + " thick" : w.cs, w.lugs || pend, w.crystal, w.lume || pend, w.back];
    return '<tr><th scope="row"><button type="button" class="tlink" data-open="' + w.id + '">' + esc(w.name) + "</button></th>" +
      cells.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>";
  }).join("");
  var mcards = $("#mcards");
  if (mcards) mcards.innerHTML = MOVE_ORDER.map(function (k) {
    var m = MOVES[k], quartz = k === "vk63";
    var models = WATCHES.filter(function (w) { return w.mov === k; }).map(function (w) { return w.name; });
    var rows = [[quartz ? "Oscillator" : "Beat rate", m.beat], [quartz ? "Battery life" : "Running time", quartz ? "About 3 years" : m.run]];
    if (m.jewels) rows.push(["Jewels", m.jewels]);
    rows.push(["Maker's accuracy range", m.acc]);
    return '<article class="mcard" data-r><h3>' + m.name + "</h3><p class=\"does\">" + m.does + ".</p><dl>" +
      rows.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") +
      "</dl><p class=\"wind\">" + m.wind + '</p><p class="in"><b>' + (models.length === 1 ? "Inside" : "Inside " + models.length + " models") + "</b>" + esc(models.join(", ")) + "</p></article>";
  }).join("");

  var sel = $("#wl-model");
  WATCHES.forEach(function (w) {
    var o = document.createElement("option");
    o.value = w.id; o.textContent = w.name + " (" + money(w) + ")";
    sel.appendChild(o);
  });

  /* ---------- Views ---------- */
  var views = $$("[data-view]");
  var names = views.map(function (v) { return v.getAttribute("data-view"); });
  var pendingJump = null;
  function show(first) {
    var h = location.hash.replace("#", "");
    if (names.indexOf(h) < 0) h = "home";
    views.forEach(function (v) { v.classList.toggle("on", v.getAttribute("data-view") === h); });
    $$(".nav a").forEach(function (a) {
      if (a.getAttribute("href") === "#" + h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    $("#nav").classList.remove("open");
    $(".menu").setAttribute("aria-expanded", "false");
    closeDrawer(true);
    var target = pendingJump && document.getElementById(pendingJump);
    pendingJump = null;
    if (target) { target.scrollIntoView({ behavior: "instant", block: "start" }); }
    else if (!first) {
      window.scrollTo({ top: 0, behavior: "instant" });
      var h1 = $("[data-view].on h1");
      if (h1) h1.focus({ preventScroll: true });
    }
    watch();
    fitDial();
  }
  window.addEventListener("hashchange", function () { show(false); });
  document.addEventListener("click", function (e) {
    var j = e.target.closest("[data-jump]");
    if (j) {
      pendingJump = j.getAttribute("data-jump") === "calc" ? "calc-anchor" : j.getAttribute("data-jump");
      if (location.hash === j.getAttribute("href")) { e.preventDefault(); show(false); }
    }
    var o = e.target.closest("[data-open]");
    if (o) openDrawer(o.getAttribute("data-open"), o);
  });
  $(".calc").id = "calc-anchor";
  $(".menu").addEventListener("click", function () {
    var open = $("#nav").classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });

  /* ---------- Reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  function watch() {
    $$("[data-view].on [data-r]:not(.in)").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); });
  }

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
  views.forEach(function (v) {
    $$(".label", v).forEach(function (el, i) { el.style.setProperty("--h", ((i + 1) * 30) + "deg"); });
  });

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
  document.addEventListener("visibilitychange", runClock);
  runClock();

  /* On phones and portrait tablets the dial fills the space from the top of the hero down to the photo. */
  var narrow = window.matchMedia ? window.matchMedia("(max-width: 900px)") : null;
  function fitDial() {
    if (!dialbox || !narrow) return;
    if (!narrow.matches) { dialbox.style.removeProperty("--d"); return; }
    var wrap = $(".hero .wrap"), pic = $(".hero .pic");
    var h = wrap.offsetTop + pic.offsetTop;
    if (h > 200) dialbox.style.setProperty("--d", Math.round(h) + "px");
  }
  window.addEventListener("resize", fitDial);
  window.addEventListener("load", fitDial);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDial);

  /* ---------- Drawer ---------- */
  var drawer = $("#drawer"), scrim = $("#scrim"), lastFocus = null, current = null;
  function openDrawer(id, from) {
    var w = byId[id]; if (!w) return;
    current = w; lastFocus = from || document.activeElement;
    var c = COLLECTIONS.filter(function (x) { return x.id === w.col; })[0];
    $("#dr-img").src = "/assets/" + w.id + ".jpg";
    $("#dr-img").alt = "Greening " + w.name;
    $("#dr-col").textContent = c.name + " Collection";
    $("#dr-name").textContent = w.name;
    $("#dr-kk").textContent = w.kk;
    $("#dr-desc").textContent = w.desc;
    $("#dr-spec").innerHTML = specRows(w).map(function (s) { return "<div><dt>" + s[0] + "</dt><dd>" + esc(s[1]) + "</dd></div>"; }).join("");
    $("#dr-price").innerHTML = money(w) + "<small>before tax</small>";
    $("#dr-cta").textContent = "Join the Wait List for " + w.name;
    drawer.scrollTop = 0;
    drawer.classList.add("on"); scrim.classList.add("on");
    document.body.style.overflow = "hidden";
    $("#dr-x").focus();
  }
  function closeDrawer(silent) {
    if (!drawer.classList.contains("on")) return;
    drawer.classList.remove("on"); scrim.classList.remove("on");
    document.body.style.overflow = "";
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $("#dr-x").addEventListener("click", function () { closeDrawer(); });
  scrim.addEventListener("click", function () { closeDrawer(); });
  document.addEventListener("keydown", function (e) {
    if (!drawer.classList.contains("on")) return;
    if (e.key === "Escape") { closeDrawer(); return; }
    if (e.key === "Tab") {
      var f = $$("button, a[href]", drawer), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  $("#dr-cta").addEventListener("click", function () {
    if (current) { sel.value = current.id; sel.dispatchEvent(new Event("input", { bubbles: true })); }
    resetForm();
    if (location.hash === "#wait-list") show(false); else location.hash = "wait-list";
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
  age.addEventListener("input", calc); hand.addEventListener("input", calc); hand.addEventListener("change", calc);
  calc();
  $("#calc-go").addEventListener("click", function () {
    var f = $("#wl-for");
    f.value = note; f.dispatchEvent(new Event("input", { bubbles: true }));
    resetForm();
    location.hash = "wait-list";
  });

  /* ---------- Wait list form ---------- */
  var form = $("#wl-form"), done = $("#wl-done");
  function resetForm() { done.hidden = true; form.hidden = false; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#wl-name"), email = $("#wl-email"), ok = true;
    $("#wl-name-err").textContent = ""; $("#wl-email-err").textContent = "";
    if (!name.value.trim()) { $("#wl-name-err").textContent = "Add your name so we know who to write to."; ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { $("#wl-email-err").textContent = "Enter an email address we can reach you at."; ok = false; }
    if (!ok) { (name.value.trim() ? email : name).focus(); return; }
    var w = byId[sel.value];
    $("#wl-done-h").textContent = w ? "You're on the Wait List for " + w.name : "You're on the Wait List";
    $("#wl-done-p").textContent = "Thanks, " + name.value.trim() + ". We'll email " + email.value.trim() + " when your build can start.";
    form.hidden = true; done.hidden = false; done.focus();
  });

  /* ---------- Currency selector ---------- */
  var curBox = $("[data-cur]"), curBtn = $(".cur-btn"), curMenu = $(".cur-menu"), curOpts = $$("[data-cur-opt]");
  function paintCurrency() {
    document.documentElement.setAttribute("data-currency", cur);
    $$("[data-price]").forEach(function (el) { var w = byId[el.getAttribute("data-price")]; if (w) el.textContent = money(w); });
    $$(".tile").forEach(function (t) { var w = byId[t.getAttribute("data-open")]; if (w) t.setAttribute("aria-label", "See " + w.name + ", " + money(w)); });
    $$("option", sel).forEach(function (o) { var w = byId[o.value]; if (w) o.textContent = w.name + " (" + money(w) + ")"; });
    if (current) $("#dr-price").innerHTML = money(current) + "<small>before tax</small>";
    var key = cur === "CAD" ? "cad" : "usd", all = WATCHES.map(function (w) { return w[key]; });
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
    window.addEventListener("hashchange", function () { openCur(false); });
  }
  paintCurrency();

  show(true);
})();
