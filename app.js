/* ============================================================
   One trip around the sun — the moving parts
   Every word and photo comes from content.js (window.SITE_CONTENT),
   which the editor (admin.html) writes for you.
   ============================================================ */
(function () {
  "use strict";

  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var HEART_D = "M50 88C20 66 2 48 2 28 2 12 14 2 28 2c10 0 18 6 22 14C54 8 62 2 72 2c14 0 26 10 26 26 0 20-18 38-48 60z";
  var MONTH_COLS = ["#F2545B", "#F7803C", "#FBB13C", "#F2CE2E", "#A6D854", "#4CC38A",
    "#2EB9C2", "#3E9BE9", "#6A7FEA", "#9C6ADE", "#D35FC4", "#F2588F"];
  var KEY = "first-sun-v1";
  var ORDS = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth",
    "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth"];
  var MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  var DEFAULT = {
    name: "my love",
    together: "",
    seal: { on: false, opensAt: "", line: "Not yet. Come back at midnight." },
    gate: { tag: "For you", note: "Open slowly.", hint: "Pull the ribbon" },
    hero: { greeting: "Happy anniversary,", headline: "my love", line: "One whole trip around the sun with you." },
    sections: {},
    months: [],
    orbitDone: "That's one whole trip around the sun.",
    photos: [],
    cameraDone: "That's the whole roll.",
    measure: { start: "A little", levels: ["A lot", "To the moon", "To the moon and back", "Thousands of moons"], done: "Off the scale." },
    reasons: [],
    fortunes: [],
    bucket: { heading: "Year two, together", items: [], shareTitle: "My picks for year two" },
    agreement: { heading: "The Agreement", intro: "", clauses: [], mine: "Yours", stamp: "sealed with a kiss", done: "Signed and sealed." },
    openWhen: [],
    letter: { greeting: "Hi,", body: ["Write your letter in the editor."], signature: "Yours" },
    stars: { done: "Out of everything in the sky, I'd still find you." },
    question: {
      ask: "Will you spend another year with me?", yes: "Yes", no: "No",
      dodges: ["Are you sure?", "Think again", "Last chance"], giveIn: "Fine, yes",
      replyTitle: "I knew it.", reply: ""
    },
    fireworks: { done: "Happy anniversary, my love." },
    bouquet: { buds: "A few are still buds. Tap one and it'll bloom.", card: "These ones never wilt." },
    closing: "Made by hand, for you.",
    music: { url: "", title: "Our song" }
  };

  /* ---------------- helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function merge(base, over) {
    var out = {}, k;
    for (k in base) if (Object.prototype.hasOwnProperty.call(base, k)) out[k] = base[k];
    if (!over || typeof over !== "object") return out;
    for (k in over) {
      if (!Object.prototype.hasOwnProperty.call(over, k)) continue;
      var v = over[k];
      if (v === null || v === undefined || v === "") continue;
      if (Array.isArray(v)) { if (v.length) out[k] = v; }
      else if (typeof v === "object") out[k] = merge(base[k] || {}, v);
      else out[k] = v;
    }
    return out;
  }
  function path(obj, p) {
    return p.split(".").reduce(function (o, k) { return o && typeof o === "object" ? o[k] : undefined; }, obj);
  }
  function parseLocal(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(s || "").trim());
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), 0, 0);
    return isNaN(d.getTime()) ? null : d;
  }
  function addMonths(d, n) {
    var t = new Date(d.getFullYear(), d.getMonth() + n, 1, d.getHours(), d.getMinutes(), d.getSeconds());
    var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    t.setDate(Math.min(d.getDate(), last));
    return t;
  }
  function monthsSince(start, now) {
    var m = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    while (m > 0 && addMonths(start, m) > now) m--;
    while (addMonths(start, m + 1) <= now) m++;
    return Math.max(0, m);
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function ordinal(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function ordWord(n) { return ORDS[n] || ordinal(n); }
  function plural(n, w) { return "<b>" + n + "</b> " + w + (n === 1 ? "" : "s"); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function shuffled(a) {
    var o = a.slice(), i, j, t;
    for (j = o.length - 1; j > 0; j--) { i = Math.floor(Math.random() * (j + 1)); t = o[j]; o[j] = o[i]; o[i] = t; }
    return o;
  }
  function range(n) { var o = []; for (var i = 0; i < n; i++) o.push(i); return o; }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* not supported */ } }
  function centre(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function luminance(hex) {
    var n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function safe(fn, C) { try { fn(C); } catch (e) { if (window.console) console.error(e); } }
  function niceDate(d) { return d.getDate() + " " + MONTH_NAMES[d.getMonth()] + " " + d.getFullYear(); }

  /* ---------------- what she has done, kept on her phone ---------------- */
  var saved = (function () {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s === "object") { s.flowers = s.flowers || {}; return s; }
    } catch (e) { /* storage unavailable */ }
    return { flowers: {} };
  })();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* storage unavailable */ } }

  /* ============================================================
     FLOWERS — one for every finished moment
     ============================================================ */
  function ring(n, petal, rot) {
    var s = "";
    for (var i = 0; i < n; i++) s += '<g transform="rotate(' + (rot + i * 360 / n).toFixed(2) + ' 50 50)">' + petal + "</g>";
    return s;
  }
  function f1(n) { return Math.round(n * 10) / 10; }
  function pPoint(len, w, fill, stroke) {
    return '<path d="M50 50C' + f1(50 - w) + " " + f1(50 - len * 0.35) + " " + f1(50 - w * 0.8) + " " + f1(50 - len * 0.85) + " 50 " + f1(50 - len) +
      "C" + f1(50 + w * 0.8) + " " + f1(50 - len * 0.85) + " " + f1(50 + w) + " " + f1(50 - len * 0.35) + ' 50 50Z" fill="' + fill + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="1"' : "") + "/>";
  }
  function pRound(d, r, fill) { return '<circle cx="50" cy="' + f1(50 - d) + '" r="' + r + '" fill="' + fill + '"/>'; }
  function pNotch(len, w, fill) {
    var t = 50 - len;
    return '<path d="M50 50C' + f1(50 - w) + " " + f1(50 - len * 0.4) + " " + f1(50 - w) + " " + f1(t + len * 0.1) + " " + f1(50 - w * 0.42) + " " + f1(t) +
      "L50 " + f1(t + len * 0.14) + "L" + f1(50 + w * 0.42) + " " + f1(t) + "C" + f1(50 + w) + " " + f1(t + len * 0.1) + " " + f1(50 + w) + " " + f1(50 - len * 0.4) +
      ' 50 50Z" fill="' + fill + '"/>';
  }
  function mini(cx, cy, s, inner) {
    return '<g transform="translate(' + f1(cx - 50 * s) + " " + f1(cy - 50 * s) + ") scale(" + s + ')">' + inner + "</g>";
  }

  var FLOWERS = [
    { id: "orbit", name: "A sunflower", col: "#FFC53D", svg: function () {
      return ring(16, pPoint(45, 9.5, "#F2A11C"), 0) + ring(16, pPoint(41, 9, "#FFD23F"), 11.25) +
        '<circle cx="50" cy="50" r="17.5" fill="#6B3A1E"/><circle cx="50" cy="50" r="12.5" fill="#86471F"/>' +
        ring(8, '<circle cx="50" cy="43" r="1.7" fill="#4E2611"/>', 0) + ring(12, '<circle cx="50" cy="36" r="1.6" fill="#4E2611"/>', 15) +
        '<circle cx="50" cy="50" r="2" fill="#4E2611"/>';
    } },
    { id: "camera", name: "A daisy", col: "#FFFFFF", svg: function () {
      return ring(18, '<ellipse cx="50" cy="28" rx="5.6" ry="19" fill="#FFFFFF" stroke="#E7D8C8" stroke-width="1"/>', 0) +
        '<circle cx="50" cy="50" r="11.5" fill="#FFC93C"/><circle cx="50" cy="50" r="7" fill="#F2A11C"/>';
    } },
    { id: "measure", name: "A pink cosmos", col: "#FF8FB8", svg: function () {
      return ring(8, pNotch(42, 16, "#FF8FB8"), 0) + ring(8, '<path d="M50 50L50 16" stroke="#F0609A" stroke-width="1.4" opacity=".7"/>', 0) +
        '<circle cx="50" cy="50" r="8.5" fill="#FFD23F"/>' + ring(10, '<circle cx="50" cy="43.5" r="1.4" fill="#F2A11C"/>', 0);
    } },
    { id: "reasons", name: "A red rose", col: "#D92D47", svg: function () {
      return '<circle cx="50" cy="50" r="40" fill="#B8183A"/>' + ring(5, pRound(22, 19, "#D22B48"), 0) + ring(5, pRound(14, 15, "#E23A57"), 36) +
        ring(4, pRound(7, 11, "#EC4C66"), 12) +
        '<path d="M47 50a3 3 0 1 1 6 0a6 6 0 1 1-12 0a9 9 0 1 1 18 0a12 12 0 1 1-24 0" fill="none" stroke="#9C1230" stroke-width="2" stroke-linecap="round"/>';
    } },
    { id: "cookies", name: "A tulip", col: "#FF7A4A", svg: function () {
      return '<path d="M28 60C22 40 26 22 38 14C44 28 48 44 50 66Z" fill="#F2552F"/><path d="M72 60C78 40 74 22 62 14C56 28 52 44 50 66Z" fill="#F2552F"/>' +
        '<path d="M32 62C28 42 37 22 50 12C63 22 72 42 68 62C62 74 38 74 32 62Z" fill="#FF7A4A"/>' +
        '<path d="M50 14C44 30 44 50 50 70C56 50 56 30 50 14Z" fill="#FF9A5A" opacity=".8"/>' +
        '<path d="M40 30C38 40 38 52 42 62" stroke="#FFC48A" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    } },
    { id: "bucket", name: "Forget-me-nots", col: "#7DB4F7", svg: function () {
      var one = ring(5, pRound(13, 11.5, "#7DB4F7"), 0) + '<circle cx="50" cy="50" r="7" fill="#FFFFFF"/><circle cx="50" cy="50" r="4" fill="#FFD23F"/>';
      return mini(32, 36, 0.46, one) + mini(68, 32, 0.42, one) + mini(30, 68, 0.42, one) + mini(68, 68, 0.46, one) + mini(50, 50, 0.52, one);
    } },
    { id: "agreement", name: "Lavender", col: "#9B7BE8", svg: function () {
      var s = '<path d="M50 96L50 8" stroke="#6E9E5E" stroke-width="2.6" stroke-linecap="round"/>';
      for (var i = 0; i < 12; i++) {
        var y = 86 - i * 6.6, w = 4.6 - i * 0.18, c = i % 2 ? "#8B6FE0" : "#A58BF0";
        s += '<ellipse cx="' + f1(45.6 + i * 0.12) + '" cy="' + f1(y) + '" rx="' + f1(w) + '" ry="' + f1(w * 1.3) + '" fill="' + c + '" transform="rotate(-24 ' + f1(45.6) + " " + f1(y) + ')"/>';
        s += '<ellipse cx="' + f1(54.4 - i * 0.12) + '" cy="' + f1(y - 2.4) + '" rx="' + f1(w) + '" ry="' + f1(w * 1.3) + '" fill="' + (i % 2 ? "#A58BF0" : "#8B6FE0") + '" transform="rotate(24 ' + f1(54.4) + " " + f1(y - 2.4) + ')"/>';
      }
      return s + '<ellipse cx="50" cy="8" rx="3.4" ry="5" fill="#B9A3F7"/>';
    } },
    { id: "openWhen", name: "Cherry blossoms", col: "#FFC2D4", svg: function () {
      return ring(5, pNotch(40, 19, "#FFC2D4"), 0) + ring(5, pNotch(24, 11, "#FFA3BF"), 0) +
        ring(10, '<path d="M50 50L50 38" stroke="#E8457A" stroke-width="1.3"/><circle cx="50" cy="37" r="1.8" fill="#FFD23F"/>', 18) +
        '<circle cx="50" cy="50" r="4" fill="#F06292"/>';
    } },
    { id: "stars", name: "Sampaguita", col: "#FFFDF5", svg: function () {
      return ring(9, pPoint(40, 8.5, "#FFFFFF", "#E7DCCD"), 0) + ring(9, pPoint(26, 6.5, "#FFFDF4", "#E7DCCD"), 20) +
        '<circle cx="50" cy="50" r="5.5" fill="#FFF0A8"/>';
    } },
    { id: "letter", name: "A peony", col: "#F78FA7", svg: function () {
      return ring(9, pRound(24, 16, "#F27D9A"), 0) + ring(8, pRound(16, 14, "#F99AB2"), 20) + ring(7, pRound(9, 11, "#FFB6C8"), 8) +
        '<circle cx="50" cy="50" r="7.5" fill="#FFCFDA"/><path d="M44 50q6-6 12 0" stroke="#F27D9A" stroke-width="1.6" fill="none"/>';
    } },
    { id: "question", name: "A gumamela", col: "#E8304A", svg: function () {
      return ring(5, '<path d="M50 50C30 44 22 18 38 9C44 6 56 6 62 9C78 18 70 44 50 50Z" fill="#E8304A"/>', 0) +
        ring(5, '<path d="M50 50C42 40 44 24 50 16" stroke="#B81530" stroke-width="1.4" fill="none" opacity=".6"/>', 0) +
        '<circle cx="50" cy="50" r="11" fill="#9C0F2C"/><path d="M50 50L66 22" stroke="#F7D9A8" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="66" cy="21" r="2.4" fill="#FFD23F"/><circle cx="62" cy="24" r="2" fill="#FFD23F"/><circle cx="68.5" cy="25" r="2" fill="#FFD23F"/>';
    } },
    { id: "fireworks", name: "A chrysanthemum", col: "#FFB13B", svg: function () {
      return ring(26, pPoint(44, 4.4, "#F59A1F"), 0) + ring(22, pPoint(34, 4.2, "#FFB83E"), 8) + ring(16, pPoint(22, 3.8, "#FFD77A"), 4) +
        '<circle cx="50" cy="50" r="5.5" fill="#E8841A"/>';
    } }
  ];
  var BY_ID = {};
  FLOWERS.forEach(function (f, i) { f.i = i; BY_ID[f.id] = f; });
  function flowerSvg(f, cls) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"' + (cls ? ' class="' + cls + '"' : "") + ' aria-hidden="true">' + f.svg() + "</svg>";
  }
  function budInner(col) {
    return '<path d="M50 30C39 42 39 60 50 70C61 60 61 42 50 30Z" fill="#7CC36E"/>' +
      '<path d="M50 30C45 37 45 45 50 51C55 45 55 37 50 30Z" fill="' + col + '"/>' +
      '<path d="M50 70C43 66 39 59 38 52M50 70C57 66 61 59 62 52" stroke="#4E9A4A" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  }
  function budSvg(f) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + budInner(f.col === "#FFFFFF" || f.col === "#FFFDF5" ? "#F3EEE6" : f.col) + "</svg>"; }
  function picked() { return FLOWERS.filter(function (f) { return saved.flowers[f.id]; }).length; }

  var C = null; // the content, once loaded
  var award = function () {}; // replaced once the bouquet is built

  /* ---------------- boot ---------------- */
  function load(cb) {
    if (window.SITE_CONTENT) { cb(window.SITE_CONTENT); return; }
    var s = document.createElement("script"), done = false;
    s.src = "content.js" + (/^https?:$/.test(location.protocol) ? "?v=" + Date.now() : "");
    function go() { if (done) return; done = true; cb(window.SITE_CONTENT || {}); }
    s.onload = go;
    s.onerror = go;
    document.head.appendChild(s);
  }

  function start(content) {
    C = content;
    if (/(^|[?&])reset\b/.test(location.search)) { saved = { flowers: {} }; persist(); }
    document.title = (C.hero.greeting || "Happy anniversary").replace(/[,\s]+$/, "") + ", " + (C.name || "");
    fillTexts();
    fx.init();
    night.init();
    tapHearts();

    $("hero-greeting").textContent = C.hero.greeting;
    $("hero-name").textContent = C.hero.headline || C.name;
    $("closing").textContent = C.closing;

    var preview = /(^|[?&#])preview\b/.test(location.search + location.hash);
    var opensAt = parseLocal(C.seal && C.seal.opensAt);
    var sealedNow = !!(C.seal && C.seal.on === true && opensAt && Date.now() < opensAt.getTime());
    var locked = sealedNow && !preview;
    if (sealedNow && preview) {
      $("preview-flag").hidden = false;
      setTimeout(function () { $("preview-flag").classList.add("fade"); }, 6000);
    }

    if (locked) {
      document.body.classList.add("locked");
      $("hero-line").textContent = C.seal.line || DEFAULT.seal.line;
      sealCountdown(opensAt, function () { unseal(); });
    } else {
      openUp(false);
    }
  }

  function fillTexts() {
    var els = document.querySelectorAll("[data-t]");
    for (var i = 0; i < els.length; i++) {
      var v = path(C, els[i].getAttribute("data-t"));
      if (typeof v === "string" && v.trim()) els[i].textContent = v;
    }
  }

  var built = false;
  function buildAll() {
    if (built) return;
    built = true;
    [buildBouquet, buildOrbit, buildCamera, buildMeasure, buildDeck, buildCookies, buildBucket, buildAgreement,
      buildOpenWhen, buildStars, buildLetter, buildQuestion, buildFireworks, buildMusic, buildReset]
      .forEach(function (fn) { safe(fn, C); });
  }

  function openUp(live) {
    try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) { /* fine */ }
    window.scrollTo(0, 0);
    $("hero-line").textContent = C.hero.line;
    together();
    buildAll();
    night.watch($("stars"));
    document.body.classList.add("gated");
    showGate(live);
  }

  function unseal() {
    document.body.classList.remove("locked");
    $("preview-flag").hidden = true;
    openUp(true);
  }

  /* ---------------- counting up, and counting down ---------------- */
  function together() {
    var start = parseLocal(C.together), out = $("hero-count"), ms = $("hero-milestone");
    if (!start) { out.hidden = true; ms.hidden = true; return; }
    function render() {
      var now = new Date();
      if (now < start) { out.textContent = "It all starts soon."; ms.textContent = ""; return; }
      var total = monthsSince(start, now), y = Math.floor(total / 12), m = total % 12;
      var anchor = addMonths(start, total), diff = now - anchor;
      var d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, mi = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      var parts = [];
      if (y) parts.push(plural(y, "year"));
      if (m) parts.push(plural(m, "month"));
      parts.push(plural(d, "day"), plural(h, "hour"), plural(mi, "minute"));
      out.innerHTML = "We've been us for " + parts.join(", ") + " and " + plural(s, "second") + ".";

      var label;
      if (total > 0 && sameDay(now, anchor)) {
        label = total % 12 === 0 ? "Today is our " + ordWord(total / 12) + " anniversary." : "Today is our " + ordinal(total) + " monthsary.";
      } else {
        var n = total + 1, left = addMonths(start, n) - now, days = Math.ceil(left / 864e5);
        var what = n % 12 === 0 ? "Our " + ordWord(n / 12) + " anniversary" : "Our " + ordinal(n) + " monthsary";
        label = what + (days <= 1 ? " is tomorrow." : " is in " + days + " days.");
      }
      if (ms.textContent !== label) ms.textContent = label;
    }
    render();
    setInterval(render, 1000);
  }

  function sealCountdown(opensAt, onOpen) {
    var out = $("hero-count"), timer = 0;
    function render() {
      var left = opensAt.getTime() - Date.now();
      if (left <= 0) { clearInterval(timer); onOpen(); return; }
      var d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, mi = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60, parts = [];
      if (d) parts.push(plural(d, "day"));
      if (d || h) parts.push(plural(h, "hour"));
      parts.push(plural(mi, "minute"));
      out.innerHTML = "It opens in " + parts.join(", ") + " and " + plural(s, "second") + ".";
    }
    render();
    timer = setInterval(render, 1000);
  }

  /* ============================================================
     THE GIFT — pull the ribbon
     ============================================================ */
  function showGate(live) {
    var gate = $("gate"), pull = $("pull"), sound = $("sound"), soundOn = true, opened = false, drag = null;
    $("tag-for").textContent = C.gate.tag || ("For " + C.name);
    $("tag-note").textContent = C.gate.note || "";
    $("gate-hint-text").textContent = C.gate.hint || "Pull the ribbon";
    gate.hidden = false;
    if (live) {
      gate.style.opacity = "0";
      requestAnimationFrame(function () {
        gate.style.transition = "opacity 1.2s ease";
        gate.style.opacity = "1";
      });
    }
    if (!C.music || !C.music.url) sound.hidden = true;

    sound.addEventListener("click", function () {
      soundOn = !soundOn;
      sound.setAttribute("aria-pressed", String(soundOn));
      $("sound-label").textContent = soundOn ? "Sound on" : "Sound off";
    });

    pull.addEventListener("pointerdown", function (e) {
      if (opened || (e.pointerType === "mouse" && e.button !== 0)) return;
      drag = { id: e.pointerId, y: e.clientY, dy: 0 };
      try { pull.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      pull.style.transition = "none";
      gate.classList.add("tug");
    });
    pull.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dy = Math.max(0, e.clientY - drag.y);
      var k = Math.min(drag.dy, 260);
      pull.style.transform = "translateY(" + (k * 0.5).toFixed(1) + "px) scaleY(" + (1 + k / 600).toFixed(3) + ")";
    });
    function release() {
      if (!drag) return;
      var dy = drag.dy;
      drag = null;
      gate.classList.remove("tug");
      if (opened) return;
      if (dy > 40) { open(); return; }
      pull.style.transition = "transform .5s cubic-bezier(.3,1.6,.5,1)";
      pull.style.transform = "";
    }
    pull.addEventListener("pointerup", release);
    pull.addEventListener("pointercancel", function () {
      drag = null;
      gate.classList.remove("tug");
      pull.style.transition = "transform .5s cubic-bezier(.3,1.6,.5,1)";
      pull.style.transform = "";
    });
    pull.addEventListener("click", open); // a tap, or the keyboard, opens it too
    gate.querySelector(".bow").addEventListener("click", open);

    function open() {
      if (opened) return;
      opened = true;
      if (soundOn) music.play();
      buzz([20, 40, 30]);
      gate.classList.add("open");
      var c = centre(gate.querySelector(".bow-wrap"));
      fx.burst(c.x, c.y, 60, "confetti", { speed: 7 });
      setTimeout(function () {
        document.body.classList.remove("gated");
        document.body.classList.add("risen");
        $("bq-fab").hidden = false;
        $("music").hidden = !(C.music && C.music.url);
      }, REDUCED ? 0 : 650);
      setTimeout(function () {
        var s = centre($("sun"));
        fx.burst(s.x, s.y - 40, 70, "spark", { speed: 5 });
        fx.rain(46, "petal");
      }, REDUCED ? 0 : 2400);
      setTimeout(function () { gate.hidden = true; }, REDUCED ? 50 : 2000);
    }
  }

  /* ============================================================
     1. ONCE AROUND THE SUN
     ============================================================ */
  function buildOrbit() {
    var months = (C.months || []).filter(function (m) { return m && (m.month || m.title || m.text); }).slice(0, 12);
    if (!months.length) { $("orbit").hidden = true; return; }
    while (months.length < 12) months.push({ month: "", title: "", text: "" });
    var wrap = $("orbit-wrap"), heart = $("orbit-heart"), card = $("month-card");
    var trailG = $("orbit-trail"), raysG = $("orbit-rays"), labelsG = $("orbit-labels"), stG = $("orbit-stations");
    var when = $("mc-when"), title = $("mc-title"), text = $("mc-text"), num = $("oc-num"), small = $("oc-small"), after = $("orbit-after");
    var R = 150, CX = 200, CY = 200, START = -90, SEG = R * Math.PI / 6;
    var start = parseLocal(C.together) || new Date(2025, 10, 30);
    var segs = [], rays = [], stations = [], labels = [], NS = "http://www.w3.org/2000/svg";

    function pt(deg, r) { var a = deg * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
    function el(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      parent.appendChild(e);
      return e;
    }
    for (var k = 0; k < 12; k++) {
      var a0 = START + k * 30, a1 = a0 + 30, p0 = pt(a0, R), p1 = pt(a1, R), mid = a0 + 15;
      segs.push(el("path", {
        "class": "trail-seg", stroke: MONTH_COLS[k], "stroke-dasharray": "0 " + (SEG + 2),
        d: "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + "A" + R + " " + R + " 0 0 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2)
      }, trailG));
      var r0 = pt(mid, 72), r1 = pt(mid, 96);
      rays.push(el("line", {
        "class": "ray", x1: r0[0].toFixed(2), y1: r0[1].toFixed(2), x2: r1[0].toFixed(2), y2: r1[1].toFixed(2),
        "stroke-dasharray": "24", "stroke-dashoffset": "24"
      }, raysG));
      var lp = pt(mid, 180), lab = el("text", { "class": "orbit-label", x: lp[0].toFixed(2), y: lp[1].toFixed(2) }, labelsG);
      lab.textContent = String(months[k].month || "").slice(0, 3);
      labels.push(lab);
      var g = el("g", { "class": "station" }, stG), sp = pt(a1, R);
      el("circle", { "class": "station-dot station-pop", cx: sp[0].toFixed(2), cy: sp[1].toFixed(2), r: 8.5, stroke: MONTH_COLS[k] }, g);
      stations.push(g);
    }

    var prog = 0, maxF = 0, shown = -2, drag = null, complete = false;

    function paintCard(idx) {
      shown = idx;
      var col, ink;
      if (idx < 0) {
        col = "#FFC53D";
        when.textContent = niceDate(start);
        title.textContent = "Day one";
        text.textContent = "Where it all started. Drag the heart to begin.";
      } else {
        col = MONTH_COLS[idx];
        var m = months[idx], d = addMonths(start, idx + 1);
        when.textContent = (m.month || MONTH_NAMES[d.getMonth()]) + " " + d.getFullYear();
        title.textContent = m.title || "";
        text.textContent = m.text || "";
      }
      ink = luminance(col) > 0.42 ? "#3A1531" : "#FFF8EF";
      card.style.setProperty("--mc", col);
      card.style.setProperty("--mc-ink", ink);
      restart(card, "swap");
    }

    function setProg(deg) {
      prog = clamp(deg, 0, 360);
      var f = prog / 30;
      maxF = Math.max(maxF, f);
      var hp = pt(START + prog, R);
      heart.style.setProperty("--hx", (hp[0] / 4).toFixed(3) + "%");
      heart.style.setProperty("--hy", (hp[1] / 4).toFixed(3) + "%");
      for (var j = 0; j < 12; j++) {
        var fk = clamp(maxF - j, 0, 1), lit = maxF >= j + 1 - 1e-6;
        segs[j].setAttribute("stroke-dasharray", (fk * SEG).toFixed(2) + " " + (SEG + 2));
        if (lit !== stations[j].classList.contains("lit")) {
          stations[j].classList.toggle("lit", lit);
          labels[j].classList.toggle("lit", lit);
          stations[j].firstChild.setAttribute("fill", lit ? MONTH_COLS[j] : "#FFF8EF");
          rays[j].setAttribute("stroke-dashoffset", lit ? "0" : "24");
          if (lit && drag) {
            var r = wrap.getBoundingClientRect(), sp = pt(START + (j + 1) * 30, R);
            fx.burst(r.left + sp[0] / 400 * r.width, r.top + sp[1] / 400 * r.height, 12, "spark", { speed: 2.2, cols: [hexRgb(MONTH_COLS[j]), "255,248,239"] });
            buzz(8);
          }
        }
      }
      var day = Math.max(1, Math.round(prog / 360 * 365));
      num.textContent = day;
      small.textContent = day === 365 ? "days" : "day";
      heart.setAttribute("aria-valuenow", day);
      var idx = prog < 1.2 ? -1 : Math.min(11, Math.floor(f - 1e-9));
      heart.setAttribute("aria-valuetext", "Day " + day + (idx >= 0 ? ", " + (months[idx].month || "") : ""));
      if (idx !== shown) paintCard(idx);
      if (!complete && maxF >= 12 - 1e-6) finish(true);
    }

    function finish(live) {
      complete = true;
      wrap.classList.add("complete");
      after.textContent = C.orbitDone || "";
      after.hidden = !after.textContent;
      if (!live) return;
      after.classList.add("in");
      var c = centre(wrap);
      fx.burst(c.x, c.y, 90, "spark", { speed: 6 });
      fx.burst(c.x, c.y, 40, "confetti", { speed: 7 });
      buzz([30, 50, 30, 50, 80]);
      setTimeout(function () { award("orbit", wrap); }, 600);
    }

    function angleFrom(e) {
      var r = wrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width * 400, y = (e.clientY - r.top) / r.height * 400;
      return Math.atan2(y - CY, x - CX) * 180 / Math.PI;
    }
    heart.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      drag = { id: e.pointerId };
      try { heart.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      heart.classList.add("moved");
      $("orbit-doodle").classList.add("gone");
    });
    heart.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var rel = ((angleFrom(e) - START) % 360 + 360) % 360;
      var cur = ((prog % 360) + 360) % 360;
      var delta = ((rel - cur + 540) % 360) - 180;
      setProg(prog + clamp(delta, -40, 40));
    });
    function stop() { drag = null; }
    heart.addEventListener("pointerup", stop);
    heart.addEventListener("pointercancel", stop);
    heart.addEventListener("lostpointercapture", stop);
    heart.addEventListener("keydown", function (e) {
      var step = 0, perDay = 360 / 365;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") step = 7 * perDay;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") step = -7 * perDay;
      else if (e.key === "PageUp") step = 30 * perDay;
      else if (e.key === "PageDown") step = -30 * perDay;
      else if (e.key === "Home") step = -prog;
      else if (e.key === "End") step = 360 - prog;
      else return;
      e.preventDefault();
      heart.classList.add("moved");
      $("orbit-doodle").classList.add("gone");
      drag = { id: -1 };
      setProg(prog + step);
      drag = null;
    });

    if (saved.flowers.orbit) {
      maxF = 12;
      setProg(360);
      heart.classList.add("moved");
      $("orbit-doodle").classList.add("gone");
      finish(false);
    } else {
      setProg(0);
    }
  }

  /* ============================================================
     2. THE CAMERA
     ============================================================ */
  function buildCamera() {
    var photos = (C.photos || []).filter(function (p) { return p && p.src; });
    if (!photos.length) { $("camera-scene").hidden = true; return; }
    var cam = $("camera"), pile = $("pile"), zone = $("camera-zone"), count = $("cam-count"), after = $("camera-after");
    var next = 0, busy = false, printed = [];
    var SPOTS = [[0.5, 0.06], [0.06, 0.32], [0.94, 0.3], [0.36, 0.62], [0.78, 0.72], [0.02, 0.86], [0.6, 0.38], [0.98, 0.94], [0.22, 0.12]];
    count.textContent = photos.length;

    cam.addEventListener("click", function () {
      if (busy) return;
      restart(cam, "snap");
      if (next >= photos.length) return;
      busy = true;
      $("cam-doodle").classList.add("gone");
      pile.classList.add("has");
      if (!REDUCED) restart($("flash"), "go");
      buzz(18);
      var i = next++;
      count.textContent = photos.length - next;
      eject(i, function () {
        busy = false;
        if (!saved.flowers.camera) setTimeout(function () { award("camera", printed[0].el); }, 1600);
      });
      if (next >= photos.length) {
        cam.classList.add("empty");
        cam.setAttribute("aria-label", "That's the whole roll");
        setTimeout(function () {
          after.textContent = C.cameraDone || "";
          after.hidden = !after.textContent;
          after.classList.add("in");
        }, 1800);
      }
    });

    function eject(i, done) {
      var p = photos[i];
      var el = document.createElement("button");
      el.type = "button";
      el.className = "pola";
      el.setAttribute("aria-label", "Open photo" + (p.caption ? ": " + p.caption : ""));
      el.innerHTML = '<span class="shot"><img src="' + esc(p.src) + '" alt="' + esc(p.caption || "A photo of us") +
        '" draggable="false" decoding="async"><span class="chem"></span></span><span class="cap">' + esc(p.caption || "") + "</span>";
      var zr = zone.getBoundingClientRect(), cr = cam.getBoundingClientRect();
      var mask = document.createElement("div");
      mask.className = "eject";
      mask.style.left = (cr.left - zr.left + cr.width / 2) + "px";
      mask.style.top = (cr.bottom - zr.top - cr.height * 0.03 - 3) + "px";
      mask.style.translate = "-50% 0";
      el.style.position = "relative";
      mask.appendChild(el);
      zone.appendChild(mask);
      mask.style.height = el.offsetHeight + "px";
      var a = el.animate([{ transform: "translateY(-100%)" }, { transform: "translateY(0)" }],
        { duration: REDUCED ? 1 : 1000, easing: "cubic-bezier(.3,.6,.35,1)", fill: "forwards" });
      a.onfinish = function () {
        var from = el.getBoundingClientRect(), pr = pile.getBoundingClientRect();
        var spot = SPOTS[printed.length % SPOTS.length];
        var W = Math.max(0, pr.width - from.width), H = Math.max(0, pr.height - from.height);
        var x = clamp(spot[0] + rand(-0.06, 0.06), 0, 1) * W, y = clamp(spot[1] + rand(-0.05, 0.05), 0, 1) * H, rot = rand(-11, 11);
        var fx0 = from.left - pr.left, fy0 = from.top - pr.top;
        a.cancel();
        mask.remove();
        el.style.position = "";
        el.style.zIndex = String(10 + printed.length);
        el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg)";
        pile.appendChild(el);
        el.animate([
          { transform: "translate(" + fx0.toFixed(1) + "px," + fy0.toFixed(1) + "px) rotate(0deg)" },
          { transform: el.style.transform }
        ], { duration: REDUCED ? 1 : 750, easing: "cubic-bezier(.3,.7,.3,1)" });
        el.classList.add("dev");
        var n = printed.length;
        printed.push({ el: el, p: p });
        el.addEventListener("click", function () { lightbox.open(printed.map(function (x) { return x.p; }), n, el); });
        done();
      };
    }
  }

  /* ---------------- the lightbox ---------------- */
  var lightbox = (function () {
    var box, img, cap, count, list = [], at = 0, opener = null, wired = false, sx = null;
    function show() {
      var p = list[at];
      img.src = p.src;
      img.alt = p.caption || "A photo of us";
      cap.textContent = p.caption || "";
      count.textContent = (at + 1) + " of " + list.length;
      $("lb-prev").disabled = list.length < 2;
      $("lb-next").disabled = list.length < 2;
      restart(box, "in");
    }
    function step(d) { if (list.length < 2) return; at = (at + d + list.length) % list.length; show(); }
    function close() {
      box.hidden = true;
      document.removeEventListener("keydown", keys);
      if (opener) try { opener.focus({ preventScroll: true }); } catch (e) { /* fine */ }
    }
    function keys(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    }
    function wire() {
      wired = true;
      box = $("lightbox"); img = $("lb-img"); cap = $("lb-cap"); count = $("lb-count");
      $("lb-close").addEventListener("click", close);
      $("lb-prev").addEventListener("click", function () { step(-1); });
      $("lb-next").addEventListener("click", function () { step(1); });
      box.addEventListener("click", function (e) { if (e.target === box) close(); });
      box.addEventListener("pointerdown", function (e) { sx = e.clientX; });
      box.addEventListener("pointerup", function (e) {
        if (sx === null) return;
        var dx = e.clientX - sx;
        sx = null;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      });
    }
    function open(items, i, from) {
      if (!wired) wire();
      list = items; at = i; opener = from || null;
      box.hidden = false;
      show();
      document.addEventListener("keydown", keys);
      try { $("lb-close").focus({ preventScroll: true }); } catch (e) { /* fine */ }
    }
    return { open: open };
  })();

  /* ============================================================
     3. HOW MUCH DO I LOVE YOU
     ============================================================ */
  function buildMeasure() {
    var M = C.measure || DEFAULT.measure;
    var levels = (M.levels || []).filter(Boolean).slice(0, 4);
    if (!levels.length) levels = DEFAULT.measure.levels;
    var MAX = [100, 1000, 10000, 1000000].slice(0, levels.length);
    var meter = $("meter"), track = $("m-track"), handle = $("m-handle"), read = $("m-read"), again = $("m-again"),
      ticks = $("m-ticks"), right = $("m-right"), after = $("measure-after");
    var lvl = 0, pos = 0, drag = null, busy = false, broken = false, tickEls = [];
    $("m-left").textContent = M.start || "A little";
    right.textContent = levels[0];

    function fmt(n) { return Math.round(n).toLocaleString("en-AU"); }
    function render() {
      meter.style.setProperty("--pos", pos.toFixed(4));
      if (broken) return;
      var v = pos * MAX[lvl];
      read.textContent = fmt(v) + "%";
      handle.setAttribute("aria-valuemax", MAX[lvl]);
      handle.setAttribute("aria-valuenow", Math.round(v));
      handle.setAttribute("aria-valuetext", fmt(v) + " percent");
    }
    function reachEnd() {
      if (drag) { try { handle.releasePointerCapture(drag.id); } catch (e) { /* fine */ } }
      drag = null;
      var c = centre(handle);
      if (lvl < MAX.length - 1) {
        busy = true;
        var factor = MAX[lvl] / MAX[lvl + 1], passed = levels[lvl];
        again.textContent = passed + "? Keep going.";
        fx.burst(c.x, c.y, 18, "heart", { speed: 3 });
        buzz(12);
        tickEls.forEach(function (t) {
          var at = parseFloat(t.style.getPropertyValue("--at")) * factor;
          t.style.setProperty("--at", at);
          if (at < 0.05) t.style.opacity = "0";
        });
        var t = document.createElement("span");
        t.className = "tick";
        t.style.setProperty("--at", "1");
        t.textContent = passed;
        ticks.appendChild(t);
        tickEls.push(t);
        void t.offsetWidth;
        meter.classList.add("zoom");
        lvl++;
        right.textContent = levels[lvl];
        t.style.setProperty("--at", String(factor));
        pos = factor;
        render();
        setTimeout(function () { meter.classList.remove("zoom"); busy = false; }, 820);
      } else {
        breakFree(true);
      }
    }
    function breakFree(live) {
      broken = true;
      meter.classList.add("broken");
      read.textContent = "∞";
      read.classList.add("inf");
      again.textContent = "";
      handle.setAttribute("aria-valuetext", "Infinity");
      handle.tabIndex = -1;
      after.textContent = M.done || "";
      after.hidden = !after.textContent;
      if (!live) { handle.style.visibility = "hidden"; return; }
      after.classList.add("in");
      var c = centre(handle);
      fx.burst(c.x, c.y, 70, "heart", { speed: 6.5 });
      fx.rain(30, "heart");
      buzz([30, 50, 30, 50, 90]);
      setTimeout(function () { award("measure", read); }, 700);
    }
    handle.addEventListener("pointerdown", function (e) {
      if (busy || broken || (e.pointerType === "mouse" && e.button !== 0)) return;
      e.preventDefault();
      drag = { id: e.pointerId, x: e.clientX, p0: pos };
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      if (again.textContent && lvl > 0) again.textContent = "";
    });
    handle.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id || busy) return;
      var w = track.getBoundingClientRect().width || 1;
      pos = clamp(drag.p0 + (e.clientX - drag.x) / w, 0, 1);
      render();
      if (pos >= 0.999) reachEnd();
    });
    function stop() { drag = null; }
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
    handle.addEventListener("keydown", function (e) {
      if (busy || broken) return;
      var d = 0;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") d = 0.05;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") d = -0.05;
      else if (e.key === "End") d = 1;
      else if (e.key === "Home") d = -1;
      else return;
      e.preventDefault();
      pos = clamp(pos + d, 0, 1);
      render();
      if (pos >= 0.999) reachEnd();
    });
    render();
    if (saved.flowers.measure) breakFree(false);
  }

  /* ============================================================
     4. 52 REASONS
     ============================================================ */
  var SUIT_SVG = {
    h: '<svg viewBox="-2 -4 104 100" aria-hidden="true"><path d="' + HEART_D + '"/></svg>',
    d: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2L88 50 50 98 12 50z"/></svg>',
    c: '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="28" r="21"/><circle cx="26" cy="58" r="21"/><circle cx="74" cy="58" r="21"/><path d="M50 46L38 97h24z"/></svg>',
    s: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 3C38 25 8 40 8 62c0 14 11 24 24 24 7 0 12-3 15-7L41 97h18l-6-18c3 4 8 7 15 7 13 0 24-10 24-24C92 40 62 25 50 3z"/></svg>'
  };
  function buildDeck() {
    var reasons = (C.reasons || []).filter(Boolean).slice(0, 52), N = reasons.length;
    if (!N) { $("reasons").hidden = true; return; }
    var RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], SUITS = ["h", "d", "c", "s"], ids = [];
    SUITS.forEach(function (s) { RANKS.forEach(function (r) { if (!(s === "h" && r === "A")) ids.push({ r: r, s: s }); }); });
    function cardId(i) { return i === N - 1 ? { r: "A", s: "h", ace: true } : ids[i]; }
    var area = $("deck-area"), deck = $("deck"), back = deck.querySelector(".card-back"), table = $("table"),
      count = $("deck-count"), again = $("deck-shuffle");
    var st = restore(), current = null, busy = false;

    function fresh() { return { n: N, order: shuffled(range(N - 1)).concat([N - 1]), pos: 0 }; }
    function restore() {
      var s = saved.deck;
      if (s && s.n === N && Array.isArray(s.order) && s.order.length === N && s.pos >= 0 && s.pos <= N) return s;
      return fresh();
    }
    function keep() { saved.deck = st; persist(); }
    function thickness() {
      var left = N - st.pos, layers = Math.ceil(left / N * 7), sh = [];
      for (var i = 1; i <= layers; i++) sh.push("0 " + (i * 1.6).toFixed(1) + "px 0 " + (i % 2 ? "#E9D8C4" : "#FFF8EF"));
      back.style.setProperty("--stack", sh.length ? sh.join(",") : "0 0 0 transparent");
      deck.classList.toggle("empty", left === 0);
      deck.setAttribute("aria-label", left ? "Draw a card. " + left + " left." : "The deck is empty");
    }
    function label() {
      count.textContent = st.pos === 0 ? "All " + N + " are still in the deck." :
        (st.pos >= N ? "That's all " + N + "." : st.pos + " of " + N + " drawn");
      again.hidden = st.pos < N;
    }
    function makeCard(i) {
      var id = cardId(i), red = id.s === "h" || id.s === "d", corner = id.r + SUIT_SVG[id.s];
      var c = document.createElement("div");
      c.className = "pcard";
      c.innerHTML = '<span class="pc-back"></span><div class="pc-face ' + (red ? "red" : "black") + (id.ace ? " ace" : "") + '">' +
        '<span class="pc-corner tl">' + corner + "</span>" + SUIT_SVG[id.s].replace("<svg ", '<svg class="pc-mark" ') +
        '<p class="pc-text">' + esc(reasons[i]) + '</p><span class="pc-corner br">' + corner + "</span></div>";
      return c;
    }
    function draw() {
      if (busy || st.pos >= N) return;
      busy = true;
      if (current) {
        var old = current;
        old.classList.add("away");
        setTimeout(function () { old.remove(); }, 800);
      }
      var i = st.order[st.pos];
      st.pos++;
      keep();
      var card = makeCard(i);
      table.appendChild(card);
      current = card;
      requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add("up"); }); });
      thickness();
      label();
      buzz(8);
      setTimeout(function () { busy = false; }, 480);
      if (st.pos === 1 || !saved.flowers.reasons) setTimeout(function () { award("reasons", area); }, 900);
      if (st.pos === N) {
        setTimeout(function () {
          var c = centre(area);
          fx.burst(c.x, c.y, 60, "heart", { speed: 5.5 });
          buzz([30, 40, 30]);
        }, 700);
      }
    }
    deck.addEventListener("click", draw);
    again.addEventListener("click", function () {
      st = fresh();
      keep();
      if (current) { var old = current; old.classList.add("away"); setTimeout(function () { old.remove(); }, 800); current = null; }
      thickness();
      label();
      restart(area, "snap");
      try { deck.focus({ preventScroll: true }); } catch (e) { /* fine */ }
    });
    if (st.pos > 0) {
      current = makeCard(st.order[st.pos - 1]);
      current.classList.add("up");
      current.style.transition = "none";
      table.appendChild(current);
    }
    thickness();
    label();
  }

  /* ============================================================
     5. FORTUNE COOKIES
     ============================================================ */
  function buildCookies() {
    var fortunes = (C.fortunes || []).filter(Boolean);
    if (!fortunes.length) { $("cookies").hidden = true; return; }
    var row = $("cookie-row"), box = $("fortune"), text = $("fortune-text"), more = $("cookie-more");
    var bag = [], opened = 0;
    var SVG = '<svg viewBox="0 0 120 96" aria-hidden="true">' +
      '<g class="slip"><g transform="rotate(-7 60 46)"><rect x="49" y="26" width="22" height="40" rx="1.5" fill="#FFFFFF"/>' +
      '<path d="M53 33h14M53 39h14M53 45h9" stroke="#E8457A" stroke-width="1.8" stroke-linecap="round" opacity=".6"/></g></g>' +
      '<g class="half half-l">' +
      '<path d="M60 44C56 40 50 30 42 26C28 20 8 30 8 46C9 62 34 76 60 74C58 64 58 54 60 44Z" fill="#F2B45E"/>' +
      '<path d="M8 46C9 62 34 76 60 74C40 74 18 66 8 46Z" fill="#D9933A"/>' +
      '<path d="M60 44C57 52 57 64 60 74C53 72 50 64 51 57C52 50 55 46 60 44Z" fill="#C47A26" opacity=".55"/>' +
      '<path d="M17 36C25 28 37 26 45 31" stroke="#FFE2AE" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>' +
      '<g class="half half-r">' +
      '<path d="M60 44C64 40 70 30 78 26C92 20 112 30 112 46C111 62 86 76 60 74C62 64 62 54 60 44Z" fill="#F7C26E"/>' +
      '<path d="M112 46C111 62 86 76 60 74C80 74 102 66 112 46Z" fill="#DFA046"/>' +
      '<path d="M60 44C63 52 63 64 60 74C66 72 69 64 68 57C67 50 64 46 60 44Z" fill="#C98530" opacity=".45"/>' +
      '<path d="M78 30C88 25 100 28 106 37" stroke="#FFE7B8" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>' +
      '<path class="crack" d="M60 46l-4 7 5 6-5 7 4 7" stroke="#7A3E12" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";

    function pick() {
      if (!bag.length) bag = shuffled(range(fortunes.length));
      return fortunes[bag.pop()];
    }
    function bake() {
      row.innerHTML = "";
      opened = 0;
      more.hidden = true;
      for (var i = 0; i < 3; i++) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "cookie";
        b.setAttribute("aria-label", "Fortune cookie " + (i + 1) + ". Tap it until it cracks.");
        b.innerHTML = SVG;
        b.style.rotate = [-8, 4, 10][i] + "deg";
        b.dataset.t = "0";
        b.addEventListener("click", tap);
        row.appendChild(b);
      }
    }
    function tap(e) {
      var b = e.currentTarget, t = +b.dataset.t;
      if (t >= 3) return;
      t++;
      b.dataset.t = String(t);
      buzz(8);
      if (t === 1) restart(b, "t1");
      else if (t === 2) { b.classList.remove("t1"); restart(b, "t2"); }
      else {
        b.classList.add("open");
        b.setAttribute("aria-label", "An open fortune cookie");
        text.textContent = pick();
        box.hidden = false;
        restart(box, "in");
        var c = centre(b);
        fx.burst(c.x, c.y - 10, 22, "spark", { speed: 3, cols: ["255,216,107", "255,248,239", "240,174,85"] });
        buzz(20);
        opened++;
        if (opened >= 3) more.hidden = false;
        setTimeout(function () { award("cookies", b); }, 700);
      }
    }
    more.addEventListener("click", function () { bake(); box.hidden = true; });
    bake();
  }

  /* ============================================================
     6. THINGS TO DO IN YEAR TWO
     ============================================================ */
  function buildBucket() {
    var B = C.bucket || DEFAULT.bucket, list = $("np-list"), status = $("np-status");
    $("np-head").textContent = B.heading || "";
    saved.bucket = saved.bucket || { checked: {}, extra: [] };
    saved.bucket.checked = saved.bucket.checked || {};
    saved.bucket.extra = saved.bucket.extra || [];
    var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13l6 6L22 3"/></svg>';

    function items() {
      return (B.items || []).filter(Boolean).map(function (t) { return { t: t, mine: false }; })
        .concat(saved.bucket.extra.map(function (t) { return { t: t, mine: true }; }));
    }
    function render() {
      list.innerHTML = "";
      items().forEach(function (it, i) {
        var key = (it.mine ? "m:" : "i:") + it.t;
        var li = document.createElement("li");
        li.className = "np-item" + (it.mine ? " mine" : "");
        li.innerHTML = '<label><input class="sr-only" type="checkbox" id="np-' + i + '"' + (saved.bucket.checked[key] ? " checked" : "") +
          '><span class="np-box" aria-hidden="true">' + TICK + '</span><span class="np-txt">' + esc(it.t) + "</span></label>";
        var input = li.querySelector("input");
        input.addEventListener("change", function () {
          saved.bucket.checked[key] = input.checked;
          persist();
          if (input.checked) {
            var c = centre(li.querySelector(".np-box"));
            fx.burst(c.x, c.y, 10, "spark", { speed: 2.2, cols: ["232,69,122", "255,216,107"] });
            buzz(8);
            setTimeout(function () { award("bucket", li); }, 400);
          }
        });
        list.appendChild(li);
      });
    }
    $("np-add").addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = $("np-input"), v = inp.value.trim();
      if (!v) return;
      saved.bucket.extra.push(v);
      saved.bucket.checked["m:" + v] = true;
      persist();
      inp.value = "";
      render();
      award("bucket", list);
    });
    $("np-send").addEventListener("click", function () {
      var chosen = items().filter(function (it) { return saved.bucket.checked[(it.mine ? "m:" : "i:") + it.t]; });
      if (!chosen.length) { status.textContent = "Tick a few first."; return; }
      var msg = (B.shareTitle || "My picks for year two") + "\n" + chosen.map(function (it) { return "✓ " + it.t; }).join("\n");
      if (navigator.share) {
        navigator.share({ text: msg }).then(function () { status.textContent = "Sent. I'll start planning."; }, function () { /* she closed it */ });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () {
          status.textContent = "Copied. Paste it into our chat.";
        }, function () { fallback(msg); });
        return;
      }
      fallback(msg);
    });
    function fallback(msg) {
      try { window.prompt("Copy this and send it to me:", msg); } catch (e) { /* blocked */ }
    }
    render();
  }

  /* ============================================================
     7. THE FINE PRINT
     ============================================================ */
  function buildAgreement() {
    var A = C.agreement || DEFAULT.agreement;
    $("ag-head").textContent = A.heading || "";
    $("ag-intro").textContent = A.intro || "";
    $("ag-mine").textContent = A.mine || "";
    $("stamp-text").textContent = A.stamp || "sealed with a kiss";
    var ol = $("ag-clauses");
    (A.clauses || []).filter(Boolean).forEach(function (t) {
      var li = document.createElement("li");
      li.textContent = t;
      ol.appendChild(li);
    });
    var pad = $("ag-pad"), ctx = pad.getContext("2d"), seal = $("ag-seal"), clear = $("ag-clear"), ph = $("ag-placeholder"),
      stamp = $("ag-stamp"), after = $("ag-after"), typeBtn = $("ag-type");
    var strokes = [], cur = null, ink = 0, sealed = false, W = 0, H = 0, typed = "", typedInput = null, sigImg = null;

    function size() {
      var r = pad.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1);
      if (!r.width) return;
      W = r.width; H = r.height;
      pad.width = Math.round(W * dpr);
      pad.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    }
    function style() {
      ctx.strokeStyle = "#283C8A";
      ctx.fillStyle = "#283C8A";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }
    function redraw() {
      ctx.clearRect(0, 0, W, H);
      style();
      if (sigImg) { ctx.drawImage(sigImg, 0, 0, W, H); return; }
      if (typed) {
        ctx.font = '600 ' + Math.round(Math.min(46, H * 0.42)) + 'px "Shantell Sans", cursive';
        ctx.textBaseline = "middle";
        ctx.fillText(typed, 10, H * 0.56, W - 20);
        return;
      }
      strokes.forEach(function (s) {
        ctx.beginPath();
        s.forEach(function (p, i) {
          var x = p[0] * W, y = p[1] * H;
          if (i === 0) ctx.moveTo(x, y);
          else {
            var q = s[i - 1], mx = (q[0] * W + x) / 2, my = (q[1] * H + y) / 2;
            ctx.quadraticCurveTo(q[0] * W, q[1] * H, mx, my);
          }
        });
        if (s.length === 1) { ctx.lineTo(s[0][0] * W + 0.1, s[0][1] * H); }
        ctx.stroke();
      });
    }
    function pos(e) { var r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    function ready() {
      seal.disabled = sealed || ink < 90;
      ph.classList.toggle("gone", ink > 0 || !!typed || sealed);
    }
    pad.addEventListener("pointerdown", function (e) {
      if (sealed) return;
      e.preventDefault();
      if (typed) { typed = ""; if (typedInput) typedInput.value = ""; }
      cur = [pos(e)];
      strokes.push(cur);
      try { pad.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      redraw();
      ready();
    });
    pad.addEventListener("pointermove", function (e) {
      if (!cur || sealed) return;
      var p = pos(e), q = cur[cur.length - 1];
      ink += Math.hypot((p[0] - q[0]) * W, (p[1] - q[1]) * H);
      cur.push(p);
      redraw();
      ready();
    });
    function up() { cur = null; }
    pad.addEventListener("pointerup", up);
    pad.addEventListener("pointercancel", up);
    clear.addEventListener("click", function () {
      if (sealed) return;
      strokes = []; ink = 0; typed = "";
      if (typedInput) typedInput.value = "";
      redraw();
      ready();
    });
    typeBtn.addEventListener("click", function () {
      if (typedInput || sealed) return;
      typedInput = document.createElement("input");
      typedInput.className = "ag-typed";
      typedInput.type = "text";
      typedInput.maxLength = 28;
      typedInput.placeholder = "Your name";
      typedInput.setAttribute("aria-label", "Type your name to sign");
      typeBtn.replaceWith(typedInput);
      typedInput.focus();
      typedInput.addEventListener("input", function () {
        typed = typedInput.value.trim();
        strokes = [];
        ink = typed.length >= 2 ? 200 : 0;
        redraw();
        ready();
      });
    });
    function finish(live) {
      sealed = true;
      seal.disabled = true;
      seal.hidden = true;
      clear.hidden = true;
      if (typedInput) typedInput.disabled = true;
      $("ag-type") && ($("ag-type").hidden = true);
      pad.style.cursor = "default";
      after.textContent = A.done || "";
      after.hidden = !after.textContent;
      ready();
      if (live) {
        restart(stamp, "on");
        after.classList.add("in");
        setTimeout(function () {
          var c = centre(stamp);
          fx.burst(c.x, c.y, 30, "heart", { speed: 4 });
          buzz([40, 30, 20]);
        }, 300);
        setTimeout(function () { award("agreement", stamp); }, 900);
      } else {
        stamp.style.animation = "none";
        stamp.style.opacity = ".86";
        stamp.style.transform = "scale(1) rotate(-13deg)";
      }
    }
    seal.addEventListener("click", function () {
      if (sealed || seal.disabled) return;
      try { saved.sig = pad.toDataURL("image/png"); } catch (e) { saved.sig = ""; }
      saved.sealed = true;
      persist();
      finish(true);
    });
    var lastW = 0;
    window.addEventListener("resize", function () {
      var w = pad.getBoundingClientRect().width;
      if (Math.abs(w - lastW) > 2) { lastW = w; size(); }
    });
    if (saved.sealed) {
      if (saved.sig) {
        sigImg = new Image();
        sigImg.onload = function () { redraw(); };
        sigImg.src = saved.sig;
      }
      finish(false);
    }
    requestAnimationFrame(function () { lastW = pad.getBoundingClientRect().width; size(); ready(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (typed) redraw(); });
  }

  /* ============================================================
     8. OPEN WHEN
     ============================================================ */
  function buildOpenWhen() {
    var list = (C.openWhen || []).filter(function (o) { return o && (o.when || o.text); });
    if (!list.length) { $("open-when").hidden = true; return; }
    var wrap = $("envelopes"), modal = $("ow-modal"), opener = null;
    var COLS = [["#A7EBD8", "#7FD5BF"], ["#DCCBFF", "#BFA6F7"], ["#FFD0B5", "#FFB08A"], ["#BCE1FF", "#93C9F7"], ["#FFE79A", "#F6D05E"], ["#FFC8D6", "#FFA0B9"]];
    var TILT = [-2.5, 1.5, -1, 2, -1.5, 1.2];
    saved.ow = saved.ow || {};

    list.forEach(function (o, i) {
      var b = document.createElement("button"), col = COLS[i % COLS.length];
      b.type = "button";
      b.className = "env" + (saved.ow[i] ? " open" : "");
      b.style.setProperty("--ec", col[0]);
      b.style.setProperty("--ec2", col[1]);
      b.style.setProperty("--tilt", TILT[i % TILT.length] + "deg");
      b.style.zIndex = String(40 - i);
      b.setAttribute("aria-label", "Open when " + (o.when || ""));
      b.innerHTML = '<span class="env-back"></span><span class="env-paper"></span><span class="env-front"></span><span class="env-flap"></span>' +
        '<span class="env-heart"><svg viewBox="-2 -4 104 100"><path d="' + HEART_D + '"/></svg></span>' +
        '<span class="env-label"><i>Open when</i>' + esc(o.when || "") + "</span>";
      b.addEventListener("click", function () {
        var first = !b.classList.contains("open");
        b.classList.add("open");
        saved.ow[i] = 1;
        persist();
        if (first) buzz(10);
        setTimeout(function () { show(o, b); }, first && !REDUCED ? 750 : 0);
      });
      wrap.appendChild(b);
    });

    function keys(e) { if (e.key === "Escape") hide(); }
    function show(o, from) {
      opener = from;
      $("ow-title").textContent = o.when || "";
      $("ow-text").textContent = o.text || "";
      modal.hidden = false;
      restart(modal, "in");
      document.addEventListener("keydown", keys);
      try { $("ow-close").focus({ preventScroll: true }); } catch (e) { /* fine */ }
      if (!saved.flowers.openWhen) setTimeout(function () { award("openWhen", $("ow-card")); }, 900);
    }
    function hide() {
      modal.hidden = true;
      document.removeEventListener("keydown", keys);
      if (opener) try { opener.focus({ preventScroll: true }); } catch (e) { /* fine */ }
    }
    $("ow-close").addEventListener("click", hide);
    modal.addEventListener("click", function (e) { if (e.target === modal) hide(); });
  }

  /* ============================================================
     9. OUR CONSTELLATION
     ============================================================ */
  function buildStars() {
    var svg = $("const"), bg = $("const-bg"), linesG = $("const-lines"), starsG = $("const-stars"), after = $("stars-after");
    var NS = "http://www.w3.org/2000/svg", pts = [], stars = [], lines = [], next = 0, done = false;
    function el(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }
    // a seeded scatter of background stars, the same every visit
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var i = 0; i < 90; i++) {
      var o = (0.25 + rnd() * 0.6).toFixed(2), tw = rnd() < 0.35;
      var c = el("circle", {
        "class": "bgs" + (tw ? " tw" : ""), cx: (rnd() * 420 - 10).toFixed(1), cy: (rnd() * 380 - 5).toFixed(1),
        r: (0.5 + rnd() * 1.3).toFixed(2), opacity: o
      }, bg);
      if (tw) c.setAttribute("style", "--o:" + o + ";--d:" + (2 + rnd() * 3).toFixed(1) + "s;--dl:" + (rnd() * 3).toFixed(1) + "s");
    }
    for (var k = 0; k < 12; k++) {
      var t = k * Math.PI * 2 / 12;
      pts.push([200 + 9.3 * 16 * Math.pow(Math.sin(t), 3), 176 - 9.3 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
    }
    for (k = 0; k < 12; k++) {
      var a = pts[k], b = pts[(k + 1) % 12], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      lines.push(el("line", {
        "class": "cline", x1: a[0].toFixed(1), y1: a[1].toFixed(1), x2: b[0].toFixed(1), y2: b[1].toFixed(1),
        "stroke-dasharray": len.toFixed(1), "stroke-dashoffset": len.toFixed(1)
      }, linesG));
    }
    var label = el("text", { "class": "const-label", x: 200, y: 190 }, svg);
    label.textContent = "you + me";
    pts.forEach(function (p, i) {
      var g = el("g", {
        "class": "cstar", transform: "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")",
        tabindex: "0", role: "button", "aria-label": "Star " + (i + 1) + " of 12"
      }, starsG);
      el("circle", { "class": "hit", r: 22 }, g);
      el("circle", { "class": "glow", r: 13 }, g);
      el("circle", { "class": "ring", r: 10 }, g);
      el("path", { "class": "core", d: "M0-9C1-2.6 2.6-1 9 0 2.6 1 1 2.6 0 9-1 2.6-2.6 1-9 0-2.6-1-1-2.6 0-9Z" }, g);
      g.addEventListener("click", function () { tap(i); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(i); } });
      stars.push(g);
    });
    function mark() { stars.forEach(function (s, j) { s.classList.toggle("next", !done && j === next); }); }
    function tap(i) {
      if (done) return;
      if (i !== next) {
        stars[i].classList.remove("nope");
        void stars[i].getBoundingClientRect();
        stars[i].classList.add("nope");
        return;
      }
      stars[i].classList.add("on");
      if (i > 0) lines[i - 1].setAttribute("stroke-dashoffset", "0");
      var r = svg.getBoundingClientRect();
      fx.burst(r.left + pts[i][0] / 400 * r.width, r.top + pts[i][1] / 370 * r.height, 10, "spark", { speed: 2, cols: ["255,216,107", "255,248,239"] });
      buzz(8);
      next++;
      if (next === 12) {
        lines[11].setAttribute("stroke-dashoffset", "0");
        complete(true);
      }
      mark();
    }
    function complete(live) {
      done = true;
      svg.classList.add("done");
      after.textContent = (C.stars && C.stars.done) || "";
      after.hidden = !after.textContent;
      if (!live) return;
      after.classList.add("in");
      setTimeout(function () {
        var c = centre(svg);
        fx.burst(c.x, c.y, 70, "spark", { speed: 5, cols: ["255,216,107", "255,248,239", "255,179,199"] });
        buzz([20, 40, 20]);
      }, 500);
      setTimeout(function () { award("stars", svg); }, 1100);
    }
    if (saved.flowers.stars) {
      stars.forEach(function (s) { s.classList.add("on"); });
      lines.forEach(function (l) { l.setAttribute("stroke-dashoffset", "0"); });
      complete(false);
    }
    mark();
  }

  /* ============================================================
     10. THE LETTER
     ============================================================ */
  function buildLetter() {
    var L = C.letter || DEFAULT.letter, folded = $("folded"), paper = $("paper"), body = $("letter-body"),
      g = $("letter-greeting"), sign = $("letter-sign"), paras = (L.body || []).filter(Boolean);
    g.textContent = L.greeting || "";
    g.className = "paper-greeting ink";
    g.style.setProperty("--i", 0);
    paras.forEach(function (p, i) {
      var el = document.createElement("p");
      el.className = "ink";
      el.style.setProperty("--i", i + 1);
      el.textContent = p;
      body.appendChild(el);
    });
    sign.textContent = L.signature || "";
    sign.className = "paper-sign ink";
    $("fold-to").textContent = (C.gate && C.gate.tag) || ("For " + C.name);
    sign.style.setProperty("--i", paras.length + 1);

    folded.addEventListener("click", function () {
      if (folded.classList.contains("unfold")) return;
      folded.classList.add("unfold");
      folded.setAttribute("aria-expanded", "true");
      var c = centre(folded);
      fx.burst(c.x, c.y, 24, "heart", { speed: 3.4 });
      buzz(14);
      setTimeout(function () {
        folded.classList.add("gone");
        paper.hidden = false;
        paper.classList.add("in");
        try { paper.focus({ preventScroll: true }); } catch (e) { /* older browsers */ }
        setTimeout(function () { folded.hidden = true; }, 650);
        watchEnd();
      }, REDUCED ? 0 : 2000);
    });

    // the peony arrives once she reaches the signature
    function watchEnd() {
      var delay = (paras.length + 2) * 260 + 1200;
      if (!("IntersectionObserver" in window)) { setTimeout(function () { award("letter", sign); }, delay); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            io.disconnect();
            setTimeout(function () { award("letter", sign); }, 1200);
          }
        });
      }, { threshold: 1 });
      setTimeout(function () { io.observe(sign); }, delay);
    }
  }

  /* ============================================================
     11. THE QUESTION
     ============================================================ */
  function buildQuestion() {
    var Q = C.question || DEFAULT.question, yes = $("yes"), no = $("no"), zone = $("ask-zone"), reply = $("ask-reply");
    var dodges = (Q.dodges || []).filter(Boolean), tries = 0, given = false, givenAt = 0, answered = false, touchAt = -1e9;
    $("ask-q").textContent = Q.ask || "";
    yes.textContent = Q.yes || "Yes";
    no.textContent = Q.no || "No";

    function place() {
      var z = zone.getBoundingClientRect(), y = yes.getBoundingClientRect(), w = no.offsetWidth, h = no.offsetHeight;
      var maxX = Math.max(0, z.width - w), maxY = Math.max(0, z.height - h), pad = 16;
      var yx = y.left - z.left, yy = y.top - z.top, best = null;
      var cx = parseFloat(no.style.left) || 0, cy = parseFloat(no.style.top) || 0;
      for (var i = 0; i < 40; i++) {
        var px = Math.random() * maxX, py = Math.random() * maxY;
        var hit = px < yx + y.width + pad && px + w > yx - pad && py < yy + y.height + pad && py + h > yy - pad;
        var far = Math.hypot(px - cx, py - cy) > Math.min(z.width, 300) * 0.35;
        if (!hit && far) { best = { x: px, y: py }; break; }
        if (!hit && !best) best = { x: px, y: py };
      }
      if (!best) best = { x: 0, y: 0 };
      no.style.left = Math.round(best.x) + "px";
      no.style.top = Math.round(best.y) + "px";
    }
    function dodge(e) {
      if (given || answered) return;
      if (e && e.cancelable) e.preventDefault();
      if (!no.classList.contains("loose")) {
        var z = zone.getBoundingClientRect(), r = no.getBoundingClientRect();
        no.style.left = Math.round(r.left - z.left) + "px";
        no.style.top = Math.round(r.top - z.top) + "px";
        no.classList.add("loose");
        void no.offsetWidth;
      }
      tries++;
      buzz(6);
      if (tries > dodges.length) {
        given = true;
        givenAt = performance.now();
        no.textContent = Q.giveIn || Q.yes || "Yes";
        no.style.setProperty("--shrink", "1");
        return;
      }
      no.textContent = dodges[tries - 1];
      yes.style.setProperty("--grow", Math.min(1.5, 1 + tries * 0.09).toFixed(2));
      no.style.setProperty("--shrink", Math.max(0.62, 1 - tries * 0.07).toFixed(2));
      place();
    }
    function sayYes(from) {
      if (answered) return;
      answered = true;
      var c = centre(from);
      fx.burst(c.x, c.y, 100, "heart", { speed: 7.5 });
      fx.burst(c.x, c.y, 50, "confetti", { speed: 8 });
      fx.rain(70, "heart");
      buzz([40, 60, 40, 60, 140]);
      zone.hidden = true;
      $("reply-title").textContent = Q.replyTitle || "";
      $("reply-text").textContent = Q.reply || "";
      reply.hidden = false;
      reply.classList.add("in");
      setTimeout(function () { award("question", $("reply-title")); }, 1100);
    }
    no.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") dodge(e); });
    no.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      touchAt = performance.now();
      dodge(e);
    });
    no.addEventListener("click", function (e) {
      if (given) { if (performance.now() - givenAt > 400) sayYes(no); return; }
      e.preventDefault();
      if (performance.now() - touchAt < 700) return;
      dodge();
    });
    yes.addEventListener("click", function () { sayYes(yes); });
  }

  /* ============================================================
     12. LIGHT UP OUR SKY
     ============================================================ */
  function buildFireworks() {
    var stage = $("fw-stage"), cv = $("fw-canvas"), ctx = cv.getContext("2d"), done = $("fw-done"), hint = $("fw-hint"), glow = $("night-glow");
    var W = 0, H = 0, rockets = [], sparks = [], flashes = [], running = false, launches = 0, finale = false, glowT = 0;
    var PAL = ["255,216,107", "255,111,152", "255,158,110", "180,140,255", "143,240,210", "255,248,239", "143,208,255", "255,140,180"];
    function size() {
      var r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function launch(x, y, opt) {
      opt = opt || {};
      var sx = clamp(x + rand(-40, 40), 10, W - 10), sy = H * 0.8;
      var ty = clamp(y, H * 0.08, H * 0.66), dist = sy - ty;
      rockets.push({
        x: sx, y: sy, tx: x, ty: ty, vx: (x - sx) / (dist / 7.5), vy: -7.5, trail: [],
        col: opt.col || PAL[(Math.random() * PAL.length) | 0], heart: !!opt.heart, big: !!opt.big
      });
      run();
    }
    function explode(r) {
      var n = r.big ? 190 : (r.heart ? 120 : 110), col2 = PAL[(Math.random() * PAL.length) | 0];
      for (var i = 0; i < n; i++) {
        var vx, vy, t = i / n * Math.PI * 2;
        if (r.heart) {
          var hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          var s = (r.big ? 0.42 : 0.3) * rand(0.94, 1.05);
          vx = hx * s; vy = hy * s;
        } else {
          var sp = (r.big ? 7.5 : 5.8) * Math.pow(Math.random(), 0.45);
          vx = Math.cos(t + rand(-0.05, 0.05)) * sp; vy = Math.sin(t + rand(-0.05, 0.05)) * sp;
        }
        sparks.push({
          x: r.x, y: r.y, px: r.x, py: r.y, vx: vx, vy: vy, life: 1, decay: rand(0.009, 0.015),
          col: Math.random() < 0.72 ? r.col : col2, size: rand(1.8, 3), heart: r.heart, flick: Math.random() < 0.3
        });
      }
      flashes.push({ x: r.x, y: r.y, life: 1, col: r.col, big: r.big });
      glow.style.setProperty("--gx", (r.x / W * 100).toFixed(1) + "%");
      glow.style.setProperty("--gc", "rgba(" + r.col + ",.38)");
      glow.classList.add("on");
      clearTimeout(glowT);
      glowT = setTimeout(function () { glow.classList.remove("on"); }, 260);
      buzz(r.big ? [30, 30, 60] : 12);
    }
    function run() { if (!running) { running = true; requestAnimationFrame(loop); } }
    function loop() {
      // fade what was drawn last frame, which leaves short glowing trails
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,.24)";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (var f = flashes.length - 1; f >= 0; f--) {
        var fl = flashes[f], rad = (fl.big ? 150 : 90) * (1.2 - fl.life);
        var gr = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, rad);
        gr.addColorStop(0, "rgba(255,250,235," + (0.5 * fl.life).toFixed(3) + ")");
        gr.addColorStop(0.4, "rgba(" + fl.col + "," + (0.25 * fl.life).toFixed(3) + ")");
        gr.addColorStop(1, "rgba(" + fl.col + ",0)");
        ctx.fillStyle = gr;
        ctx.fillRect(fl.x - rad, fl.y - rad, rad * 2, rad * 2);
        fl.life -= 0.12;
        if (fl.life <= 0) flashes.splice(f, 1);
      }
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i], ox = r.x, oy = r.y;
        r.x += r.vx; r.y += r.vy;
        r.vy *= 0.995;
        ctx.strokeStyle = "rgba(" + r.col + ",.9)";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,250,235,.95)";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, 6.283);
        ctx.fill();
        if (r.y <= r.ty) { rockets.splice(i, 1); explode(r); }
      }
      for (var j = sparks.length - 1; j >= 0; j--) {
        var s = sparks[j];
        s.px = s.x; s.py = s.y;
        s.vx *= s.heart ? 0.962 : 0.968;
        s.vy = s.vy * (s.heart ? 0.962 : 0.968) + (s.heart ? 0.022 : 0.045);
        s.x += s.vx; s.y += s.vy;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(j, 1); continue; }
        var a = Math.min(1, s.life * 1.6);
        if (s.flick && s.life < 0.45) a *= Math.random() < 0.5 ? 0.2 : 1;
        ctx.strokeStyle = "rgba(" + s.col + "," + a.toFixed(3) + ")";
        ctx.lineWidth = s.size * (0.6 + s.life * 0.5);
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x + 0.01, s.y);
        ctx.stroke();
        if (s.life > 0.55) {
          ctx.fillStyle = "rgba(" + s.col + "," + (0.18 * s.life).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 2.4, 0, 6.283);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = "source-over";
      if (rockets.length || sparks.length || flashes.length) requestAnimationFrame(loop);
      else { running = false; ctx.clearRect(0, 0, W, H); }
    }
    function fire(x, y) {
      hint.classList.add("gone");
      launches++;
      launch(x, y, { heart: launches % 3 === 0 });
      if (launches === 5 && !finale) bigFinish(true);
    }
    function bigFinish(live) {
      finale = true;
      if (!live) { done.textContent = (C.fireworks && C.fireworks.done) || ""; done.classList.add("in"); return; }
      var shots = REDUCED ? 2 : 9;
      for (var i = 0; i < shots; i++) {
        (function (i) {
          setTimeout(function () { launch(rand(W * 0.12, W * 0.88), rand(H * 0.12, H * 0.45)); }, 900 + i * 260);
        })(i);
      }
      setTimeout(function () { launch(W / 2, H * 0.36, { heart: true, big: true, col: "255,111,152" }); }, 900 + shots * 260 + 300);
      setTimeout(function () {
        done.textContent = (C.fireworks && C.fireworks.done) || "";
        done.classList.add("in");
      }, 900 + shots * 260 + 1800);
      setTimeout(function () { award("fireworks", done); }, 900 + shots * 260 + 2800);
    }
    stage.addEventListener("click", function (e) {
      var r = stage.getBoundingClientRect();
      fire(e.clientX - r.left, e.clientY - r.top);
    });
    stage.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      fire(rand(W * 0.15, W * 0.85), rand(H * 0.12, H * 0.5));
    });
    size();
    var lastW = window.innerWidth;
    window.addEventListener("resize", function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; size(); } });
    if (saved.flowers.fireworks) bigFinish(false);
  }

  /* ============================================================
     THE BOUQUET
     ============================================================ */
  var SLOTS = [ // x, y, scale, rotate — one per flower, in FLOWERS order
    [200, 84, 1.02, 0], [128, 118, 0.84, -16], [274, 116, 0.86, 14], [86, 186, 0.84, -14],
    [160, 170, 0.9, -6], [242, 168, 0.86, 6], [318, 176, 0.92, 22], [114, 248, 0.84, -10],
    [200, 236, 0.92, 4], [286, 248, 0.9, 10], [158, 300, 0.78, -8], [244, 300, 0.78, 8]
  ];
  var LEAVES = [[64, 236, -150, 1.05], [336, 236, -30, 1.05], [96, 300, -128, 0.9], [306, 300, -52, 0.9], [200, 172, -96, 0.7], [128, 210, -170, 0.7], [272, 210, -10, 0.7]];
  function bouquetSvg(interactive, full) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500" role="img" aria-label="A bouquet of ' + picked() + ' flowers">';
    s += '<path d="M44 268L102 112L156 208L200 60L244 208L298 112L356 268L200 472Z" fill="#FF9FB8"/>';
    s += '<path d="M76 270L120 158L164 236L200 116L236 236L280 158L324 270L200 452Z" fill="#FFC6D4"/>';
    SLOTS.forEach(function (sl) {
      var ex = 200 + (sl[0] - 200) * 0.12;
      s += '<path d="M' + sl[0] + " " + (sl[1] + 20) + "Q" + f1((sl[0] + ex) / 2 + (sl[0] - 200) * 0.08) + " " + f1((sl[1] + 430) / 2) + " " + f1(ex) + ' 432" stroke="#4E9A4A" stroke-width="4" fill="none" stroke-linecap="round"/>';
    });
    LEAVES.forEach(function (l) {
      s += '<g transform="translate(' + l[0] + " " + l[1] + ") rotate(" + l[2] + ") scale(" + l[3] + ')"><path d="M0 0C12-15 40-15 54 0C40 15 12 15 0 0Z" fill="#6DB867"/><path d="M2 0H50" stroke="#4E9A4A" stroke-width="2" stroke-linecap="round"/></g>';
    });
    [[96, 150], [304, 150], [200, 140], [70, 270], [330, 270]].forEach(function (p) {
      for (var i = 0; i < 7; i++) {
        var a = i / 7 * Math.PI * 2;
        s += '<circle cx="' + f1(p[0] + Math.cos(a) * 9) + '" cy="' + f1(p[1] + Math.sin(a) * 7) + '" r="3.2" fill="#FFFFFF" opacity=".92"/>';
      }
    });
    FLOWERS.forEach(function (f, i) {
      var sl = SLOTS[i], on = full || !!saved.flowers[f.id], sc = sl[2];
      s += '<g transform="translate(' + f1(sl[0] - 50 * sc) + " " + f1(sl[1] - 50 * sc) + ") scale(" + sc + ") rotate(" + sl[3] + ' 50 50)">';
      if (on) s += '<g class="bq-head" data-i="' + i + '">' + f.svg() + "</g>";
      else if (interactive) {
        s += '<g class="bq-bud" data-i="' + i + '" tabindex="0" role="button" aria-label="Bloom ' + esc(f.name.toLowerCase()) + '">' +
          '<circle class="focus" cx="50" cy="50" r="30" fill="transparent"/>' + budInner(f.col === "#FFFFFF" || f.col === "#FFFDF5" ? "#F3EEE6" : f.col) + "</g>";
      } else s += budInner(f.col);
      s += "</g>";
    });
    s += '<path d="M94 322Q200 360 306 322L214 482Q200 496 186 482Z" fill="#E9C197"/>';
    s += '<path d="M94 322Q200 360 306 322L292 346Q200 378 108 346Z" fill="#D8A472"/>';
    s += '<path d="M150 352L196 474M250 352L204 474" stroke="#D29A66" stroke-width="2" fill="none" opacity=".7"/>';
    s += '<g transform="translate(200 412)"><path d="M0 0C-18-22-58-30-60-10-62 8-26 10 0 0Z" fill="#E8457A"/><path d="M0 0C18-22 58-30 60-10 62 8 26 10 0 0Z" fill="#E8457A"/>' +
      '<path d="M-4 4C-14 24-22 40-34 54L-22 58C-12 42-4 24 2 6ZM4 4C14 24 22 40 34 54L22 58C12 42 4 24-2 6Z" fill="#D2336A"/>' +
      '<path d="M-38-12C-28-20-14-18-4-6M38-12C28-20 14-18 4-6" stroke="#FF8FB1" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<circle r="9" fill="#C42661"/></g>';
    return s + "</svg>";
  }

  function buildBouquet() {
    var art = $("bq-art"), buds = $("bq-buds"), card = $("bq-card"), save = $("bq-save"), fab = $("bq-fab"), pop = $("bq-pop");
    var toastT = 0, wasFull = picked() === FLOWERS.length;
    $("fab-total").textContent = FLOWERS.length;

    function render(bloomIdx) {
      art.innerHTML = bouquetSvg(true, false);
      if (bloomIdx !== undefined) {
        var h = art.querySelector('.bq-head[data-i="' + bloomIdx + '"]');
        if (h) h.classList.add("bloom");
      }
      var n = picked(), full = n === FLOWERS.length;
      buds.textContent = (C.bouquet && C.bouquet.buds) || DEFAULT.bouquet.buds;
      buds.hidden = full;
      card.textContent = (C.bouquet && C.bouquet.card) || "";
      card.hidden = !full || !card.textContent;
      save.hidden = !full;
      $("fab-n").textContent = n;
      fab.setAttribute("aria-label", "Your bouquet, " + n + " of " + FLOWERS.length + " flowers");
      renderPop();
    }
    function renderPop() {
      var n = picked();
      $("pop-flowers").innerHTML = FLOWERS.map(function (f) { return saved.flowers[f.id] ? flowerSvg(f) : budSvg(f); }).join("");
      $("pop-note").textContent = n === FLOWERS.length ? "All twelve. It's waiting for you at the very end."
        : (n === 0 ? "Each part of this page hides a flower. Finish it and the flower is yours."
          : (FLOWERS.length - n) + " more hiding further down. Finish a part and its flower is yours.");
    }
    function toast(f, n) {
      var t = $("toast");
      t.innerHTML = flowerSvg(f) + "<div><b>" + esc(f.name) + " for your bouquet</b><span>" +
        (n === FLOWERS.length ? "That's all twelve. See them at the very end." : n + " of " + FLOWERS.length + " picked") + "</span></div>";
      t.classList.add("show");
      clearTimeout(toastT);
      toastT = setTimeout(function () { t.classList.remove("show"); }, 3600);
    }
    function fly(f, from, done) {
      var fabR = fab.getBoundingClientRect(), to = { x: fabR.left + fabR.width * 0.3, y: fabR.top + fabR.height / 2 };
      var c = from && from.getBoundingClientRect ? centre(from) : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      if (c.y < 0 || c.y > window.innerHeight) c = { x: window.innerWidth / 2, y: window.innerHeight * 0.45 };
      if (REDUCED || fab.hidden || !document.body.animate) { done(); return; }
      var el = document.createElement("div");
      el.className = "fly-flower";
      el.style.left = c.x + "px";
      el.style.top = c.y + "px";
      el.innerHTML = flowerSvg(f);
      document.body.appendChild(el);
      fx.burst(c.x, c.y, 16, "spark", { speed: 2.6 });
      var a = el.animate([
        { transform: "translate(0,0) scale(.1) rotate(-90deg)", opacity: 0 },
        { transform: "translate(0,0) scale(1.25) rotate(0deg)", opacity: 1, offset: 0.3 },
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, offset: 0.5 },
        { transform: "translate(" + (to.x - c.x) + "px," + (to.y - c.y) + "px) scale(.32) rotate(30deg)", opacity: 0.9 }
      ], { duration: 1500, easing: "cubic-bezier(.45,0,.3,1)" });
      a.onfinish = function () { el.remove(); done(); };
    }
    award = function (id, from) {
      var f = BY_ID[id];
      if (!f || saved.flowers[id]) return;
      saved.flowers[id] = Date.now();
      persist();
      var n = picked();
      fly(f, from, function () {
        $("fab-n").textContent = n;
        restart(fab, "bump");
        render(f.i);
        if (n === FLOWERS.length && !wasFull) {
          wasFull = true;
          setTimeout(function () { fx.rain(60, "petal"); }, 600);
          card.classList.add("in");
        }
      });
      toast(f, n);
    };

    art.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".bq-bud") : null;
      if (!b) return;
      var f = FLOWERS[+b.getAttribute("data-i")];
      var c = centre(b);
      fx.burst(c.x, c.y, 16, "spark", { speed: 2.4 });
      buzz(10);
      saved.flowers[f.id] = Date.now();
      persist();
      var n = picked();
      render(f.i);
      toast(f, n);
      restart(fab, "bump");
      if (n === FLOWERS.length && !wasFull) {
        wasFull = true;
        fx.rain(60, "petal");
        card.classList.add("in");
      }
    });
    art.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("bq-bud")) {
        e.preventDefault();
        e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    });

    fab.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = pop.hidden;
      pop.hidden = !open;
      fab.setAttribute("aria-expanded", String(open));
      if (open) renderPop();
    });
    $("pop-link").addEventListener("click", function () { pop.hidden = true; fab.setAttribute("aria-expanded", "false"); });
    document.addEventListener("click", function (e) {
      if (!pop.hidden && !pop.contains(e.target) && e.target !== fab) { pop.hidden = true; fab.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !pop.hidden) { pop.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.focus(); }
    });

    save.addEventListener("click", saveImage);
    function saveImage() {
      var img = new Image();
      img.onload = function () {
        var cv = document.createElement("canvas"), g = cv.getContext("2d");
        cv.width = 1080; cv.height = 1440;
        var bg = g.createLinearGradient(0, 0, 0, 1440);
        bg.addColorStop(0, "#2A1D6E");
        bg.addColorStop(1, "#100B30");
        g.fillStyle = bg;
        g.fillRect(0, 0, 1080, 1440);
        g.fillStyle = "rgba(255,248,239,.8)";
        for (var i = 0; i < 140; i++) { g.globalAlpha = Math.random() * 0.7 + 0.2; g.beginPath(); g.arc(Math.random() * 1080, Math.random() * 1440, Math.random() * 1.8 + 0.4, 0, 6.283); g.fill(); }
        g.globalAlpha = 1;
        g.drawImage(img, 120, 90, 840, 1050);
        var line = (C.bouquet && C.bouquet.card) || "";
        g.fillStyle = "#FFF8EF";
        g.textAlign = "center";
        g.font = '600 46px "Shantell Sans", sans-serif';
        wrapText(g, line, 540, 1230, 880, 60);
        cv.toBlob(function (blob) {
          if (!blob) return;
          var file;
          try { file = new File([blob], "our-bouquet.png", { type: "image/png" }); } catch (e) { file = null; }
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file] }).catch(function () { /* she closed it */ });
            return;
          }
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "our-bouquet.png";
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        }, "image/png");
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(bouquetSvg(false, true));
    }
    function wrapText(g, text, x, y, max, lh) {
      var words = String(text).split(/\s+/), line = "", lines = [];
      words.forEach(function (w) {
        var t = line ? line + " " + w : w;
        if (g.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t;
      });
      if (line) lines.push(line);
      lines.forEach(function (l, i) { g.fillText(l, x, y + i * lh); });
    }
    render();
  }

  /* ---------------- music ---------------- */
  var music = (function () {
    var audio = null, btn = null, label = null, title = "Our song", problem = "";
    var STREAM = /youtu\.be|youtube\.com|spotify\.com|soundcloud\.com|music\.apple\.com|deezer\.com|tidal\.com/i;
    function setup(M) {
      btn = $("music"); label = $("music-label");
      title = M.title || "Our song";
      label.textContent = title;
      var raw = String(M.url || "").trim();
      if (!raw) return;
      if (STREAM.test(raw)) {
        problem = "Needs an audio file";
        label.textContent = problem;
        btn.title = "Streaming links cannot play here. Upload an mp3 in the editor instead.";
        return;
      }
      audio = new Audio();
      audio.loop = true;
      audio.volume = 0.65;
      audio.preload = "none";
      audio.src = raw.replace(/ /g, "%20");
      audio.addEventListener("error", function () {
        var code = audio.error && audio.error.code;
        problem = code === 3 || code === 4 ? "That song won't play" : "Song not found";
        label.textContent = problem;
        btn.setAttribute("aria-pressed", "false");
      });
      audio.addEventListener("pause", function () { btn.setAttribute("aria-pressed", "false"); if (!problem) label.textContent = title; });
      audio.addEventListener("playing", function () { btn.setAttribute("aria-pressed", "true"); label.textContent = "Pause"; });
      btn.addEventListener("click", function () {
        if (problem) { label.textContent = problem; return; }
        if (audio.paused) play(); else audio.pause();
      });
    }
    function play() {
      if (!audio || problem) return;
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) {
        if (label) label.textContent = err && err.name === "NotAllowedError" ? "Tap to play" : (problem || "Song won't play");
      });
    }
    return { setup: setup, play: play };
  })();
  function buildMusic() { music.setup(C.music || {}); }

  function buildReset() {
    $("reset").addEventListener("click", function () {
      if (!window.confirm("Start the whole year again? Your bouquet, cards and ticks go back to the beginning.")) return;
      try { localStorage.removeItem(KEY); } catch (e) { /* fine */ }
      window.scrollTo(0, 0);
      location.reload();
    });
  }

  /* ---------------- little hearts wherever she taps ---------------- */
  function tapHearts() {
    document.addEventListener("click", function (e) {
      if (e.detail === 0) return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest("button, a, input, textarea, select, label, canvas, form, svg, .gate, .fw-stage, .pile, .paper, .contract, .notepad, .lightbox, .ow-modal, .bq-pop, .toast")) return;
      if (t.closest(".sun")) { fx.burst(e.clientX, e.clientY, 30, "spark", { speed: 3.4 }); return; }
      fx.float(e.clientX, e.clientY, 5);
    });
  }

  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255); }

  /* ============================================================
     THE NIGHT SKY — stars that come out once the sun has set
     ============================================================ */
  var night = (function () {
    var cv, ctx, w = 0, h = 0, stars = [], on = false, topEl = null, clipTop = 0, shot = null, nextShot = 0, opacity = 0, last = 0;
    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      update();
    }
    function seed() {
      var n = Math.min(170, Math.round(w * h / 6500));
      stars = [];
      for (var i = 0; i < n; i++) {
        var big = Math.random() < 0.08, roll = Math.random();
        stars.push({
          x: Math.random(), y: Math.random(), r: big ? 1 + Math.random() * 0.8 : 0.35 + Math.random() * 0.65,
          a: 0.3 + Math.random() * 0.6, s: 0.4 + Math.random() * 1.4, p: Math.random() * 6.283,
          c: roll < 0.1 ? "255,216,107" : (roll < 0.18 ? "255,179,199" : "255,248,239")
        });
      }
    }
    function update() {
      if (!topEl || !cv) return;
      var t = topEl.getBoundingClientRect().top;
      clipTop = Math.max(0, t);
      opacity = clamp((h - t) / (h * 0.7), 0, 1);
      cv.style.opacity = opacity.toFixed(3);
      if (opacity > 0 && !on) { on = true; requestAnimationFrame(frame); }
      if (REDUCED && opacity > 0) draw(0);
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], y = s.y * h;
        if (y < clipTop) continue;
        ctx.globalAlpha = s.a * (REDUCED ? 1 : 0.6 + 0.4 * Math.sin(t * 0.001 * s.s + s.p));
        ctx.fillStyle = "rgb(" + s.c + ")";
        ctx.beginPath();
        ctx.arc(s.x * w, y, s.r, 0, 6.283);
        ctx.fill();
      }
      if (shot) {
        var k = (t - shot.t0) / shot.life;
        if (k >= 1) shot = null;
        else {
          var el = t - shot.t0, hx = shot.x + shot.vx * el, hy = shot.y + shot.vy * el;
          if (hy > clipTop) {
            var sp = Math.hypot(shot.vx, shot.vy), tx = hx - shot.vx / sp * 110, ty = hy - shot.vy / sp * 110;
            var gr = ctx.createLinearGradient(tx, ty, hx, hy);
            gr.addColorStop(0, "rgba(255,248,239,0)");
            gr.addColorStop(1, "rgba(255,250,235,.95)");
            ctx.globalAlpha = Math.sin(k * Math.PI);
            ctx.strokeStyle = gr;
            ctx.lineWidth = 1.4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(hx, hy);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    }
    function frame(t) {
      if (opacity <= 0) { on = false; ctx.clearRect(0, 0, w, h); return; }
      requestAnimationFrame(frame);
      if (REDUCED) return;
      if (!shot && t > nextShot) {
        var left = Math.random() < 0.5;
        shot = {
          t0: t, life: 1100, x: (left ? 0.1 + Math.random() * 0.4 : 0.5 + Math.random() * 0.4) * w,
          y: clipTop + Math.random() * (h - clipTop) * 0.4, vx: (left ? 1 : -1) * (0.55 + Math.random() * 0.3), vy: 0.2 + Math.random() * 0.15
        };
        nextShot = t + 9000 + Math.random() * 12000;
      }
      if (!shot && t - last < 45) return;
      last = t;
      draw(t);
    }
    function init() {
      cv = $("night");
      ctx = cv.getContext("2d");
      size();
      window.addEventListener("resize", size);
      window.addEventListener("scroll", update, { passive: true });
      nextShot = 4000;
    }
    function watch(el) { topEl = el; update(); }
    return { init: init, watch: watch };
  })();

  /* ============================================================
     HEARTS, SPARKS, CONFETTI AND PETALS
     ============================================================ */
  var fx = (function () {
    var c, ctx, w = 0, h = 0, parts = [], running = false, HP = null;
    var COLS = ["255,111,152", "255,216,107", "255,158,110", "156,106,222", "255,248,239", "76,195,138", "62,155,233", "242,84,91"];
    var WARM = ["255,111,152", "255,179,199", "232,69,122", "255,216,107", "255,248,239"];
    try { HP = new Path2D(HEART_D); } catch (e) { HP = null; }

    function heart(g, s) {
      if (HP) { g.scale(s / 100, s / 100); g.translate(-50, -46); g.fill(HP); return; }
      g.beginPath();
      g.arc(-s * 0.22, -s * 0.1, s * 0.25, 0, 6.283);
      g.arc(s * 0.22, -s * 0.1, s * 0.25, 0, 6.283);
      g.moveTo(-s * 0.46, 0);
      g.lineTo(0, s * 0.45);
      g.lineTo(s * 0.46, 0);
      g.fill();
    }
    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function init() { c = $("fx"); ctx = c.getContext("2d"); size(); window.addEventListener("resize", size); }
    function add(p) { parts.push(p); if (!running) { running = true; requestAnimationFrame(loop); } }
    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life -= p.decay;
        if (p.life <= 0 || p.y > h + 80 || (p.vy < 0 && p.y < -80)) { parts.splice(i, 1); continue; }
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.g;
        if (p.sway) p.vx += Math.sin((p.life * 40) + p.ph) * p.sway;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.globalAlpha = Math.min(1, p.life * 1.6);
        ctx.fillStyle = "rgb(" + p.col + ")";
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.kind === "heart") heart(ctx, p.s);
        else if (p.kind === "confetti") { ctx.scale(1, Math.cos(p.life * 18 + p.ph)); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
        else if (p.kind === "petal") { ctx.scale(1, 0.55 + 0.45 * Math.cos(p.life * 10 + p.ph)); ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.5, p.s * 0.28, 0, 0, 6.283); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fill(); }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(loop);
      else { running = false; ctx.clearRect(0, 0, w, h); }
    }
    function pick(list) { return list[(Math.random() * list.length) | 0]; }
    function burst(x, y, n, kind, o) {
      if (!ctx) return;
      o = o || {};
      if (REDUCED) n = Math.min(n, 10);
      var sp = o.speed || 5, cols = o.cols || (kind === "heart" ? WARM : COLS);
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.283, v = sp * (0.35 + Math.random() * 0.75), k = kind;
        if (kind === "spark") k = Math.random() < 0.18 ? "heart" : "dot";
        else if (kind === "heart") k = Math.random() < 0.82 ? "heart" : "dot";
        add({
          x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.35, g: k === "confetti" ? 0.12 : 0.09, drag: 0.985,
          s: k === "heart" ? 8 + Math.random() * 10 : (k === "confetti" ? 7 + Math.random() * 6 : 1 + Math.random() * 2.2),
          rot: Math.random() * 6.283, vr: (Math.random() - 0.5) * 0.2, ph: Math.random() * 6.283,
          life: 1, decay: 0.008 + Math.random() * 0.01, col: pick(cols), kind: k
        });
      }
    }
    function float(x, y, n) {
      if (!ctx) return;
      for (var i = 0; i < n; i++) {
        add({
          x: x + (Math.random() - 0.5) * 16, y: y, vx: (Math.random() - 0.5) * 1.1, vy: -(1 + Math.random() * 1.4),
          g: -0.012, drag: 0.99, s: 8 + Math.random() * 8, rot: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 0.04,
          life: 1, decay: 0.014 + Math.random() * 0.01, col: pick(WARM), kind: "heart", ph: 0
        });
      }
    }
    function rain(n, kind) {
      if (!ctx || REDUCED) return;
      var cols = kind === "petal" ? ["255,179,199", "255,143,184", "255,214,224", "255,248,239", "255,197,61"] : WARM;
      for (var i = 0; i < n; i++) {
        add({
          x: Math.random() * w, y: -20 - Math.random() * h * 0.6, vx: (Math.random() - 0.5) * 0.8, vy: 1.2 + Math.random() * 1.8,
          g: 0.015, drag: 0.995, s: kind === "petal" ? 12 + Math.random() * 10 : 9 + Math.random() * 12, rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 0.06, sway: kind === "petal" ? 0.03 : 0, ph: Math.random() * 6.283,
          life: 1, decay: 0.0032 + Math.random() * 0.003, col: pick(cols), kind: kind === "petal" ? "petal" : "heart"
        });
      }
    }
    return { init: init, burst: burst, float: float, rain: rain };
  })();

  /* go */
  load(function (json) { start(merge(DEFAULT, json)); });
})();
