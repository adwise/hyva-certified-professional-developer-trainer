/* Topic 2 — Templates (7% of exam) */
HYVA.registerTopic({
  id: 2,
  title: "Templates",
  short: "Templates",
  weight: 7,
  blurb: "Escaping every value with the context-correct $escaper method to stay XSS-safe, and rendering a partial .phtml programmatically with the current $block instance — no child block in layout required.",
  objectives: [

    /* ===================================================== 2.1 ============ */
    {
      id: "2.1",
      title: "Escape values securely and depending on context",
      examNote: "Escaping JSON to be rendered in a data attribute. Escaping the value in a textarea input. Escaping a product name.",
      lesson: [
        { p: "In every Hyvä template a <code>$escaper</code> variable is automatically available — the same way <code>$block</code> and <code>$viewModels</code> are. It is an instance of <code>Magento\\Framework\\Escaper</code>, and you use it to render <em>any</em> dynamic value safely. The exam-critical idea is that escaping is <strong>context-dependent</strong>: the method you pick must match <em>where in the HTML</em> the value lands, because each location has different characters that can break out of it and inject script." },
        { note: "Never <code>echo</code> a dynamic value — product names, customer input, store config, admin-entered content — without running it through an <code>$escaper</code> method. Picking the wrong method is just as much a bug as forgetting to escape at all: too weak ⇒ XSS, wrong context ⇒ broken markup.", kind: "warn" },

        { h: "The context → method map" },
        { table: { head: ["Where the value is rendered", "Method"], rows: [
          ["HTML text content (between tags), e.g. a product name", "<code>escapeHtml()</code>"],
          ["Inside an HTML attribute value (<code>id</code>, <code>title</code>, <code>data-*</code>, <code>class</code>)", "<code>escapeHtmlAttr()</code>"],
          ["A URL in <code>href</code> / <code>src</code>", "<code>escapeUrl()</code>"],
          ["Inside a <code>&lt;script&gt;</code> JS context / a JS string literal", "<code>escapeJs()</code>"],
          ["Inside a <code>&lt;style&gt;</code> / CSS value", "<code>escapeCss()</code>"]
        ] } },

        { h: "Escaping a product name (HTML text content)" },
        { p: "A product name is rendered as <strong>text between tags</strong>, so it is HTML <em>content</em>, not an attribute. Use <code>escapeHtml()</code>:" },
        { code:
"<?php /** @var \\Magento\\Framework\\Escaper $escaper */ ?>\n" +
"<h1 class=\"product-name\">\n" +
"    <?= $escaper->escapeHtml($product->getName()) ?>\n" +
"</h1>",
          lang: "php", caption: "Product name → escapeHtml()" },
        { note: "<code>escapeHtml()</code> takes an optional second argument: an allow-list of tags to keep (e.g. <code>$escaper->escapeHtml($value, ['b','a'])</code>). With no allow-list, all tags are encoded — which is what you want for a plain product name.", kind: "info" },

        { h: "Escaping the value inside a textarea" },
        { p: "This is a classic trap. A <code>&lt;textarea&gt;</code>'s value is <strong>not</strong> an attribute — it is the element's <em>text content</em> sitting between the opening and closing tags. So even though it is a form field, the correct method is <code>escapeHtml()</code>, the same as any other HTML text node. Reaching for <code>escapeHtmlAttr()</code> here is wrong." },
        { code:
"<!-- ✅ RIGHT: the textarea's value is HTML text content -->\n" +
"<textarea name=\"comment\"><?= $escaper->escapeHtml($comment) ?></textarea>\n\n" +
"<!-- ❌ WRONG: escapeHtmlAttr() is for attribute VALUES, not element content -->\n" +
"<textarea name=\"comment\"><?= $escaper->escapeHtmlAttr($comment) ?></textarea>",
          lang: "php", caption: "Textarea value → escapeHtml() (NOT escapeHtmlAttr)" },
        { p: "Contrast that with the <code>value</code> of a plain <code>&lt;input&gt;</code>, which <em>is</em> an attribute and therefore uses <code>escapeHtmlAttr()</code>:" },
        { code:
"<input type=\"text\" name=\"firstname\"\n" +
"       value=\"<?= $escaper->escapeHtmlAttr($firstname) ?>\">",
          lang: "php", caption: "Input value attribute → escapeHtmlAttr()" },

        { h: "Escaping JSON in a data attribute (Alpine x-data)" },
        { p: "Hyvä wires up interactivity with Alpine, and you frequently pass a PHP array into an Alpine component as JSON via <code>x-data</code> (or a <code>data-*</code> attribute). Two steps, in this order: (1) <code>json_encode()</code> the array to a JSON string, then (2) escape that string <strong>for the attribute context</strong> with <code>escapeHtmlAttr()</code>. The attribute context is what matters — the value is sitting inside quotes in HTML markup — so <code>escapeHtmlAttr()</code> is correct, not <code>escapeJs()</code> or <code>escapeHtml()</code>." },
        { code:
"<?php\n" +
"$data = ['open' => false, 'name' => $product->getName(), 'qty' => 1];\n" +
"?>\n" +
"<div x-data='<?= $escaper->escapeHtmlAttr(json_encode($data)) ?>'>\n" +
"    <button @click=\"open = !open\">Toggle</button>\n" +
"    <span x-text=\"name\"></span>\n" +
"</div>",
          lang: "php", caption: "JSON into x-data → escapeHtmlAttr(json_encode(...))" },
        { note: "Use single quotes around the <code>x-data</code> attribute so the double quotes inside the JSON don't terminate it early. <code>escapeHtmlAttr()</code> still encodes the dangerous characters; the single-quote wrapper just keeps the JSON readable. The string is decoded once by the browser as an attribute, then parsed by Alpine as a JS object — a single escaping pass is correct.", kind: "tip" },

        { h: "Double-escaping pitfalls" },
        { p: "Escaping is <strong>not</strong> idempotent in a way you can rely on by spamming it. If a value is already escaped (e.g. it came pre-escaped from a view model, or you escape it twice), characters get encoded again — <code>&amp;amp;</code> instead of <code>&amp;</code>, <code>&amp;lt;</code> shown literally on the page. The rule: escape <strong>once</strong>, at the point of output, with the method for that exact context. Don't escape in PHP business logic and again in the template." },
        { note: "Choosing the wrong context method is an exploitable bug, not a cosmetic one. <code>escapeHtml()</code> does NOT neutralise an attribute breakout (it leaves quotes usable in some flows), and <code>escapeHtmlAttr()</code> mangles legitimate HTML you meant to keep as content. Match the method to the sink.", kind: "exam" }
      ],
      keyPoints: [
        "<code>$escaper</code> (a <code>Magento\\Framework\\Escaper</code>) is auto-available in every Hyvä template — never echo a dynamic value unescaped.",
        "Pick by context: text content → <code>escapeHtml()</code>; attribute value → <code>escapeHtmlAttr()</code>; URL → <code>escapeUrl()</code>; JS → <code>escapeJs()</code>; CSS → <code>escapeCss()</code>.",
        "Product name = HTML text content ⇒ <code>escapeHtml($product->getName())</code>.",
        "A <code>&lt;textarea&gt;</code> value is element <strong>content</strong> ⇒ <code>escapeHtml()</code> — NOT <code>escapeHtmlAttr()</code>. A plain <code>&lt;input value=\"…\"&gt;</code> IS an attribute ⇒ <code>escapeHtmlAttr()</code>.",
        "JSON in a <code>data-</code>/<code>x-data</code> attribute ⇒ <code>escapeHtmlAttr(json_encode($data))</code> — the attribute context wins.",
        "Escape exactly once at the output point; double-escaping shows <code>&amp;amp;</code>/<code>&amp;lt;</code> and the wrong method is an XSS or rendering bug."
      ],
      questions: [
        {
          id: "q-2.1-1", type: "single",
          prompt: "You are rendering a product name into an <code>&lt;h1&gt;</code>. Which is the correct, secure output?",
          options: [
            { id: "A", html: "<code>&lt;?= $escaper->escapeHtmlAttr($product->getName()) ?&gt;</code>" },
            { id: "B", html: "<code>&lt;?= $escaper->escapeHtml($product->getName()) ?&gt;</code>" },
            { id: "C", html: "<code>&lt;?= $product->getName() ?&gt;</code>" },
            { id: "D", html: "<code>&lt;?= $escaper->escapeJs($product->getName()) ?&gt;</code>" }
          ],
          answer: ["B"],
          explain: "A product name inside an <code>&lt;h1&gt;</code> is HTML text content, so <code>escapeHtml()</code> is the matching method (B). <code>escapeHtmlAttr()</code> (A) is for values inside attribute quotes and over-encodes for text content. Echoing raw (C) is an XSS hole. <code>escapeJs()</code> (D) is for JavaScript string contexts, not HTML text.",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        },
        {
          id: "q-2.1-2", type: "single",
          prompt: "An Alpine component is initialised from a PHP array. What is the correct way to render the JSON into the <code>x-data</code> attribute?",
          code: { lang: "php", code:
"<?php $data = ['open' => false, 'name' => $product->getName()]; ?>\n" +
"<div x-data='<?= /* ??? */ ?>'>...</div>" },
          options: [
            { id: "A", html: "<code>$escaper->escapeHtmlAttr(json_encode($data))</code>" },
            { id: "B", html: "<code>json_encode($data)</code> — JSON is already safe, no escaping needed." },
            { id: "C", html: "<code>$escaper->escapeJs(json_encode($data))</code>" },
            { id: "D", html: "<code>$escaper->escapeHtml(json_encode($data))</code>" }
          ],
          answer: ["A"],
          explain: "The JSON string lands inside an HTML attribute, so after <code>json_encode()</code> you escape for the <em>attribute</em> context with <code>escapeHtmlAttr()</code> (A). Raw <code>json_encode()</code> (B) can still contain characters that break out of the attribute and is unsafe with dynamic values like a product name. <code>escapeJs()</code> (C) targets a JS string literal sink, not an HTML attribute, and would corrupt the JSON. <code>escapeHtml()</code> (D) is the text-content method, the wrong context for an attribute value.",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        },
        {
          id: "q-2.1-3", type: "single",
          prompt: "Which escaping is correct for a value rendered inside a <code>&lt;textarea&gt;</code>?",
          code: { lang: "php", code: "<textarea name=\"comment\"><?= /* ??? */ ?></textarea>" },
          options: [
            { id: "A", html: "<code>$escaper->escapeHtmlAttr($comment)</code> — a textarea is a form field, so use the attribute escaper." },
            { id: "B", html: "<code>$escaper->escapeHtml($comment)</code> — the value is HTML text content between the tags." },
            { id: "C", html: "<code>$escaper->escapeUrl($comment)</code>" },
            { id: "D", html: "No escaping — a textarea cannot execute script." }
          ],
          answer: ["B"],
          explain: "Despite being a form control, a <code>&lt;textarea&gt;</code>'s value sits between its opening and closing tags as <strong>text content</strong>, so <code>escapeHtml()</code> is correct (B). <code>escapeHtmlAttr()</code> (A) is the trap — it's for values inside attribute quotes (like <code>&lt;input value=\"…\"&gt;</code>), not element content. <code>escapeUrl()</code> (C) is for URLs. A textarea absolutely can be an XSS sink — a <code>&lt;/textarea&gt;&lt;script&gt;</code> payload breaks out — so (D) is dangerous.",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        },
        {
          id: "q-2.1-4", type: "multi",
          prompt: "Which two statements about escaping in Hyvä templates are correct? (Choose two)",
          options: [
            { id: "A", html: "<code>$escaper</code> is automatically available in every Hyvä template, alongside <code>$block</code> and <code>$viewModels</code>." },
            { id: "B", html: "Escaping a value that is already escaped is harmless because the methods are idempotent." },
            { id: "C", html: "The escaper method must match the output context — text vs attribute vs URL vs JS vs CSS." },
            { id: "D", html: "Once full page cache is on, escaping can be skipped because the HTML is stored verbatim." }
          ],
          answer: ["A", "C"],
          explain: "<code>$escaper</code> (a <code>Magento\\Framework\\Escaper</code>) is auto-injected into Hyvä templates next to <code>$block</code> and <code>$viewModels</code> (A), and the correct method depends entirely on the output sink (C). Double-escaping is NOT harmless (B) — you get <code>&amp;amp;</code>/<code>&amp;lt;</code> rendered literally. Caching stores whatever you rendered (D), so an unescaped XSS payload would simply be cached and served — escaping is never optional.",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        }
      ]
    },

    /* ===================================================== 2.2 ============ */
    {
      id: "2.2",
      title: "Render a child template with the current block instance",
      examNote: "Rendering a template programmatically from a template without using a child block.",
      lesson: [
        { p: "Sometimes you want to reuse a small <code>.phtml</code> partial from inside another template, but it isn't worth declaring a child block in layout XML just for it. Magento's <code>AbstractBlock</code> lets you render another template <strong>with the current <code>$block</code> instance</strong>, directly from PHP in the template — no layout, no child block." },

        { h: "The pattern: getTemplateFile() + fetchView()" },
        { p: "Two methods do the work, both on the block you already have as <code>$block</code>:" },
        { ul: [
          "<code>$block->getTemplateFile('Vendor_Module::path/to/partial.phtml')</code> — resolves a module template id to an absolute path through the theme fallback, exactly like the normal template lookup.",
          "<code>$block->fetchView($resolvedFile)</code> — renders that <code>.phtml</code> and returns the HTML as a string. It renders using the <strong>same <code>$block</code> instance</strong>, so inside the partial the same <code>$block</code>, <code>$escaper</code>, and Hyvä <code>$viewModels</code> are all available."
        ] },
        { code:
"<?php\n" +
"/** @var \\Magento\\Framework\\View\\Element\\Template $block */\n" +
"/** @var \\Magento\\Framework\\Escaper $escaper */\n" +
"?>\n" +
"<div class=\"card\">\n" +
"    <?= $block->fetchView(\n" +
"        $block->getTemplateFile('Vendor_Module::product/partials/badge.phtml')\n" +
"    ) ?>\n" +
"</div>",
          lang: "php", caption: "Render a partial programmatically with the current block" },
        { note: "<code>fetchView()</code> <em>returns</em> the rendered string — you still have to <code>echo</code>/<code>&lt;?=</code> it. The rendered partial shares the calling block's scope: the same <code>$block</code> object and the auto-injected <code>$escaper</code> / <code>$viewModels</code>.", kind: "info" },

        { h: "Passing data into the partial" },
        { p: "Because the partial runs on the same <code>$block</code>, you pass data by setting it on the block first, then reading it back inside the partial with <code>$block->getData()</code> (or the magic getter):" },
        { code:
"<?php\n" +
"// In the calling template — set data on the shared block first\n" +
"$block->setData('badge_label', $escaper->escapeHtml($product->getName()));\n" +
"// (assign() works too on Template blocks: $block->assign('badge_label', ...))\n" +
"echo $block->fetchView(\n" +
"    $block->getTemplateFile('Vendor_Module::product/partials/badge.phtml')\n" +
");\n",
          lang: "php", caption: "Set data on the block, then render" },
        { code:
"<?php\n" +
"// Inside badge.phtml — same $block, so read the data back\n" +
"/** @var \\Magento\\Framework\\View\\Element\\Template $block */\n" +
"$label = $block->getData('badge_label'); // or $block->getBadgeLabel()\n" +
"?>\n" +
"<span class=\"badge\"><?= /* already escaped above */ $label ?></span>\n",
          lang: "php", caption: "The partial reads data off the shared block" },

        { h: "Why not getChildHtml() or a new block?" },
        { p: "<code>$block->getChildHtml('name')</code> only works if a block named <code>name</code> has been declared as a <strong>child of this block in layout XML</strong>. With no child block declared it returns an empty string — nothing renders. <code>fetchView()</code> needs no layout declaration at all, which is exactly why you reach for it for a throwaway partial." },
        { table: { head: ["Approach", "Needs a layout/child-block declaration?", "Block scope used"], rows: [
          ["<code>$block->fetchView($block->getTemplateFile(...))</code>", "No", "The current <code>$block</code> (shared)"],
          ["<code>$block->getChildHtml('name')</code>", "Yes — <code>name</code> must be a child block in layout", "The child block's own instance"],
          ["Creating a new block via the layout / block factory", "Yes (or manual instantiation + scope wiring)", "A brand-new instance"]
        ] } },
        { note: "Exam trap: if a question shows a template calling <code>getChildHtml('foo')</code> but the layout never declares a child block <code>foo</code>, the output is empty — the fix is <code>fetchView(getTemplateFile(...))</code>, not adding more <code>getChildHtml</code> calls.", kind: "exam" },
        { p: "Use this pattern to <strong>reuse a partial without layout overhead</strong> — repeated markup, a conditional fragment, a snippet shared between a few templates. If the fragment needs its own block class, view-model wiring, caching, or is reused widely across pages, prefer a proper child block in layout instead." }
      ],
      keyPoints: [
        "Render a partial from within a template using the current block: <code>$block->fetchView($block->getTemplateFile('Vendor_Module::path/to/partial.phtml'))</code>.",
        "<code>getTemplateFile()</code> resolves the module template id via theme fallback; <code>fetchView()</code> renders it and <strong>returns</strong> the HTML (you must echo it).",
        "The partial runs on the SAME <code>$block</code> instance — same <code>$block</code>, <code>$escaper</code>, and <code>$viewModels</code> are available; no child block needed.",
        "Pass data by <code>$block->setData('key', $value)</code> (or <code>assign()</code>) first, then read it in the partial with <code>$block->getData('key')</code>.",
        "<code>getChildHtml('name')</code> requires a child block declared in layout — with none, it renders nothing. <code>fetchView()</code> needs no layout at all.",
        "Use <code>fetchView()</code> for lightweight partial reuse; use a real child block when it needs its own class, view models, caching, or wide reuse."
      ],
      questions: [
        {
          id: "q-2.2-1", type: "single",
          prompt: "From inside a template, you want to render <code>Vendor_Module::product/partials/badge.phtml</code> using the current block, without declaring a child block in layout. Which call does this?",
          options: [
            { id: "A", html: "<code>&lt;?= $block->getChildHtml('badge') ?&gt;</code>" },
            { id: "B", html: "<code>&lt;?= $block->fetchView($block->getTemplateFile('Vendor_Module::product/partials/badge.phtml')) ?&gt;</code>" },
            { id: "C", html: "<code>&lt;?= include 'product/partials/badge.phtml' ?&gt;</code>" },
            { id: "D", html: "<code>&lt;?= $block->getLayout()->createBlock(...)->toHtml() ?&gt;</code> with no template set" }
          ],
          answer: ["B"],
          explain: "<code>getTemplateFile()</code> resolves the template id through theme fallback and <code>fetchView()</code> renders it with the same <code>$block</code> — no layout declaration required (B). <code>getChildHtml('badge')</code> (A) only works if a child block <code>badge</code> exists in layout; here none does, so it renders nothing. A raw PHP <code>include</code> (C) bypasses the fallback/scope mechanism and breaks template overrides. Creating a block with no template (D) renders nothing useful.",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        },
        {
          id: "q-2.2-2", type: "single",
          prompt: "A junior dev's template renders nothing where a badge should appear. The relevant lines are below and no child block named <code>badge</code> is declared anywhere in layout. What is the correct fix?",
          code: { lang: "php", code:
"<div class=\"card\">\n" +
"    <?= $block->getChildHtml('badge') ?>\n" +
"</div>" },
          options: [
            { id: "A", html: "Declare nothing and add a second <code>getChildHtml('badge')</code> call." },
            { id: "B", html: "Replace it with <code>$block->fetchView($block->getTemplateFile('Vendor_Module::product/partials/badge.phtml'))</code>." },
            { id: "C", html: "Call <code>$block->getChildHtml()</code> with no argument to force it." },
            { id: "D", html: "Wrap it in <code>$escaper->escapeHtml(...)</code>." }
          ],
          answer: ["B"],
          explain: "<code>getChildHtml('badge')</code> returns an empty string because there is no child block <code>badge</code> in layout — that's why nothing renders. The intended \"render a partial without a child block\" pattern is <code>fetchView(getTemplateFile(...))</code> (B). Repeating the broken call (A) changes nothing. <code>getChildHtml()</code> with no argument (C) renders all declared children — still none here. Escaping (D) doesn't create the missing output.",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        },
        {
          id: "q-2.2-3", type: "multi",
          prompt: "Which two statements about <code>$block->fetchView($block->getTemplateFile(...))</code> are correct? (Choose two)",
          options: [
            { id: "A", html: "The partial is rendered with the same <code>$block</code> instance, so <code>$block</code>, <code>$escaper</code> and <code>$viewModels</code> are available inside it." },
            { id: "B", html: "<code>fetchView()</code> echoes the HTML directly, so you must NOT wrap it in <code>&lt;?=</code>." },
            { id: "C", html: "<code>getTemplateFile()</code> resolves a <code>Vendor_Module::path</code> template id through the theme fallback chain." },
            { id: "D", html: "It requires the partial to be declared as a child block in layout XML first." }
          ],
          answer: ["A", "C"],
          explain: "The partial shares the calling block's scope — same <code>$block</code> plus the auto-injected <code>$escaper</code>/<code>$viewModels</code> (A) — and <code>getTemplateFile()</code> resolves the module template id via theme fallback (C). <code>fetchView()</code> <em>returns</em> a string; you still echo it (B is wrong). The whole point is that it needs <strong>no</strong> child-block declaration (D is wrong).",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        },
        {
          id: "q-2.2-4", type: "single",
          prompt: "You need to pass a value into the partial that <code>fetchView()</code> renders. How do you make it available inside the partial?",
          options: [
            { id: "A", html: "Pass it as a second argument: <code>$block->fetchView($file, ['label' => $value])</code>." },
            { id: "B", html: "Set it on the shared block first with <code>$block->setData('label', $value)</code> (or <code>assign()</code>), then read <code>$block->getData('label')</code> in the partial." },
            { id: "C", html: "Define a global PHP variable before the call; the partial inherits all globals." },
            { id: "D", html: "It is impossible — <code>fetchView()</code> partials cannot receive data." }
          ],
          answer: ["B"],
          explain: "Because the partial runs on the same block, you stage data on that block — <code>$block->setData('label', $value)</code> or <code>$block->assign(...)</code> — and read it back with <code>$block->getData('label')</code> / the magic getter (B). <code>fetchView()</code> takes the resolved file path, not a data array (A). Relying on PHP globals (C) is fragile and not how template scope works. Data passing is clearly possible (D is wrong).",
          cite: "hyva-themes/writing-code/working-with-view-models/index.html"
        }
      ]
    }
  ]
});
