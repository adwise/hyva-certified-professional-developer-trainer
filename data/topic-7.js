/* Topic 7 — Frontend Performance (9% of exam) */
HYVA.registerTopic({
  id: 7,
  title: "Frontend Performance",
  short: "Performance",
  weight: 9,
  blurb: "Understanding and improving Core Web Vitals and the metrics that feed them, and using measurement tooling (Lighthouse, PageSpeed Insights, CrUX) to find and fix the highest-impact issues.",
  objectives: [

    /* ===================================================== 7.1 ============ */
    {
      id: "7.1",
      title: "Understand FCP, INP, TBT, LCP, CLS",
      examNote: "Understanding the dependency of all metrics on TTFB.",
      lesson: [
        { p: "Performance metrics fall into two groups: <strong>timing/paint</strong> metrics (how fast pixels and content appear) and <strong>responsiveness/stability</strong> metrics (how well the page reacts and holds still). The exam wants you to define each one precisely, know its \"good\" threshold, and — the single most-tested idea here — understand that <strong>every paint and timing metric depends on TTFB</strong>." },

        { h: "The metrics, defined" },
        { table: { head: ["Metric", "What it measures", "\"Good\" threshold"], rows: [
          ["<strong>TTFB</strong> (Time To First Byte)", "Server response time — how long from request start until the first byte of the document arrives.", "&lt; 0.8s"],
          ["<strong>FCP</strong> (First Contentful Paint)", "When the <em>first</em> piece of content (any text, image, SVG) is painted.", "&lt; 1.8s"],
          ["<strong>LCP</strong> (Largest Contentful Paint)", "When the <em>largest</em> visible element (usually the hero image or main heading) finishes loading.", "&lt; 2.5s"],
          ["<strong>TBT</strong> (Total Blocking Time)", "<em>Lab</em> metric: the summed time the main thread was blocked by long tasks between FCP and TTI. Proxy for INP.", "&lt; 200ms"],
          ["<strong>INP</strong> (Interaction to Next Paint)", "<em>Field</em> metric: how quickly the page paints a response to user input across the whole visit.", "&lt; 200ms"],
          ["<strong>CLS</strong> (Cumulative Layout Shift)", "Total unexpected layout movement over the page's lifetime. <strong>Unitless</strong> — a score, not a time.", "&lt; 0.1"]
        ] } },
        { note: "CLS is the only Core Web Vital with <strong>no unit</strong> — it is a dimensionless score (impact fraction × distance fraction), not a duration. Expect a distractor that gives CLS a \"good\" value in seconds or milliseconds.", kind: "exam" },

        { h: "The Core Web Vitals" },
        { p: "Three metrics are the official <strong>Core Web Vitals</strong> — the ones Google uses as a ranking signal:" },
        { ul: [
          "<strong>LCP</strong> — loading.",
          "<strong>CLS</strong> — visual stability.",
          "<strong>INP</strong> — responsiveness. INP <strong>replaced FID</strong> (First Input Delay) as the responsiveness Core Web Vital in March 2024. FID is deprecated; do not pick it as a current CWV."
        ] },
        { note: "FCP and TBT are <strong>not</strong> Core Web Vitals — they are useful diagnostic / lab metrics. TBT is the lab-time stand-in for INP (you cannot measure a real interaction in a synthetic Lighthouse run, so TBT estimates main-thread blocking instead).", kind: "info" },

        { h: "Why everything depends on TTFB" },
        { p: "TTFB is the <strong>foundation every other timing metric is built on</strong>. The browser cannot paint anything — not FCP, not LCP — until the document's bytes start arriving. A slow server pushes the <em>start line</em> of rendering later, so:" },
        { ul: [
          "A 1-second TTFB means FCP cannot happen before 1s no matter how lean your CSS is.",
          "LCP is gated the same way — the hero image request cannot even be discovered until the HTML arrives.",
          "Improving the front-end (smaller images, deferred JS) only helps <em>after</em> the bytes land; if TTFB is the bottleneck, front-end work has a ceiling."
        ] },
        { note: "This is why Hyvä's top \"recommended configuration\" is server-side: enable <strong>Varnish</strong> full page cache (responses under 200ms on a warm cache) and <strong>Redis</strong> for cache/session. They attack TTFB, which lifts FCP and LCP for free.", kind: "tip" },

        { h: "Lab vs field data" },
        { p: "The same metric can come from two very different sources, and the exam expects you to tell them apart:" },
        { ul: [
          "<strong>Lab</strong> data: a single synthetic run in a controlled environment (Lighthouse in DevTools / PageSpeed). Fast, repeatable, but reflects <em>your</em> machine and network — treat as directional. TBT is a lab metric.",
          "<strong>Field</strong> data: real users, real devices and networks, aggregated (CrUX, RUM tools). This is what Google ranks on. INP and the real CWV values come from the field. CrUX aggregates over a 28-day rolling window, so changes take time to appear."
        ] }
      ],
      keyPoints: [
        "Thresholds (good): TTFB &lt;0.8s, FCP &lt;1.8s, LCP &lt;2.5s, TBT &lt;200ms, INP &lt;200ms, CLS &lt;0.1.",
        "Core Web Vitals = <strong>LCP, CLS, INP</strong>. INP <strong>replaced FID</strong> (deprecated). FCP and TBT are diagnostics, not CWV.",
        "<strong>CLS is unitless</strong> (a score), every other metric here is a time.",
        "<strong>Every paint/timing metric depends on TTFB</strong> — nothing can paint until the first bytes arrive, so a slow server caps FCP/LCP regardless of front-end work.",
        "TBT is the <strong>lab</strong> proxy for the <strong>field</strong> metric INP. Lab = Lighthouse (synthetic); field = CrUX/RUM (real users, 28-day window)."
      ],
      questions: [
        {
          id: "q-7.1-1", type: "single",
          prompt: "Why does a slow Time To First Byte (TTFB) degrade First Contentful Paint and Largest Contentful Paint?",
          options: [
            { id: "A", html: "It doesn't — TTFB is a server metric and is unrelated to paint metrics, which are purely client-side." },
            { id: "B", html: "The browser cannot paint <em>any</em> content until the document's bytes start arriving, so TTFB pushes the start line of all rendering later." },
            { id: "C", html: "TTFB increases Cumulative Layout Shift, which in turn delays paint." },
            { id: "D", html: "A slow TTFB forces the browser to disable the LCP image's <code>fetchpriority</code>." }
          ],
          answer: ["B"],
          explain: "TTFB is the foundation every timing metric sits on: FCP and LCP cannot occur before the first bytes land, so a slow server delays them no matter how optimised the front-end is (B). They are emphatically <em>not</em> unrelated (A) — that's the trap. TTFB has nothing to do with layout shift (C), and it does not toggle <code>fetchpriority</code> (D).",
          cite: "performance/index.html"
        },
        {
          id: "q-7.1-2", type: "multi",
          prompt: "Which three metrics are the official Core Web Vitals? (Choose three)",
          options: [
            { id: "A", html: "Largest Contentful Paint (LCP)" },
            { id: "B", html: "Cumulative Layout Shift (CLS)" },
            { id: "C", html: "Interaction to Next Paint (INP)" },
            { id: "D", html: "First Contentful Paint (FCP)" },
            { id: "E", html: "Total Blocking Time (TBT)" }
          ],
          answer: ["A", "B", "C"],
          explain: "The Core Web Vitals are LCP (loading), CLS (visual stability) and INP (responsiveness) — INP replaced FID in 2024. FCP (D) and TBT (E) are valuable diagnostic/lab metrics but are <em>not</em> Core Web Vitals; TBT is the lab proxy for the field metric INP.",
          cite: "performance/core-web-vitals.html"
        },
        {
          id: "q-7.1-3", type: "single",
          prompt: "Which statement about CLS is correct?",
          options: [
            { id: "A", html: "A good CLS score is under 0.1, and CLS is a <strong>unitless</strong> score rather than a measurement in seconds." },
            { id: "B", html: "A good CLS score is under 200ms." },
            { id: "C", html: "A good CLS score is under 2.5 seconds — the same threshold as LCP." },
            { id: "D", html: "CLS measures how quickly the largest element paints, in milliseconds." }
          ],
          answer: ["A"],
          explain: "CLS measures total unexpected layout movement and is a dimensionless score; good is under 0.1 (A). It is not measured in ms (B) or seconds (C) — those distractors swap in time thresholds that belong to other metrics. Describing it as a paint time (D) confuses it with LCP.",
          cite: "performance/core-web-vitals.html"
        },
        {
          id: "q-7.1-4", type: "single",
          prompt: "In a Lighthouse lab run, which metric stands in for INP, and why can't INP itself be reported?",
          options: [
            { id: "A", html: "Total Blocking Time (TBT) is the lab proxy, because a synthetic run has no real user interaction to measure responsiveness against." },
            { id: "B", html: "First Contentful Paint (FCP) is the proxy, because it captures the first interaction." },
            { id: "C", html: "Cumulative Layout Shift (CLS) is the proxy, because shifts block interactions." },
            { id: "D", html: "INP is reported directly in Lighthouse from a simulated click." }
          ],
          answer: ["A"],
          explain: "INP is a <em>field</em> metric — it needs real user interactions. A synthetic lab run has none, so Lighthouse reports TBT (summed main-thread blocking) as the proxy for responsiveness (A). FCP (B) is a paint metric and CLS (C) is stability — neither measures responsiveness. Lighthouse does not synthesise an INP value (D).",
          cite: "performance/measuring-performance.html"
        }
      ]
    },

    /* ===================================================== 7.2 ============ */
    {
      id: "7.2",
      title: "Improve given performance metrics of a page",
      examNote: "Resolving excessive DOM size issues. Resolving CLS issues. Resolving LCP issues.",
      lesson: [
        { p: "Each metric has a small set of canonical fixes. The exam gives you a scenario (\"this page has a high CLS / slow LCP / huge DOM\") and asks which change actually resolves it. Match the fix to the metric — and beware fixes that sound right but address a <em>different</em> metric." },

        { h: "Resolving LCP issues" },
        { p: "The LCP element is almost always the hero image (homepage) or main product image (PDP). Make that one element load as early and as cheaply as possible:" },
        { ul: [
          "Add <code>fetchpriority=\"high\"</code> and <code>loading=\"eager\"</code> to the LCP image — and <strong>never lazy-load it</strong>. Lazy-loading the LCP image is a classic self-inflicted LCP regression.",
          "Serve it correctly sized and in a modern format (WebP/AVIF) so the payload is small.",
          "Reduce render-blocking CSS/JS so the browser reaches the image sooner; <code>defer</code>/<code>async</code> non-critical scripts.",
          "Improve TTFB (Varnish/Redis) — the image request can't even be discovered until the HTML arrives."
        ] },
        { code:
"<!-- LCP image: prioritised, eager, never lazy, with reserved dimensions -->\n" +
"<img\n" +
"  src=\"hero.webp\"\n" +
"  fetchpriority=\"high\"\n" +
"  loading=\"eager\"\n" +
"  width=\"1200\"\n" +
"  height=\"600\"\n" +
"  alt=\"Hero image\">",
          lang: "html", caption: "Prioritising the LCP image" },
        { note: "Lighthouse flags CSS as a \"render-blocking resource\", but for CSS that is <strong>expected and correct</strong> — the browser must parse CSS before rendering to avoid a flash of unstyled content (which would <em>worsen</em> CLS). The real fix is a smaller/less-unused stylesheet (run a production Tailwind build), not async-loading or inlining \"critical\" CSS.", kind: "exam" },

        { h: "Resolving CLS issues" },
        { p: "CLS is unexpected movement. Every fix is about <strong>reserving space ahead of time</strong> so nothing jumps when it arrives:" },
        { ul: [
          "Set <code>width</code> and <code>height</code> (or an <code>aspect-ratio</code>) on every image, video, iframe and embed so the browser reserves the box before the asset loads.",
          "Reserve space for late/async content — cookie banners, chat widgets, ad slots, review widgets — with <code>min-height</code> or a placeholder, so it doesn't push existing content down.",
          "Don't inject content <em>above</em> existing content, and don't toggle visibility after first render unless the space was pre-allocated.",
          "Use font metric overrides (<code>size-adjust</code>, <code>ascent-override</code>, matching <code>line-height</code>) with <code>font-display: swap</code> so the swapped web font doesn't reflow text."
        ] },
        { code:
"/* Reserve the box for an async-loaded review widget so it can't shift content */\n" +
".reviews-widget {\n" +
"  min-height: 480px; /* the space the widget will occupy once it arrives */\n" +
"}\n\n" +
"/* Or reserve an image's box with aspect-ratio when intrinsic dims aren't set */\n" +
".product-media {\n" +
"  aspect-ratio: 1 / 1;\n" +
"  width: 100%;\n" +
"}",
          lang: "css", caption: "Reserving space to prevent layout shift" },

        { h: "Resolving excessive DOM size" },
        { p: "A large DOM slows initial parsing, style calculation, and Alpine's component scanning. Shrink what the browser must process on initial load:" },
        { ul: [
          "Defer rendering/initialisation of large below-the-fold components with Hyvä's <code>x-defer=\"intersect\"</code> (or fetch heavy off-screen blocks via AJAX on first need) so they aren't in / aren't initialised in the initial response.",
          "Use <code>&lt;template x-if&gt;</code> instead of <code>x-show</code> for rarely-visible content — <code>x-if</code> nodes aren't added to the DOM until the condition is true (trade-off: invisible to search engines).",
          "Reduce nesting depth and avoid deeply nested <code>&lt;template x-if&gt;</code>; paginate or virtualise very long lists."
        ] },
        { note: "<code>loading=\"lazy\"</code> on images defers their <em>download</em> — it does <strong>not</strong> remove the elements from the DOM, so it does nothing for excessive DOM size. To cut DOM size you must keep the nodes out of the initial markup (AJAX) or defer their render (<code>x-intersect</code> / <code>x-defer</code>).", kind: "warn" },

        { h: "The sample-exam scenario — a 500+ element reviews widget below the fold" },
        { p: "A reviews widget with 500+ DOM elements sits below the fold and is flagged for excessive DOM size. The <strong>correct combination</strong> is:" },
        { ol: [
          "<strong>Defer its render until it intersects the viewport</strong> with <code>x-intersect</code> (Alpine plugin) / <code>x-defer=\"intersect\"</code> — the heavy markup is not built on initial load, cutting initial DOM size and main-thread work.",
          "<strong>Reserve the correct space on load</strong> (a placeholder with the widget's eventual height) so that when it renders on scroll it doesn't shift surrounding content — keeping CLS unaffected."
        ] },
        { code:
"<!-- Reserve the box AND defer the render until the section scrolls into view -->\n" +
"<section\n" +
"  x-data=\"{ shown: false }\"\n" +
"  x-intersect.once=\"shown = true\"\n" +
"  style=\"min-height: 600px\">  <!-- reserved space → no layout shift -->\n" +
"  <template x-if=\"shown\">\n" +
"    <div><!-- the 500+ element reviews widget renders here, on demand --></div>\n" +
"  </template>\n" +
"</section>",
          lang: "html", caption: "Deferred render + reserved space (DOM size ↓, CLS unaffected)" },
        { note: "Wrong options on the official question: <code>loading=\"lazy\"</code> on the widget's images (defers downloads, leaves all 500+ nodes in the DOM — DOM size unchanged) and <code>x-defer</code> with <code>interact</code> (defers until a page interaction, not when the element scrolls near — wrong trigger for an off-screen block).", kind: "exam" }
      ],
      keyPoints: [
        "<strong>LCP</strong>: <code>fetchpriority=\"high\"</code> + <code>loading=\"eager\"</code>, never lazy-load the LCP image; modern format + right size; cut render-blocking JS; improve TTFB.",
        "<strong>CLS</strong>: set <code>width</code>/<code>height</code> or <code>aspect-ratio</code> on media/iframes/embeds; reserve space (<code>min-height</code>/placeholder) for late content; don't inject above existing content; use font metric overrides.",
        "<strong>DOM size</strong>: defer render of off-screen components (<code>x-intersect</code>/<code>x-defer=\"intersect\"</code> or AJAX), <code>&lt;template x-if&gt;</code> over <code>x-show</code>, reduce nesting/paginate.",
        "<code>loading=\"lazy\"</code> reduces image <em>downloads</em>, <strong>not</strong> DOM size — the nodes still exist.",
        "Sample-exam: 500+ element off-screen reviews widget → <strong>reserve space</strong> (CLS) + <strong><code>x-intersect</code> deferred render</strong> (DOM size). Not <code>loading=lazy</code>, not <code>x-defer interact</code>."
      ],
      questions: [
        {
          id: "q-7.2-1", type: "multi",
          prompt: "A product page is flagged for <strong>excessive DOM size</strong> because of a customer-reviews widget of 500+ elements that sits below the fold. Which two changes resolve the DOM-size issue while keeping CLS unaffected? (Choose two)",
          options: [
            { id: "A", html: "Reserve the correct space for the widget on load (placeholder / <code>min-height</code>) so it doesn't shift content when it appears." },
            { id: "B", html: "Defer rendering the widget until it scrolls into view using <code>x-intersect</code>." },
            { id: "C", html: "Add <code>loading=\"lazy\"</code> to all images inside the widget." },
            { id: "D", html: "Initialise the widget with <code>x-defer=\"interact\"</code> so it loads on the first page interaction." }
          ],
          answer: ["A", "B"],
          explain: "Deferring the render with <code>x-intersect</code> keeps the 500+ nodes out of the initial DOM (fixes DOM size), and reserving the space keeps CLS unaffected when it renders on scroll (A + B). <code>loading=\"lazy\"</code> (C) only defers image <em>downloads</em> — every node still exists, so DOM size is unchanged. <code>x-defer=\"interact\"</code> (D) waits for a page interaction, the wrong trigger for an off-screen block, and is the documented wrong option.",
          cite: "performance/hyva-performance-tips.html"
        },
        {
          id: "q-7.2-2", type: "single",
          prompt: "The hero image on the homepage is the LCP element and LCP is slow. Which markup gives it the best chance of resolving the LCP issue?",
          code: { lang: "html", code: "<!-- which attributes belong on the LCP hero image? -->\n<img src=\"hero.webp\" width=\"1200\" height=\"600\" alt=\"Hero\">" },
          options: [
            { id: "A", html: "<code>fetchpriority=\"high\" loading=\"eager\"</code> (and do not lazy-load it)" },
            { id: "B", html: "<code>loading=\"lazy\" fetchpriority=\"low\"</code> to free the network for other assets" },
            { id: "C", html: "<code>decoding=\"async\" loading=\"lazy\"</code> so it never blocks the main thread" },
            { id: "D", html: "Remove <code>width</code>/<code>height</code> so the browser can size it from the file" }
          ],
          answer: ["A"],
          explain: "The LCP image should be prioritised and eager and must never be lazy-loaded (A). Lazy-loading or de-prioritising it (B, C) delays the very element LCP measures — the opposite of the fix. Removing dimensions (D) reintroduces layout shift (hurts CLS) and does nothing for LCP.",
          cite: "performance/core-web-vitals.html"
        },
        {
          id: "q-7.2-3", type: "single",
          prompt: "A third-party reviews widget loads asynchronously and pushes the product description down when it arrives, spiking CLS. What is the correct fix?",
          options: [
            { id: "A", html: "Pre-allocate the widget's space with a placeholder / <code>min-height</code> (or <code>aspect-ratio</code>) so the surrounding layout doesn't move when it loads." },
            { id: "B", html: "Add <code>loading=\"lazy\"</code> to the widget container so it downloads later." },
            { id: "C", html: "Wrap the widget in <code>x-show</code> and toggle it after load." },
            { id: "D", html: "Increase the widget's <code>fetchpriority</code> so it arrives before the description renders." }
          ],
          answer: ["A"],
          explain: "CLS from late content is fixed by reserving its space up front so nothing shifts when it arrives (A). <code>loading=\"lazy\"</code> (B) controls download timing, not reserved space, and doesn't stop the shift. <code>x-show</code> (C) keeps the element in the DOM but toggling it in still shifts content unless space is reserved. Boosting priority (D) doesn't guarantee ordering and doesn't address reserved space.",
          cite: "performance/core-web-vitals.html"
        },
        {
          id: "q-7.2-4", type: "single",
          prompt: "Lighthouse reports \"Eliminate render-blocking resources\" pointing at the theme's CSS file. On a Hyvä (Tailwind) store, what is the appropriate response?",
          options: [
            { id: "A", html: "Render-blocking CSS is expected; the real issue is usually file size/unused styles — ensure a production Tailwind build is used. Don't async-load or inline-only-critical CSS." },
            { id: "B", html: "Load the stylesheet asynchronously with <code>media=\"print\" onload</code> to remove it from the critical path." },
            { id: "C", html: "Inline only the \"critical\" CSS and defer the rest to satisfy the warning." },
            { id: "D", html: "Move all CSS into inline <code>&lt;style&gt;</code> tags inside each component." }
          ],
          answer: ["A"],
          explain: "Browsers must parse CSS before rendering to avoid a flash of unstyled content (which would <em>worsen</em> CLS), so the render-blocking flag for CSS is expected; the genuine fix is a smaller stylesheet — a production Tailwind build only ships used utilities (A). Async-loading (B) or critical-CSS splitting (C) causes FOUC and worse CLS, exactly what the docs warn against. Inlining everywhere (D) bloats every page.",
          cite: "performance/measuring-performance.html"
        }
      ]
    },

    /* ===================================================== 7.3 ============ */
    {
      id: "7.3",
      title: "Use performance measuring tooling effectively and follow recommendations (Lighthouse, CWV)",
      examNote: "Following advice to improve performance in pagespeed results. Determining low-hanging fruit in pagespeed recommendations.",
      lesson: [
        { p: "\"Measure first.\" Before changing anything, run the page through the right tool and read its report correctly. The exam tests whether you can pick the right tool for the job, distinguish lab from field data inside PageSpeed, and identify the highest-value (lowest-effort) recommendation to act on first." },

        { h: "The toolbox — and when to use each" },
        { table: { head: ["Goal", "Tool"], rows: [
          ["Fast, repeatable feedback during development", "<strong>Lighthouse</strong> (Chrome DevTools panel) — <em>lab</em>"],
          ["Compare lab scores to what real users experience", "<strong>PageSpeed Insights</strong> — lab + CrUX <em>field</em> side by side"],
          ["Diagnose the <em>root cause</em> of an issue Lighthouse only hints at", "<strong>Chrome Performance Panel</strong> — flame chart, long tasks, layout shifts"],
          ["Monitor real users over time", "<strong>CrUX</strong> or a <strong>RUM</strong> tool (RumVision, Debugbear, …)"],
          ["Track a specific element's timing", "<code>elementtiming</code> + <code>PerformanceObserver</code>"]
        ] } },
        { note: "Lighthouse is lab data — it depends on your machine and network, so treat scores as <strong>directional, not definitive</strong>. Prefer <strong>PageSpeed Insights</strong> over the DevTools panel when the site is publicly accessible, because PSI layers in real CrUX <em>field</em> data for that URL.", kind: "tip" },

        { h: "Reading a PageSpeed / Lighthouse report" },
        { ul: [
          "<strong>Field data (CrUX)</strong> at the top, when available, tells you what real users actually experience — this is what Google ranks on (28-day rolling window).",
          "<strong>Lab data (Lighthouse)</strong> below it is the synthetic run — reproducible, good for iterating on a fix.",
          "<strong>Opportunities</strong> estimate time savings from a specific change (e.g. \"Properly size images — est. 1.2s\"). These are your candidate actions.",
          "<strong>Diagnostics</strong> describe conditions worth investigating (e.g. \"Avoid an excessive DOM size\", \"Minimize main-thread work\") without a single time number.",
          "Every item links to documentation explaining the issue and how to fix it — <strong>follow the tool's specific advice</strong>."
        ] },

        { h: "Determining low-hanging fruit" },
        { p: "Low-hanging fruit = <strong>high impact for low effort</strong>. These are the no- or low-code wins to do first:" },
        { ul: [
          "<strong>Properly size images</strong> / serve modern formats (WebP/AVIF) — usually the largest payload on the page.",
          "<strong>Enable text compression</strong> (gzip/brotli) — a server config flip with broad savings.",
          "<strong>Eliminate render-blocking resources</strong> — <code>defer</code>/<code>async</code> non-critical JS (but remember CSS being render-blocking is expected; the fix there is a smaller stylesheet).",
          "<strong>Defer offscreen images</strong> with <code>loading=\"lazy\"</code> (everything except the LCP image).",
          "<strong>Set image/video dimensions</strong> — a one-line attribute fix that removes layout shift.",
          "Server-side: <strong>Varnish + Redis</strong> attack TTFB with no code changes — Hyvä lists them as the highest-impact-per-effort wins."
        ] },
        { note: "When a recommendation has a big estimated saving <em>and</em> is a config/attribute change rather than a refactor, it's the first thing to do. Compare estimated savings across the Opportunities list and order your work by impact-per-effort.", kind: "exam" },

        { h: "When Lighthouse isn't enough" },
        { p: "Lighthouse gives a scored report but doesn't always pinpoint the cause. When it flags something vague (\"Minimize main-thread work\") and the cause isn't obvious, switch to the <strong>Chrome Performance Panel</strong>: record a trace, then look for <strong>long tasks (red)</strong> and <strong>layout shifts</strong> — the two most common causes of poor CWV. Use it to confirm a fix actually reduced main-thread work." },

        { h: "Hyvä's own performance guidance" },
        { ul: [
          "Hyvä already ships far less JS/CSS than Luma and includes Speculation Rules + bfcache out of the box.",
          "Highest-impact, zero-code config: <strong>Varnish</strong> FPC (cuts TTFB) and <strong>Redis</strong> cache/session.",
          "Restrict <strong>Allow Countries</strong> — Magento ships every country in a directory JSON loaded on address/checkout pages; trimming it shrinks that payload.",
          "Images: lazy-load below-fold, always set <code>width</code>/<code>height</code>, use WebP/AVIF, never animated GIFs (use <code>&lt;video&gt;</code>).",
          "JS/Alpine: <code>x-defer=\"intersect\"</code> for off-screen components (selectively — over-using it can <em>increase</em> blocking time), defer third-party scripts until the <code>init-external-scripts</code> interaction event.",
          "CSS: avoid overusing arbitrary Tailwind values (<code>w-[123px]</code>) — each generates a unique unshared rule and grows the stylesheet.",
          "DOM: <code>&lt;template x-if&gt;</code> over <code>x-show</code> for rarely-shown content; load heavy off-screen blocks via AJAX."
        ] }
      ],
      keyPoints: [
        "Tool fit: Lighthouse (DevTools) = fast lab feedback; <strong>PageSpeed Insights</strong> = lab + CrUX field side-by-side (prefer it for public sites); <strong>Performance Panel</strong> = root-cause flame chart (long tasks + shifts); CrUX/RUM = real users over time.",
        "PSI <strong>Opportunities</strong> = estimated time savings (candidate actions); <strong>Diagnostics</strong> = conditions to investigate. Each item links to fix docs — follow the specific advice.",
        "Low-hanging fruit = high impact, low effort: size images / modern formats, enable text compression, defer offscreen images, set dimensions, defer non-critical JS, Varnish+Redis for TTFB.",
        "Lab (Lighthouse) is directional (your machine/network); field (CrUX, 28-day window) is what Google ranks on.",
        "Render-blocking <em>CSS</em> is expected — don't chase that warning by async-loading; fix it by shrinking the stylesheet (production Tailwind build)."
      ],
      questions: [
        {
          id: "q-7.3-1", type: "single",
          prompt: "You want to compare your lab Lighthouse scores against what real visitors actually experience for a publicly accessible storefront URL. Which tool is the right choice?",
          options: [
            { id: "A", html: "<strong>PageSpeed Insights</strong> — it runs the same Lighthouse tests but also layers in CrUX field data for the URL." },
            { id: "B", html: "The Lighthouse panel in Chrome DevTools, run a few times and averaged." },
            { id: "C", html: "The Chrome Performance Panel trace." },
            { id: "D", html: "The <code>elementtiming</code> attribute on every element." }
          ],
          answer: ["A"],
          explain: "PSI runs Lighthouse and adds real CrUX field data side-by-side, so you can see whether your lab scores match real users — the docs say prefer PSI over the DevTools panel for public sites (A). The DevTools panel (B) is lab-only. The Performance Panel (C) diagnoses root cause, not field-vs-lab comparison. <code>elementtiming</code> (D) instruments a single element.",
          cite: "performance/measuring-performance.html"
        },
        {
          id: "q-7.3-2", type: "single",
          prompt: "PageSpeed reports several issues for a category page. Which is the best example of \"low-hanging fruit\" — high impact for low effort — to act on first?",
          options: [
            { id: "A", html: "Properly size and serve images in WebP/AVIF, and enable text compression — large savings from config/attribute changes, no refactor." },
            { id: "B", html: "Rewrite the category listing as a single-page app to cut DOM size." },
            { id: "C", html: "Migrate the whole catalogue to a headless front-end." },
            { id: "D", html: "Replace Alpine with a heavier framework that batches DOM updates." }
          ],
          answer: ["A"],
          explain: "Low-hanging fruit is the biggest saving for the least effort: correctly sized/modern-format images and enabling compression are config/attribute changes with large payload savings (A). A SPA rewrite (B), going headless (C), or swapping the JS framework (D) are major, risky refactors — the opposite of low-hanging fruit.",
          cite: "performance/hyva-performance-tips.html"
        },
        {
          id: "q-7.3-3", type: "single",
          prompt: "Lighthouse flags \"Minimize main-thread work\" but doesn't say which script is responsible. What's the most effective next step to find the root cause?",
          options: [
            { id: "A", html: "Record a trace in the Chrome <strong>Performance Panel</strong> and look for long tasks (red) and layout shifts." },
            { id: "B", html: "Re-run Lighthouse several more times until the warning disappears." },
            { id: "C", html: "Read the CrUX field data — it will name the offending script." },
            { id: "D", html: "Add <code>elementtiming</code> to the <code>&lt;body&gt;</code>." }
          ],
          answer: ["A"],
          explain: "When Lighthouse flags a problem but not the cause, the Performance Panel's flame chart shows exactly what runs on the main thread; long tasks (red) and layout shifts are the prime suspects (A). Re-running Lighthouse (B) won't change the cause. CrUX (C) aggregates metrics, it doesn't name scripts. <code>elementtiming</code> (D) tracks element visibility, not main-thread work.",
          cite: "performance/measuring-performance.html"
        }
      ]
    }
  ]
});
