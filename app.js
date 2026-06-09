/* ============================================================================
 * Hyvä Certified — Professional Developer Trainer  (engine)
 * Vanilla JS, no build step. Reads window.HYVA.topics (registered by data/*).
 * Progress persists to localStorage. Opens by double-clicking index.html.
 * ==========================================================================*/
(function () {
"use strict";

/* ---------------------------------------------------------------- helpers */
var $ = function (sel, root) { return (root || document).querySelector(sel); };
var esc = function (s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
};
var clamp = function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); };
var today = function () { return Math.floor(Date.now() / 86400000); };
var pct = function (n) { return Math.round(n * 100); };
function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function toast(msg) {
  var t = document.createElement("div");
  t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
  setTimeout(function () { t.style.opacity = "0"; t.style.transition = ".4s"; }, 1400);
  setTimeout(function () { t.remove(); }, 1850);
}
function copyText(text, btn) {
  var done = function () { if (btn) { var o = btn.textContent; btn.textContent = "copied ✓"; setTimeout(function(){btn.textContent=o;}, 1200); } };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function(){ fallback(); });
  } else { fallback(); }
  function fallback() {
    var ta = document.createElement("textarea"); ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta);
    ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove();
  }
}

/* -------------------------------------------------------- syntax highlight */
var KEYWORDS = {
  php: "abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while yield true false null self parent void int string bool float",
  js: "abstract arguments await async break case catch class const continue debugger default delete do else export extends finally for from function if implements import in instanceof let new of return static super switch this throw try typeof var void while with yield true false null undefined get set",
  css: "important inherit initial unset var calc",
  json: "true false null"
};
function hlSpan(cls, raw) { return '<span class="' + cls + '">' + esc(raw) + "</span>"; }
// Single-pass tokenizer: classify each token from the RAW source and escape per-token,
// so we never re-scan (and corrupt) markup we already injected.
function tokenizeGeneric(code, lang) {
  var kw = KEYWORDS[lang] ? new Set(KEYWORDS[lang].trim().split(/\s+/)) : new Set();
  var commentSrc;
  if (lang === "bash") commentSrc = "#[^\\n]*";
  else if (lang === "css" || lang === "json") commentSrc = "\\/\\*[\\s\\S]*?\\*\\/";
  else commentSrc = "\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*";
  var re = new RegExp(
    "(" + commentSrc + ")" +
    "|(\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'|`(?:\\\\.|[^`\\\\])*`)" +
    "|(\\$[A-Za-z_]\\w*)" +
    "|(0x[\\da-fA-F]+|\\d+\\.?\\d*)" +
    "|([A-Za-z_]\\w*)",
    "g");
  var out = "", last = 0, m;
  while ((m = re.exec(code))) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    last = re.lastIndex;
    if (m[1]) out += hlSpan("tok-com", m[1]);
    else if (m[2]) out += hlSpan("tok-str", m[2]);
    else if (m[3]) out += hlSpan("tok-var", m[3]);
    else if (m[4]) out += hlSpan("tok-num", m[4]);
    else if (m[5]) {
      if (kw.has(m[5])) out += hlSpan("tok-key", m[5]);
      else if (/^\s*\(/.test(code.slice(re.lastIndex))) out += hlSpan("tok-fn", m[5]);
      else out += esc(m[5]);
    }
  }
  if (last < code.length) out += esc(code.slice(last));
  return out;
}
function tokenizeMarkup(code) {
  // Walk tag-vs-text on the RAW source, escaping every text piece exactly once.
  var re = /<!--[\s\S]*?-->|<\/?[A-Za-z][\w:.-]*[^<>]*?\/?>/g;
  var out = "", last = 0, m;
  while ((m = re.exec(code))) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    last = re.lastIndex;
    var tag = m[0];
    if (tag.slice(0, 4) === "<!--") { out += hlSpan("tok-com", tag); continue; }
    var parsed = tag.match(/^(<\/?)([A-Za-z][\w:.-]*)([\s\S]*?)(\/?>)$/);
    if (!parsed) { out += esc(tag); continue; }
    var body = parsed[3], bodyOut = "", ar =
      /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([A-Za-z_][\w:.@-]*)|([\s\S])/g, am;
    while ((am = ar.exec(body))) {
      if (am[1]) bodyOut += hlSpan("tok-str", am[1]);
      else if (am[2]) bodyOut += hlSpan("tok-attr", am[2]);
      else bodyOut += esc(am[3]);
    }
    out += hlSpan("tok-punc", parsed[1]) + hlSpan("tok-tag", parsed[2]) + bodyOut + hlSpan("tok-punc", parsed[4]);
  }
  if (last < code.length) out += esc(code.slice(last));
  return out;
}
function highlight(code, lang) {
  try {
    if (lang === "xml" || lang === "html") return tokenizeMarkup(code);
    if (lang === "diff") return esc(code).replace(/^(\+.*)$/gm, '<span class="tok-str">$1</span>').replace(/^(-.*)$/gm, '<span class="tok-tag">$1</span>').replace(/^(@@.*)$/gm, '<span class="tok-fn">$1</span>');
    return tokenizeGeneric(code, lang || "js");
  } catch (e) { return esc(code); }
}
function codeBlock(code, lang, caption) {
  lang = lang || "text";
  var hl = highlight(code, lang);
  return '<div class="code"><div class="cap"><span class="lang">' + esc(caption || lang) +
    '</span><button class="copy" data-copy="1">copy</button></div><pre><code>' + hl + "</code></pre></div>";
}

/* ----------------------------------------------------------------- indices */
var TOPICS = (window.HYVA && window.HYVA.topics ? window.HYVA.topics.slice() : []).sort(function (a, b) { return a.id - b.id; });
var QBYID = {}, OBJS = [], OBJBYID = {}, TOPICBYID = {};
var ALLQ = [];
TOPICS.forEach(function (t) {
  TOPICBYID[t.id] = t;
  (t.objectives || []).forEach(function (o) {
    o._topic = t; OBJS.push(o); OBJBYID[o.id] = o;
    (o.questions || []).forEach(function (q) {
      q.topicId = t.id; q.objId = o.id; QBYID[q.id] = q; ALLQ.push(q);
    });
  });
});
var TOTAL_OBJ = OBJS.length;
// objective exam-weight share (topic weight split evenly across its objectives)
var WEIGHT_SUM = 0;
OBJS.forEach(function (o) { o._w = o._topic.weight / o._topic.objectives.length; WEIGHT_SUM += o._w; });

/* ------------------------------------------------------------ persistence */
var SKEY = "hyva-pro-trainer-v1";
var state = load();
function load() {
  try {
    var s = JSON.parse(localStorage.getItem(SKEY));
    if (s && s.v === 1) return s;
  } catch (e) {}
  return { v: 1, read: {}, obj: {}, q: {}, exams: [] };
}
function save() { try { localStorage.setItem(SKEY, JSON.stringify(state)); } catch (e) {} }

/* ----- record one answered question (used by practice + weak-spot drills) */
function recordAnswer(q, correct) {
  // objective rolling stats
  var os = state.obj[q.objId] || (state.obj[q.objId] = { att: 0, cor: 0, hist: [] });
  os.att++; if (correct) os.cor++;
  os.hist.push(correct ? 1 : 0); if (os.hist.length > 8) os.hist.shift();
  // per-question Leitner box
  var qs = state.q[q.id] || (state.q[q.id] = { seen: 0, cor: 0, box: 1, due: today() });
  qs.seen++; qs.last = correct ? 1 : 0;
  if (correct) { qs.cor++; qs.box = clamp(qs.box + 1, 1, 5); }
  else { qs.box = 1; }
  var ivl = [0, 1, 2, 4, 7][qs.box - 1];
  qs.due = today() + ivl;
  save();
}

/* --------------------------------------------------------- mastery + score */
function objMastered(objId) {
  var os = state.obj[objId]; if (!os || os.att < 4) return false;
  var win = os.hist.slice(-5); var got = win.reduce(function (a, b) { return a + b; }, 0);
  return got / win.length >= 0.8;
}
function objAccuracy(objId) {
  var os = state.obj[objId]; if (!os || !os.att) return null;
  var win = os.hist; return win.reduce(function (a, b) { return a + b; }, 0) / win.length;
}
function passes80() { return state.exams.filter(function (e) { return e.pct >= 80; }).length; }
function bestExam() { return state.exams.reduce(function (m, e) { return e.pct > m ? e.pct : m; }, 0); }

function readiness() {
  var readCount = OBJS.filter(function (o) { return state.read[o.id]; }).length;
  var readPct = TOTAL_OBJ ? readCount / TOTAL_OBJ : 0;
  var masteredW = 0, masteredCount = 0;
  OBJS.forEach(function (o) { if (objMastered(o.id)) { masteredW += o._w; masteredCount++; } });
  var masteryPct = WEIGHT_SUM ? masteredW / WEIGHT_SUM : 0;
  var p80 = passes80();
  var mockComp = clamp(p80 / 2, 0, 1);
  // partial credit for a near-miss best score so the meter moves before 2 passes
  if (p80 < 2) mockComp = Math.max(mockComp, clamp(bestExam() / 100, 0, 1) * 0.5);
  var overall = pct(0.25 * readPct + 0.45 * masteryPct + 0.30 * mockComp);
  var ready = readPct >= 1 && masteredCount === TOTAL_OBJ && p80 >= 2;
  return {
    overall: overall, readPct: readPct, readCount: readCount,
    masteryPct: masteryPct, masteredCount: masteredCount,
    passes80: p80, bestExam: bestExam(), ready: ready
  };
}

/* ---- weak-spot pool: due (spaced-rep) questions + unmastered-objective Qs */
function weakPool(limit) {
  var t = today(), scored = [];
  ALLQ.forEach(function (q) {
    var qs = state.q[q.id]; var s = 0;
    if (!qs) s = 2;                              // never seen
    else { if (qs.due <= t) s += 3; if (qs.last === 0) s += 3; s += (6 - qs.box); }
    if (!objMastered(q.objId)) s += 2;
    if (s > 0) scored.push({ q: q, s: s });
  });
  scored.sort(function (a, b) { return b.s - a.s; });
  var picked = scored.slice(0, Math.max(limit || 20, 0)).map(function (x) { return x.q; });
  return shuffle(picked);
}

/* ============================================================ ROUTER ===== */
var ROOT;
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
window.addEventListener("hashchange", render);

function render() {
  ROOT = ROOT || $("#app");
  var raw = (location.hash || "#/").replace(/^#\/?/, "");
  var qi = raw.indexOf("?"); if (qi >= 0) raw = raw.slice(0, qi); // strip query before routing
  var parts = raw.split("/").filter(Boolean);
  var view = parts[0] || "dashboard";
  var html = "";
  if (view === "dashboard" || !view) html = shell(dashboardView(), "dashboard");
  else if (view === "learn") html = shell(learnView(parts[1], parts[2]), "learn");
  else if (view === "practice") html = shell(parts[1] === "run" ? practiceRunView() : practiceSetupView(), "practice");
  else if (view === "exam") {
    if (parts[1] === "run") html = shell(examRunView(), "exam");
    else if (parts[1] === "result") html = shell(examResultView(+parts[2]), "exam");
    else html = shell(examSetupView(), "exam");
  } else if (view === "progress") html = shell(progressView(), "progress");
  else html = shell(dashboardView(), "dashboard");
  ROOT.className = "";
  ROOT.innerHTML = html;
  if (afterRender) { var f = afterRender; afterRender = null; f(); }
  if (view !== "exam" || parts[1] !== "run") stopTimer();
  document.querySelector(".main") && document.querySelector(".main").scrollTo && window.scrollTo(0, 0);
}
var afterRender = null;

/* ------------------------------------------------------------- shell/chrome */
function shell(content, active) {
  var r = readiness();
  function nav(href, ic, label) {
    return '<a href="#/' + href + '" class="' + (active === href.split("/")[0] ? "active" : "") + '"><span class="ic">' + ic + "</span>" + label + "</a>";
  }
  var side =
    '<div class="brand"><div class="logo">h</div><div><b>Hyvä Trainer</b><small>Pro Developer Cert</small></div></div>' +
    '<div class="readiness-mini"><div class="lbl">Exam readiness</div><div class="val">' + r.overall + '%</div>' +
    '<div class="bar"><span style="width:' + r.overall + '%"></span></div></div>' +
    '<div class="nav">' +
      nav("dashboard", "◍", "Dashboard") +
      nav("learn", "📘", "Learn") +
      nav("practice", "✎", "Practice") +
      nav("exam", "⏱", "Mock exam") +
      nav("progress", "📈", "Progress") +
    '<div class="sec">Topics</div>' +
      TOPICS.map(function (t) {
        var done = (t.objectives || []).every(function (o) { return objMastered(o.id); });
        return '<a href="#/learn/' + t.id + '"><span class="ic">' + (done ? "✓" : t.id) + '</span>' + esc(t.short || t.title) + ' <span class="muted" style="margin-left:auto;font-size:11px">' + t.weight + '%</span></a>';
      }).join("") +
    "</div>";
  return '<div class="shell"><aside class="sidebar">' + side + '</aside><main class="main">' + content + "</main></div>";
}

/* =========================================================== DASHBOARD ==== */
function dashboardView() {
  var r = readiness();
  var gate = function (ok, label, meta) {
    return '<div class="gate"><span class="dot ' + (ok ? "ok" : "no") + '">' + (ok ? "✓" : "•") + '</span><div><div>' + label + '</div><div class="meta">' + meta + "</div></div></div>";
  };
  var verdict = r.ready
    ? '<div class="verdict ready">✅ You\'ve cleared every gate. On the real exam you only need 67% — you\'re consistently scoring well above that. Go book it.</div>'
    : '<div class="verdict notready">🔒 Not exam-ready yet. The gates below are deliberately stricter than the real 67% pass mark. Close them all and passing becomes a formality.</div>';

  var hero =
    '<div class="card"><div class="ready-hero">' +
      '<div class="ring" style="--p:' + r.overall + '"><div class="hole"><div><div class="pct">' + r.overall + '%</div><div class="sub">ready</div></div></div></div>' +
      '<div style="flex:1"><div class="kicker">Your guarantee path</div>' +
      '<div class="gate-list">' +
        gate(r.readPct >= 1, "Read every lesson", r.readCount + " / " + TOTAL_OBJ + " objectives studied") +
        gate(r.masteredCount === TOTAL_OBJ, "Master every objective", r.masteredCount + " / " + TOTAL_OBJ + " at &ge;80% rolling accuracy") +
        gate(r.passes80 >= 2, "Pass 2 mock exams at &ge;80%", r.passes80 + " / 2 done" + (r.bestExam ? " · best " + r.bestExam + "%" : "")) +
      "</div>" + verdict + "</div>" +
    "</div></div>";

  var actions =
    '<div class="grid cols-3" style="margin-top:16px">' +
      '<a class="topic-card" href="#/learn"><div class="kicker">Study</div><h3>Continue learning →</h3><div class="blurb">Work through the weighted curriculum, lesson by lesson, with code for every objective.</div></a>' +
      '<a class="topic-card" href="#/practice"><div class="kicker">Drill</div><h3>Practice questions →</h3><div class="blurb">Instant feedback &amp; explanations. A weak-spot mode resurfaces what you keep missing.</div></a>' +
      '<a class="topic-card" href="#/exam"><div class="kicker">Simulate</div><h3>Take a mock exam →</h3><div class="blurb">60 questions, 90:00 on the clock, weighted exactly like the real thing.</div></a>' +
    "</div>";

  var cards = TOPICS.map(function (t) {
    var objs = t.objectives || [];
    var mastered = objs.filter(function (o) { return objMastered(o.id); }).length;
    var read = objs.filter(function (o) { return state.read[o.id]; }).length;
    var p = objs.length ? Math.round(((mastered + read) / (objs.length * 2)) * 100) : 0;
    return '<a class="topic-card" href="#/learn/' + t.id + '">' +
      '<div class="top"><span class="num">TOPIC ' + t.id + '</span><span class="wt">' + t.weight + '% of exam</span></div>' +
      '<h3>' + esc(t.title) + '</h3>' +
      '<div class="blurb">' + esc(t.blurb || "") + '</div>' +
      '<div class="spread"><span class="muted" style="font-size:12px">' + mastered + '/' + objs.length + ' mastered · ' + read + '/' + objs.length + ' read</span></div>' +
      '<div class="bar" style="margin-top:8px"><span style="width:' + p + '%"></span></div></a>';
  }).join("");

  return '<div class="page-head"><div class="kicker">Hyvä Certified · v1.3.18</div><h1>Professional Developer Trainer</h1>' +
    '<p>Built straight from the official exam blueprint and the Hyvä documentation. The pass mark is 67% — this trainer won\'t call you ready until you\'re reliably beating it across every weighted topic.</p></div>' +
    hero + actions +
    '<h2 style="margin:30px 0 6px;font-size:18px">The eight exam topics</h2>' +
    '<div class="grid cols-2">' + cards + "</div>";
}

/* =============================================================== LEARN ==== */
function learnView(topicId, objId) {
  topicId = +topicId || TOPICS[0].id;
  var t = TOPICBYID[topicId] || TOPICS[0];
  var objs = t.objectives || [];
  var obj = objId ? OBJBYID[objId] : objs[0];
  if (!obj || obj._topic.id !== t.id) obj = objs[0];

  var topicTabs = TOPICS.map(function (x) {
    return '<a href="#/learn/' + x.id + '" class="' + (x.id === t.id ? "active" : "") + '">' + x.id + '. ' + esc(x.short || x.title) + "</a>";
  }).join("");
  var objTabs = objs.map(function (o) {
    return '<a href="#/learn/' + t.id + "/" + o.id + '" class="' + (o.id === obj.id ? "active" : "") + " " + (state.read[o.id] ? "done" : "") + '">' + o.id + "</a>";
  }).join("");

  var body = (obj.lesson || []).map(renderLessonBlock).join("");
  var kp = (obj.keyPoints && obj.keyPoints.length)
    ? '<div class="note exam"><span class="tag">Exam cram — memorise these</span><ul style="margin:.3em 0">' +
        obj.keyPoints.map(function (k) { return "<li>" + k + "</li>"; }).join("") + "</ul></div>"
    : "";

  // navigation prev/next across the flat objective list
  var idx = OBJS.indexOf(obj);
  var prev = OBJS[idx - 1], next = OBJS[idx + 1];
  var navBtns =
    (prev ? '<a class="btn ghost sm" href="#/learn/' + prev._topic.id + "/" + prev.id + '">← ' + prev.id + "</a>" : "<span></span>") +
    '<button class="btn ' + (state.read[obj.id] ? "" : "primary") + '" data-read="' + obj.id + '">' +
      (state.read[obj.id] ? "✓ Marked as read" : "Mark lesson as read") + "</button>" +
    (next ? '<a class="btn sm" href="#/learn/' + next._topic.id + "/" + next.id + '">' + next.id + " →</a>" : '<a class="btn sm" href="#/practice">Practice →</a>');

  var qn = (obj.questions || []).length;
  var practiceBtn = qn ? '<a class="btn primary" href="#/practice/run?scope=obj:' + obj.id + '">Drill these ' + qn + ' questions →</a>' : '<span class="muted">No questions yet for this objective.</span>';

  return '<div class="page-head"><div class="kicker">Topic ' + t.id + " · " + t.weight + '% of exam</div><h1>' + esc(t.title) + "</h1></div>" +
    '<div class="obj-nav">' + topicTabs + "</div>" +
    '<div class="obj-nav">' + objTabs + "</div>" +
    '<div class="card lesson">' +
      '<h2>' + esc(obj.id + "  " + obj.title) + "</h2>" +
      (obj.examNote ? '<div class="exam-note"><strong>Blueprint:</strong> ' + esc(obj.examNote) + "</div>" : "") +
      body + kp +
      '<div class="lesson-foot"><div class="row">' + practiceBtn + '</div></div>' +
      '<div class="lesson-foot">' + navBtns + "</div>" +
    "</div>";
}
function renderLessonBlock(b) {
  if (b.h) return '<h3 class="lh">' + esc(b.h) + "</h3>";
  if (b.p) return "<p>" + b.p + "</p>";
  if (b.ul) return "<ul>" + b.ul.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
  if (b.ol) return "<ol>" + b.ol.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>";
  if (b.code) return codeBlock(b.code, b.lang, b.caption);
  if (b.note) return '<div class="note ' + (b.kind || "info") + '"><span class="tag">' +
    ({ tip: "Tip", warn: "Watch out", exam: "Exam trap", info: "Note" }[b.kind || "info"]) + "</span>" + b.note + "</div>";
  if (b.table) return '<table><thead><tr>' + b.table.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") +
    "</tr></thead><tbody>" + b.table.rows.map(function (r) {
      return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
    }).join("") + "</tbody></table>";
  return "";
}

/* ============================================================ PRACTICE ==== */
var session = null; // {ids, idx, chosen:[], checked:bool, mode, label, right, done}

function parseScope(scope) {
  // scope=obj:1.1  | topic:6 | weak | all
  scope = decodeURIComponent(scope || "all");
  var ids = [];
  if (scope.indexOf("obj:") === 0) {
    var o = OBJBYID[scope.slice(4)]; ids = o ? (o.questions || []).map(function (q) { return q.id; }) : [];
    return { ids: shuffle(ids), label: "Objective " + scope.slice(4) };
  }
  if (scope.indexOf("topic:") === 0) {
    var t = TOPICBYID[+scope.slice(6)];
    if (t) (t.objectives || []).forEach(function (o) { (o.questions || []).forEach(function (q) { ids.push(q.id); }); });
    return { ids: shuffle(ids), label: t ? "Topic " + t.id + " — " + t.title : "Topic" };
  }
  if (scope === "weak") return { ids: weakPool(20).map(function (q) { return q.id; }), label: "Weak-spot drill" };
  return { ids: shuffle(ALLQ.map(function (q) { return q.id; })), label: "All questions" };
}

function practiceSetupView() {
  var r = readiness();
  var topicBtns = TOPICS.map(function (t) {
    var n = (t.objectives || []).reduce(function (a, o) { return a + (o.questions || []).length; }, 0);
    var acc = (t.objectives || []).map(function (o) { return objAccuracy(o.id); }).filter(function (x) { return x != null; });
    var avg = acc.length ? pct(acc.reduce(function (a, b) { return a + b; }, 0) / acc.length) : null;
    return '<a class="topic-card" href="#/practice/run?scope=topic:' + t.id + '">' +
      '<div class="top"><span class="num">TOPIC ' + t.id + '</span><span class="wt">' + n + ' Qs</span></div>' +
      '<h3 style="font-size:15px">' + esc(t.short || t.title) + '</h3>' +
      '<div class="muted" style="font-size:12px">' + (avg != null ? "your accuracy " + avg + "%" : "not attempted yet") + "</div></a>";
  }).join("");

  return '<div class="page-head"><div class="kicker">Practice</div><h1>Drill the question bank</h1>' +
    '<p>Untimed, one question at a time, with a full explanation after every answer. Your results feed the spaced-repetition engine, so weak areas keep coming back until they stick.</p></div>' +
    '<div class="grid cols-2" style="margin-bottom:18px">' +
      '<a class="card topic-card" href="#/practice/run?scope=weak"><div class="kicker">Recommended</div><h3>Weak-spot drill →</h3>' +
        '<div class="blurb">20 questions the engine thinks you\'re weakest on (due for review, recently missed, or from un-mastered objectives).</div></a>' +
      '<a class="card topic-card" href="#/practice/run?scope=all"><div class="kicker">Everything</div><h3>All ' + ALLQ.length + ' questions →</h3>' +
        '<div class="blurb">Full shuffled run through the entire bank across all eight topics.</div></a>' +
    "</div>" +
    '<h2 style="font-size:18px;margin:8px 0 4px">By topic</h2><div class="grid cols-3">' + topicBtns + "</div>";
}

function practiceRunView() {
  var m = (location.hash.split("?")[1] || "").match(/scope=([^&]+)/);
  var scope = m ? m[1] : "all";
  if (!session || session.scope !== scope) {
    var p = parseScope(scope);
    if (!p.ids.length) return '<div class="card">No questions in this scope yet. <a href="#/practice">← back</a></div>';
    session = { scope: scope, ids: p.ids, label: p.label, idx: 0, chosen: [], checked: false, right: 0, done: 0 };
  }
  return quizRunHtml();
}

function quizRunHtml() {
  var q = QBYID[session.ids[session.idx]];
  if (!q) return practiceSummaryHtml();
  var multi = q.type === "multi";
  var optShuffle = q._shuf || (q._shuf = shuffle(q.options.map(function (o) { return o.id; })));
  var opts = optShuffle.map(function (oid) {
    var o = q.options.find(function (x) { return x.id === oid; });
    var cls = "opt " + (multi ? "multi" : "single");
    var mark = "";
    if (session.checked) {
      cls += " locked";
      var isAns = q.answer.indexOf(o.id) >= 0, isSel = session.chosen.indexOf(o.id) >= 0;
      if (isAns) { cls += " correct"; mark = "✓"; }
      else if (isSel) { cls += " wrong"; mark = "✕"; }
    } else if (session.chosen.indexOf(o.id) >= 0) { cls += " sel"; mark = multi ? "✓" : "●"; }
    return '<div class="' + cls + '" data-opt="' + o.id + '"><span class="box">' + (mark || "") + '</span>' +
      '<div class="otext">' + o.html + (o.code ? '<div class="opt-code">' + codeBlock(o.code.code, o.code.lang) + "</div>" : "") + "</div></div>";
  }).join("");

  var feedback = "";
  if (session.checked) {
    var correct = arraysEqual(session.chosen.slice().sort(), q.answer.slice().sort());
    feedback = '<div class="feedback ' + (correct ? "ok" : "no") + '"><div class="verd">' +
      (correct ? "Correct" : "Not quite") + '</div><div class="ex">' + q.explain +
      (q.cite ? '<div class="muted" style="margin-top:8px;font-size:12px">Source: ' + esc(q.cite) + "</div>" : "") + "</div></div>";
  }

  var actionBtn = session.checked
    ? '<button class="btn primary" data-next="1">' + (session.idx + 1 >= session.ids.length ? "See results →" : "Next question →") + "</button>"
    : '<button class="btn primary" data-check="1"' + (session.chosen.length ? "" : " disabled") + ">Check answer</button>";

  return '<div class="quiz-head"><div><div class="kicker">Practice</div><h1 style="font-size:22px">' + esc(session.label) + "</h1></div>" +
    '<div class="q-progress">Q ' + (session.idx + 1) + " / " + session.ids.length + " · " + session.right + " correct</div></div>" +
    '<div class="q-card"><div class="q-meta"><span class="chip blue">Topic ' + q.topicId + "</span><span class=\"chip\">Obj " + q.objId + "</span>" +
      (multi ? '<span class="chip amber">Choose ' + numWord(q.answer.length) + "</span>" : "") + "</div>" +
    '<div class="q-prompt">' + q.prompt + "</div>" +
    (q.code ? codeBlock(q.code.code, q.code.lang, q.code.caption) : "") +
    (multi ? '<div class="q-hint">Select ' + q.answer.length + " options.</div>" : "") +
    '<div class="opts">' + opts + "</div>" + feedback +
    '<div class="quiz-actions"><a class="btn ghost sm" href="#/practice">✕ End drill</a>' + actionBtn + "</div></div>";
}
function practiceSummaryHtml() {
  var n = session.ids.length, right = session.right;
  var p = n ? pct(right / n) : 0;
  var msg = p >= 80 ? "Strong — that's mock-exam pass territory." : p >= 67 ? "Above the 67% line, but keep drilling for margin." : "Below the pass line. Re-read the weak objectives and run it again.";
  var sc = session.scope;
  session = null;
  return '<div class="page-head"><div class="kicker">Drill complete</div><h1>' + right + " / " + n + " correct · " + p + "%</h1><p>" + msg + "</p></div>" +
    '<div class="row"><a class="btn primary" href="#/practice/run?scope=' + sc + '">Run again</a>' +
    '<a class="btn" href="#/practice/run?scope=weak">Weak-spot drill</a>' +
    '<a class="btn ghost" href="#/practice">Choose another scope</a></div>';
}
function numWord(n) { return ({ 2: "two", 3: "three", 4: "four" }[n]) || n; }
function arraysEqual(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

/* ================================================================ EXAM ==== */
var examState = null; // {ids, answers:{id:[..]}, flags:{}, cur, startedAt, endsAt}
var timerInt = null;

function buildExam() {
  // weighted question counts per topic (largest remainder → exactly 60)
  var N = 60;
  var raw = TOPICS.map(function (t) { return { t: t, exact: t.weight / 100 * N }; });
  var counts = raw.map(function (x) { return { t: x.t, n: Math.floor(x.exact), rem: x.exact - Math.floor(x.exact) }; });
  var assigned = counts.reduce(function (a, c) { return a + c.n; }, 0);
  counts.sort(function (a, b) { return b.rem - a.rem; });
  for (var i = 0; assigned < N && i < counts.length; i++, assigned++) counts[i].n++;
  var ids = [];
  counts.forEach(function (c) {
    var pool = [];
    (c.t.objectives || []).forEach(function (o) { (o.questions || []).forEach(function (q) { pool.push(q.id); }); });
    pool = shuffle(pool);
    // spread across objectives where possible; just take first n of shuffled pool
    ids = ids.concat(pool.slice(0, Math.min(c.n, pool.length)));
  });
  // top up if any topic was short on questions
  if (ids.length < N) {
    var extra = shuffle(ALLQ.map(function (q) { return q.id; })).filter(function (id) { return ids.indexOf(id) < 0; });
    ids = ids.concat(extra.slice(0, N - ids.length));
  }
  ids = shuffle(ids);
  ALLQ.forEach(function (q) { delete q._shuf; }); // reshuffle option order for the exam
  return ids;
}

function examSetupView() {
  var canStart = ALLQ.length >= 40;
  var hist = state.exams.slice().reverse().slice(0, 8).map(function (e, i) {
    var realIdx = state.exams.length - 1 - i;
    return '<div class="bd-row"><a href="#/exam/result/' + realIdx + '">' + new Date(e.t).toLocaleString() +
      '</a><span class="chip ' + (e.pass ? "green" : "red") + '">' + e.pct + "% · " + (e.pass ? "PASS" : "FAIL") + "</span></div>";
  }).join("") || '<p class="muted">No attempts yet.</p>';

  return '<div class="page-head"><div class="kicker">Mock exam</div><h1>Full simulated exam</h1>' +
    '<p>60 questions · 90:00 on the clock · sampled by the real topic weighting. The real pass mark is <strong>67%</strong>; this trainer counts a mock as "passed for readiness" only at <strong>80%+</strong> to give you margin.</p></div>' +
    '<div class="card"><div class="grid cols-3">' +
      '<div><div class="kicker">Questions</div><div style="font-size:28px;font-weight:800">60</div></div>' +
      '<div><div class="kicker">Time limit</div><div style="font-size:28px;font-weight:800">90:00</div></div>' +
      '<div><div class="kicker">Pass mark</div><div style="font-size:28px;font-weight:800">67%</div></div>' +
    '</div><hr class="sep">' +
    '<div class="note info"><span class="tag">How it works</span>No feedback until you submit (just like the real exam). Flag questions to revisit, jump around with the navigator, then submit for a full per-topic breakdown and answer review.</div>' +
    (canStart ? '<button class="btn primary" data-startexam="1">Start the 90-minute exam →</button>'
              : '<p class="muted">Need at least 40 questions in the bank to simulate an exam.</p>') +
    "</div>" +
    '<h2 style="font-size:18px;margin:26px 0 6px">Your attempts</h2><div class="card">' + hist + "</div>";
}

function startExam() {
  var ids = buildExam();
  var now = Date.now();
  examState = { ids: ids, answers: {}, flags: {}, cur: 0, startedAt: now, endsAt: now + 90 * 60000, submitted: false };
  go("#/exam/run");
}

function examRunView() {
  if (!examState || examState.submitted) { return '<div class="card">No exam in progress. <a href="#/exam">Start one →</a></div>'; }
  var ids = examState.ids, cur = examState.cur, q = QBYID[ids[cur]];
  var answered = Object.keys(examState.answers).filter(function (k) { return examState.answers[k] && examState.answers[k].length; }).length;

  var grid = ids.map(function (id, i) {
    var cls = "";
    if (examState.answers[id] && examState.answers[id].length) cls += " answered";
    if (examState.flags[id]) cls += " flagged";
    if (i === cur) cls += " cur";
    return '<button class="' + cls + '" data-jump="' + i + '">' + (i + 1) + "</button>";
  }).join("");

  var multi = q.type === "multi";
  var chosen = examState.answers[q.id] || [];
  var shufIds = q._shuf || (q._shuf = shuffle(q.options.map(function (o) { return o.id; })));
  var opts = shufIds.map(function (oid) {
    var o = q.options.find(function (x) { return x.id === oid; });
    var sel = chosen.indexOf(o.id) >= 0;
    return '<div class="opt ' + (multi ? "multi" : "single") + (sel ? " sel" : "") + '" data-exopt="' + o.id + '">' +
      '<span class="box">' + (sel ? (multi ? "✓" : "●") : "") + "</span>" +
      '<div class="otext">' + o.html + (o.code ? '<div class="opt-code">' + codeBlock(o.code.code, o.code.lang) + "</div>" : "") + "</div></div>";
  }).join("");

  afterRender = startTimer;
  return '<div class="exam-bar"><div class="row"><strong>Mock exam</strong><span class="muted">' + answered + " / 60 answered</span></div>" +
    '<div class="timer" id="timer">90:00</div>' +
    '<div class="row"><button class="btn ghost sm" data-flag="1">' + (examState.flags[q.id] ? "★ Flagged" : "☆ Flag") + '</button>' +
    '<button class="btn primary sm" data-submitexam="1">Submit exam</button></div></div>' +
    '<div class="q-card"><div class="q-meta"><span class="q-progress">Question ' + (cur + 1) + " of 60</span>" +
      (multi ? '<span class="chip amber">Choose ' + numWord(q.answer.length) + "</span>" : "") + "</div>" +
    '<div class="q-prompt">' + q.prompt + "</div>" +
    (q.code ? codeBlock(q.code.code, q.code.lang, q.code.caption) : "") +
    '<div class="opts">' + opts + "</div>" +
    '<div class="quiz-actions"><button class="btn ghost" data-exprev="1"' + (cur ? "" : " disabled") + ">← Previous</button>" +
    (cur + 1 < 60 ? '<button class="btn primary" data-exnext="1">Next →</button>' : '<button class="btn primary" data-submitexam="1">Finish &amp; submit →</button>') +
    "</div></div>" +
    '<div class="card" style="margin-top:16px"><div class="kicker">Navigator</div><div class="exam-grid">' + grid + "</div>" +
    '<div class="muted" style="font-size:12px;margin-top:6px">Filled = answered · gold ring = flagged</div></div>';
}

function startTimer() {
  stopTimer();
  tick();
  timerInt = setInterval(tick, 1000);
  function tick() {
    var el = document.getElementById("timer"); if (!el || !examState) { stopTimer(); return; }
    var left = Math.max(0, Math.round((examState.endsAt - Date.now()) / 1000));
    var mm = Math.floor(left / 60), ss = left % 60;
    el.textContent = (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss;
    el.className = "timer" + (left <= 60 ? " danger" : left <= 300 ? " warn" : "");
    if (left <= 0) { stopTimer(); submitExam(true); }
  }
}
function stopTimer() { if (timerInt) { clearInterval(timerInt); timerInt = null; } }

function submitExam(auto) {
  if (!examState || examState.submitted) return;
  if (!auto) {
    var unanswered = examState.ids.filter(function (id) { return !(examState.answers[id] && examState.answers[id].length); }).length;
    if (!confirm((unanswered ? unanswered + " question(s) are unanswered. " : "") + "Submit and grade the exam now?")) return;
  }
  stopTimer();
  examState.submitted = true;
  var right = 0, byTopic = {};
  examState.ids.forEach(function (id) {
    var q = QBYID[id];
    var chosen = (examState.answers[id] || []).slice().sort();
    var ok = arraysEqual(chosen, q.answer.slice().sort());
    if (ok) right++;
    var bt = byTopic[q.topicId] || (byTopic[q.topicId] = { c: 0, n: 0 });
    bt.n++; if (ok) bt.c++;
    recordAnswer(q, ok); // feed mastery + spaced repetition
  });
  var p = pct(right / examState.ids.length);
  var rec = {
    t: Date.now(), score: right, total: examState.ids.length, pct: p, pass: p >= 67,
    dur: Math.round((Date.now() - examState.startedAt) / 1000),
    byTopic: byTopic, answers: examState.answers, ids: examState.ids
  };
  state.exams.push(rec); save();
  go("#/exam/result/" + (state.exams.length - 1));
}

function examResultView(idx) {
  var e = state.exams[idx];
  if (!e) return '<div class="card">No such result. <a href="#/exam">← back</a></div>';
  var passReady = e.pct >= 80;
  var verdict = e.pass
    ? (passReady ? "PASS — and above the 80% readiness bar 🎯" : "PASS — above the real 67% line")
    : "FAIL — below the 67% pass mark";
  var color = e.pass ? (passReady ? "green" : "amber") : "red";

  var breakdown = TOPICS.map(function (t) {
    var bt = e.byTopic[t.id]; if (!bt) return "";
    var tp = bt.n ? pct(bt.c / bt.n) : 0;
    return '<div class="bd-row"><div><strong>' + t.id + ". " + esc(t.short || t.title) + '</strong> <span class="muted">' + t.weight + "% weight</span></div>" +
      '<div class="row"><span class="muted" style="font-size:12px">' + bt.c + "/" + bt.n + '</span><div class="bar" style="width:140px"><span style="width:' + tp + '%"></span></div><strong style="width:38px;text-align:right">' + tp + "%</strong></div></div>";
  }).join("");

  // review list (collapsed): show each question with correctness; click to expand handled by detail markup inline
  var review = (e.ids || []).map(function (id, i) {
    var q = QBYID[id]; if (!q) return "";
    var chosen = (e.answers[id] || []).slice().sort();
    var ok = arraysEqual(chosen, q.answer.slice().sort());
    var optList = q.options.map(function (o) {
      var isA = q.answer.indexOf(o.id) >= 0, isC = chosen.indexOf(o.id) >= 0;
      var cls = "opt " + (q.type === "multi" ? "multi" : "single") + " locked" + (isA ? " correct" : (isC ? " wrong" : ""));
      return '<div class="' + cls + '"><span class="box">' + (isA ? "✓" : isC ? "✕" : "") + '</span><div class="otext">' + o.html + "</div></div>";
    }).join("");
    return '<details class="card" style="margin:10px 0;padding:0"><summary style="cursor:pointer;padding:14px 18px;list-style:none">' +
      '<span class="chip ' + (ok ? "green" : "red") + '">' + (ok ? "✓" : "✕") + "</span> <strong>Q" + (i + 1) + "</strong> " +
      '<span class="chip">T' + q.topicId + "</span> " + stripTags(q.prompt).slice(0, 90) + "…</summary>" +
      '<div style="padding:0 18px 16px"><div class="q-prompt" style="font-size:15px">' + q.prompt + "</div>" +
      (q.code ? codeBlock(q.code.code, q.code.lang) : "") +
      '<div class="opts">' + optList + "</div>" +
      '<div class="feedback ' + (ok ? "ok" : "no") + '"><div class="ex">' + q.explain + "</div></div></div></details>";
  }).join("");

  return '<div class="page-head"><div class="kicker">Mock exam result · ' + new Date(e.t).toLocaleString() + '</div><h1>Result</h1></div>' +
    '<div class="card exam-result"><div class="row" style="align-items:flex-end;gap:24px">' +
      '<div><div class="score">' + e.pct + '%</div><div class="muted">' + e.score + " / " + e.total + " correct · " + Math.floor(e.dur / 60) + "m " + (e.dur % 60) + "s</div></div>" +
      '<div class="verdict-big chip ' + color + '" style="font-size:16px">' + verdict + "</div></div>" +
    (e.pass ? "" : '<div class="note warn" style="margin-top:14px"><span class="tag">Next step</span>Run a <a href="#/practice/run?scope=weak">weak-spot drill</a> — the questions you missed here are now queued for review.</div>') +
    "</div>" +
    '<h2 style="font-size:18px;margin:24px 0 4px">Per-topic breakdown</h2><div class="card">' + breakdown + "</div>" +
    '<div class="spread" style="margin:24px 0 6px"><h2 style="font-size:18px">Review every question</h2>' +
      '<a class="btn" href="#/exam">← Exam home</a></div>' + review;
}
function stripTags(h) { var d = document.createElement("div"); d.innerHTML = h; return d.textContent || ""; }

/* ============================================================ PROGRESS ==== */
function progressView() {
  var r = readiness();
  var rows = "";
  TOPICS.forEach(function (t) {
    rows += '<div class="obj-row" style="background:var(--navy-2);border-radius:8px;padding:8px 10px;margin-top:14px;grid-template-columns:1fr">' +
      '<strong>Topic ' + t.id + " — " + esc(t.title) + " · " + t.weight + "%</strong></div>";
    (t.objectives || []).forEach(function (o) {
      var acc = objAccuracy(o.id), os = state.obj[o.id];
      var mastered = objMastered(o.id);
      var status = mastered ? '<span class="chip green">mastered</span>'
        : (os ? '<span class="chip amber">' + pct(acc) + "%</span>" : '<span class="chip">untried</span>');
      var readChip = state.read[o.id] ? '<span class="chip green">read</span>' : '<span class="chip">unread</span>';
      rows += '<div class="obj-row"><span class="oid">' + o.id + '</span>' +
        '<span>' + esc(o.title) + '<br><span class="muted" style="font-size:12px">' + (os ? os.att + " attempts" : "—") + "</span></span>" +
        '<span class="accfill row">' + readChip + status + "</span>" +
        '<span style="text-align:right"><a class="btn sm ghost" href="#/practice/run?scope=obj:' + o.id + '">drill</a></span></div>';
    });
  });

  return '<div class="page-head"><div class="kicker">Progress</div><h1>Where you stand</h1></div>' +
    '<div class="grid cols-3" style="margin-bottom:18px">' +
      stat("Readiness", r.overall + "%") + stat("Objectives mastered", r.masteredCount + " / " + TOTAL_OBJ) +
      stat("Mock passes ≥80%", r.passes80 + " / 2") +
    "</div>" +
    '<div class="card">' + rows + "</div>" +
    '<div class="card" style="margin-top:16px"><div class="spread"><div><strong>Reset progress</strong><div class="muted" style="font-size:13px">Clears all reading, mastery and exam history on this browser.</div></div>' +
    '<button class="btn ghost" data-reset="1">Reset everything</button></div></div>';
}
function stat(label, val) { return '<div class="card"><div class="kicker">' + label + '</div><div style="font-size:30px;font-weight:800">' + val + "</div></div>"; }

/* ========================================================= EVENT WIRING ==== */
document.addEventListener("click", function (ev) {
  var el = ev.target.closest("[data-copy],[data-read],[data-opt],[data-check],[data-next],[data-startexam]," +
    "[data-exopt],[data-flag],[data-exnext],[data-exprev],[data-jump],[data-submitexam],[data-reset]");
  if (!el) return;

  // copy code
  if (el.hasAttribute("data-copy")) {
    var pre = el.closest(".code").querySelector("pre code");
    copyText(pre.innerText, el); return;
  }
  // mark lesson read
  if (el.hasAttribute("data-read")) {
    var oid = el.getAttribute("data-read");
    state.read[oid] = true; save(); toast("Lesson marked as read"); render(); return;
  }
  // practice: select option
  if (el.hasAttribute("data-opt")) {
    if (!session || session.checked) return;
    var q = QBYID[session.ids[session.idx]], oid2 = el.getAttribute("data-opt");
    if (q.type === "multi") {
      var i = session.chosen.indexOf(oid2);
      if (i >= 0) session.chosen.splice(i, 1);
      else { if (session.chosen.length >= q.answer.length) session.chosen.shift(); session.chosen.push(oid2); }
    } else session.chosen = [oid2];
    render(); return;
  }
  // practice: check
  if (el.hasAttribute("data-check")) {
    var q2 = QBYID[session.ids[session.idx]];
    var ok = arraysEqual(session.chosen.slice().sort(), q2.answer.slice().sort());
    session.checked = true; session.done++; if (ok) session.right++;
    recordAnswer(q2, ok); render(); return;
  }
  // practice: next
  if (el.hasAttribute("data-next")) {
    session.idx++; session.chosen = []; session.checked = false; render(); return;
  }
  // exam start
  if (el.hasAttribute("data-startexam")) { startExam(); return; }
  // exam option select
  if (el.hasAttribute("data-exopt")) {
    if (!examState) return;
    var eq = QBYID[examState.ids[examState.cur]], eid = el.getAttribute("data-exopt");
    var cur = examState.answers[eq.id] || [];
    if (eq.type === "multi") {
      var j = cur.indexOf(eid);
      if (j >= 0) cur.splice(j, 1);
      else { if (cur.length >= eq.answer.length) cur.shift(); cur.push(eid); }
    } else cur = [eid];
    examState.answers[eq.id] = cur; render(); return;
  }
  if (el.hasAttribute("data-flag")) {
    var fq = examState.ids[examState.cur]; examState.flags[fq] = !examState.flags[fq]; render(); return;
  }
  if (el.hasAttribute("data-exnext")) { examState.cur = clamp(examState.cur + 1, 0, 59); render(); return; }
  if (el.hasAttribute("data-exprev")) { examState.cur = clamp(examState.cur - 1, 0, 59); render(); return; }
  if (el.hasAttribute("data-jump")) { examState.cur = +el.getAttribute("data-jump"); render(); return; }
  if (el.hasAttribute("data-submitexam")) { submitExam(false); return; }
  // reset
  if (el.hasAttribute("data-reset")) {
    if (confirm("Reset ALL progress on this browser? This cannot be undone.")) {
      state = { v: 1, read: {}, obj: {}, q: {}, exams: [] }; save(); toast("Progress reset"); go("#/"); render();
    }
    return;
  }
});

// warn before leaving an in-progress exam via browser
window.addEventListener("beforeunload", function (e) {
  if (examState && !examState.submitted) { e.preventDefault(); e.returnValue = ""; }
});

/* ----------------------------------------------------------------- boot */
if (!TOPICS.length) {
  $("#app").innerHTML = '<div class="shell"><main class="main"><div class="card"><h1>No curriculum loaded</h1>' +
    "<p class=\"muted\">The data/topic-*.js files didn't register any topics. Make sure they're present next to index.html.</p></div></main></div>";
} else {
  if (!location.hash) location.hash = "#/";
  render();
}
})();
