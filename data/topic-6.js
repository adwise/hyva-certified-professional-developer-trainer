/* Topic 6 — Alpine.js and JavaScript (23% of exam) */
HYVA.registerTopic({
  id: 6,
  title: "Alpine.js and JavaScript",
  short: "Alpine & JS",
  weight: 23,
  blurb: "Customizing Alpine logic upgrade-safely, building reusable and decoupled (event-driven, non-nested) components, loading external JS without hurting Core Web Vitals, deferring large DOM, and writing CSP-safe JavaScript without unsafe-eval or unsafe-inline.",
  objectives: [

    /* ===================================================== 6.1 ============ */
    {
      id: "6.1",
      title: "Customize Alpine component logic in an upgradable manner",
      examNote: "Overriding global JS functions using Proxy or wrapper. Calling the original function maintaining the correct object context. Using global functions instead of inline functions with Alpine.data().",
      lesson: [
        { p: "Copying a whole <code>.phtml</code> template into a child theme to tweak one JavaScript function is the trap. If the original file changes in a newer Hyvä release, your copy <strong>masks</strong> the change and you silently lose bug fixes and new features. The upgrade-safe pattern leans on a JavaScript language feature PHP doesn't have: functions, methods and object properties can be <strong>re-declared</strong> after the fact." },

        { h: "The recipe: override only the function, in a later template" },
        { ol: [
          "Find the template that contains the original JS (e.g. <code>Hyva_Theme::page/js/hyva.phtml</code>).",
          "Find the layout block declaration for it.",
          "Declare a new block rendered <em>after</em> the original (same container + <code>after=\"…\"</code>, or <code>before.body.end</code>).",
          "In the new template, override only the function/method you need — keep delegating to the original for everything else."
        ] },

        { h: "Wrapping a global helper — hyva.formatPrice" },
        { p: "<code>hyva.formatPrice</code> lives on the global <code>window.hyva</code> object. Capture the original, re-declare it, and call the original for the cases you don't change. Use the <code>function</code> keyword (not an arrow) so the magic <code>arguments</code> object captures any future parameters, and <code>apply(this, arguments)</code> to forward them with the right context." },
        { code:
"<script>\n" +
"  // Wrap everything in an IIFE so nothing leaks into global scope.\n" +
"  (() => {\n" +
"    // 1) Keep a reference to the original method\n" +
"    const origFormatPrice = hyva.formatPrice;\n\n" +
"    // 2) Re-declare it. `function` (not arrow) gives us `arguments`.\n" +
"    hyva.formatPrice = function (value, showSign, options = {}) {\n" +
"      if (value > 0) {\n" +
"        // 3) Delegate to the original, forwarding ALL arguments + context\n" +
"        return origFormatPrice.apply(this, arguments);\n" +
"      }\n" +
"      return '<?= $escaper->escapeJs(__(\\'FREE!\\')) ?>';\n" +
"    };\n" +
"  })();\n" +
"</script>",
          lang: "html", caption: "Override hyva.formatPrice while delegating to the original" },
        { note: "Calling the original via <code>origFn.apply(this, arguments)</code> keeps the correct object context and forwards every argument — including ones a future Hyvä version may add. Multiple modules can wrap the same function this way without conflict, because each captures the previous reference.", kind: "tip" },

        { h: "Customizing an Alpine component (mutate the returned instance)" },
        { p: "Many Hyvä components are produced by <code>init*</code> constructor functions called from <code>x-data</code>, e.g. <code>x-data=\"initConfigurableOptions()\"</code>. To change a <em>method</em> of the component, wrap the constructor, then mutate the instance it returns before handing it back." },
        { code:
"<script>\n" +
"  (() => {\n" +
"    const origInitConfigurableOptions = initConfigurableOptions;\n\n" +
"    window.initConfigurableOptions = function () {\n" +
"      // Build the original component instance\n" +
"      const instance = origInitConfigurableOptions.apply(this, arguments);\n\n" +
"      // Wrap one of its methods\n" +
"      const origInit = instance.init;\n" +
"      instance.init = function () {\n" +
"        origInit.apply(instance, arguments); // correct context = instance\n" +
"        for (const [attributeId, options] of Object.entries(instance.allowedAttributeOptions)) {\n" +
"          if (options.length === 1) {\n" +
"            instance.changeOption(attributeId, Object.values(options)[0].id);\n" +
"          }\n" +
"        }\n" +
"      };\n" +
"      return instance;\n" +
"    };\n" +
"  })();\n" +
"</script>",
          lang: "html", caption: "Wrap an Alpine constructor and mutate the returned instance's method" },

        { h: "The same thing with a Proxy" },
        { p: "A <code>Proxy</code> is technically equivalent to the explicit-reference wrapper — neither can do anything the other can't. The handler's <code>apply(target, thisArg, argArray)</code> trap is <em>not</em> the same as a function's own <code>apply()</code>: it intercepts the call so you forward with <code>target.apply(thisArg, argArray)</code>." },
        { code:
"<script>\n" +
"  hyva.formatPrice = new Proxy(hyva.formatPrice, {\n" +
"    apply(target, thisArg, argArray) {\n" +
"      const value = argArray[0];\n" +
"      if (value > 0) {\n" +
"        return target.apply(thisArg, argArray); // call original\n" +
"      }\n" +
"      return '<?= $escaper->escapeJs(__(\\'FREE!\\')) ?>';\n" +
"    }\n" +
"  });\n" +
"</script>",
          lang: "html", caption: "Same override expressed as a Proxy" },
        { p: "For overriding a component <em>property</em> with custom logic, either set it on the instance after construction, or use <code>Object.defineProperty</code> / a property-access <code>Proxy</code> with <code>Reflect.get</code>/<code>Reflect.set</code> as the fallback." },

        { h: "Use global functions, not inline Alpine objects" },
        { p: "Inline <code>x-data=\"{...}\"</code> can't be overridden from another template — there is no name to re-declare. Registering logic as a named constructor (a global <code>init*</code> function, or via <code>Alpine.data('name', fn)</code> in <code>alpine:init</code>) gives you the seam a child theme needs. This is also the CSP-safe shape (see 6.6)." },
        { code:
"<script>\n" +
"  function initMyComponent() {\n" +
"    return {\n" +
"      open: false,\n" +
"      toggle() { this.open = !this.open; }\n" +
"    };\n" +
"  }\n" +
"  window.addEventListener(\n" +
"    'alpine:init',\n" +
"    () => Alpine.data('initMyComponent', initMyComponent),\n" +
"    {once: true}\n" +
"  );\n" +
"</script>\n" +
"<!-- referenced WITHOUT parentheses when registered via Alpine.data() -->\n" +
"<div x-data=\"initMyComponent\"></div>",
          lang: "html", caption: "Register a named constructor so it can be overridden later" }
      ],
      keyPoints: [
        "Don't copy a whole template to change one JS function — the copy <strong>masks</strong> future upstream changes. Inject a <em>later</em> template that re-declares only that function.",
        "Capture the original, re-declare with the <code>function</code> keyword (for <code>arguments</code>), and delegate with <code>origFn.apply(this, arguments)</code> to keep context + forward all args.",
        "To customize an Alpine component method, wrap the <code>init*</code> constructor and mutate the returned <strong>instance</strong> (constructor-only override isn't enough).",
        "A <code>Proxy</code> is equivalent to the wrapper; its <code>apply(target, thisArg, argArray)</code> trap forwards via <code>target.apply(thisArg, argArray)</code>. Properties → <code>Object.defineProperty</code> or a Proxy with <code>Reflect</code>.",
        "Inline <code>x-data=\"{...}\"</code> has no name to override — register logic as a global function / <code>Alpine.data()</code> so it stays customizable."
      ],
      questions: [
        {
          id: "q-6.1-1", type: "single",
          prompt: "You need to make <code>hyva.formatPrice</code> return <code>FREE!</code> for a zero price but keep stock formatting for everything else, in an upgrade-safe way. What is the recommended approach?",
          options: [
            { id: "A", html: "Copy <code>Hyva_Theme::page/js/hyva.phtml</code> into your child theme and edit <code>formatPrice</code> there." },
            { id: "B", html: "In a template rendered <em>after</em> the original, capture <code>const orig = hyva.formatPrice</code>, re-declare <code>hyva.formatPrice</code>, and call <code>orig.apply(this, arguments)</code> for the non-zero case." },
            { id: "C", html: "Add <code>unsafe-eval</code> and redefine the function with <code>eval()</code>." },
            { id: "D", html: "Delete the original block in layout and declare a brand-new one that re-implements all of <code>hyva.phtml</code>." }
          ],
          answer: ["B"],
          explain: "Re-declaring only the one function in a later template (B) lets future changes to the rest of <code>hyva.phtml</code> still apply. Copying the whole template (A) and re-implementing it (D) both mask upstream changes — the exact problem we're avoiding. <code>eval()</code> (C) needs <code>unsafe-eval</code> and is never required here.",
          cite: "writing-code/patterns/overriding-js.html"
        },
        {
          id: "q-6.1-2", type: "multi",
          prompt: "When wrapping a global function to delegate to the original, why use the <code>function</code> keyword and <code>apply(this, arguments)</code>? (Choose two)",
          options: [
            { id: "A", html: "An arrow function has no <code>arguments</code> object, so a future extra parameter wouldn't be forwarded." },
            { id: "B", html: "<code>apply(this, arguments)</code> calls the original with the correct object context and passes along every argument." },
            { id: "C", html: "<code>function</code> is required by Alpine for any code inside a <code>&lt;script&gt;</code> tag." },
            { id: "D", html: "Arrow functions cannot be assigned to <code>window</code> properties." }
          ],
          answer: ["A", "B"],
          explain: "The <code>function</code> keyword gives access to the magic <code>arguments</code> object so new parameters are captured (A), and <code>apply(this, arguments)</code> preserves context and forwards all arguments to the original (B). Alpine has no such <code>function</code>-keyword requirement (C), and arrow functions can absolutely be assigned to <code>window</code> (D).",
          cite: "writing-code/patterns/overriding-js.html"
        },
        {
          id: "q-6.1-3", type: "single",
          prompt: "You must change the behaviour of the <code>init()</code> method on the component returned by <code>initConfigurableOptions()</code>. Replacing only the constructor function isn't enough. What do you do?",
          options: [
            { id: "A", html: "Wrap the constructor, call the original to get the <code>instance</code>, then re-declare <code>instance.init</code> (delegating to the original <code>init</code>), and return the mutated instance." },
            { id: "B", html: "Add inline <code>x-init</code> logic with the new behaviour and ignore the constructor." },
            { id: "C", html: "Set <code>window.initConfigurableOptions = null</code> and re-declare the component from scratch inline." },
            { id: "D", html: "Override the constructor return value's <code>init</code> with an arrow function so <code>this</code> binds lexically." }
          ],
          answer: ["A"],
          explain: "Components are objects; methods like <code>init</code> live on the instance, so you wrap the constructor, capture the instance, and re-declare <code>instance.init</code> while delegating to the original (A). Inline <code>x-init</code> (B) isn't reusable/overridable and duplicates logic. Nulling and re-implementing (C) is exactly the masking problem. An arrow <code>init</code> (D) would break <code>this</code> binding to the component instance.",
          cite: "writing-code/patterns/overriding-js.html"
        },
        {
          id: "q-6.1-4", type: "single",
          prompt: "Which statement about overriding with a <code>Proxy</code> versus an explicit-reference wrapper is correct?",
          options: [
            { id: "A", html: "They are technically equivalent; the Proxy handler's <code>apply(target, thisArg, argArray)</code> trap forwards to the original with <code>target.apply(thisArg, argArray)</code>." },
            { id: "B", html: "A Proxy is the only way to call the original function with the correct context." },
            { id: "C", html: "A Proxy avoids needing <code>unsafe-eval</code>, while a wrapper does not." },
            { id: "D", html: "The Proxy <code>apply</code> trap is identical to <code>Function.prototype.apply</code>." }
          ],
          answer: ["A"],
          explain: "Both approaches do the same thing (A); the docs note a Proxy only looks shorter because it has fewer comments. A plain wrapper also calls the original with the right context (B is false). Neither needs <code>unsafe-eval</code> (C). The handler's <code>apply</code> trap is a different signature from a function's own <code>apply</code> (D).",
          cite: "writing-code/patterns/overriding-js.html"
        }
      ]
    },

    /* ===================================================== 6.2 ============ */
    {
      id: "6.2",
      title: "Design JavaScript components to be reused on different pages or multiple times on a single page",
      examNote: "Avoid rendering script instance specific values in the JS by using data attributes instead.",
      lesson: [
        { p: "An Alpine init function returns a fresh state object each time it's called, so the <em>same</em> function can drive many components on a page — each gets its own independent state. The problem starts when you bake <strong>instance-specific values</strong> (a product ID, a config flag) into the JavaScript itself: that JS can no longer be reused, and it can't be cached because every instance needs a different copy." },

        { h: "The anti-pattern: a unique function per instance" },
        { p: "One way to give each component its own data is to render a unique function name suffix with PHP. It works, but it inflates the DOM and ships duplicated script for every instance — use it only when truly unavoidable." },
        { code:
"<?php $uniqueId = uniqid(); ?>\n" +
"<script>\n" +
"    function initMyComponent_<?= $uniqueId ?>() {\n" +
"        return {\n" +
"            productId: <?= $product->getId() ?>, // baked into the JS\n" +
"            // more code\n" +
"        };\n" +
"    }\n" +
"</script>\n" +
"<div x-data=\"initMyComponent_<?= $uniqueId ?>()\">more code</div>",
          lang: "html", caption: "Anti-pattern: instance-specific values rendered INTO the JS (duplicated per instance)" },
        { note: "Per-instance unique functions inflate DOM size through duplication. Only reach for this when absolutely necessary.", kind: "warn" },

        { h: "Better: pass instance values as an init argument" },
        { p: "Define the function once and pass the per-instance data as a config argument. The function body is rendered a single time; only the small argument object differs per instance." },
        { code:
"<script>\n" +
"    function initMyComponent(config) {\n" +
"        return {\n" +
"            productId: config.productId,\n" +
"            // more code\n" +
"        };\n" +
"    }\n" +
"</script>\n" +
"<div x-data=\"initMyComponent({productId: <?= $product->getId() ?>})\">more code</div>\n" +
"<div x-data=\"initMyComponent({productId: <?= $otherProduct->getId() ?>})\">more code</div>",
          lang: "html", caption: "Reusable: one function, per-instance config passed as an argument" },

        { h: "Best for CSP / many instances: data-* attributes" },
        { p: "Read instance values from the element's <code>dataset</code> inside the component. The constructor takes no per-instance arguments at all, so it can be registered once with <code>Alpine.data()</code> and reused everywhere — this is also the only argument-passing style the Alpine CSP build allows (see 6.6)." },
        { code:
"<script>\n" +
"  function initProductTile() {\n" +
"    return {\n" +
"      productId: null,\n" +
"      qty: 1,\n" +
"      init() {\n" +
"        // Per-instance values come from the DOM, not from rendered JS\n" +
"        this.productId = parseInt(this.$root.dataset.productId, 10);\n" +
"      },\n" +
"      addToCart() { /* uses this.productId */ }\n" +
"    };\n" +
"  }\n" +
"  window.addEventListener('alpine:init',\n" +
"    () => Alpine.data('initProductTile', initProductTile), {once: true});\n" +
"</script>\n\n" +
"<div x-data=\"initProductTile\" data-product-id=\"<?= (int) $productA->getId() ?>\">…</div>\n" +
"<div x-data=\"initProductTile\" data-product-id=\"<?= (int) $productB->getId() ?>\">…</div>\n" +
"<div x-data=\"initProductTile\" data-product-id=\"<?= (int) $productC->getId() ?>\">…</div>",
          lang: "html", caption: "One registered constructor, configured per instance via data- attributes" },
        { ul: [
          "The <code>&lt;script&gt;</code> with the function is identical on every page → the browser/HTTP cache can reuse it.",
          "When the function holds mostly shared code, define it once and pass values in — don't duplicate it.",
          "When the function is mostly item-specific values with little shared code, either the argument or unique-suffix approach is fine, but data-attributes keep the JS reusable and CSP-safe.",
          "Always escape rendered values: <code>$escaper->escapeHtmlAttr()</code> in a <code>data-</code> attribute, <code>$escaper->escapeJs()</code> in a JS string."
        ] }
      ],
      keyPoints: [
        "Same init function called N times = N independent state objects → reuse it for repeated components instead of writing N functions.",
        "Don't bake instance-specific values (product id, flags) into the JS — that breaks reuse and caching and duplicates script per instance.",
        "Prefer passing per-instance data as an init argument, or — best for many instances / CSP — read it from <code>this.$root.dataset</code> (<code>data-*</code> attributes).",
        "A unique <code>init…_&lt;uniqid&gt;()</code> per instance inflates the DOM; use only when unavoidable.",
        "Escape rendered values: <code>escapeHtmlAttr()</code> for <code>data-</code> attributes, <code>escapeJs()</code> for JS strings."
      ],
      questions: [
        {
          id: "q-6.2-1", type: "single",
          prompt: "A product tile component must appear 24 times on a category listing page, each bound to a different product ID. What is the recommended way to supply each tile's ID without breaking reuse or caching?",
          options: [
            { id: "A", html: "Render a unique <code>initProductTile_&lt;uniqid&gt;()</code> function for each tile with the ID hard-coded inside it." },
            { id: "B", html: "Define one constructor, register it with <code>Alpine.data()</code>, and read the ID from <code>this.$root.dataset.productId</code> set via a <code>data-product-id</code> attribute on each element." },
            { id: "C", html: "Store all 24 IDs in a global array and have each component guess its index." },
            { id: "D", html: "Inline a separate <code>x-data=\"{ productId: 123, … }\"</code> object literal on each tile." }
          ],
          answer: ["B"],
          explain: "One registered constructor reading per-instance values from <code>data-</code> attributes (B) keeps the JS identical (cacheable) and reusable, and is CSP-safe. Unique per-instance functions (A) and inline object literals (D) duplicate script and inflate the DOM. A shared global array with index-guessing (C) is fragile and the docs treat it as a last resort.",
          cite: "writing-code/patterns/avoid-conflicting-state-between-alpine-components.html"
        },
        {
          id: "q-6.2-2", type: "single",
          prompt: "Why is rendering instance-specific values directly into the JavaScript (e.g. a unique function per component) discouraged?",
          options: [
            { id: "A", html: "It makes the JavaScript impossible to minify." },
            { id: "B", html: "Alpine cannot call functions whose names contain numbers." },
            { id: "C", html: "It inflates DOM size through duplication and the per-instance script can't be reused or cached." },
            { id: "D", html: "It requires <code>unsafe-inline</code> in every case." }
          ],
          answer: ["C"],
          explain: "Each unique function is a fresh chunk of duplicated markup/script that can't be shared between instances, inflating DOM size (C) — the docs warn to use it only when absolutely necessary. Minification (A) and numeric names (B) are not the issue, and the duplication problem is about reuse/caching, not inherently about <code>unsafe-inline</code> (D).",
          cite: "writing-code/patterns/avoid-conflicting-state-between-alpine-components.html"
        },
        {
          id: "q-6.2-3", type: "single",
          prompt: "Inside an Alpine component, how do you read a per-instance value passed via a <code>data-product-id</code> attribute on the component's root element?",
          code: { lang: "html", code: "<div x-data=\"initProductTile\" data-product-id=\"42\">…</div>" },
          options: [
            { id: "A", html: "<code>this.$root.dataset.productId</code>" },
            { id: "B", html: "<code>this.getAttribute('product-id')</code>" },
            { id: "C", html: "<code>Alpine.data('product-id')</code>" },
            { id: "D", html: "<code>this.$data.productId</code>" }
          ],
          answer: ["A"],
          explain: "<code>this.$root</code> is the component's root element; <code>.dataset.productId</code> reads the <code>data-product-id</code> attribute (camelCased) — exactly the CSP-safe argument pattern. The component object has no <code>getAttribute</code> (B). <code>Alpine.data()</code> registers constructors, it doesn't read attributes (C). <code>$data</code> is the reactive state, not the element's dataset (D).",
          cite: "writing-code/csp/alpine-csp-example-component.html"
        }
      ]
    },

    /* ===================================================== 6.3 ============ */
    {
      id: "6.3",
      title: "Load .js files without impacting performance metrics",
      examNote: "Use init-external-scripts and facades.",
      lesson: [
        { p: "Loading external JavaScript synchronously hurts PageSpeed/Core Web Vitals: parsing blocks the main thread, which blocks rendering. The fix is to <strong>defer</strong> loading the script until it's actually needed — on first interaction, on a specific element interaction, or when the relevant part scrolls into view." },
        { note: "Never do this — it's render-blocking and lowers page-rank metrics:<br><code>&lt;script src=\"https://www.example.com/render-blocking-script.js\"&gt;&lt;/script&gt;</code>. Instead, create the <code>&lt;script&gt;</code> element programmatically when needed.", kind: "warn" },

        { h: "init-external-scripts — defer until ANY page interaction" },
        { p: "Hyvä dispatches the <code>init-external-scripts</code> event on the <code>window</code> the first time any of <code>touchstart</code>, <code>mouseover</code>, <code>wheel</code>, <code>scroll</code> or <code>keydown</code> fires, and only once. It's the right home for page-wide marketing/analytics tags (GTM, GA, pixels, HotJar) that have nothing to do with the UI." },
        { code:
"<script>\n" +
"  // Load page-wide tracking only after the first user interaction.\n" +
"  window.addEventListener('init-external-scripts', () => {\n" +
"    (function(w,d,s,l,i){\n" +
"      w[l]=w[l]||[];\n" +
"      w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});\n" +
"      const f=d.getElementsByTagName(s)[0], j=d.createElement(s);\n" +
"      j.async=true;\n" +
"      j.src='https://www.googletagmanager.com/gtm.js?id='+i;\n" +
"      f.parentNode.insertBefore(j,f);\n" +
"    })(window,document,'script','dataLayer','GTM-XXXXXX');\n" +
"  }, {once: true, passive: true});\n" +
"</script>",
          lang: "html", caption: "Defer GTM until first interaction with init-external-scripts" },
        { note: "<code>init-external-scripts</code> is available since Hyvä 1.1.20 / 1.2.0. On the order success page it fires on load instead of waiting, to guarantee conversion tracking. Loading <em>many</em> libraries on this single event can hurt INP — if a script is only used on one page part, load it from there instead.", kind: "info" },

        { h: "Defer until a SPECIFIC element interaction" },
        { p: "When a library is only needed for one widget (a form, a player), load it programmatically when that element is interacted with — returning a Promise so you can act once it's ready." },
        { code:
"<form x-data=\"initMyForm\">\n" +
"  <input type=\"text\" name=\"example\">\n" +
"</form>\n" +
"<script>\n" +
"  function initMyForm() {\n" +
"    const form = this.$root;\n" +
"    function load() {\n" +
"      return new Promise(resolve => {\n" +
"        const script = document.createElement('script');\n" +
"        script.type = 'text/javascript';\n" +
"        script.src = '<?= $escaper->escapeJs($block->getViewFileUrl(\\'Example_Module::js/library.js\\')) ?>';\n" +
"        script.async = true;\n" +
"        script.onload = resolve;\n" +
"        document.head.appendChild(script);\n" +
"      });\n" +
"    }\n" +
"    return {\n" +
"      init() {\n" +
"        Array.from(form.elements).forEach(input =>\n" +
"          input.addEventListener('focus',\n" +
"            () => load().then(() => this.doSomethingWithTheLibrary()),\n" +
"            {once: true, passive: true}));\n" +
"      },\n" +
"      doSomethingWithTheLibrary() {}\n" +
"    };\n" +
"  }\n" +
"  window.addEventListener('alpine:init', () => Alpine.data('initMyForm', initMyForm), {once: true});\n" +
"</script>",
          lang: "html", caption: "Load a library only when a form field is focused" },

        { h: "Facades — defer without causing layout shift (CLS)" },
        { p: "Some scripts (live chat, video embeds, search widgets) affect the UI, so deferring them naively causes a content layout shift when they finally appear. A <strong>facade</strong> is a lightweight placeholder that takes up the <em>same space</em> and looks like the real thing (e.g. a static video thumbnail with a play button). On interaction, the heavy script loads and the facade is swapped for the real widget." },
        { code:
"<button data-role=\"init-live-chat\"\n" +
"        class=\"btn btn-primary /* reserve the real button's size to avoid CLS */\">\n" +
"  <?= $escaper->escapeHtml(__('Click to chat!')) ?>\n" +
"</button>\n" +
"<script>\n" +
"  const liveChatButton = document.querySelector('[data-role=\"init-live-chat\"]');\n" +
"  liveChatButton.addEventListener('click', () => {\n" +
"    // load the live-chat vendor script here, then:\n" +
"    liveChatButton.click(); // open the real panel without a second user click\n" +
"  }, {once: true});\n" +
"</script>",
          lang: "html", caption: "Live-chat facade: a placeholder button that loads the real script on click" },
        { note: "Good facade candidates: live chat, search providers, YouTube/Vimeo embeds. The facade element's classes/ids/data-* and DOM position should match the real widget so the vendor script replaces it cleanly.", kind: "tip" },

        { h: "Defer until scroll (below-the-fold embeds)" },
        { p: "For embeds far below the fold (review carousels, Instagram feeds, Google Maps), defer until the area scrolls into view with the Alpine <code>x-intersect</code> plugin (or the native Intersection Observer). Many visitors never scroll that far, so loading on page load is wasted cost." }
      ],
      keyPoints: [
        "Synchronous external <code>&lt;script src&gt;</code> is render-blocking → lower CWV. Create the script element programmatically only when needed.",
        "<code>init-external-scripts</code> (Hyvä 1.1.20/1.2.0+) fires once on first interaction (<code>touchstart/mouseover/wheel/scroll/keydown</code>) — the home for page-wide tags (GTM/GA/pixels).",
        "Loading many libraries on <code>init-external-scripts</code> can hurt INP — load per-element-needed scripts from that element's interaction instead.",
        "A <strong>facade</strong> = lightweight placeholder of the same size that loads the heavy script on interaction → defers cost AND avoids CLS (live chat, video, search).",
        "Below-the-fold embeds → defer on scroll with <code>x-intersect</code> / Intersection Observer. Escape generated URLs with <code>escapeUrl()</code>/<code>escapeJs()</code>."
      ],
      questions: [
        {
          id: "q-6.3-1", type: "single",
          prompt: "You need to load Google Tag Manager without hurting Core Web Vitals, page-wide. What's the idiomatic Hyvä approach?",
          options: [
            { id: "A", html: "Add a <code>&lt;script src&gt;</code> to the <code>&lt;head&gt;</code> so it loads as early as possible." },
            { id: "B", html: "Listen for the <code>init-external-scripts</code> event (fires once on first interaction) and inject the GTM snippet in the handler." },
            { id: "C", html: "Load it inside <code>alpine:init</code> so Alpine controls timing." },
            { id: "D", html: "Inline the whole GTM library into a cached block." }
          ],
          answer: ["B"],
          explain: "<code>init-external-scripts</code> defers GTM until the first user interaction and dispatches only once (B), keeping the main thread free during initial render. A head <code>&lt;script src&gt;</code> (A) is exactly the render-blocking pattern to avoid. <code>alpine:init</code> (C) fires during Alpine bootstrap, not deferred. Inlining the library into a cached block (D) ships it on every load and breaks under strict CSP.",
          cite: "writing-code/patterns/loading-external-javascript.html"
        },
        {
          id: "q-6.3-2", type: "single",
          prompt: "A live-chat widget must remain visible immediately (so users can open it), but its heavy vendor script tanks page load and causes layout shift when it initializes. What technique solves both?",
          options: [
            { id: "A", html: "A facade: render a lightweight placeholder button taking the same space, and load the real script when the user clicks it." },
            { id: "B", html: "Load the chat script with <code>x-intersect</code> when the footer scrolls into view." },
            { id: "C", html: "Add <code>loading=\"lazy\"</code> to the chat iframe." },
            { id: "D", html: "Increase the block's <code>cache_lifetime</code> so the script is cached." }
          ],
          answer: ["A"],
          explain: "A facade reserves the real widget's space (no CLS) and defers the vendor script until interaction (A) — the documented pattern for live chat/video/search. <code>x-intersect</code> (B) is for below-the-fold embeds, but chat must be visible above the fold. <code>loading=\"lazy\"</code> (C) only affects image/iframe fetch, not the blocking script or CLS. Caching (D) doesn't change when the script executes.",
          cite: "writing-code/patterns/loading-external-javascript.html"
        },
        {
          id: "q-6.3-3", type: "multi",
          prompt: "Which are valid triggers for deferring external JavaScript in Hyvä? (Choose two)",
          options: [
            { id: "A", html: "The first user interaction anywhere on the page, via the <code>init-external-scripts</code> event." },
            { id: "B", html: "A specific element interaction (e.g. a form field gaining focus), loading the script in that handler." },
            { id: "C", html: "When the browser's HTTP cache is flushed." },
            { id: "D", html: "When the PHP block's <code>cache_lifetime</code> expires." }
          ],
          answer: ["A", "B"],
          explain: "The documented deferral triggers are: any page interaction via <code>init-external-scripts</code> (A), a specific element interaction (B), and scrolling into view. Cache flushing (C) and block cache lifetime (D) are server/caching concerns unrelated to when client-side scripts load.",
          cite: "writing-code/patterns/loading-external-javascript.html"
        }
      ]
    },

    /* ===================================================== 6.4 ============ */
    {
      id: "6.4",
      title: "Design decoupled components without nesting",
      examNote: "Using events to trigger updates between related components instead of relying on nesting Alpine components. Moving related components into different parts of a page.",
      lesson: [
        { p: "Nesting one Alpine component inside another couples them: the inner component depends on the outer scope's shape and position in the DOM tree. In Alpine v2 the outer scope isn't even accessible from a nested component; in v3 it is, but relying on it still produces brittle, conflict-prone code that can't be moved elsewhere on the page. The decoupled alternative is to make components communicate with <strong>custom events</strong>." },

        { h: "Dispatching an event from one component" },
        { p: "Any component can fire a native browser event with <code>$dispatch('event-name', detail)</code>. The detail object is delivered on <code>event.detail</code>." },
        { code:
"<div x-data>\n" +
"  <button @click.prevent=\"$dispatch('name-changed', { name: 'John Doe' })\">John Doe</button>\n" +
"  <button @click.prevent=\"$dispatch('name-changed', { name: 'Jane Doe' })\">Jane Doe</button>\n" +
"</div>",
          lang: "html", caption: "Dispatch a custom event with a detail payload" },

        { h: "Listening in another component" },
        { p: "A separate component listens with <code>@name-changed.window=\"handler(event)\"</code>. The <code>.window</code> modifier is what lets the listener live <em>anywhere</em> on the page — the two components don't have to be nested or even near each other." },
        { code:
"<script>\n" +
"  function initComponent() {\n" +
"    return {\n" +
"      name: 'unknown',\n" +
"      handleNameChange(event) { this.name = event.detail.name; }\n" +
"    };\n" +
"  }\n" +
"</script>\n" +
"<div x-data=\"initComponent()\" @name-changed.window=\"handleNameChange(event)\">\n" +
"  <span x-text=\"`Name is: ${name}`\"></span>\n" +
"</div>",
          lang: "html", caption: "Listen for a window-level custom event in a sibling/distant component" },
        { p: "With many listeners, move them into the component via an <code>eventListeners</code> object bound with <code>x-bind</code> (Alpine v2: <code>x-spread</code>):" },
        { code:
"<script>\n" +
"  function initComponent() {\n" +
"    return {\n" +
"      name: 'unknown',\n" +
"      handleNameChange(event) { this.name = event.detail.name; },\n" +
"      eventListeners: {\n" +
"        ['@keydown.window.escape']() { console.log('escape hit'); },\n" +
"        ['@name-changed.window'](event) { this.handleNameChange(event); }\n" +
"      }\n" +
"    };\n" +
"  }\n" +
"</script>\n" +
"<div x-data=\"initComponent()\" x-bind=\"eventListeners\">\n" +
"  <span x-text=\"`Name is: ${name}`\"></span>\n" +
"</div>",
          lang: "html", caption: "Bundle multiple window listeners into the component with x-bind" },

        { h: "Native JS listeners and debugging" },
        { p: "Because these are native browser events, you can listen and dispatch with vanilla JS — handy for debugging from the console." },
        { code:
"// listen\n" +
"window.addEventListener('name-changed', function (event) {\n" +
"  console.log('name changed to:', event.detail.name);\n" +
"});\n\n" +
"// trigger from the browser console\n" +
"window.dispatchEvent(new CustomEvent('name-changed', {detail: {name: 'Test Event'}}));\n\n" +
"// e.g. opening the Hyvä cart from anywhere\n" +
"window.dispatchEvent(new Event('toggle-cart'));",
          lang: "js", caption: "Dispatch / listen with native JavaScript (also great for debugging)" },

        { h: "Calling a parent method without nesting" },
        { p: "Even \"parent → child\" relationships can be expressed with events. A child fires <code>$dispatch('count')</code>; the parent listens with <code>@count=\"count()\"</code>. No scope sharing, no nesting dependency — the parts can be moved into different sections of the page and still cooperate." }
      ],
      keyPoints: [
        "Nesting couples components (Alpine v2 can't read the outer scope; v3 can but it's brittle/conflict-prone). Prefer events.",
        "Dispatch with <code>$dispatch('event-name', {…})</code>; the payload arrives on <code>event.detail</code>.",
        "Listen with <code>@event-name.window=\"handler(event)\"</code> — the <code>.window</code> modifier decouples location so components can sit in different parts of the page.",
        "Many listeners → an <code>eventListeners</code> object bound via <code>x-bind</code> (v2: <code>x-spread</code>).",
        "They're native events — <code>window.addEventListener</code> / <code>window.dispatchEvent(new CustomEvent(...))</code> works and is great for console debugging. Even parent-method calls become a child <code>$dispatch</code> + parent listener."
      ],
      questions: [
        {
          id: "q-6.4-1", type: "single",
          prompt: "Two components — a colour picker and a price display — need to react to each other but should live in completely different parts of the page. What's the recommended Hyvä pattern?",
          options: [
            { id: "A", html: "Nest the price display inside the colour picker so it can read the picker's scope." },
            { id: "B", html: "Have the picker <code>$dispatch('option-changed', {…})</code> and the price display listen with <code>@option-changed.window</code>." },
            { id: "C", html: "Share a single global mutable variable and poll it on an interval." },
            { id: "D", html: "Put both in one giant <code>x-data</code> object." }
          ],
          answer: ["B"],
          explain: "Custom events with a <code>.window</code> listener (B) decouple the two components so they can sit anywhere on the page and still communicate. Nesting (A) couples them by scope and DOM position. Polling a global (C) is wasteful and fragile. Merging into one component (D) is the opposite of decoupling.",
          cite: "writing-code/patterns/communication-between-alpine-components.html"
        },
        {
          id: "q-6.4-2", type: "single",
          prompt: "A component dispatches <code>$dispatch('name-changed', { name: 'Jane' })</code>. In the listening component's handler, where is the value read?",
          options: [
            { id: "A", html: "<code>event.detail.name</code>" },
            { id: "B", html: "<code>event.name</code>" },
            { id: "C", html: "<code>event.target.value</code>" },
            { id: "D", html: "<code>this.$parent.name</code>" }
          ],
          answer: ["A"],
          explain: "<code>$dispatch</code>'s second argument becomes the event's <code>detail</code>, so the payload is read from <code>event.detail.name</code> (A). It isn't a top-level property of the event (B), it isn't the element's value (C), and decoupled components don't reach into a parent scope (D).",
          cite: "writing-code/patterns/communication-between-alpine-components.html"
        },
        {
          id: "q-6.4-3", type: "multi",
          prompt: "Which statements about communicating between Alpine components with events are correct? (Choose two)",
          options: [
            { id: "A", html: "<code>$dispatch</code> fires a native browser <code>CustomEvent</code>, so you can also listen/dispatch with vanilla <code>window.addEventListener</code> / <code>window.dispatchEvent</code>." },
            { id: "B", html: "The <code>.window</code> modifier lets a listener catch an event regardless of where the dispatching component sits in the DOM." },
            { id: "C", html: "Events can only travel from a child component up to a direct parent." },
            { id: "D", html: "A custom event payload is delivered on <code>event.payload</code>." }
          ],
          answer: ["A", "B"],
          explain: "These are native events, so vanilla listeners and console dispatch work (A), and the <code>.window</code> modifier decouples listener location from dispatcher location (B). Events aren't limited to direct child→parent (C) — that's the whole point of decoupling. The payload is on <code>event.detail</code>, not <code>event.payload</code> (D).",
          cite: "writing-code/patterns/communication-between-alpine-components.html"
        }
      ]
    },

    /* ===================================================== 6.5 ============ */
    {
      id: "6.5",
      title: "Implement a frontend component without generating an excessive DOM size",
      examNote: "Defer rendering of below-the-fold/large components.",
      lesson: [
        { p: "A large component rendered eagerly hurts two things at once: a big initial DOM is slow to parse and lay out, and if it appears late it shifts the page (CLS). The fix is to <strong>defer rendering</strong> of large or below-the-fold components until they're actually needed — while still reserving their space so nothing jumps." },

        { h: "x-intersect — render when scrolled into view" },
        { p: "Alpine's <code>x-intersect</code> plugin (provided by Hyvä, with a v2 backport) runs an expression when the element enters the viewport. Pair it with <code>x-show</code> so the heavy markup only materializes on scroll." },
        { code:
"<div x-data=\"{ shown: false }\" x-intersect=\"shown = true\">\n" +
"  <div x-show=\"shown\" x-transition>\n" +
"    I'm rendered when I enter the viewport!\n" +
"  </div>\n" +
"</div>",
          lang: "html", caption: "x-intersect: defer rendering until the element scrolls into view" },

        { h: "x-defer — defer Alpine initialization" },
        { p: "The Hyvä <code>x-defer</code> plugin (since 1.3.7) sits on the same element as <code>x-data</code> and postpones the component's <em>initialization</em>. Values: <code>intersect</code> (enters viewport — the most common), <code>interact</code> (first page interaction), <code>idle</code> (<code>requestIdleCallback</code>, default 4s timeout), and <code>event:eventname</code>." },
        { code:
"<div x-data=\"initReviewsWidget\" x-defer=\"intersect\">\n" +
"  <!-- heavy component, only initialized when scrolled into view -->\n" +
"</div>",
          lang: "html", caption: "x-defer=\"intersect\" postpones initialization until the element is visible" },
        { note: "Deferred components can miss early events (e.g. <code>private-content-loaded</code>). A workaround is to <code>$dispatch('reload-customer-section-data')</code> in the component's <code>init</code> so the data event fires again.", kind: "info" },

        { h: "Reserve space to protect CLS" },
        { p: "Whichever deferral you use, give the placeholder the same dimensions the final content will have (min-height, aspect-ratio, a skeleton). Deferring without reserving space just moves the layout shift to scroll time." },
        { table: { head: ["Goal", "Tool"], rows: [
          ["Render large/below-the-fold markup only when visible", "<code>x-intersect</code> (+ <code>x-show</code>)"],
          ["Defer Alpine init until visible / interaction / idle / event", "<code>x-defer=\"intersect|interact|idle|event:…\"</code>"],
          ["Keep CLS unchanged while deferring", "Reserve the correct space on initial load"],
          ["Cut work for sliders / filters / reviews", "Hyvä's default <code>x-defer</code> selectors (configurable)"]
        ] } }
      ],
      keyPoints: [
        "Big eager DOM = slow parse/layout + risk of CLS. Defer rendering of large / below-the-fold components.",
        "<code>x-intersect=\"shown = true\"</code> + <code>x-show=\"shown\"</code> renders heavy markup only when it scrolls into view.",
        "<code>x-defer</code> (Hyvä 1.3.7+) postpones component <em>initialization</em>: <code>intersect</code> (visible), <code>interact</code>, <code>idle</code>, <code>event:name</code>.",
        "Always <strong>reserve the same space</strong> the final content needs, or you just move the layout shift to scroll time (CLS).",
        "<code>loading=\"lazy\"</code> helps image fetch, NOT DOM size — it does not defer the component's markup."
      ],
      questions: [
        {
          id: "q-6.5-1", type: "multi",
          prompt: "A page embeds an external customer-reviews widget that renders 500+ DOM elements far below the fold. It is hurting the DOM-size audit and risks layout shift. Which TWO measures correctly mitigate this without harming CLS? (Choose two)",
          options: [
            { id: "A", html: "Reserve the correct amount of space for the widget on initial load, so deferring its content doesn't shift the page." },
            { id: "B", html: "Set <code>x-defer=\"interact\"</code> so the widget initializes on the first page interaction." },
            { id: "C", html: "Add <code>loading=\"lazy\"</code> to the widget's images." },
            { id: "D", html: "Use <code>x-intersect</code> to defer loading/rendering the widget until it is scrolled into view." }
          ],
          answer: ["A", "D"],
          explain: "Reserving the widget's space (A) keeps CLS unaffected, and <code>x-intersect</code> (D) defers the heavy 500-element render until the user actually scrolls to it — the two correct mitigations. <code>x-defer=\"interact\"</code> (B) would render the huge widget on the first click/scroll anywhere, even though the user may never reach it, and doesn't address the below-the-fold case. <code>loading=\"lazy\"</code> (C) only lazy-loads images; it does nothing for the 500 DOM elements.",
          cite: "working-with-alpinejs/alpine-plugins/x-intersect.html"
        },
        {
          id: "q-6.5-2", type: "single",
          prompt: "Which <code>x-defer</code> value initializes a component only once it scrolls into the viewport (the most common choice for below-the-fold components)?",
          options: [
            { id: "A", html: "<code>x-defer=\"intersect\"</code>" },
            { id: "B", html: "<code>x-defer=\"interact\"</code>" },
            { id: "C", html: "<code>x-defer=\"idle\"</code>" },
            { id: "D", html: "<code>x-defer=\"event:scroll\"</code>" }
          ],
          answer: ["A"],
          explain: "<code>intersect</code> holds initialization until the element enters the viewport (A) and is the most common value. <code>interact</code> (B) fires on first page interaction anywhere, <code>idle</code> (C) waits for <code>requestIdleCallback</code> (default 4s), and <code>event:scroll</code> (D) waits for an arbitrary window event — none of which is the viewport-entry trigger.",
          cite: "working-with-alpinejs/alpine-plugins/x-defer.html"
        },
        {
          id: "q-6.5-3", type: "single",
          prompt: "You add <code>x-intersect</code> to defer a tall below-the-fold section, but now the page jumps when the user scrolls to it. What did you miss?",
          options: [
            { id: "A", html: "You must reserve the section's eventual space (min-height / aspect-ratio / skeleton) so deferring doesn't cause a layout shift." },
            { id: "B", html: "<code>x-intersect</code> only works above the fold." },
            { id: "C", html: "You should switch to <code>loading=\"lazy\"</code> on the wrapper div." },
            { id: "D", html: "You need to add <code>unsafe-inline</code> for the transition to work." }
          ],
          answer: ["A"],
          explain: "Deferring rendering without reserving space just relocates the layout shift to scroll time; reserving the final dimensions (A) keeps CLS stable. <code>x-intersect</code> works wherever the element is (B). <code>loading=\"lazy\"</code> applies to images/iframes, not a div's markup (C). CSP directives (D) are unrelated to layout shift.",
          cite: "working-with-alpinejs/alpine-plugins/x-intersect.html"
        }
      ]
    },

    /* ===================================================== 6.6 ============ */
    {
      id: "6.6",
      title: "Create JS without relying on the CSP unsafe-eval and unsafe-inline directives",
      examNote: "Avoiding scripts within Alpine templates. Using Alpine.data(). Using data attributes as arguments. Using iteration variables within component methods. Avoiding injecting scripts from Ajax responses after the initial page load.",
      lesson: [
        { p: "PCI-DSS 4.0 (since April 1, 2025) requires strict CSP — no <code>unsafe-eval</code> and no <code>unsafe-inline</code> — on payment-related pages. Each directive removes a different attack surface, and the exam tests exactly what each one forbids." },

        { h: "What removing unsafe-eval forbids" },
        { p: "Standard Alpine uses JavaScript's <code>new Function()</code> constructor to evaluate the expressions you write in attributes (<code>:class=\"{'hidden': !open}\"</code>). That requires <code>unsafe-eval</code>. Removing <code>unsafe-eval</code> forbids the <code>eval()</code> function <strong>and</strong> the dynamic creation of JavaScript functions (e.g. <code>new Function()</code>). It does <em>not</em> govern which <code>&lt;script&gt;</code> tags run or whether you can create <code>&lt;script&gt;</code> elements — those are <code>unsafe-inline</code> / <code>script-src</code> concerns." },
        { note: "Exam trap: <code>unsafe-eval</code> ↔ <code>eval()</code> + dynamic function creation (<code>new Function()</code>). It is <em>not</em> about which scripts are authorized to execute, nor about creating <code>&lt;script&gt;</code> elements — that's <code>unsafe-inline</code>/<code>script-src</code>.", kind: "exam" },

        { h: "The Alpine CSP build" },
        { p: "Alpine CSP is a special build that works without <code>unsafe-eval</code>: instead of evaluating arbitrary attribute strings, it only allows reading component properties and executing component methods. So all transformations move into methods of the object registered with <code>Alpine.data()</code> — Alpine evaluates those registered methods, not arbitrary inline strings. (There is no CSP build of Alpine v2.)" },
        { table: { head: ["Pattern", "Standard Alpine", "Alpine CSP"], rows: [
          ["Property read", "<code>x-show=\"open\"</code>", "<code>x-show=\"open\"</code> (same)"],
          ["Negation", "<code>x-show=\"!open\"</code>", "<code>x-show=\"isClosed\"</code> (method)"],
          ["Mutation", "<code>@click=\"open = false\"</code>", "<code>@click=\"close\"</code> (method)"],
          ["Method args", "<code>@click=\"setTab('info')\"</code>", "<code>@click=\"setTab\"</code> + <code>data-tab=\"info\"</code>"],
          ["Constructor", "<code>x-data=\"init()\"</code> / <code>{…}</code>", "<code>x-data=\"init\"</code> + <code>Alpine.data('init', fn)</code>"],
          ["<code>x-model</code>", "supported", "not supported (use <code>:value</code> + <code>@input</code>)"]
        ] } },

        { h: "Register the constructor with Alpine.data()" },
        { p: "Inline object literals (<code>x-data=\"{...}\"</code>) and constructor calls with parentheses both make Alpine eval a string. Register a named function with <code>Alpine.data()</code> in <code>alpine:init</code> and reference it <strong>without parentheses</strong>. Pass per-instance arguments through <code>data-*</code> attributes, read in the method via <code>this.$root.dataset</code>. Iteration variables (from <code>x-for</code>) are available as <code>this.index</code> / <code>this.item</code> inside component methods." },
        { code:
"<div x-data=\"exampleCspComponent\"\n" +
"     data-items=\"<?= $escaper->escapeHtmlAttr(json_encode($items)) ?>\">\n" +
"  <button type=\"button\" @click=\"toggle\">Click</button>\n" +
"  <template x-if=\"isActive\"><div>Hello</div></template>\n" +
"  <template x-if=\"isNotActive\"><div>Bye</div></template>\n" +
"  <input type=\"text\" @input=\"onInput\" :value=\"value\">\n" +
"  <template x-for=\"(item, index) in items\">\n" +
"    <li @click=\"registerClick\" :class=\"listItemClasses\">\n" +
"      <span x-text=\"index\"></span>: <span x-text=\"item.name\"></span>\n" +
"    </li>\n" +
"  </template>\n" +
"</div>\n" +
"<script>\n" +
"  function exampleCspComponent() {\n" +
"    return {\n" +
"      isActive: true,\n" +
"      items: [],\n" +
"      value: '',\n" +
"      init() {\n" +
"        // arguments come from data attributes, not from rendered JS\n" +
"        this.items = JSON.parse(this.$root.dataset.items);\n" +
"      },\n" +
"      isNotActive() { return !this.isActive; },       // negation in a method\n" +
"      toggle() { this.isActive = !this.isActive; },    // mutation in a method\n" +
"      listItemClasses() {\n" +
"        // x-for vars are properties on `this`\n" +
"        return { 'bg-red-500': this.item.name === 'Buz' };\n" +
"      },\n" +
"      onInput() { this.value = this.$event.target.value; },\n" +
"      registerClick() { console.log(this.index); }      // iteration var in method\n" +
"    };\n" +
"  }\n" +
"  window.addEventListener('alpine:init',\n" +
"    () => Alpine.data('exampleCspComponent', exampleCspComponent), {once: true});\n" +
"</script>",
          lang: "html", caption: "A CSP-compatible component: Alpine.data() + data-attrs + methods + iteration vars" },

        { h: "Method arguments via data attributes" },
        { code:
"<!-- Standard Alpine: argument inline (needs eval) -->\n" +
"<button @click=\"setTab('shipping')\">Shipping</button>\n\n" +
"<!-- Alpine CSP: argument via data attribute -->\n" +
"<button @click=\"setTab\" data-tab=\"shipping\">Shipping</button>\n" +
"<script>\n" +
"  // setTab(event) { this.activeTab = event.target.dataset.tab; }\n" +
"</script>",
          lang: "html", caption: "Pass method arguments through data-* instead of inline strings" },

        { h: "Don't inject scripts from Ajax after initial load" },
        { p: "Under strict CSP, scripts that weren't present (nonced/hashed) at initial render won't execute when injected later from an Ajax response — and trying to force them re-opens the very hole CSP closes. Helpers like <code>hyva.replaceDomElement</code>/<code>hyva.activateScripts</code> extract <code>&lt;script&gt;</code> tags from Ajax HTML and add them to the head; that works under permissive CSP but is exactly what to avoid under strict CSP. Keep behaviour in the registered Alpine component and update reactive state from the Ajax data instead of injecting new script." },
        { note: "<code>hyva.createBooleanObject(name, value, methods)</code> (1.3.11+) gives you a toggle-able boolean (accessible as <code>name</code> / <code>!name</code>) so you don't need inline negation/mutation — handy for CSP-safe components. <code>x-model</code> isn't supported under CSP; use <code>:value</code> + <code>@input</code> with <code>hyva.safeParseNumber</code> for numbers.", kind: "tip" }
      ],
      keyPoints: [
        "Removing <code>unsafe-eval</code> forbids <code>eval()</code> AND dynamic function creation (<code>new Function()</code>) — NOT which scripts run or creating <code>&lt;script&gt;</code> elements (those are <code>unsafe-inline</code>/<code>script-src</code>).",
        "Avoid inline <code>x-data=\"{...}\"</code> / constructor-with-parentheses / inline expressions — register the constructor with <code>Alpine.data('name', fn)</code> and reference it <strong>without</strong> parentheses.",
        "Move negation/mutation/class logic into component <strong>methods</strong>; pass per-instance args via <code>data-*</code> read with <code>this.$root.dataset</code> / <code>event.target.dataset</code>.",
        "Iteration variables from <code>x-for</code> are available as <code>this.index</code> / <code>this.item</code> inside methods. <code>x-model</code> is unsupported → use <code>:value</code> + <code>@input</code>.",
        "Don't inject <code>&lt;script&gt;</code> from Ajax responses after initial load — they won't be nonced/hashed; update Alpine state from the data instead."
      ],
      questions: [
        {
          id: "q-6.6-1", type: "multi",
          prompt: "On a CSP-strict checkout page, the <code>unsafe-eval</code> directive is removed. Which TWO consequences does this specifically cause? (Choose two)",
          options: [
            { id: "A", html: "Only explicitly authorized <code>&lt;script&gt;</code> tags are allowed to execute." },
            { id: "B", html: "The use of <code>eval()</code> is forbidden." },
            { id: "C", html: "It prohibits the dynamic creation of <code>&lt;script&gt;</code> elements." },
            { id: "D", html: "The dynamic creation of JavaScript functions (e.g. <code>new Function()</code>) becomes unavailable." }
          ],
          answer: ["B", "D"],
          explain: "<code>unsafe-eval</code> governs runtime code evaluation: removing it forbids <code>eval()</code> (B) and the dynamic creation of functions via <code>new Function()</code> (D) — which is why standard Alpine (it uses <code>new Function()</code> for attribute expressions) needs the CSP build. Restricting which scripts may execute (A) and prohibiting dynamic <code>&lt;script&gt;</code> creation (C) are effects of <code>unsafe-inline</code> / <code>script-src</code>, not <code>unsafe-eval</code>.",
          cite: "writing-code/csp/alpine-csp.html"
        },
        {
          id: "q-6.6-2", type: "single",
          prompt: "How must an Alpine component constructor be declared and referenced to be compatible with the Alpine CSP build?",
          code: { lang: "html", code: "<!-- which x-data form is CSP-compatible? -->" },
          options: [
            { id: "A", html: "Register it with <code>Alpine.data('initMyComponent', initMyComponent)</code> in <code>alpine:init</code> and use <code>x-data=\"initMyComponent\"</code> (no parentheses)." },
            { id: "B", html: "Call it with parentheses: <code>x-data=\"initMyComponent()\"</code>." },
            { id: "C", html: "Inline the state object: <code>x-data=\"{ open: false, toggle() {…} }\"</code>." },
            { id: "D", html: "Use <code>x-data=\"new Function(initMyComponent)\"</code>." }
          ],
          answer: ["A"],
          explain: "Under CSP, constructor functions must be registered with <code>Alpine.data()</code> and referenced without parentheses (A) — Alpine evaluates the registered method, not an inline string. Calling with parentheses (B) and inline object literals (C) both require evaluating attribute strings (<code>unsafe-eval</code>). <code>new Function()</code> (D) is the exact thing <code>unsafe-eval</code> blocks.",
          cite: "writing-code/csp/alpine-csp.html"
        },
        {
          id: "q-6.6-3", type: "single",
          prompt: "In the Alpine CSP build, you need a tab button to set the active tab to <code>'shipping'</code>. Standard Alpine would write <code>@click=\"setTab('shipping')\"</code>. What's the CSP-compatible equivalent?",
          options: [
            { id: "A", html: "<code>@click=\"setTab\"</code> with <code>data-tab=\"shipping\"</code>, reading <code>event.target.dataset.tab</code> in the method." },
            { id: "B", html: "<code>@click=\"setTab('shipping')\"</code> — method arguments are allowed under CSP." },
            { id: "C", html: "<code>@click=\"activeTab = 'shipping'\"</code>." },
            { id: "D", html: "<code>x-model=\"activeTab\"</code>." }
          ],
          answer: ["A"],
          explain: "CSP forbids inline argument expressions, so you pass the value via a <code>data-</code> attribute and read it from <code>event.target.dataset</code> inside the method (A). Inline arguments (B) and inline mutation (C) require evaluating attribute strings. <code>x-model</code> (D) isn't supported under CSP at all.",
          cite: "writing-code/csp/alpine-csp.html"
        },
        {
          id: "q-6.6-4", type: "single",
          prompt: "Under strict CSP, after the initial page load you fetch an HTML fragment via Ajax that contains its own <code>&lt;script&gt;</code> tags. What's the correct guidance?",
          options: [
            { id: "A", html: "Avoid injecting scripts from Ajax responses after load — they won't be nonced/hashed and won't execute; update the registered Alpine component's state from the data instead." },
            { id: "B", html: "Use <code>hyva.activateScripts()</code> to add them to the head — it's the recommended CSP-strict path." },
            { id: "C", html: "Add <code>unsafe-inline</code> just for the fragment's domain." },
            { id: "D", html: "Wrap the injected script in <code>eval()</code> so it runs immediately." }
          ],
          answer: ["A"],
          explain: "Scripts not present (and nonced/hashed) at initial render are blocked under strict CSP, and forcing them defeats the policy — so keep logic in the registered component and drive it from the Ajax data (A). <code>hyva.activateScripts</code>/<code>replaceDomElement</code> (B) inject extracted scripts into the head, which works under permissive CSP but is exactly what to avoid under strict CSP. Re-adding <code>unsafe-inline</code> (C) or using <code>eval()</code> (D) reopens the attack surface CSP closes.",
          cite: "writing-code/csp/index.html"
        }
      ]
    }
  ]
});
