/* =====================================================================
   site-home.js — 📚 小站 button + 全站集點 (site-wide points & badges)
   Canonical copy: github.com/iam5980/kids-practice/template/site-home.js
   Version: 2026-12-06（🧬 融合精靈；🥚 精靈蛋與孵蛋機：答對有機會撿到精靈蛋，答對題數孵出新的蛋精靈；🌈 神話夥伴、🎰 扭蛋機與卡冊）

   HOW TO USE: paste this whole file in its own <script> block just before
   </body> of EVERY page published to kids-practice (English and 中文部,
   apps, oral pages, listening players). Nothing else is required.

   1) "📚 小站" pill, bottom-left → in-page confirm card → site home.
   2) SitePoints — points and badges per kid, shared by every app on the
      site (same origin), shown on the home page 集點卡. Kept only on
      this device (localStorage).
        SitePoints.answer(ok)       after every judged answer
        SitePoints.roundEnd(pct)    when a round / drill ends (0–100)
        SitePoints.literacy(allOk)  when a 素養題組 is finished
      Points: correct +10, streak bonus +2 per answer in a row (max +10).
      No speed bonus — accuracy only.
   3) Auto-hooks, so older apps need no code changes:
        中文部 engine:  rtAns(right) → answer;  celebrate() → perfect round
        AppCore apps:   AppCore calls SitePoints itself (app-core ≥ 2026-10-25)
   ===================================================================== */
(function () {
  "use strict";
  if (window.__siteHome) return;
  window.__siteHome = true;
  var LIVE = "https://iam5980.github.io/kids-practice/";
  function homeUrl() {
    var p = location.pathname, i = p.indexOf("/kids-practice/");
    if (location.protocol.indexOf("http") === 0 && i >= 0) return location.origin + p.slice(0, i) + "/kids-practice/";
    return LIVE;
  }

  /* ---------------- SitePoints ---------------- */
  var BADGES = [
    { id: "first",   icon: "🌱", name: "第一次答對" },
    { id: "perfect", icon: "💯", name: "第一次滿分" },
    { id: "streak10",icon: "🔥", name: "連對 10 題" },
    { id: "streak20",icon: "🚀", name: "連對 20 題" },
    { id: "days3",   icon: "📅", name: "連續練習 3 天" },
    { id: "days7",   icon: "🗓️", name: "連續練習 7 天" },
    { id: "lit1",    icon: "🧩", name: "第一組素養題全對" },
    { id: "lit10",   icon: "🎓", name: "素養題達人（10 組全對）" },
    { id: "p500",    icon: "⭐", name: "累積 500 點" },
    { id: "p2000",   icon: "🌟", name: "累積 2000 點" },
    { id: "p5000",   icon: "🏆", name: "累積 5000 點" }
  ];
  function kidFromPath() {
    var m = location.pathname.match(/\/kids-practice\/([a-z0-9]+)\//i);
    if (m && m[1] === "shadowing") { try { return localStorage.getItem("kp-shadow-kid") || null; } catch (e) { return null; } }
    return m && m[1] !== "template" ? m[1] : null;
  }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayDiff(a, b) { return Math.round((new Date(b) - new Date(a)) / 864e5); }
  function load(kid) {
    var d = null;
    try { d = JSON.parse(localStorage.getItem("kp-points-" + kid) || "null"); } catch (e) {}
    return d || { points: 0, today: "", todayPts: 0, days: [], badges: {}, correct: 0, perfects: 0, lit: 0, bestStreak: 0 };
  }
  function save(kid, d) { try { localStorage.setItem("kp-points-" + kid, JSON.stringify(d)); } catch (e) {} }
  function dayStreak(days) {
    if (!days.length) return 0;
    var s = days.slice().sort(), n = 1;
    if (dayDiff(s[s.length - 1], today()) > 1) return 0;
    for (var i = s.length - 1; i > 0; i--) { if (dayDiff(s[i - 1], s[i]) === 1) n++; else break; }
    return n;
  }
  var kid = kidFromPath(), streak = 0;
  function toast(html, big) {
    var t = document.createElement("div");
    t.className = "sp-toast" + (big ? " sp-big" : "");
    t.innerHTML = html;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("sp-out"); }, big ? 2200 : 900);
    setTimeout(function () { t.remove(); }, big ? 2700 : 1300);
  }
  function grant(d, id) {
    if (d.badges[id]) return;
    d.badges[id] = today();
    var b = BADGES.filter(function (x) { return x.id === id; })[0];
    if (b) toast("🏅 獲得徽章<br><b>" + b.icon + " " + b.name + "</b>", true);
  }
  function update(fn) {
    if (!kid) return;
    var d = load(kid), t = today();
    if (d.today !== t) { d.today = t; d.todayPts = 0; }
    if (d.days.indexOf(t) < 0) { d.days.push(t); if (d.days.length > 60) d.days = d.days.slice(-60); }
    fn(d);
    var ds = dayStreak(d.days);
    if (ds >= 3) grant(d, "days3");
    if (ds >= 7) grant(d, "days7");
    if (d.points >= 500) grant(d, "p500");
    if (d.points >= 2000) grant(d, "p2000");
    if (d.points >= 5000) grant(d, "p5000");
    save(kid, d);
  }
  /* 🎯 每日任務 — reset every day; each one gives +50 once */
  var QUESTS = [
    { id: "c20", icon: "✅", name: "今天答對 20 題", goal: 20, f: "correct" },
    { id: "r3",  icon: "🔁", name: "今天完成 3 輪練習", goal: 3, f: "rounds" },
    { id: "s10", icon: "🔥", name: "今天連對 10 題", goal: 10, f: "streak" }
  ];
  function qDay(d) { var t = today(); if (!d.q || d.q.day !== t) d.q = { day: t, correct: 0, rounds: 0, streak: 0, done: {} }; }
  function qCheck(d) {
    QUESTS.forEach(function (q) {
      if (!d.q.done[q.id] && d.q[q.f] >= q.goal) {
        d.q.done[q.id] = 1; d.points += 50; d.todayPts += 50;
        toast("🎯 每日任務完成<br><b>" + q.icon + " " + q.name + "</b><br>＋50 點", true);
      }
    });
  }
  var SitePoints = {
    kid: kid,
    badges: BADGES,
    read: function (k) { var d = load(k || kid); d.dayStreak = dayStreak(d.days); return d; },
    answer: function (ok) {
      update(function (d) {
        if (ok) {
          streak++;
          var pts = 10 + Math.min(10, (streak - 1) * 2);
          d.points += pts; d.todayPts += pts; d.correct++;
          qDay(d); d.q.correct++; d.q.streak = Math.max(d.q.streak, streak); qCheck(d);
          d.bestStreak = Math.max(d.bestStreak, streak);
          grant(d, "first");
          if (streak >= 10) grant(d, "streak10");
          if (streak >= 20) grant(d, "streak20");
          toast("+" + pts);
          try { egOnCorrect(streak); } catch (e) {}
        } else { streak = 0; }
      });
    },
    quests: QUESTS,
    roundEnd: function (pct, noPerfect) {
      update(function (d) { qDay(d); d.q.rounds++; qCheck(d); });
      if (pct >= 100 && !noPerfect) update(function (d) { d.perfects++; grant(d, "perfect"); });
    },
    perfect: function () {
      update(function (d) { d.perfects++; grant(d, "perfect"); });
    },
    literacy: function (allOk) {
      if (allOk) update(function (d) { d.lit++; grant(d, "lit1"); if (d.lit >= 10) grant(d, "lit10"); });
    }
  };
  window.SitePoints = SitePoints;

  /* auto-hooks for the 中文部 engine (global rtAns / celebrate) */
  if (typeof window.rtAns === "function" && !window.rtAns.__sp) {
    var oAns = window.rtAns;
    window.rtAns = function (right) { try { SitePoints.answer(!!right); } catch (e) {} return oAns.apply(this, arguments); };
    window.rtAns.__sp = true;
  }
  if (typeof window.celebrate === "function" && !window.celebrate.__sp) {
    var oCel = window.celebrate;
    window.celebrate = function () { try { SitePoints.perfect(); } catch (e) {} return oCel.apply(this, arguments); };
    window.celebrate.__sp = true;
  }


  /* ---------------- 🔊 念解釋（ReadAloud）----------------
     Every explanation / definition box on every app gets a small 🔊 button:
     .fb .ac-fb .ac-exp .ac-ans td.hint .qmean .why .explain .sp-read
     Chinese text → zh-TW voice; otherwise en-US. */
  var RA_SEL = ".fb,.ac-fb,.ac-exp,.ac-ans,td.hint,.qmean,.why,.explain,.sp-read";
  function raText(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll("button,.sp-say,script,style"), function (x) { x.remove(); });
    return (c.textContent || "").replace(/\s+/g, " ").trim();
  }
  function raSpeak(t) {
    if (!window.speechSynthesis || !t) return;
    try {
      speechSynthesis.cancel();
      var zh = /[一-鿿]/.test(t), u = new SpeechSynthesisUtterance(t);
      u.lang = zh ? "zh-TW" : "en-US"; u.rate = zh ? 0.95 : 0.9;
      var vs = speechSynthesis.getVoices() || [], pref = zh ? ["zh-TW", "zh_TW", "zh-HK", "zh"] : ["en-US", "en_US", "en-GB", "en"];
      for (var i = 0; i < pref.length && !u.voice; i++) for (var j = 0; j < vs.length; j++) if (vs[j].lang && vs[j].lang.indexOf(pref[i]) === 0) { u.voice = vs[j]; break; }
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function raScan() {
    Array.prototype.forEach.call(document.querySelectorAll(RA_SEL), function (el) {
      if (el.__ra || el.closest("#sh-card,.sd-card,.sp-toast") || (el.parentElement && el.parentElement.closest(RA_SEL))) return;
      var t = raText(el); if (t.length < 2) return;
      el.__ra = true;
      var b = document.createElement("button");
      b.type = "button"; b.className = "sp-say"; b.textContent = "🔊";
      b.title = b.ariaLabel = /[一-鿿]/.test(t) ? "念給我聽" : "Read aloud";
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); raSpeak(raText(el)); }, true);
      el.appendChild(b);
    });
  }
  var raPending = false;
  function raQueue() { if (raPending) return; raPending = true; setTimeout(function () { raPending = false; raScan(); }, 120); }
  if (window.MutationObserver && document.body) new MutationObserver(raQueue).observe(document.body, { childList: true, subtree: true });
  raQueue();

  /* ---------------- 🎒 抓寶（SiteDex）----------------
     After a good round, an original creature may appear; tap 🫙 to catch it.
     Collection per kid in localStorage "kp-dex-<kid>", shown on the home page 圖鑑.
     SiteDex.maybe(pct, n)  — called from roundEnd and the 中文部 rtEnd hook.
     All creatures are original designs (no existing characters). */
  var DEX = [
    ["ink","墨墨兔",0,"#94a3b8","bunny","drop"],["plane","紙飛鼠",0,"#cbd5e1","round","wing"],["eraser","橡皮熊",0,"#f9a8d4","round","none"],
    ["chalk","粉筆鴨",0,"#fde68a","none","beak"],["mark","書籤狐",0,"#fb923c","cat","tail"],["pencil","鉛筆刺蝟",0,"#a16207","spike","pencil"],
    ["ruler","尺子龜",0,"#86efac","none","shell"],["crayon","蠟筆貓",0,"#c4b5fd","cat","stripe"],["glue","膠水蝸牛",0,"#67e8f9","antenna","swirl"],
    ["clip","迴紋小蛇",0,"#a3e635","none","clip"],["note","便利貼蛙",0,"#facc15","frog","note"],["compass","圓規鳥",0,"#7dd3fc","tuft","beak"],
    ["zhuyin","注音龍寶",1,"#34d399","horn","wing"],["radical","部首獅",1,"#f59e0b","mane","none"],["idiom","成語鹿",1,"#d97706","antler","spots"],
    ["rhet","修辭孔雀",1,"#2dd4bf","tuft","fan"],["spell","拼字海豚",1,"#38bdf8","none","fin"],["poem","詩詞鶴",1,"#e2e8f0","tuft","beak"],
    ["abacus","算盤狸",1,"#b45309","round","stripe"],["globe","地球儀龜",1,"#60a5fa","none","globe"],
    ["phoenix","金榜鳳凰",2,"#f97316","crest","fire"],["qilin","滿分麒麟",2,"#fbbf24","horn","star"],
    ["dragon","智慧神龍",2,"#22d3ee","horn","wing"],["uni","星光獨角獸",2,"#f0abfc","uni","star"],
    /* 🌈 神話 (tier 3): appear only after all 24 above are 完全體 ★★★, in 100-point rounds */
    ["mwhale","星海鯨王",3,"#6366f1","none","fin"],["mfox","九尾書狐",3,"#f43f5e","cat","tail"],["mturtle","萬年墨龜",3,"#0f766e","none","shell"],
    ["mowl","月光學者梟",3,"#a78bfa","tuft","beak"],["mlion","雷電獅王",3,"#eab308","mane","fire"],["mdragon","七彩天龍",3,"#ec4899","horn","wing"],
    /* 🥚 蛋精靈：只能從精靈蛋孵出來（第 7 欄 "egg"），不會在練習後野生出現 */
    ["ecloud","雲朵綿綿",0,"#bae6fd","round","none","egg"],["eleaf","葉子精靈",0,"#4ade80","tuft","spots","egg"],["ebubble","泡泡小鯨",0,"#93c5fd","none","fin","egg"],
    ["ecandy","糖果小龍",1,"#f9a8d4","horn","wing","egg"],["emoon","月牙兔",1,"#c7d2fe","bunny","star","egg"],["eember","火苗狐",1,"#fb923c","cat","tail","egg"],
    ["ecrystal","水晶刺蝟",2,"#a5f3fc","spike","star","egg"],["erainbow","彩虹蛋龍",2,"#f472b6","horn","fire","egg"]
  ];
  var RARE = ["一般", "稀有", "傳說", "神話"], RARE_C = ["#64748b", "#2563eb", "#d97706", "#db2777"];
  function dxBase() { return DEX.filter(function (x) { return x[2] < 3 && !x[6]; }); }
  function dxEggs() { return DEX.filter(function (x) { return x[6] === "egg"; }); }
  function dxMythOpen(dx) { return dxBase().every(function (x) { return dx[x[0]] && dxStage(dx[x[0]].n) === 3; }); }
  function dxStage(n) { return n >= 6 ? 3 : n >= 3 ? 2 : 1; }

  /* 🧬 融合精靈：id 為 "f:A+B"（A 給顏色和特徵，B 給耳朵和肚子顏色），存在 kp-dex-<kid>，和一般夥伴一樣會進化 */
  function dxPlain(id) { return DEX.filter(function (x) { return x[0] === id; })[0]; }
  function fuName(a, b) { var A = a[1].replace(/^✨/, ""), B = b[1]; return A.slice(0, 2) + B.slice(-2); }
  function dxDef(id) {
    if (id && id.indexOf("f:") === 0) {
      var p = id.slice(2).split("+"), a = dxPlain(p[0]), b = dxPlain(p[1]); if (!a || !b) return null;
      return [id, fuName(a, b), Math.max(a[2], b[2]), a[3], b[4] === "none" ? a[4] : b[4], a[5] === "none" ? b[5] : a[5], "fuse", b[3], a[0], b[0]];
    }
    return dxPlain(id);
  }
  function dxFusions(k) { var dx = dxLoad(k || kid); return Object.keys(dx).filter(function (x) { return x.indexOf("f:") === 0 && dxDef(x); }).map(dxDef); }
  function dxSvg(id, hidden, o) {
    o = o || {};
    var d = dxDef(id); if (!d) return "";
    var c = hidden ? "#94a3b8" : d[3], k = hidden ? "#94a3b8" : "#1f2937", ear = d[4], f = d[5], s = "";
    var lite = hidden ? "#cbd5e1" : d[6] === "fuse" ? d[7] : "rgba(255,255,255,.55)";
    if (ear === "bunny") s += '<ellipse cx="38" cy="22" rx="7" ry="18" fill="' + c + '"/><ellipse cx="62" cy="22" rx="7" ry="18" fill="' + c + '"/>';
    if (ear === "cat" || ear === "mane") s += '<path d="M26 40 L32 16 L46 32Z M74 40 L68 16 L54 32Z" fill="' + c + '"/>';
    if (ear === "round") s += '<circle cx="30" cy="30" r="10" fill="' + c + '"/><circle cx="70" cy="30" r="10" fill="' + c + '"/>';
    if (ear === "horn" || ear === "uni") s += ear === "uni" ? '<path d="M50 4 L45 30 L55 30Z" fill="' + (hidden ? c : "#fde047") + '"/>' : '<path d="M36 30 L32 8 L44 26Z M64 30 L68 8 L56 26Z" fill="' + (hidden ? c : "#fde68a") + '"/>';
    if (ear === "antler") s += '<path d="M36 30 L28 8 M30 16 L22 12 M64 30 L72 8 M70 16 L78 12" stroke="' + (hidden ? c : "#78350f") + '" stroke-width="4" stroke-linecap="round" fill="none"/>';
    if (ear === "tuft" || ear === "crest") s += '<path d="M50 10 Q44 22 48 30 Q50 18 56 12 Q52 22 54 30" fill="' + c + '"/>';
    if (ear === "antenna") s += '<path d="M42 30 L36 10 M58 30 L64 10" stroke="' + c + '" stroke-width="3"/><circle cx="36" cy="10" r="4" fill="' + c + '"/><circle cx="64" cy="10" r="4" fill="' + c + '"/>';
    if (ear === "frog") s += '<circle cx="34" cy="30" r="11" fill="' + c + '"/><circle cx="66" cy="30" r="11" fill="' + c + '"/>';
    if (ear === "spike") s += '<path d="M20 50 L14 34 L30 40 L28 22 L42 32 L50 16 L58 32 L72 22 L70 40 L86 34 L80 50Z" fill="' + (hidden ? c : "#78350f") + '"/>';
    if (ear === "mane") s += '<circle cx="50" cy="56" r="38" fill="' + (hidden ? c : "#b45309") + '"/>';
    if (f === "wing" || f === "fire") s += '<path d="M16 56 Q2 40 8 70 Q14 66 22 68Z M84 56 Q98 40 92 70 Q86 66 78 68Z" fill="' + (f === "fire" && !hidden ? "#ef4444" : c) + '" opacity=".85"/>';
    if (f === "tail") s += '<path d="M78 74 Q100 60 92 40 Q86 62 70 70Z" fill="' + c + '"/><path d="M92 40 Q90 50 86 52" stroke="#fff" stroke-width="4"/>';
    if (f === "fan") s += '<path d="M50 60 L10 30 L22 20 L40 14 L60 14 L78 20 L90 30Z" fill="' + (hidden ? c : "#0d9488") + '" opacity=".7"/>';
    if (f === "shell" || f === "globe") s += '<ellipse cx="50" cy="70" rx="40" ry="20" fill="' + (hidden ? c : f === "globe" ? "#16a34a" : "#15803d") + '"/>';
    if (f === "fin") s += '<path d="M50 30 L60 12 L64 34Z" fill="' + c + '"/>';
    s += '<ellipse cx="50" cy="60" rx="30" ry="28" fill="' + c + '"/><ellipse cx="50" cy="70" rx="17" ry="13" fill="' + lite + '"/>';
    if (!hidden) {
      s += '<circle cx="40" cy="55" r="5" fill="' + k + '"/><circle cx="60" cy="55" r="5" fill="' + k + '"/><circle cx="41.5" cy="53.5" r="1.6" fill="#fff"/><circle cx="61.5" cy="53.5" r="1.6" fill="#fff"/>';
      s += '<ellipse cx="33" cy="64" rx="4" ry="2.5" fill="#fb7185" opacity=".55"/><ellipse cx="67" cy="64" rx="4" ry="2.5" fill="#fb7185" opacity=".55"/>';
      s += f === "beak" ? '<path d="M44 62 L56 62 L50 69Z" fill="#f59e0b"/>' : '<path d="M45 63 Q50 67 55 63" stroke="' + k + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      if (f === "spots") s += '<circle cx="30" cy="70" r="3" fill="#fff"/><circle cx="70" cy="72" r="3" fill="#fff"/><circle cx="64" cy="80" r="2.5" fill="#fff"/>';
      if (f === "stripe") s += '<path d="M24 52 L32 54 M22 60 L30 61 M76 52 L68 54 M78 60 L70 61" stroke="#1f2937" stroke-width="2" opacity=".5"/>';
      if (f === "star") s += '<path d="M80 16 L83 24 L91 24 L85 29 L87 37 L80 32 L73 37 L75 29 L69 24 L77 24Z" fill="#fde047"/>';
      if (f === "pencil") s += '<rect x="74" y="64" width="18" height="6" rx="1" fill="#facc15" transform="rotate(-30 83 67)"/>';
      if (f === "note") s += '<rect x="70" y="66" width="16" height="16" fill="#fef08a" stroke="#ca8a04"/>';
      if (f === "drop") s += '<path d="M80 60 Q86 70 80 74 Q74 70 80 60Z" fill="#1e293b"/>';
      if (f === "swirl") s += '<path d="M74 78 a8 8 0 1 1 8 -8 a5 5 0 1 1 -5 5" stroke="#0e7490" stroke-width="3" fill="none"/>';
      if (f === "clip") s += '<path d="M76 58 v18 a5 5 0 0 0 10 0 v-14 a3 3 0 0 0 -6 0 v12" stroke="#64748b" stroke-width="2.5" fill="none"/>';
    }
    var pre = "", post = "", st = hidden ? 1 : (o.stage || 1);
    if (!hidden && d[2] === 3) pre += '<defs><linearGradient id="rb' + id.replace(/[^a-z0-9]/gi, "") + '" x1="0" x2="1"><stop offset="0" stop-color="#f87171"/><stop offset=".33" stop-color="#facc15"/><stop offset=".66" stop-color="#34d399"/><stop offset="1" stop-color="#818cf8"/></linearGradient></defs><circle cx="50" cy="56" r="46" fill="none" stroke="url(#rb' + id.replace(/[^a-z0-9]/gi, "") + ')" stroke-width="5" opacity=".9"/>';
    if (!hidden && o.giant) pre += '<circle cx="50" cy="56" r="47" fill="none" stroke="#ef4444" stroke-width="4" stroke-dasharray="6 4" opacity=".8"/><circle cx="50" cy="56" r="44" fill="#fecaca" opacity=".35"/>';
    if (st >= 3) pre += '<circle cx="50" cy="56" r="45" fill="#fde68a" opacity=".45"/>';
    if (!hidden && d[6] === "fuse") post += '<circle cx="50" cy="42" r="6" fill="' + d[7] + '" stroke="#fff" stroke-width="2"/><path d="M47 42 a3 3 0 1 1 3 3" stroke="#fff" stroke-width="1.6" fill="none"/>';
    if (!hidden && d[6] === "egg") post += '<path d="M21 78 L28 71 L35 79 L42 71 L50 79 L58 71 L65 79 L72 71 L79 78 Q80 97 50 97 Q20 97 21 78Z" fill="#fffbeb" stroke="#d6d3d1" stroke-width="1.5"/><circle cx="34" cy="88" r="2.5" fill="#fcd34d"/><circle cx="62" cy="90" r="2" fill="#fcd34d"/>';
    if (st >= 2) post += '<path d="M24 74 Q50 86 76 74 L74 80 Q50 92 26 80Z" fill="#ef4444"/><path d="M66 80 L72 94 L62 88Z" fill="#dc2626"/>';
    if (st >= 3) post += '<path d="M36 26 L40 14 L46 22 L50 10 L54 22 L60 14 L64 26Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>';
    if (!hidden && o.shiny) post += '<path d="M12 20 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z M88 70 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#fde047"/>';
    var g = !hidden && o.shiny ? '<g style="filter:hue-rotate(150deg) saturate(1.5) brightness(1.05)">' + s + "</g>" : s;
    var tr = !hidden && o.giant ? ' transform="translate(50 56) scale(1.12) translate(-50 -56)"' : "";
    return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">' + pre + "<g" + tr + ">" + g + post + "</g></svg>";
  }
  function dxLoad(k) { try { return JSON.parse(localStorage.getItem("kp-dex-" + k) || "{}") || {}; } catch (e) { return {}; } }
  function dxSave(k, d) { try { localStorage.setItem("kp-dex-" + k, JSON.stringify(d)); } catch (e) {} }
  var dxLast = 0;
  function dxPick(pct) {
    var r = Math.random(), tier = 0;
    if (pct >= 100 && kid && dxMythOpen(dxLoad(kid)) && r < 0.3) tier = 3;
    else if (pct >= 100 && r < 0.12) tier = 2; else if (pct >= 90 && r < 0.4) tier = 1;
    var pool = DEX.filter(function (x) { return x[2] === tier && !x[6]; });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function dxEncounter(pct) {
    if (!kid || !document.body || document.querySelector(".sd-mask")) return;
    var d = dxPick(pct), dx0 = dxLoad(kid), rec0 = dx0[d[0]], st0 = rec0 ? dxStage(rec0.n) : 1;
    var shiny = Math.random() < 1 / 15, giant = pct >= 100 && st0 >= 2 && Math.random() < 0.3;
    var tries = 3, rate = ([0.55, 0.35, 0.2, 0.15][d[2]] + (pct >= 100 ? 0.1 : 0)) * (giant ? 0.6 : 1);
    var label = (shiny ? "✨閃亮 " : "") + d[1];
    var m = document.createElement("div"); m.className = "sd-mask";
    m.innerHTML = '<div class="sd-card" role="dialog" aria-modal="true"><p class="sd-tag" style="color:' + RARE_C[d[2]] + '">✨ ' + RARE[d[2]] + (giant ? "・🌟 巨大化" : "") + (shiny ? "・閃亮" : "") + '</p>' +
      '<h3>' + (giant ? "巨大化的" : "野生的") + "「" + label + '」出現了！</h3><div class="sd-pic sd-bob">' + dxSvg(d[0], false, { stage: st0, shiny: shiny, giant: giant }) + '</div><p class="sd-msg">' + (giant ? "巨大化的夥伴比較難抓！" : "答得好！") + '快丟星星瓶抓住牠（還有 <b>3</b> 次機會）</p>' +
      '<button type="button" class="sd-throw">🫙 丟星星瓶</button><button type="button" class="sd-skip">先不要</button></div>';
    document.body.appendChild(m);
    var pic = m.querySelector(".sd-pic"), msg = m.querySelector(".sd-msg"), th = m.querySelector(".sd-throw"), sk = m.querySelector(".sd-skip");
    function close() { m.remove(); }
    sk.onclick = close;
    th.onclick = function () {
      th.disabled = true; pic.className = "sd-pic sd-shake";
      setTimeout(function () {
        tries--;
        if (Math.random() < rate) {
          var dx = dxLoad(kid), r = dx[d[0]] || { n: 0, d: today(), s: 0, g: 0 }, first = !dx[d[0]], before = dxStage(r.n);
          r.n++; if (shiny) r.s = (r.s || 0) + 1; if (giant) r.g = (r.g || 0) + 1; dx[d[0]] = r; dxSave(kid, dx);
          var after = dxStage(r.n), have = dxBase().filter(function (x) { return dx[x[0]]; }).length, myth = d[2] === 3;
          var evo = after > before;
          pic.innerHTML = dxSvg(d[0], false, { stage: after, shiny: shiny, giant: giant });
          pic.className = "sd-pic sd-got";
          msg.innerHTML = "🎉 抓到了！" + (first ? "新夥伴加入圖鑑" : "又抓到一隻（第 " + r.n + " 隻）") +
            (evo ? "<br>✨ <b>" + d[1] + " 進化了！</b>現在是 " + "★★★".slice(0, after) + (after === 3 ? "（完全體）" : "") : (after < 3 ? "<br>再抓 " + ((after === 1 ? 3 : 6) - r.n) + " 隻就會進化" : "")) +
            (shiny ? "<br>✨ 閃亮版收集 +1" : "") + (giant ? "<br>🌟 巨大化收集 +1" : "") +
            (myth ? "<br>🌈 神話夥伴收集 <b>" + DEX.filter(function (x) { return x[2] === 3 && dx[x[0]]; }).length + " / 6</b>" : "<br>圖鑑 <b>" + have + " / " + dxBase().length + "</b>") + "（回小站首頁可以看進化過程）";
          th.remove(); sk.textContent = "好耶，繼續練習";
        } else if (tries > 0) {
          pic.className = "sd-pic sd-bob"; th.disabled = false;
          msg.innerHTML = "差一點！牠跳出來了，再試一次（還有 <b>" + tries + "</b> 次機會）";
        } else {
          pic.className = "sd-pic sd-run"; th.remove(); sk.textContent = "下次再來";
          msg.innerHTML = "牠跑走了… 下一輪答得好，還有機會再遇到！";
        }
      }, 900);
    };
  }
  var SiteDex = {
    list: DEX, def: dxDef, fusions: dxFusions, fuName: fuName, save: function (k, dx) { dxSave(k, dx); }, rarity: RARE, rareColor: RARE_C, svg: dxSvg, stage: dxStage, read: function (k) { return dxLoad(k || kid); },
    base: dxBase, eggs: dxEggs, mythOpen: function (k) { return dxMythOpen(dxLoad(k || kid)); },
    maybe: function (pct, n) {
      if (!kid || n === 0 || pct < 70) return;
      var now = Date.now(); if (now - dxLast < 5000) return; dxLast = now;
      var p = pct >= 100 ? 1 : pct >= 90 ? 0.6 : 0.35;
      if (Math.random() < p) setTimeout(function () { dxEncounter(pct); }, 1800);
    }
  };
  window.SiteDex = SiteDex;

  /* ---------------- 🥚 精靈蛋與孵蛋機 ----------------
     答對題目時有機會撿到精靈蛋（每天最多 3 顆），蛋自動放進孵蛋機（3 格，滿了先放背包）。
     孵蛋機裡的蛋，每答對 1 題前進 1 格；滿格後回小站首頁孵化，孵出「蛋精靈」（存進圖鑑 kp-dex-<kid>）。
     資料存在 kp-eggs-<kid> = {bag:[{t,d}], inc:[{t,d,p}], day, dn, hatched}。 */
  var EGG_T = [
    { k: "n", name: "普通精靈蛋", need: 20, tier: 0, c: "#f5f5f4", s: "#a8a29e" },
    { k: "r", name: "稀有精靈蛋", need: 40, tier: 1, c: "#bfdbfe", s: "#2563eb" },
    { k: "l", name: "傳說精靈蛋", need: 80, tier: 2, c: "#fde68a", s: "#d97706" }
  ];
  var EGG_SLOTS = 3, EGG_DAY = 3, EGG_BAG = 12;
  function egT(k) { return EGG_T.filter(function (x) { return x.k === k; })[0] || EGG_T[0]; }
  function egLoad(k) { var e = null; try { e = JSON.parse(localStorage.getItem("kp-eggs-" + k) || "null"); } catch (x) {} e = e || {}; e.bag = e.bag || []; e.inc = e.inc || []; e.hatched = e.hatched || 0; return e; }
  function egSave(k, e) { try { localStorage.setItem("kp-eggs-" + k, JSON.stringify(e)); } catch (x) {} }
  function egFill(e) { while (e.inc.length < EGG_SLOTS && e.bag.length) { var x = e.bag.shift(); x.p = 0; e.inc.push(x); } }
  function egSvg(k, o) {
    o = o || {}; var T = egT(k);
    return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><ellipse cx="50" cy="92" rx="26" ry="5" fill="rgba(0,0,0,.12)"/>' +
      '<path d="M50 8 C74 8 86 44 86 62 C86 82 70 94 50 94 C30 94 14 82 14 62 C14 44 26 8 50 8Z" fill="' + T.c + '" stroke="' + T.s + '" stroke-width="3"/>' +
      '<circle cx="36" cy="40" r="6" fill="' + T.s + '" opacity=".35"/><circle cx="62" cy="58" r="8" fill="' + T.s + '" opacity=".35"/><circle cx="42" cy="74" r="5" fill="' + T.s + '" opacity=".35"/>' +
      (T.k === "l" ? '<path d="M70 22 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#fff"/>' : "") +
      (o.crack ? '<path d="M18 56 L30 50 L38 60 L48 48 L58 60 L68 50 L82 56" stroke="#57534e" stroke-width="3" fill="none" stroke-linejoin="round"/>' : "") + "</svg>";
  }
  function egOnCorrect(st) {
    if (!kid) return;
    var e = egLoad(kid), msg = "", t = today();
    e.inc.forEach(function (x) { var T = egT(x.t); if (x.p < T.need) { x.p++; if (x.p === T.need) msg = "🐣 孵蛋機裡的「" + T.name + "」可以孵化了！<br>回小站首頁看看會孵出誰"; } });
    if (e.day !== t) { e.day = t; e.dn = 0; }
    if (e.dn < EGG_DAY && e.bag.length < EGG_BAG && Math.random() < (st >= 5 ? 0.05 : 0.03)) {
      var r = Math.random(), k = r < 0.06 ? "l" : r < 0.3 ? "r" : "n", T2 = egT(k);
      e.dn++; e.bag.push({ t: k, d: t }); var before = e.inc.length; egFill(e);
      msg = "🥚 撿到一顆<b>" + T2.name + "</b>！<br>" + (e.inc.length > before ? "已經放進孵蛋機，再答對 " + T2.need + " 題就會孵化" : "孵蛋機滿了，先放進背包");
    }
    egSave(kid, e);
    if (msg) setTimeout(function () { toast(msg, true); }, 650);
  }
  function egHatch(k, i) {
    var e = egLoad(k), x = e.inc[i]; if (!x) return null;
    var T = egT(x.t); if (x.p < T.need) return null;
    var pool = dxEggs().filter(function (d) { return d[2] === T.tier; }), d = pool[Math.floor(Math.random() * pool.length)];
    var shiny = Math.random() < 1 / 15, dx = dxLoad(k), r = dx[d[0]] || { n: 0, d: today(), s: 0, g: 0 }, first = !dx[d[0]], before = dxStage(r.n);
    r.n++; if (shiny) r.s = (r.s || 0) + 1; dx[d[0]] = r; dxSave(k, dx);
    e.inc.splice(i, 1); e.hatched++; egFill(e); egSave(k, e);
    return { id: d[0], name: d[1], tier: d[2], egg: T, shiny: shiny, first: first, n: r.n, before: before, after: dxStage(r.n) };
  }
  window.SiteEgg = { types: EGG_T, type: egT, slots: EGG_SLOTS, perDay: EGG_DAY, read: egLoad, svg: egSvg, hatch: egHatch, list: dxEggs };
  var oRE = SitePoints.roundEnd;
  SitePoints.roundEnd = function (pct, noPerfect, n) { oRE(pct, noPerfect); try { SiteDex.maybe(pct, n); } catch (e) {} };
  if (typeof window.rtEnd === "function" && !window.rtEnd.__sd) {
    var oEnd = window.rtEnd;
    window.rtEnd = function () {
      try { var r = window.rt || (typeof rt !== "undefined" ? rt : null); if (r && !r.done && r.n >= 1) SitePoints.roundEnd(Math.round(r.ok / r.n * 100), true, r.n >= 5 ? r.n : 0); } catch (e) {}
      return oEnd.apply(this, arguments);
    };
    window.rtEnd.__sd = true;
  }

  /* ---------------- styles ---------------- */
  var css = document.createElement("style");
  css.textContent =
    "#sh-btn{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:9000;" +
    "height:44px;padding:0 14px 0 10px;border-radius:999px;border:2px solid rgba(255,255,255,.9);background:#334155;color:#fff;font:700 16px/1 -apple-system,'PingFang TC','Noto Sans TC',sans-serif;" +
    "box-shadow:0 4px 14px rgba(0,0,0,.28);cursor:pointer;opacity:.9;touch-action:manipulation;white-space:nowrap}" +
    "#sh-btn:active{transform:scale(.94)}" +
    "#sh-mask{position:fixed;inset:0;z-index:9001;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:16px}" +
    "#sh-card{background:#fff;color:#0f172a;border-radius:18px;padding:20px 18px;max-width:340px;width:100%;text-align:center;" +
    "font:17px/1.5 -apple-system,'PingFang TC','Noto Sans TC',sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.3)}" +
    "#sh-card h3{margin:0 0 6px;font-size:20px}#sh-card p{margin:0 0 16px;color:#475569;font-size:15px}" +
    "#sh-card button{font:inherit;min-height:48px;border-radius:12px;border:0;padding:10px 16px;margin:4px;cursor:pointer}" +
    "#sh-go{background:#0284c7;color:#fff;font-weight:700}#sh-stay{background:#e2e8f0;color:#0f172a}" +
    "@media (prefers-color-scheme:dark){#sh-card{background:#1e293b;color:#e2e8f0}#sh-card p{color:#94a3b8}#sh-stay{background:#334155;color:#e2e8f0}}" +
    ".sp-say{font:14px/1 sans-serif;border:1px solid rgba(100,116,139,.45);background:transparent;border-radius:999px;padding:3px 7px;margin-left:6px;cursor:pointer;vertical-align:middle;color:inherit}" +
    ".sd-mask{position:fixed;inset:0;z-index:9003;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".sd-card{background:#fff;color:#0f172a;border-radius:20px;padding:18px;max-width:340px;width:100%;text-align:center;font:16px/1.5 -apple-system,'PingFang TC','Noto Sans TC',sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.35)}" +
    ".sd-card h3{margin:0 0 4px;font-size:20px}.sd-tag{margin:0;font-weight:800}.sd-msg{color:#475569;margin:6px 0 12px}" +
    ".sd-pic{width:150px;height:150px;margin:6px auto}.sd-bob{animation:sdb 1.1s ease-in-out infinite}.sd-shake{animation:sds .3s linear 3}.sd-got{animation:sdg .6s ease-out}.sd-run{animation:sdr .8s ease-in forwards}" +
    "@keyframes sdb{50%{transform:translateY(-10px)}}@keyframes sds{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}@keyframes sdg{0%{transform:scale(.6)}70%{transform:scale(1.15)}}@keyframes sdr{to{transform:translateX(220px);opacity:0}}" +
    ".sd-card button{font:inherit;min-height:48px;border-radius:12px;border:0;padding:10px 16px;margin:4px;cursor:pointer}.sd-throw{background:#7c3aed;color:#fff;font-weight:800}.sd-skip{background:#e2e8f0;color:#0f172a}" +
    "@media (prefers-color-scheme:dark){.sd-card{background:#1e293b;color:#e2e8f0}.sd-msg{color:#94a3b8}.sd-skip{background:#334155;color:#e2e8f0}}" +
    "body{padding-bottom:max(76px,calc(64px + env(safe-area-inset-bottom)))!important}" +
    ".sp-toast{position:fixed;left:max(84px,calc(72px + env(safe-area-inset-left)));bottom:max(18px,calc(6px + env(safe-area-inset-bottom)));z-index:9002;" +
    "background:#f59e0b;color:#1f2937;font:800 16px/1.3 -apple-system,'PingFang TC',sans-serif;padding:8px 12px;border-radius:999px;" +
    "box-shadow:0 4px 12px rgba(0,0,0,.25);pointer-events:none;transition:opacity .4s,transform .4s}" +
    ".sp-toast.sp-big{left:50%;bottom:auto;top:30%;transform:translateX(-50%);text-align:center;font-size:18px;padding:14px 22px;border-radius:18px}" +
    ".sp-toast.sp-out{opacity:0;transform:translateY(-14px)}.sp-toast.sp-big.sp-out{transform:translate(-50%,-14px)}";
  document.head.appendChild(css);

  function qHtml() {
    var d = load(kid); qDay(d);
    return '<p style="text-align:left;font-size:14px;margin:-8px 0 14px">🎯 今天的任務：<br>' + QUESTS.map(function (q) {
      var v = Math.min(q.goal, d.q[q.f] || 0); return (d.q.done[q.id] ? "✅ " : "⬜ ") + q.name + "（" + v + "/" + q.goal + "）";
    }).join("<br>") + "</p>";
  }
  /* ---------------- 📚 小站 button ---------------- */
  if (!document.body || window.__siteHomeNoBtn) return;
  var b = document.createElement("button");
  b.id = "sh-btn"; b.type = "button";
  b.setAttribute("aria-label", "回到練習小站"); b.title = "回到練習小站";
  b.textContent = "📚 小站";
  b.addEventListener("click", function () {
    if (document.getElementById("sh-mask")) return;
    var m = document.createElement("div"); m.id = "sh-mask";
    var pts = kid ? "<p>目前集點：⭐ " + load(kid).points + " 點・🎒 圖鑑 " + dxBase().filter(function (x) { return dxLoad(kid)[x[0]]; }).length + " / " + dxBase().length + "</p><p>🥚 孵蛋機：" + egLoad(kid).inc.length + " 顆蛋孵化中。🎒 圖鑑、🎰 扭蛋機、⚔️ 對戰都在小站首頁。</p>" + qHtml() : "";
    m.innerHTML = '<div id="sh-card" role="dialog" aria-modal="true"><h3>📚 回到練習小站？</h3>' +
      '<p>這一輪的作答不會保留（點數和最高分紀錄會留著）。</p>' + pts +
      '<button id="sh-go" type="button">回到練習小站</button><button id="sh-stay" type="button">繼續練習</button></div>';
    document.body.appendChild(m);
    function close() { m.remove(); }
    m.addEventListener("click", function (e) { if (e.target === m) close(); });
    document.getElementById("sh-stay").addEventListener("click", close);
    document.getElementById("sh-go").addEventListener("click", function () {
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
      location.href = homeUrl();
    });
    document.getElementById("sh-go").focus();
  });
  document.body.appendChild(b);
})();
