/*
 * Curriculum registry.
 *
 * Each data/topic-N.js file calls HYVA.registerTopic({...}) exactly once.
 * The engine (app.js) reads HYVA.topics after all data scripts have loaded.
 *
 * ---------------------------------------------------------------------------
 * TOPIC SHAPE
 * ---------------------------------------------------------------------------
 * {
 *   id: 1,                       // matches the exam blueprint number
 *   title: "Layout XML, Blocks & View Models",
 *   short: "Layout & Blocks",    // sidebar / compact label
 *   weight: 10,                  // % of the real exam (drives mock-exam sampling)
 *   blurb: "One sentence on what this topic covers.",
 *   objectives: [ Objective, ... ]
 * }
 *
 * OBJECTIVE SHAPE
 * {
 *   id: "1.1",
 *   title: "Use Layout Merging for theme customization",
 *   examNote: "Verbatim scope line from the official blueprint.",
 *   lesson: [ Block, ... ],      // taught content, rendered top to bottom
 *   keyPoints: [ "exam-cram bullet (html ok)", ... ],
 *   questions: [ Question, ... ] // practice + mock-exam pool for this objective
 * }
 *
 * LESSON BLOCK TYPES (use exactly one key per object)
 *   { h: "Sub-heading" }
 *   { p: "<paragraph html>" }                         // inline html allowed
 *   { ul: ["item html", ...] }                        // bullet list
 *   { ol: ["item html", ...] }                        // numbered list
 *   { code: "source", lang: "php|xml|js|css|html|bash|json|diff", caption: "optional" }
 *   { note: "<html>", kind: "tip|warn|exam|info" }    // colored callout; "exam" = exam-trap tip
 *   { table: { head: ["A","B"], rows: [["a","b"], ...] } }
 *
 * QUESTION SHAPE
 * {
 *   id: "q-1.1-1",                 // unique, stable
 *   type: "single" | "multi",      // multi = "choose two/three"
 *   prompt: "<question html>",
 *   code: { lang: "php", code: "..." },   // OPTIONAL scenario snippet shown with the prompt
 *   options: [
 *     { id: "A", html: "answer text", code: { lang, code } },   // code is an OPTIONAL per-option snippet
 *     ...
 *   ],
 *   answer: ["A"],                 // array of correct option ids (1 for single, 2+ for multi)
 *   explain: "<why the right answers are right AND why the distractors are wrong>",
 *   cite: "hyva-themes/..../page.html"    // OPTIONAL doc source for 'read more'
 * }
 */
window.HYVA = window.HYVA || {
  topics: [],
  registerTopic: function (topic) {
    // Defensive: skip a topic id that was already registered (double-include).
    if (this.topics.some(function (t) { return t.id === topic.id; })) return;
    this.topics.push(topic);
  }
};
