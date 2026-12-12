/* =====================================================================
   speaking.js — A2 Flyers Speaking Part 1 (Find the differences) and
   Part 2 (Information exchange), original materials drawn in SVG.
   Loaded before the app's main script; the app reads window.SPK.
   SPK.S1[id] = { title, kind, c: child's picture vars, e: examiner's vars,
                  ex: [examiner, model], d: [[examiner says, model, points]...] }
   SPK.S2[id] = { title, card, mine: [[question, answer, points]...],
                  cues, yours: [[cue, model question, points, examiner answer]...] }
   Ids "1"–"5" are the Ahead with Flyers book (pictures in img/tN-s1c, -s1e, -s2).
   ===================================================================== */
(function () {
  var C = { red: "#e53935", blue: "#1e88e5", green: "#43a047", yellow: "#fdd835", orange: "#fb8c00",
    purple: "#8e24aa", pink: "#f06292", brown: "#8d6e63", black: "#333", white: "#fff", grey: "#9e9e9e" };
  function col(c) { return C[c] || c; }
  var SK = "#f5c9a0";
  function svg(inner) {
    return '<svg class="sp-pic" viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + "</svg>";
  }
  var BG = {
    room: '<rect width="400" height="185" fill="#fdf3e1"/><rect y="185" width="400" height="75" fill="#d7b98e"/>',
    park: '<rect width="400" height="175" fill="#bde3ff"/><rect y="175" width="400" height="85" fill="#9ccc65"/>',
    beach: '<rect width="400" height="120" fill="#bde3ff"/><rect y="120" width="400" height="55" fill="#4fc3f7"/><rect y="175" width="400" height="85" fill="#ffe0a3"/>',
    street: '<rect width="400" height="160" fill="#cfe8ff"/><rect y="160" width="400" height="30" fill="#cfcfcf"/><rect y="190" width="400" height="70" fill="#7a7a7a"/><path d="M0 225 H400" stroke="#fff" stroke-width="3" stroke-dasharray="20 14"/>'
  };
  /* ---------- drawing pieces ---------- */
  function clock(x, y, shape) {
    var f = shape === "square" ? '<rect x="' + (x - 18) + '" y="' + (y - 18) + '" width="36" height="36" fill="#fff" stroke="#333" stroke-width="3"/>'
      : '<circle cx="' + x + '" cy="' + y + '" r="19" fill="#fff" stroke="#333" stroke-width="3"/>';
    return f + '<path d="M' + x + " " + y + " V" + (y - 12) + " M" + x + " " + y + " H" + (x + 9) + '" stroke="#333" stroke-width="2.5"/>';
  }
  function win(x, y) {
    return '<rect x="' + x + '" y="' + y + '" width="70" height="52" fill="#bde3ff" stroke="#795548" stroke-width="4"/><path d="M' + (x + 35) + " " + y + " v52 M" + x + " " + (y + 26) + ' h70" stroke="#795548" stroke-width="3"/>';
  }
  function table(x, top, w) {
    var l = x - w / 2;
    return '<rect x="' + l + '" y="' + top + '" width="' + w + '" height="9" fill="#a1887f"/><path d="M' + (l + 8) + " " + top + " v55 M" + (l + w - 8) + " " + top + ' v55" stroke="#795548" stroke-width="6"/>';
  }
  function chair(x, seat) {
    return '<path d="M' + (x - 22) + " " + seat + " h44 M" + (x - 20) + " " + seat + " v38 M" + (x + 20) + " " + seat + " v38 M" + (x + 20) + " " + seat + ' v-45" stroke="#6d4c41" stroke-width="6" fill="none"/>';
  }
  function cake(x, base, big, n) {
    var w = big ? 74 : 40, h = big ? 38 : 22, s = '<rect x="' + (x - w / 2) + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="4" fill="#f8bbd0" stroke="#c2185b" stroke-width="2"/>';
    for (var i = 0; i < n; i++) {
      var cx = x - w / 2 + (w / (n + 1)) * (i + 1);
      s += '<path d="M' + cx + " " + (base - h) + ' v-10" stroke="#1e88e5" stroke-width="3"/><circle cx="' + cx + '" cy="' + (base - h - 13) + '" r="2.5" fill="#fb8c00"/>';
    }
    return s;
  }
  function balloons(x, y, n, c) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var bx = x - (n - 1) * 13 + i * 26, by = 60 + (i % 2) * 18;
      s += '<path d="M' + bx + " " + (by + 17) + " L" + x + " " + y + '" stroke="#555" stroke-width="1"/><ellipse cx="' + bx + '" cy="' + by + '" rx="13" ry="17" fill="' + col(c) + '" stroke="#555"/>';
    }
    return s;
  }
  function cat(x, y, c, s) {
    s = s || 1; c = col(c || "orange");
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><ellipse cx="0" cy="-12" rx="18" ry="11" fill="' + c + '"/><circle cx="16" cy="-26" r="9" fill="' + c + '"/><path d="M10 -32 l3 -9 l5 7 M17 -33 l5 -8 l3 9" fill="' + c + '"/><path d="M-17 -14 q-14 -4 -10 -20" stroke="' + c + '" stroke-width="4" fill="none"/><circle cx="19" cy="-27" r="1.5"/></g>';
  }
  function dog(x, y, c, s) {
    s = s || 1; c = col(c || "brown");
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><ellipse cx="0" cy="-16" rx="22" ry="11" fill="' + c + '"/><path d="M-14 -8 v8 M-6 -8 v8 M8 -8 v8 M15 -8 v8" stroke="' + c + '" stroke-width="5"/><circle cx="22" cy="-28" r="10" fill="' + c + '"/><ellipse cx="17" cy="-26" rx="4" ry="8" fill="#5d4037"/><circle cx="26" cy="-30" r="1.6"/><path d="M-21 -18 l-9 -8" stroke="' + c + '" stroke-width="4"/></g>';
  }
  /* person: feet at (x,y); o = {girl, top, bottom, dress, hair, hat, glasses, sun, beard, hold, handUp, s} */
  function person(x, y, o) {
    o = o || {}; var s = o.s || 1, t = col(o.top || "blue"), g = '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">';
    if (o.dress) g += '<path d="M-6 -40 v40 M6 -40 v40" stroke="' + SK + '" stroke-width="5"/><path d="M-9 -82 h18 l12 44 h-42 z" fill="' + col(o.dress) + '"/>';
    else g += '<path d="M-6 -40 v40 M6 -40 v40" stroke="' + col(o.bottom || "blue") + '" stroke-width="7"/><rect x="-12" y="-82" width="24" height="44" rx="4" fill="' + t + '"/>';
    g += '<path d="M-11 -76 l-10 ' + (o.handUp ? "-22" : "26") + ' M11 -76 l10 26" stroke="' + SK + '" stroke-width="5"/>';
    g += '<circle cx="0" cy="-95" r="13" fill="' + SK + '"/>';
    var h = col(o.hair || (o.girl ? "brown" : "black"));
    g += o.girl ? '<path d="M-14 -94 q0 -18 14 -18 q14 0 14 18 v14 h-5 v-14 q-9 -4 -18 0 v14 h-5 z" fill="' + h + '"/>' : '<path d="M-13 -97 q0 -15 13 -15 q13 0 13 15 q-13 -7 -26 0" fill="' + h + '"/>';
    g += '<circle cx="-5" cy="-95" r="1.6"/><circle cx="5" cy="-95" r="1.6"/><path d="M-4 -89 q4 3 8 0" stroke="#333" fill="none"/>';
    if (o.glasses) g += '<circle cx="-5" cy="-95" r="4.5" fill="none" stroke="#333" stroke-width="1.6"/><circle cx="5" cy="-95" r="4.5" fill="none" stroke="#333" stroke-width="1.6"/><path d="M-0.5 -95 h1" stroke="#333"/>';
    if (o.sun) g += '<rect x="-10" y="-99" width="8" height="6" rx="2" fill="#222"/><rect x="2" y="-99" width="8" height="6" rx="2" fill="#222"/><path d="M-2 -97 h4" stroke="#222"/>';
    if (o.beard) g += '<path d="M-12 -92 q12 22 24 0 q-12 8 -24 0" fill="#5d4037"/>';
    if (o.hat) g += '<rect x="-13" y="-118" width="26" height="12" rx="3" fill="' + col(o.hat) + '"/><rect x="-18" y="-108" width="36" height="4" fill="' + col(o.hat) + '"/>';
    if (o.hold === "umbrella") g += '<path d="M21 -50 v-55" stroke="#333" stroke-width="2"/><path d="M-5 -102 q26 -30 52 0 z" fill="' + col(o.holdC || "red") + '"/>';
    if (o.hold === "bag") g += '<path d="M15 -52 q6 -10 12 0" stroke="#333" fill="none" stroke-width="2"/><rect x="11" y="-52" width="20" height="18" rx="3" fill="' + col(o.holdC || "brown") + '"/>';
    return g + "</g>";
  }
  function tree(x, y, big, birds) {
    var r = big ? 44 : 30, ty = y - (big ? 110 : 70), s = '<rect x="' + (x - 7) + '" y="' + ty + '" width="14" height="' + (y - ty) + '" fill="#795548"/><circle cx="' + x + '" cy="' + ty + '" r="' + r + '" fill="#2e7d32"/>';
    for (var i = 0; i < (birds || 0); i++) {
      var bx = x - 26 + i * 17, by = ty - 6 + (i % 2) * 12;
      s += '<ellipse cx="' + bx + '" cy="' + by + '" rx="6" ry="4.5" fill="#fdd835"/><path d="M' + (bx + 5) + " " + (by - 1) + ' l4 1 l-4 1" fill="#fb8c00"/>';
    }
    return s;
  }
  function cloud(x, y) { return '<g fill="#fff"><ellipse cx="' + x + '" cy="' + y + '" rx="24" ry="11"/><ellipse cx="' + (x + 14) + '" cy="' + (y - 7) + '" rx="14" ry="10"/><ellipse cx="' + (x - 12) + '" cy="' + (y - 5) + '" rx="12" ry="9"/></g>'; }
  function sun(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="20" fill="#fdd835" stroke="#fb8c00" stroke-width="3"/>'; }
  function kite(x, y, c, tx, ty) { return '<path d="M' + x + " " + (y + 22) + " L" + tx + " " + ty + '" stroke="#555" stroke-width="1"/><path d="M' + x + " " + (y - 22) + " l16 22 l-16 22 l-16 -22 z" + '" fill="' + col(c) + '" stroke="#333"/>'; }
  function bench(x, y) { return '<path d="M' + (x - 40) + " " + (y - 26) + " h80 M" + (x - 40) + " " + (y - 44) + " h80 M" + (x - 34) + " " + (y - 26) + " v26 M" + (x + 34) + " " + (y - 26) + ' v26" stroke="#8d6e63" stroke-width="6"/>'; }
  function ball(x, y, r, c) { return '<circle cx="' + x + '" cy="' + (y - r) + '" r="' + r + '" fill="' + col(c) + '" stroke="#333"/>'; }
  function boat(x, y, c) { return '<path d="M' + (x - 26) + " " + y + " h52 l-10 12 h-32 z" + '" fill="' + col(c) + '"/><path d="M' + x + " " + y + ' v-36" stroke="#333" stroke-width="2"/><path d="M' + (x + 2) + " " + (y - 34) + " l22 30 h-22 z" + '" fill="#fff"/>'; }
  function beachUmb(x, y, c) { return '<path d="M' + x + " " + y + ' v-80" stroke="#555" stroke-width="3"/><path d="M' + (x - 45) + " " + (y - 75) + " q45 -40 90 0 z" + '" fill="' + col(c) + '"/>'; }
  function castle(x, y, big) {
    var w = big ? 70 : 36, h = big ? 50 : 26;
    return '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="#d7a75f"/><rect x="' + (x - w / 2) + '" y="' + (y - h - 10) + '" width="' + (w / 4) + '" height="10" fill="#d7a75f"/><rect x="' + (x + w / 4) + '" y="' + (y - h - 10) + '" width="' + (w / 4) + '" height="10" fill="#d7a75f"/>';
  }
  function rock(x, y) { return '<path d="M' + (x - 30) + " " + y + " q8 -34 30 -34 q24 0 30 34 z" + '" fill="#9e9e9e"/>'; }
  function bucket(x, y, c) { return '<path d="M' + (x - 13) + " " + (y - 24) + " h26 l-4 24 h-18 z" + '" fill="' + col(c) + '"/><path d="M' + (x - 13) + " " + (y - 24) + " q13 -16 26 0" + '" stroke="#333" fill="none"/>'; }
  function crab(x, y) { return '<g fill="#e53935"><ellipse cx="' + x + '" cy="' + (y - 7) + '" rx="12" ry="7"/><circle cx="' + (x - 15) + '" cy="' + (y - 14) + '" r="4"/><circle cx="' + (x + 15) + '" cy="' + (y - 14) + '" r="4"/></g><path d="M' + (x - 8) + " " + (y - 3) + " l-6 4 M" + (x + 8) + " " + (y - 3) + ' l6 4" stroke="#e53935" stroke-width="2"/>'; }
  function books(x, y, n) {
    var cs = ["#e53935", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa", "#fdd835", "#f06292"], s = '<rect x="' + (x - 60) + '" y="' + y + '" width="120" height="6" fill="#795548"/>';
    for (var i = 0; i < n; i++) s += '<rect x="' + (x - 54 + i * 16) + '" y="' + (y - 30) + '" width="12" height="30" fill="' + cs[i % cs.length] + '"/>';
    return s;
  }
  function sofa(x, y, c) { c = col(c); return '<rect x="' + (x - 75) + '" y="' + (y - 60) + '" width="150" height="34" rx="8" fill="' + c + '"/><rect x="' + (x - 85) + '" y="' + (y - 34) + '" width="170" height="26" rx="8" fill="' + c + '" stroke="#0003"/><path d="M' + (x - 75) + " " + (y - 8) + " v8 M" + (x + 75) + " " + (y - 8) + ' v8" stroke="#5d4037" stroke-width="5"/>'; }
  function lamp(x, y, tall) { var h = tall ? 120 : 60; return '<path d="M' + x + " " + y + " v-" + h + '" stroke="#555" stroke-width="4"/><path d="M' + (x - 9) + " " + y + ' h18" stroke="#555" stroke-width="4"/><path d="M' + (x - 18) + " " + (y - h) + " h36 l-8 -24 h-20 z" + '" fill="#ffe082" stroke="#555"/>'; }
  function plant(x, y) { return '<path d="M' + (x - 12) + " " + (y - 20) + " h24 l-4 20 h-16 z" + '" fill="#e64a19"/><path d="M' + x + " " + (y - 20) + " q-18 -20 -10 -36 M" + x + " " + (y - 20) + " q0 -26 2 -40 M" + x + " " + (y - 20) + ' q16 -18 12 -34" stroke="#2e7d32" stroke-width="5" fill="none"/>'; }
  function frame(x, y) { return '<rect x="' + x + '" y="' + y + '" width="60" height="44" fill="#fff" stroke="#8d6e63" stroke-width="5"/><path d="M' + (x + 4) + " " + (y + 40) + " l18 -24 l14 16 l8 -8 l12 16 z" + '" fill="#66bb6a"/>'; }
  function car(x, y, c) { c = col(c); return '<rect x="' + (x - 55) + '" y="' + (y - 34) + '" width="110" height="24" rx="6" fill="' + c + '"/><path d="M' + (x - 30) + " " + (y - 34) + " l10 -20 h42 l12 20 z" + '" fill="' + c + '"/><path d="M' + (x - 22) + " " + (y - 36) + " l7 -14 h14 v14 z M" + (x + 4) + " " + (y - 36) + " v-14 h14 l8 14 z" + '" fill="#e3f2fd"/><circle cx="' + (x - 30) + '" cy="' + (y - 8) + '" r="10" fill="#222"/><circle cx="' + (x + 30) + '" cy="' + (y - 8) + '" r="10" fill="#222"/>'; }
  function shop(x, y) { return '<rect x="' + x + '" y="' + (y - 110) + '" width="150" height="110" fill="#ffccbc"/><rect x="' + x + '" y="' + (y - 120) + '" width="150" height="18" fill="#1e88e5"/><text x="' + (x + 75) + '" y="' + (y - 106) + '" font-size="13" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">TOY SHOP</text><rect x="' + (x + 14) + '" y="' + (y - 80) + '" width="60" height="45" fill="#e3f2fd" stroke="#795548" stroke-width="3"/><rect x="' + (x + 92) + '" y="' + (y - 70) + '" width="40" height="70" fill="#795548"/>'; }
  function busStop(x, y) { return '<path d="M' + x + " " + y + ' v-90" stroke="#555" stroke-width="4"/><rect x="' + (x - 16) + '" y="' + (y - 110) + '" width="32" height="22" rx="4" fill="#43a047"/><text x="' + x + '" y="' + (y - 94) + '" font-size="12" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">BUS</text>'; }
  function rain() { var s = ""; for (var i = 0; i < 40; i++) { var x = (i * 47) % 400, y = (i * 29) % 170; s += '<path d="M' + x + " " + y + " l-4 12" + '" stroke="#5c8fd6" stroke-width="2"/>'; } return s + '<g opacity=".9">' + cloud(60, 30) + cloud(200, 25) + cloud(330, 32) + "</g>"; }

  /* ---------- Part 1 scenes ---------- */
  var DRAW = {
    party: function (v) {
      return svg(BG.room + win(290, 28) + clock(170, 55, v.clock) + table(205, 165, 150) + cake(205, 165, v.cakeBig, 4) + chair(300, 195) +
        (v.cat === "chair" ? cat(292, 195) : cat(200, 232)) +
        balloons(72, 168, v.balloons, "yellow") + person(60, 250, { girl: true, dress: v.dress, handUp: true }) +
        person(372, 250, { top: "orange", bottom: "blue", glasses: v.glasses, s: 0.95 }));
    },
    park: function (v) {
      var cl = cloud(150, 40); if (v.clouds === 3) cl += cloud(230, 55) + cloud(60, 35);
      return svg(BG.park + sun(360, 38) + cl + tree(70, 215, true, v.birds) + kite(300, 60, v.kite, 318, 165) + bench(175, 232) +
        (v.ball === "on" ? ball(160, 188, 11, "red") : ball(175, 232, 11, "red")) +
        dog(245, 240, "brown", v.dogBig ? 1.35 : 0.75) + person(310, 245, { top: "green", bottom: "black", hat: v.hat ? "red" : null, handUp: true }));
    },
    beach: function (v) {
      var sky = v.clouds ? cloud(110, 40) + cloud(250, 30) : "";
      var bt = boat(300, 150, "red"); if (v.boats === 2) bt += boat(190, 140, "blue");
      return svg(BG.beach + sun(360, 40) + sky + bt + beachUmb(70, 245, v.umb) + castle(200, 245, v.castleBig) +
        rock(330, 240) + bucket(265, 245, "blue") + (v.crab === "rock" ? crab(330, 207) : crab(292, 245)) +
        person(130, 250, { girl: true, dress: "yellow", sun: v.sun }));
    },
    living: function (v) {
      return svg(BG.room + frame(60, 30) + books(300, 80, v.books) + lamp(30, 245, v.lampTall) + sofa(165, 240, v.sofa) +
        (v.pet === "cat" ? cat(140, 206, "grey") : dog(140, 206, "brown", 0.9)) +
        (v.plant === "table" ? table(340, 200, 70) + plant(340, 200) : table(340, 200, 70) + plant(262, 245)) +
        person(205, 245, { top: "purple", bottom: "black", beard: v.beard }));
    },
    street: function (v) {
      var ppl = person(285, 190, { top: "red", s: 0.6 }) + person(310, 190, { girl: true, dress: "green", s: 0.6 });
      if (v.people === 4) ppl += person(335, 190, { top: "blue", s: 0.6 }) + person(355, 190, { girl: true, dress: "pink", s: 0.6 });
      var dg = v.dog === "car" ? '<circle cx="132" cy="196" r="7" fill="#8d6e63"/><circle cx="135" cy="195" r="1.3"/>' : dog(242, 190, "brown", 0.6);
      return svg(BG.street + (v.rain ? rain() : sun(350, 35) + cloud(150, 40)) + shop(20, 160) + tree(220, 160, v.treeTall) + busStop(265, 190) + ppl +
        car(130, 240, v.car) + dg + person(185, 190, { girl: true, dress: "orange", s: 0.6, hold: v.hold, holdC: v.hold === "umbrella" ? "purple" : "brown" }));
    }
  };
  var NOT = ["not", "n't", "no", "isn't", "hasn't", "doesn't", "aren't", "without", "nothing", "don't", "haven't"];
  var S1 = {
    o1: { title: "The birthday party", kind: "party",
      c: { clock: "square", balloons: 5, cat: "chair", cakeBig: false, dress: "green", glasses: false },
      e: { clock: "round", balloons: 3, cat: "table", cakeBig: true, dress: "red", glasses: true },
      ex: ["In my picture, the clock is round.", "In my picture, the clock is square."],
      d: [["In my picture, there are three balloons.", "In my picture, there are five balloons.", [["five", "5"]]],
          ["In my picture, the cat is under the table.", "In my picture, the cat is on the chair.", [["chair"]]],
          ["In my picture, the cake is very big.", "In my picture, the cake is small.", [["small", "little"]]],
          ["In my picture, the girl is wearing a red dress.", "In my picture, the girl is wearing a green dress.", [["green"]]],
          ["In my picture, the boy has got glasses.", "In my picture, the boy hasn't got glasses.", [NOT]]] },
    o2: { title: "In the park", kind: "park",
      c: { birds: 2, kite: "blue", ball: "under", dogBig: true, clouds: 3, hat: false },
      e: { birds: 4, kite: "orange", ball: "on", dogBig: false, clouds: 1, hat: true },
      ex: ["In my picture, there are four birds in the tree.", "In my picture, there are two birds in the tree."],
      d: [["In my picture, the kite is orange.", "In my picture, the kite is blue.", [["blue"]]],
          ["In my picture, the ball is on the bench.", "In my picture, the ball is under the bench.", [["under", "below"]]],
          ["In my picture, the dog is small.", "In my picture, the dog is big.", [["big", "large"]]],
          ["In my picture, there is one cloud in the sky.", "In my picture, there are three clouds in the sky.", [["three", "3"]]],
          ["In my picture, the boy is wearing a hat.", "In my picture, the boy isn't wearing a hat.", [NOT]]] },
    o3: { title: "At the beach", kind: "beach",
      c: { boats: 2, umb: "purple", castleBig: false, crab: "bucket", sun: true, clouds: true },
      e: { boats: 1, umb: "pink", castleBig: true, crab: "rock", sun: false, clouds: false },
      ex: ["In my picture, there is one boat on the sea.", "In my picture, there are two boats on the sea."],
      d: [["In my picture, the umbrella is pink.", "In my picture, the umbrella is purple.", [["purple"]]],
          ["In my picture, the sandcastle is big.", "In my picture, the sandcastle is small.", [["small", "little"]]],
          ["In my picture, the crab is on the rock.", "In my picture, the crab is next to the bucket.", [["bucket", "next to", "near"]]],
          ["In my picture, the girl isn't wearing sunglasses.", "In my picture, the girl is wearing sunglasses.", [["is wearing", "has got", "wear", "she's", "has"]]],
          ["In my picture, there aren't any clouds.", "In my picture, there are two clouds.", [["two", "2", "some"]]]] },
    o4: { title: "In the living room", kind: "living",
      c: { books: 3, sofa: "red", pet: "dog", lampTall: false, plant: "table", beard: false },
      e: { books: 6, sofa: "blue", pet: "cat", lampTall: true, plant: "sofa", beard: true },
      ex: ["In my picture, there are six books on the shelf.", "In my picture, there are three books on the shelf."],
      d: [["In my picture, the sofa is blue.", "In my picture, the sofa is red.", [["red"]]],
          ["In my picture, there is a cat on the sofa.", "In my picture, there is a dog on the sofa.", [["dog"]]],
          ["In my picture, the lamp is tall.", "In my picture, the lamp is short.", [["short", "small", "little"]]],
          ["In my picture, the plant is next to the sofa.", "In my picture, the plant is on the table.", [["table"]]],
          ["In my picture, the man has got a beard.", "In my picture, the man hasn't got a beard.", [NOT]]] },
    o5: { title: "In the street", kind: "street",
      c: { rain: false, car: "purple", people: 4, treeTall: false, hold: "bag", dog: "car" },
      e: { rain: true, car: "grey", people: 2, treeTall: true, hold: "umbrella", dog: "street" },
      ex: ["In my picture, it's raining.", "In my picture, it's sunny."],
      d: [["In my picture, the car is grey.", "In my picture, the car is purple.", [["purple"]]],
          ["In my picture, there are two people at the bus stop.", "In my picture, there are four people at the bus stop.", [["four", "4"]]],
          ["In my picture, the tree is very tall.", "In my picture, the tree is short.", [["short", "small", "little"]]],
          ["In my picture, the woman is carrying an umbrella.", "In my picture, the woman is carrying a bag.", [["bag"]]],
          ["In my picture, the dog is in the street.", "In my picture, the dog is in the car.", [["car"]]]] }
  };
  /* picture-book style set made with Canva AI (examiner = original, child = edited copy) */
  S1.o6 = { title: "The picnic", pics: { e: "sp-picnic-e", c: "sp-picnic-c" },
    ex: ["In my picture, the kite is blue.", "In my picture, the kite is orange."],
    d: [["In my picture, the dog is white.", "In my picture, the dog is black.", [["black"]]],
        ["In my picture, there are some apples on the blanket.", "In my picture, there aren't any apples on the blanket.", [NOT]],
        ["In my picture, the girl is wearing a pink hat.", "In my picture, the girl isn't wearing a hat.", [NOT]],
        ["In my picture, one bird is yellow and one bird is blue.", "In my picture, both birds are blue.", [["both", "two blue", "are blue", "all blue"]]],
        ["In my picture, there is a duck on the pond.", "In my picture, there isn't a duck on the pond.", [NOT]]] };
  /* picture-book style versions of o1–o5 (replace the earlier SVG drawings) */
  S1.o1 = { title: "The birthday party", pics: { e: "sp-party-e", c: "sp-party-c" },
    ex: ["In my picture, the clock is round.", "In my picture, the clock is square."],
    d: [["In my picture, the balloons are yellow.", "In my picture, the balloons are green.", [["green"]]],
        ["In my picture, the girl is wearing a red dress.", "In my picture, the girl is wearing a purple dress.", [["purple"]]],
        ["In my picture, the boy has got glasses.", "In my picture, the boy hasn't got glasses.", [NOT]],
        ["In my picture, the cat under the table is orange.", "In my picture, the cat under the table is white.", [["white"]]],
        ["In my picture, the boy's present is blue.", "In my picture, the boy's present is red.", [["red"]]]] };
  S1.o2 = { title: "In the classroom", pics: { e: "sp-class-e", c: "sp-class-c" },
    ex: ["In my picture, the teacher is wearing a green jacket.", "In my picture, the teacher is wearing a red jacket."],
    d: [["In my picture, the teacher is wearing glasses.", "In my picture, the teacher isn't wearing glasses.", [NOT]],
        ["In my picture, there is a globe on the teacher's desk.", "In my picture, there isn't a globe on the teacher's desk.", [NOT]],
        ["In my picture, the boy's school bag is red.", "In my picture, the boy's school bag is blue.", [["blue"]]],
        ["In my picture, it's sunny outside.", "In my picture, it's raining outside.", [["rain", "raining", "rainy", "cloudy", "grey", "gray"]]],
        ["In my picture, the girl's pencil case is yellow.", "In my picture, the girl's pencil case is pink.", [["pink"]]]] };
  S1.o3 = { title: "At the beach", pics: { e: "sp-beach-e", c: "sp-beach-c" },
    ex: ["In my picture, the umbrella is pink.", "In my picture, the umbrella is purple."],
    d: [["In my picture, the girl is wearing a hat.", "In my picture, the girl isn't wearing a hat.", [NOT]],
        ["In my picture, the bucket is blue.", "In my picture, the bucket is green.", [["green"]]],
        ["In my picture, there is a boat on the sea.", "In my picture, there isn't a boat on the sea.", [NOT]],
        ["In my picture, there aren't any clouds in the sky.", "In my picture, there are two clouds in the sky.", [["two", "2", "some"]]],
        ["In my picture, there is a crab on the rock.", "In my picture, there isn't a crab on the rock.", [NOT]]] };
  S1.o4 = { title: "In the living room", pics: { e: "sp-living-e", c: "sp-living-c" },
    ex: ["In my picture, the sofa is blue.", "In my picture, the sofa is red."],
    d: [["In my picture, there is a cat on the sofa.", "In my picture, there is a dog on the sofa.", [["dog"]]],
        ["In my picture, there is a lamp next to the sofa.", "In my picture, there isn't a lamp.", [NOT]],
        ["In my picture, there is a plant next to the sofa.", "In my picture, there isn't a plant.", [NOT]],
        ["In my picture, the man has got a beard.", "In my picture, the man hasn't got a beard.", [NOT]],
        ["In my picture, the man is wearing a purple jumper.", "In my picture, the man is wearing a green jumper.", [["green"]]]] };
  S1.o5 = { title: "In the street", pics: { e: "sp-street-e", c: "sp-street-c" },
    ex: ["In my picture, the car is grey.", "In my picture, the car is purple."],
    d: [["In my picture, the girl's umbrella is purple.", "In my picture, the girl's umbrella is red.", [["red"]]],
        ["In my picture, the girl is wearing an orange coat.", "In my picture, the girl is wearing a green coat.", [["green"]]],
        ["In my picture, there is a dog next to the girl.", "In my picture, there isn't a dog.", [NOT]],
        ["In my picture, there are two people at the bus stop.", "In my picture, there is one person at the bus stop.", [["one", "1", "only"]]],
        ["In my picture, the man at the bus stop is wearing a hat.", "In my picture, the man at the bus stop isn't wearing a hat.", [NOT]]] };
  /* ---------- Part 2 information exchange ---------- */
  var S2 = {
    o1: { title: "Best friends", art: "sp-o1-card", card: "Katy's best friend", cues: "Paul's best friend",
      info: [["Name", "Emma"], ["Age", "11"], ["Lives", "in a flat near the park"], ["Likes", "playing volleyball"], ["Pet", "a rabbit"]],
      mine: [["What's the name of Katy's best friend?", "Her name is Emma.", [["emma"]]],
             ["How old is she?", "She's eleven.", [["eleven", "11"]]],
             ["Where does she live?", "She lives in a flat near the park.", [["flat", "park"]]],
             ["What does she like doing?", "She likes playing volleyball.", [["volleyball"]]],
             ["Has she got a pet?", "Yes, she has. She's got a rabbit.", [["rabbit"]]]],
      yours: [["name / ?", "What's the name of Paul's best friend?", [["what"], ["name"]], "His name is Jack."],
              ["how old / ?", "How old is he?", [["how old"]], "He's twelve."],
              ["where / live?", "Where does he live?", [["where"], ["live"]], "He lives in a house in the village."],
              ["like doing / ?", "What does he like doing?", [["what"], ["like"]], "He likes swimming."],
              ["pet / ?", "Has he got a pet?", [["pet"]], "Yes, he has. He's got a parrot."]] },
    o2: { title: "Holidays", card: "Sarah's holiday", cues: "Tom's holiday",
      info: [["Where", "the mountains"], ["How", "by train"], ["Who with", "her grandparents"], ["Weather", "cold and snowy"], ["Did what", "went skiing"]],
      mine: [["Where did Sarah go on holiday?", "She went to the mountains.", [["mountain"]]],
             ["How did she get there?", "By train.", [["train"]]],
             ["Who did she go with?", "She went with her grandparents.", [["grandparent", "grandmother", "grandfather", "grandma", "grandpa"]]],
             ["What was the weather like?", "It was cold and snowy.", [["cold", "snow", "snowy"]]],
             ["What did she do there?", "She went skiing.", [["ski", "skiing"]]]],
      yours: [["where / go?", "Where did Tom go on holiday?", [["where"], ["go", "went"]], "He went to the beach."],
              ["how / get there?", "How did he get there?", [["how"]], "By plane."],
              ["who / go with?", "Who did he go with?", [["who"]], "He went with his cousins."],
              ["weather / hot or cold?", "Was the weather hot or cold?", [["hot"], ["cold"]], "It was very hot."],
              ["what / do there?", "What did he do there?", [["what"], ["do", "did"]], "He went sailing."]] },
    o3: { title: "School", card: "Helen's school", cues: "Michael's school",
      info: [["Name", "Hill School"], ["Students", "300"], ["Teacher", "Mr. Brown"], ["Best subject", "science"], ["Gets there", "on foot"]],
      mine: [["What's the name of Helen's school?", "It's Hill School.", [["hill"]]],
             ["How many students are there?", "There are three hundred students.", [["three hundred", "300"]]],
             ["What's her teacher's name?", "Mr. Brown.", [["brown"]]],
             ["What's her favourite subject?", "Her favourite subject is science.", [["science"]]],
             ["How does she get to school?", "She walks to school.", [["walk", "foot"]]]],
      yours: [["name / school?", "What's the name of Michael's school?", [["what"], ["name"], ["school"]], "It's called River School."],
              ["how many / students?", "How many students are there?", [["how many"], ["student"]], "There are five hundred students."],
              ["teacher's name?", "What's his teacher's name?", [["what"], ["teacher"]], "Mrs. Green."],
              ["favourite subject?", "What's his favourite subject?", [["what"], ["favourite subject", "subject"]], "Geography."],
              ["bus or bike?", "Does he go to school by bus or by bike?", [["bus"], ["bike", "bicycle"]], "By bike."]] },
    o4: { title: "A favourite café", card: "Robert's favourite café", cues: "Lucy's favourite restaurant",
      info: [["Name", "The Blue Cup"], ["Food", "pancakes"], ["Where", "on River Street"], ["Opens", "8 o'clock"], ["Price", "cheap"]],
      mine: [["What's the name of Robert's favourite café?", "It's called The Blue Cup.", [["blue cup"]]],
             ["What food does he like there?", "He likes pancakes.", [["pancake"]]],
             ["Where is it?", "It's on River Street.", [["river street", "river"]]],
             ["What time does it open?", "It opens at eight o'clock.", [["eight", "8"]]],
             ["Is it cheap or expensive?", "It's cheap.", [["cheap"]]]],
      yours: [["name / ?", "What's the name of Lucy's favourite restaurant?", [["what"], ["name"]], "It's called The Black Cat."],
              ["food / ?", "What food does she like there?", [["what"], ["food", "eat"]], "She likes pasta."],
              ["where / ?", "Where is it?", [["where"]], "It's on North Street."],
              ["what time / open?", "What time does it open?", [["what time", "when"], ["open"]], "At twelve o'clock."],
              ["cheap or expensive?", "Is it cheap or expensive?", [["cheap"], ["expensive"]], "It's expensive."]] },
    o5: { title: "Birthday party", card: "David's birthday party", cues: "Anna's birthday party",
      info: [["When", "Saturday"], ["Where", "at the sports centre"], ["Friends", "10"], ["Present", "a new bike"], ["Cake", "chocolate"]],
      mine: [["When was David's birthday party?", "It was on Saturday.", [["saturday"]]],
             ["Where was the party?", "At the sports centre.", [["sport"]]],
             ["How many friends came?", "Ten friends came.", [["ten", "10"]]],
             ["What present did he get?", "He got a new bike.", [["bike", "bicycle"]]],
             ["Was the cake chocolate or strawberry?", "It was chocolate.", [["chocolate"]]]],
      yours: [["when / party?", "When was Anna's birthday party?", [["when"], ["party"]], "It was on Sunday."],
              ["where / ?", "Where was the party?", [["where"]], "At her house."],
              ["how many / friends?", "How many friends came?", [["how many"], ["friend"]], "Eight friends came."],
              ["present / ?", "What present did she get?", [["what"], ["present"]], "She got a camera."],
              ["cake / chocolate or strawberry?", "Was the cake chocolate or strawberry?", [["chocolate"], ["strawberry"]], "It was strawberry."]] }
  };

  /* ---------- Ahead with Flyers, Skills Practice 1–5 (book pictures + examiner script) ---------- */
  var BOOK1 = {
    "1": { ex: ["In my picture, there are three cakes on the shelf.", "In my picture, there is bread on the shelf."],
      d: [["In my picture, the boy is wearing a cap.", "In my picture, the boy isn't wearing a cap.", [NOT]],
          ["In my picture, the woman has got long hair.", "In my picture, the woman has got short hair.", [["short"]]],
          ["In my picture, there are grapes on the top shelf.", "In my picture, there aren't any grapes on the top shelf.", [NOT]],
          ["In my picture, the boy is carrying a rucksack.", "In my picture, the boy isn't carrying a rucksack.", [NOT]],
          ["In my picture, the woman isn't wearing a coat.", "In my picture, the woman is wearing a brown coat.", [["brown", "is wearing", "she's wearing", "has got", "has a"]]]] },
    "2": { ex: ["In my picture, there are three people eating at the table.", "In my picture, there are four people eating at the table."],
      d: [["In my picture, the woman is wearing glasses.", "In my picture, the woman isn't wearing glasses.", [NOT]],
          ["In my picture, the man has got a beard.", "In my picture, the man has got a moustache.", [["moustache", "mustache"]]],
          ["In my picture, the little girl has got short curly hair.", "In my picture, the little girl has got long straight hair.", [["long", "straight"]]],
          ["In my picture, the man on the right has got a bottle, a bowl, a cup, a knife, a spoon and a fork.", "In my picture, the man on the right has got a bottle, a bowl and a cup.", [NOT.concat(["only", "just", "bowl and a cup", "bowl and cup"])]],
          ["In my picture, the tablecloth is white.", "In my picture, the tablecloth is purple.", [["purple", "lilac", "blue", "pink"]]]] },
    "3": { ex: ["In my picture, there are three fish.", "In my picture, there are four fish."],
      d: [["In my picture, the whale is blue.", "In my picture, the whale is grey.", [["grey", "gray", "silver"]]],
          ["In my picture, there's treasure in the chest.", "In my picture, there isn't any treasure in the chest.", [NOT.concat(["empty"])]],
          ["In my picture, there is a ship.", "In my picture, there is a boat.", [["boat"]]],
          ["In my picture, there are six shells.", "In my picture, there are two shells.", [["two", "2"]]],
          ["In my picture, there is a dolphin.", "In my picture, there isn't a dolphin.", [NOT]]] },
    "4": { ex: ["In my picture, the woman is holding two cups of tea.", "In my picture, the woman is holding two glasses of lemonade."],
      d: [["In my picture, the woman isn't wearing glasses.", "In my picture, the woman is wearing glasses.", [["is wearing", "she's wearing", "has got", "has glasses", "wears"]]],
          ["In my picture, there isn't any water in the pool.", "In my picture, there is water in the pool.", [["is water", "there's water", "has water", "some water", "full of water", "is some water"]]],
          ["In my picture, the boy is wearing a blue T-shirt.", "In my picture, the boy is wearing a swimsuit.", [["swimsuit", "bathing", "swimming", "swim", "no t-shirt", "not wearing", "isn't wearing"]]],
          ["In my picture, the bird is on the plant.", "In my picture, the bird is flying over the plant.", [["fly", "flying"]]],
          ["In my picture, the cat is sleeping in front of the plant.", "In my picture, the cat is on the plant pot. It isn't sleeping.", [["on the", "pot", "under", "standing", "walking", "not sleeping", "isn't sleeping"]]]] },
    "5": { ex: ["In my picture, there is a nurse near the woman on the bed.", "In my picture, there is a doctor near the woman on the bed."],
      d: [["In my picture, the woman has got a stomachache.", "In my picture, the woman has got a headache.", [["headache", "head"]]],
          ["In my picture, the girl has got an earache.", "In my picture, the girl has got a temperature.", [["temperature", "fever"]]],
          ["In my picture, the doctor is standing next to the girl.", "In my picture, the doctor is standing next to the woman.", [["woman", "lady", "mother", "mum"]]],
          ["In my picture, there are flowers on the table.", "In my picture, there are two magazines on the table.", [["magazine", "book"]]],
          ["In my picture, the woman behind the girl isn't carrying a bag.", "In my picture, the woman behind the girl is carrying a yellow bag.", [["bag", "yellow"]]]] }
  };
  Object.keys(BOOK1).forEach(function (t) { var b = BOOK1[t]; b.title = "Test " + t; b.book = t; S1[t] = b; });
  var BOOK2 = {
    "1": { card: "Richard's suitcase", cues: "Michael's suitcase",
      mine: [["What is Richard's family name?", "His family name is Castle.", [["castle"]]],
             ["Where is Richard's suitcase?", "It's on the bed.", [["bed"]]],
             ["How many shoes are in the suitcase?", "There are two shoes.", [["two", "2"]]],
             ["How many T-shirts are in the suitcase?", "There is one T-shirt.", [["one", "1"]]],
             ["What toy is in the suitcase?", "A ball.", [["ball"]]]],
      yours: [["Michael's family name?", "What is Michael's family name?", [["what"], ["name"]], "Right."],
              ["Where?", "Where is Michael's suitcase?", [["where"], ["suitcase"]], "On the floor."],
              ["How many shoes?", "How many shoes are in the suitcase?", [["how many"], ["shoe"]], "Four."],
              ["How many T-shirts?", "How many T-shirts are in the suitcase?", [["how many"], ["shirt", "t-shirt"]], "Five."],
              ["Toys?", "What toys are in the suitcase?", [["what", "are there", "is there", "any"], ["toy"]], "A motorcycle."]] },
    "2": { card: "Richard's dog", cues: "Harry's dog",
      mine: [["What is the dog's name?", "His name is Fred.", [["fred"]]],
             ["How old is he?", "He's ten.", [["ten", "10"]]],
             ["What colour is he?", "He's white.", [["white"]]],
             ["What is he doing?", "He's sleeping.", [["sleep"]]],
             ["Where is he?", "He's in Richard's parents' bedroom.", [["bedroom", "room", "parent"]]]],
      yours: [["Dog's name?", "What is the dog's name?", [["what"], ["name"]], "Socks."],
              ["How old?", "How old is he?", [["how old"]], "Five."],
              ["What colour?", "What colour is he?", [["what colour", "what color"]], "Brown and white."],
              ["What is he doing?", "What is he doing?", [["what"], ["doing"]], "Playing ball."],
              ["Where?", "Where is he?", [["where"]], "In the garden."]] },
    "3": { card: "Mr. Black's house", cues: "Mr. Grey's house",
      mine: [["What is the man's name?", "Mr. Black.", [["black"]]],
             ["Where is his house?", "It's on Apple Street.", [["apple"]]],
             ["Is it cheap or expensive?", "It's expensive.", [["expensive"]]],
             ["Is it big or is it small?", "It's big.", [["big"]]],
             ["Is it old or is it new?", "It's new.", [["new"]]]],
      yours: [["The man's name?", "What is the man's name?", [["what"], ["name"]], "Mr. Grey."],
              ["Where / the house?", "Where is his house?", [["where"], ["house"]], "Green Street."],
              ["Expensive / cheap?", "Is it cheap or expensive?", [["cheap"], ["expensive"]], "Cheap."],
              ["Big / small?", "Is it big or small?", [["big"], ["small"]], "Small."],
              ["Old / new?", "Is it old or new?", [["old"], ["new"]], "Old."]] },
    "4": { card: "Helen's mother", cues: "Daisy's mother",
      mine: [["How old is Helen's mother?", "She's thirty-one.", [["thirty one", "thirty-one", "31"]]],
             ["What is her job?", "She's a pilot.", [["pilot"]]],
             ["Where does she work?", "She works at the airport.", [["airport"]]],
             ["What time does she come home after work?", "At seven o'clock.", [["seven", "7"]]],
             ["What is her favourite food?", "Bread and jam.", [["bread", "jam"]]]],
      yours: [["Age?", "How old is Daisy's mother?", [["how old"]], "Twenty-nine."],
              ["Job?", "What is her job?", [["what"], ["job", "do"]], "She's an actress."],
              ["Where / work?", "Where does she work?", [["where"], ["work"]], "At the theatre."],
              ["Time / home?", "What time does she come home after work?", [["what time", "when"], ["home"]], "At half past five."],
              ["Favourite food?", "What is her favourite food?", [["what"], ["favourite food", "food"]], "Pizza."]] },
    "5": { card: "Sarah's school", cues: "Richard's school",
      mine: [["Where is Sarah's school?", "It's in the countryside.", [["countryside", "country"]]],
             ["How many classrooms does the school have?", "Six.", [["six", "6"]]],
             ["How many students are there in the school?", "Fifty-seven.", [["fifty seven", "fifty-seven", "57"]]],
             ["Does the school have a big playground?", "Yes, it's big.", [["yes", "big"]]],
             ["What clubs does the school have?", "Art.", [["art"]]]],
      yours: [["Where?", "Where is Richard's school?", [["where"], ["school"]], "In the city."],
              ["How many classrooms?", "How many classrooms does the school have?", [["how many"], ["classroom"]], "Twelve."],
              ["How many students?", "How many students are there in the school?", [["how many"], ["student"]], "One hundred."],
              ["Playground?", "Does the school have a big playground?", [["playground"]], "No. It's small."],
              ["Clubs?", "What clubs does the school have?", [["what"], ["club"]], "Art and science."]] }
  };
  Object.keys(BOOK2).forEach(function (t) { var b = BOOK2[t]; b.title = "Test " + t; b.pic = "t" + t + "-s2"; S2[t] = b; });
  function draw(set, who) {
    if (set.pics) return '<img class="fl-img" loading="lazy" src="img/' + set.pics[who === "c" ? "c" : "e"] + '.jpg" alt="">';
    if (set.book) return '<img class="fl-img" loading="lazy" src="img/t' + set.book + "-s1" + (who === "c" ? "c" : "e") + '.jpg" alt="">';
    return DRAW[set.kind](set[who]);
  }
  function card(rows, title, art) {
    return (art ? '<img class="fl-img" loading="lazy" src="img/' + art + '.jpg" alt="">' : "") + '<div class="sp-card"><div class="sp-card-h">📇 ' + title + "</div>" + rows.map(function (r) {
      return "<div><b>" + r[0] + "</b><span>" + r[1] + "</span></div>";
    }).join("") + "</div>";
  }
  function cueCard(rows, title, art) {
    return (art ? '<img class="fl-img" loading="lazy" src="img/' + art + '.jpg" alt="">' : "") + '<div class="sp-card sp-cue"><div class="sp-card-h">❓ Ask about ' + title + "</div>" + rows.map(function (r, i) {
      return "<div><b>" + (i + 1) + "</b><span>" + r[0] + "</span></div>";
    }).join("") + "</div>";
  }
  window.SPK = { S1: S1, S2: S2, draw: draw, card: card, cueCard: cueCard,
    css: ".sp-pic{display:block;width:100%;max-width:640px;margin:8px auto;border-radius:10px;border:1px solid #cbd5e1;background:#fff}" +
      ".sp-card{max-width:520px;margin:8px auto;border:2px solid #1e88e5;border-radius:12px;background:#fff;overflow:hidden;font-size:1.05rem}" +
      ".sp-cue{border-color:#fb8c00}.sp-card-h{background:#e3f2fd;padding:8px 12px;font-weight:bold}.sp-cue .sp-card-h{background:#fff3e0}" +
      ".sp-card div:not(.sp-card-h){display:flex;gap:12px;padding:7px 12px;border-top:1px solid #eee}.sp-card b{min-width:90px;color:#455a64}" +
      ".sp-say{background:#f1f8e9;border:1px solid #aed581;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:1.05rem}" +
      ".sp-say .sp-hidden{filter:blur(6px);cursor:pointer}" };
})();
