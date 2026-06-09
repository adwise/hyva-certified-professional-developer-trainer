/* Topic 4 — Compatibility Modules (13% of exam) */
HYVA.registerTopic({
  id: 4,
  title: "Compatibility Modules",
  short: "Compat Modules",
  weight: 13,
  blurb: "Overriding templates a compatibility module provides (using the ORIGINAL module's folder name), replacing Luma JS with Alpine/vanilla JS, and creating compatibility modules that register with the compat-module registry and hyva-themes.json.",
  objectives: [

    /* ===================================================== 4.1 ============ */
    {
      id: "4.1",
      title: "Override a template provided by a compatibility module in a theme",
      examNote: "Choosing the correct module folder name for template overrides, original module vs compatibility module.",
      lesson: [
        { p: "A Hyvä <strong>compatibility module</strong> re-implements the parts of a Luma/blank-based module that don't work out of the box on a Hyvä store front. The single most-tested idea in this objective is the folder name you use when <em>your theme</em> needs to override a template that the compatibility module ships." },

        { h: "How automatic template overrides work" },
        { p: "Compatibility modules depend on the <code>hyva-themes/magento2-compat-module-fallback</code> extension. When a module is registered as a compatibility module, its <code>view/frontend/templates</code> directory is <strong>injected into the design fallback path for the original module's files</strong>. So a file at the same relative path inside the compat module is used instead of the original — no layout XML needed." },
        { code:
"Original Module:        Orig_Module\n" +
"Compatibility Module:   Hyva_OrigModule\n" +
"Original Template:      Orig_Module::example.phtml\n\n" +
"// A file at:\n" +
"//   <Hyva_OrigModule>/view/frontend/templates/example.phtml\n" +
"// is automatically used instead of the original example.phtml.",
          lang: "php", caption: "Automatic fallback: same relative path, compat module wins" },
        { note: "The fallback mechanism injects the compat module's template dir into the <em>original</em> module's fallback path. Crucially, it does <strong>not change the template's declared module context</strong> — the template is still declared as <code>Orig_Module::example.phtml</code>.", kind: "info" },

        { h: "THE exam trap — overriding a compat template in a theme" },
        { p: "When you override one of those templates <strong>in a theme</strong>, the override path must use the <strong>ORIGINAL module's name</strong>, NOT the compatibility module's name — precisely because the automatic fallback does not change the template's declared module context. The template is still <code>Mirasvit_Gdpr::cookie_bar.phtml</code>, so the theme override goes under the <code>Mirasvit_Gdpr</code> folder." },
        { code:
"Template Declaration:   Mirasvit_Gdpr::cookie_bar.phtml\n" +
"Compat Module Template: Hyva/MirasvitGdpr/view/frontend/templates/cookie_bar.phtml\n\n" +
"// ❌ WRONG — using the COMPAT module name for the theme override\n" +
"app/design/frontend/Vendor/theme/Hyva_MirasvitGdpr/templates/cookie_bar.phtml\n\n" +
"// ✅ RIGHT — using the ORIGINAL module name for the theme override\n" +
"app/design/frontend/Vendor/theme/Mirasvit_Gdpr/templates/cookie_bar.phtml",
          lang: "php", caption: "Theme override path uses the ORIGINAL module folder name" },
        { note: "If the question gives you a compat module <code>Hyva_OrigModule</code> overriding <code>Orig_Module::example.phtml</code>, your theme override is <code>app/design/frontend/&lt;Vendor&gt;/&lt;theme&gt;/<strong>Orig_Module</strong>/templates/example.phtml</code> — never <code>Hyva_OrigModule/templates/...</code>.", kind: "exam" },

        { h: "Naming conventions (so you can spot which is which)" },
        { p: "A compat module name is the <code>Hyva</code> namespace plus the concatenation of the original module's namespace and name. The composer package is <code>hyva-themes/magento2-&lt;original-module&gt;</code> (or, on external repos, the vendor's own name with <code>hyva</code> included)." },
        { table: { head: ["Original module", "Compatibility module", "Composer package"], rows: [
          ["<code>Smile_ElasticSuite</code>", "<code>Hyva_SmileElasticSuite</code>", "<code>hyva-themes/magento2-smile-elasticsuite</code>"],
          ["<code>Mirasvit_Gdpr</code>", "<code>Hyva_MirasvitGdpr</code>", "<code>hyva-themes/magento2-mirasvit-gdpr</code>"],
          ["<code>Orig_Module</code>", "<code>Hyva_OrigModule</code>", "<code>hyva-themes/magento2-orig-module</code>"]
        ] } },

        { h: "The exception — price renderer templates" },
        { p: "The automatic override does <strong>not</strong> work for <em>price renderer</em> templates. Those must be overridden using layout XML, not by dropping a file into the fallback path." }
      ],
      keyPoints: [
        "Compat modules register their <code>view/frontend/templates</code> into the <strong>original</strong> module's design fallback path via <code>hyva-themes/magento2-compat-module-fallback</code> — overriding a file just means matching its relative path.",
        "<strong>The trap:</strong> a THEME override of a compat-provided template uses the <strong>ORIGINAL module's folder name</strong> (e.g. <code>Mirasvit_Gdpr</code>), NOT the compat module name (<code>Hyva_MirasvitGdpr</code>) — the fallback doesn't change the template's declared module context.",
        "Compat module name = <code>Hyva</code> + concatenated original namespace+name (<code>Smile_ElasticSuite</code> → <code>Hyva_SmileElasticSuite</code>).",
        "Price renderer templates are the exception: override them with layout XML, not automatic fallback."
      ],
      questions: [
        {
          id: "q-4.1-1", type: "single",
          prompt: "The compatibility module <code>Hyva_MirasvitGdpr</code> ships a template that overrides <code>Mirasvit_Gdpr::cookie_bar.phtml</code>. In your theme you need to override that template again. Which override path is correct?",
          options: [
            { id: "A", html: "<code>app/design/frontend/Vendor/theme/Mirasvit_Gdpr/templates/cookie_bar.phtml</code>" },
            { id: "B", html: "<code>app/design/frontend/Vendor/theme/Hyva_MirasvitGdpr/templates/cookie_bar.phtml</code>" },
            { id: "C", html: "<code>app/design/frontend/Vendor/theme/Hyva/MirasvitGdpr/templates/cookie_bar.phtml</code>" },
            { id: "D", html: "<code>app/design/frontend/Vendor/theme/Mirasvit_Gdpr/view/frontend/templates/cookie_bar.phtml</code>" }
          ],
          answer: ["A"],
          explain: "The automatic fallback injects the compat module's templates into the <em>original</em> module's fallback path but does NOT change the template's declared module context — it is still <code>Mirasvit_Gdpr::cookie_bar.phtml</code>, so the theme override uses the original module folder <code>Mirasvit_Gdpr</code> (A). Using the compat module name <code>Hyva_MirasvitGdpr</code> (B) is the classic trap. <code>Hyva/MirasvitGdpr</code> (C) is the compat module's <em>source</em> directory layout, not a theme module folder. (D) wrongly inserts <code>view/frontend/</code> — theme overrides drop that prefix and live directly under <code>&lt;Module&gt;/templates/</code>.",
          cite: "hyva-themes/compatibility-modules/technical-deep-dive.html"
        },
        {
          id: "q-4.1-2", type: "single",
          prompt: "A compatibility module <code>Hyva_OrigModule</code> provides templates for the original module <code>Orig_Module</code>. Why does a <strong>theme</strong> override of one of those templates use the <code>Orig_Module</code> folder rather than <code>Hyva_OrigModule</code>?",
          options: [
            { id: "A", html: "Because Hyvä forbids creating folders named after <code>Hyva_*</code> modules inside a theme." },
            { id: "B", html: "Because the automatic fallback mechanism does not change the template's declared module context — it is still declared as <code>Orig_Module::...</code>." },
            { id: "C", html: "Because the compat module's templates are compiled away and only the original module survives at runtime." },
            { id: "D", html: "Because theme overrides always use the alphabetically first module name." }
          ],
          answer: ["B"],
          explain: "The compat module's template dir is injected into the <em>original</em> module's fallback path, but the template's declared context stays <code>Orig_Module::...</code>; theme overrides key off the declared module, so you use <code>Orig_Module</code> (B). There is no blanket rule banning <code>Hyva_*</code> theme folders (A). Templates aren't compiled away (C). Theme override folder names follow the declared module, never alphabetical order (D).",
          cite: "hyva-themes/compatibility-modules/technical-deep-dive.html"
        },
        {
          id: "q-4.1-3", type: "single",
          prompt: "How does a compatibility module override an original module's template <em>without</em> writing any layout XML?",
          options: [
            { id: "A", html: "By placing a file with the same relative path under its own <code>view/frontend/templates</code>; the compat-module-fallback extension injects that directory into the original module's design fallback path." },
            { id: "B", html: "By declaring a <code>&lt;referenceBlock template=\"...\"/&gt;</code> in <code>hyva_default.xml</code>." },
            { id: "C", html: "By adding the template path to <code>app/etc/hyva-themes.json</code>." },
            { id: "D", html: "By registering a preference in <code>etc/di.xml</code> for the block class." }
          ],
          answer: ["A"],
          explain: "The <code>hyva-themes/magento2-compat-module-fallback</code> extension injects the compat module's <code>view/frontend/templates</code> into the original module's fallback path, so a same-named file wins automatically (A). A <code>referenceBlock</code> in layout (B) is a manual override, not the automatic mechanism described here. <code>hyva-themes.json</code> (C) controls Tailwind asset scanning, not template fallback. A DI preference (D) swaps PHP classes, not templates.",
          cite: "hyva-themes/compatibility-modules/technical-deep-dive.html"
        },
        {
          id: "q-4.1-4", type: "single",
          prompt: "Which kind of template is the documented exception that the automatic compatibility-module override does NOT handle, requiring layout XML instead?",
          options: [
            { id: "A", html: "Email templates" },
            { id: "B", html: "Price renderer templates" },
            { id: "C", html: "Knockout (<code>.html</code>) templates" },
            { id: "D", html: "CMS block templates" }
          ],
          answer: ["B"],
          explain: "The deep-dive explicitly states the automatic override does not work for price renderer templates — those must be overridden with layout XML (B). Email templates (A), Knockout HTML (C) and CMS blocks (D) are not the documented exception to the fallback mechanism.",
          cite: "hyva-themes/compatibility-modules/technical-deep-dive.html"
        }
      ]
    },

    /* ===================================================== 4.2 ============ */
    {
      id: "4.2",
      title: "Replace Luma JS with Alpine/vanilla JS",
      examNote: "Replacing x-magento-init with inline JS. Refactoring jQuery to vanilla JS. Refactoring KO to Alpine components.",
      lesson: [
        { p: "Luma keeps JavaScript in small external RequireJS modules loaded via <code>data-mage-init</code> / <code>x-magento-init</code> / <code>require()</code>, renders lists with <code>&lt;script type=\"text/x-magento-template\"&gt;</code> + underscore, and leans on jQuery + Knockout. Hyvä uses none of those: JS is <strong>inlined in the <code>.phtml</code></strong> as vanilla JS + Alpine.js. Migrating a Luma template means refactoring each of those patterns." },

        { h: "From data-mage-init / require() to inline Alpine" },
        { p: "Declare a uniquely-named function in a <code>&lt;script&gt;</code> tag inside the template and register it as an Alpine component on the <code>alpine:init</code> event; bind it on the element with <code>x-data</code>. Copy the body of the old RequireJS module into the function and drop the jQuery dependency." },
        { code:
"<!-- BEFORE (Luma) -->\n" +
"<div data-mage-init='{\"Vendor_Module/js/widget\": {\"label\": \"Hi\"}}'></div>",
          lang: "html", caption: "Luma: external RequireJS component via x-magento-init/data-mage-init" },
        { code:
"<!-- AFTER (Hyvä) — inline Alpine component -->\n" +
"<div x-data=\"initMyComponent()\">\n" +
"    <span x-text=\"label\"></span>\n" +
"</div>\n" +
"<script>\n" +
"    function initMyComponent() {\n" +
"        return {\n" +
"            label: 'Hi',\n" +
"            init() { /* old RequireJS module body, jQuery removed */ }\n" +
"        }\n" +
"    }\n" +
"    document.addEventListener('alpine:init', () => {\n" +
"        Alpine.data('initMyComponent', initMyComponent)\n" +
"    });\n" +
"</script>",
          lang: "html", caption: "Hyvä: declare a uniquely-named function, register on alpine:init" },
        { note: "Timing for non-Alpine inline scripts: depends on customer section data → subscribe to <code>private-content-loaded</code>; depends on global <code>window.hyva</code> in the header → subscribe to <code>DOMContentLoaded</code>; otherwise call it inline right after the definition.", kind: "tip" },

        { h: "From jQuery .data() to native dataset" },
        { p: "jQuery's <code>$(el).data()</code> reads <code>data-*</code> attributes and silently parses JSON and caches the value. The native equivalent is <code>element.dataset</code>, which is a <em>live</em> view — if you need caching or JSON parsing you must do it yourself." },
        { code:
"// BEFORE (jQuery): reads, parses JSON, and caches\n" +
"var data = $('#my-id').data('example');\n\n" +
"// AFTER (vanilla): parse + cache manually if needed\n" +
"const element = document.getElementById('my-id');\n" +
"element.__example = JSON.parse(element.dataset.example);\n" +
"element.removeAttribute('data-example');\n" +
"console.log(element.__example); // => {name: \"Alice\"}",
          lang: "js", caption: "jQuery .data() → element.dataset (+ manual JSON parse/cache)" },

        { h: "From x-magento-template / underscore to Alpine x-for" },
        { p: "Luma renders arrays with <code>&lt;script type=\"text/x-magento-template\"&gt;</code> processed by <code>mage/template</code> + underscore. Hyvä replaces this with an Alpine <code>&lt;template x-for&gt;</code>. Use the <code>(item, index)</code> form when you need the index, and add <code>:key</code>." },
        { code:
"<!-- BEFORE (Luma): underscore template -->\n" +
"<script type=\"text/x-magento-template\">\n" +
"    <% _.each(products, function(product) { %>\n" +
"        <div><%- product.name %></div>\n" +
"    <% }); %>\n" +
"</script>",
          lang: "html", caption: "Luma: x-magento-template + underscore _.each" },
        { code:
"<!-- AFTER (Hyvä): Alpine x-for -->\n" +
"<template x-for=\"(product, index) in products\" :key=\"index\">\n" +
"    <div><span x-html=\"product.name\"></span></div>\n" +
"</template>",
          lang: "html", caption: "Hyvä: <template x-for> with (item, index) and :key" },

        { h: "From Knockout bindings to Alpine directives" },
        { p: "Refactor KO data-bind expressions to their Alpine equivalents on the element." },
        { table: { head: ["Knockout binding", "Alpine equivalent"], rows: [
          ["<code>data-bind=\"text: name\"</code>", "<code>x-text=\"name\"</code>"],
          ["<code>data-bind=\"html: label\"</code>", "<code>x-html=\"label\"</code>"],
          ["<code>data-bind=\"click: addToCart\"</code>", "<code>@click=\"addToCart()\"</code> (or <code>x-on:click</code>)"],
          ["<code>data-bind=\"foreach: items\"</code>", "<code>&lt;template x-for=\"item in items\"&gt;</code>"],
          ["<code>data-bind=\"visible: isOpen\"</code>", "<code>x-show=\"isOpen\"</code>"],
          ["<code>data-bind=\"value: qty\"</code>", "<code>x-model=\"qty\"</code>"]
        ] } },
        { code:
"<!-- BEFORE (KO) -->\n" +
"<button data-bind=\"click: addToCart, text: buttonLabel\"></button>\n\n" +
"<!-- AFTER (Alpine) -->\n" +
"<button @click=\"addToCart()\" x-text=\"buttonLabel\"></button>",
          lang: "html", caption: "KO click/text bindings → Alpine @click / x-text" }
      ],
      keyPoints: [
        "Luma external RequireJS via <code>data-mage-init</code>/<code>x-magento-init</code> → inline <code>&lt;script&gt;</code> with a uniquely-named function registered on <code>alpine:init</code> via <code>Alpine.data(...)</code> and bound with <code>x-data</code>.",
        "Script timing: customer-section data → <code>private-content-loaded</code>; needs global <code>window.hyva</code> in header → <code>DOMContentLoaded</code>; otherwise call inline.",
        "jQuery <code>$(el).data()</code> → native <code>element.dataset</code> (live, no auto JSON-parse/cache — do it yourself with <code>JSON.parse</code> + a custom property).",
        "<code>x-magento-template</code> + underscore <code>_.each</code> → Alpine <code>&lt;template x-for&gt;</code> (use <code>(item, index)</code> + <code>:key</code>).",
        "KO bindings → Alpine: <code>text</code>→<code>x-text</code>, <code>html</code>→<code>x-html</code>, <code>click</code>→<code>@click</code>, <code>foreach</code>→<code>x-for</code>, <code>visible</code>→<code>x-show</code>, <code>value</code>→<code>x-model</code>."
      ],
      questions: [
        {
          id: "q-4.2-1", type: "single",
          prompt: "You are inlining a Luma RequireJS component into a Hyvä template as an Alpine component. After declaring a uniquely-named function, what is the correct way to register it?",
          code: { lang: "html", code: "<div x-data=\"initMyComponent()\"> ... </div>" },
          options: [
            { id: "A", html: "<code>document.addEventListener('alpine:init', () =&gt; { Alpine.data('initMyComponent', initMyComponent) });</code>" },
            { id: "B", html: "<code>require(['initMyComponent'], function (c) { c.init(); });</code>" },
            { id: "C", html: "<code>ko.applyBindings(new initMyComponent());</code>" },
            { id: "D", html: "<code>$(document).ready(function () { initMyComponent(); });</code>" }
          ],
          answer: ["A"],
          explain: "Hyvä registers Alpine components by calling <code>Alpine.data(name, fn)</code> inside an <code>alpine:init</code> listener, then binds with <code>x-data</code> (A). <code>require()</code> (B) is the Luma RequireJS pattern being removed. <code>ko.applyBindings</code> (C) is Knockout, also removed. jQuery <code>$(document).ready</code> (D) reintroduces the jQuery dependency Hyvä drops.",
          cite: "hyva-themes/compatibility-modules/from-luma-to-hyva/migrating-js-and-templates.html"
        },
        {
          id: "q-4.2-2", type: "single",
          prompt: "A Luma template reads a JSON data attribute with <code>$('#my-id').data('example')</code>. What is the faithful vanilla-JS replacement, given that jQuery auto-parses and caches the value?",
          code: { lang: "html", code: "<div id=\"my-id\" data-example='{\"name\": \"Alice\"}'></div>" },
          options: [
            { id: "A", html: "<code>const v = document.getElementById('my-id').dataset.example;</code> — done, dataset already returns the parsed object." },
            { id: "B", html: "<code>const el = document.getElementById('my-id'); el.__example = JSON.parse(el.dataset.example);</code> then read <code>el.__example</code>." },
            { id: "C", html: "<code>const v = document.getElementById('my-id').getAttribute('data-example').data;</code>" },
            { id: "D", html: "<code>const v = Alpine.$data('#my-id').example;</code>" }
          ],
          answer: ["B"],
          explain: "<code>element.dataset</code> returns the raw <em>string</em> and is a live view, so to mirror jQuery you must parse the JSON yourself and, if you need it cached past attribute removal, store it on a custom property (B). (A) is wrong because <code>dataset.example</code> is still a string, not an object. <code>getAttribute(...).data</code> (C) is not a thing. <code>Alpine.$data</code> (D) reads Alpine reactive scope, not a DOM data attribute.",
          cite: "hyva-themes/compatibility-modules/from-luma-to-hyva/migrating-js-and-templates.html"
        },
        {
          id: "q-4.2-3", type: "single",
          prompt: "A Luma template uses <code>&lt;script type=\"text/x-magento-template\"&gt;</code> with underscore's <code>_.each</code> to render an array of products. What replaces this in Hyvä?",
          options: [
            { id: "A", html: "An Alpine <code>&lt;template x-for=\"product in products\"&gt;</code> block." },
            { id: "B", html: "A Knockout <code>data-bind=\"foreach: products\"</code> block." },
            { id: "C", html: "A PHP <code>foreach</code> loop only — no client-side iteration is possible in Hyvä." },
            { id: "D", html: "A <code>requirejs-config.js</code> mapping for <code>mage/template</code>." }
          ],
          answer: ["A"],
          explain: "Hyvä replaces underscore/x-magento-template list rendering with Alpine's <code>&lt;template x-for&gt;</code> (A). Knockout <code>foreach</code> (B) is exactly what's being migrated away from. PHP can render server-side, but the scenario is client-side data, and Hyvä absolutely supports client iteration via <code>x-for</code> (C is false). RequireJS/<code>mage/template</code> (D) is the Luma machinery being dropped.",
          cite: "hyva-themes/compatibility-modules/from-luma-to-hyva/migrating-js-and-templates.html"
        },
        {
          id: "q-4.2-4", type: "multi",
          prompt: "You are converting Knockout bindings on an element to Alpine.js. Which two mappings are correct? (Choose two)",
          options: [
            { id: "A", html: "<code>data-bind=\"click: addToCart\"</code> → <code>@click=\"addToCart()\"</code>" },
            { id: "B", html: "<code>data-bind=\"text: name\"</code> → <code>x-text=\"name\"</code>" },
            { id: "C", html: "<code>data-bind=\"text: name\"</code> → <code>x-for=\"name\"</code>" },
            { id: "D", html: "<code>data-bind=\"click: addToCart\"</code> → <code>x-model=\"addToCart\"</code>" }
          ],
          answer: ["A", "B"],
          explain: "KO <code>click</code> maps to Alpine's <code>@click</code> event directive (A) and KO <code>text</code> maps to <code>x-text</code> (B). <code>x-for</code> (C) is the equivalent of KO <code>foreach</code>, not <code>text</code>. <code>x-model</code> (D) is two-way input binding (KO <code>value</code>), not an event handler.",
          cite: "hyva-themes/compatibility-modules/from-luma-to-hyva/migrating-js-and-templates.html"
        }
      ]
    },

    /* ===================================================== 4.3 ============ */
    {
      id: "4.3",
      title: "Creating Compatibility Modules",
      examNote: "Registering a module with the compatibility module registry. Understanding hyva-themes.json.",
      lesson: [
        { p: "Creating a compatibility module from scratch starts from a skeleton the Hyvä team provisions on GitLab. The skeleton already depends on <code>hyva-themes/magento2-compat-module-fallback</code> and ships an initial DI configuration. Two registration concerns dominate the exam: registering with the <strong>compatibility module registry</strong> (for automatic template overrides) and getting your module listed in <strong><code>app/etc/hyva-themes.json</code></strong> (for Tailwind asset scanning)." },

        { h: "The module skeleton" },
        { p: "Module name = <code>Hyva</code> namespace + concatenated original namespace+name (<code>Smile_ElasticSuite</code> → <code>Hyva_SmileElasticSuite</code>). Composer package = <code>hyva-themes/magento2-&lt;original-module&gt;</code>. Minimal folder structure:" },
        { code:
"magento2-example-module/\n" +
"├── LICENSE.md\n" +
"├── README.md\n" +
"├── composer.json\n" +
"└── src\n" +
"    ├── etc\n" +
"    │   ├── frontend\n" +
"    │   │   └── di.xml\n" +
"    │   └── module.xml\n" +
"    └── registration.php",
          lang: "bash", caption: "Minimal compatibility-module folder structure" },

        { h: "Registering with the compatibility module registry" },
        { p: "Register the module by adding it to the <code>compatModules</code> argument of <code>Hyva\\CompatModuleFallback\\Model\\CompatModuleRegistry</code> in <code>etc/frontend/di.xml</code>. You map the <strong>original</strong> module to the <strong>compat</strong> module — this is what wires the automatic template fallback." },
        { code:
"<type name=\"Hyva\\CompatModuleFallback\\Model\\CompatModuleRegistry\">\n" +
"    <arguments>\n" +
"        <argument name=\"compatModules\" xsi:type=\"array\">\n" +
"            <item name=\"orig_module_map\" xsi:type=\"array\">\n" +
"                <item name=\"original_module\" xsi:type=\"string\">Orig_Module</item>\n" +
"                <item name=\"compat_module\" xsi:type=\"string\">Hyva_OrigModule</item>\n" +
"            </item>\n" +
"        </argument>\n" +
"    </arguments>\n" +
"</type>",
          lang: "xml", caption: "etc/frontend/di.xml — register original→compat mapping" },
        { note: "Modules registered with the <code>CompatModuleRegistry</code> are registered <strong>automatically</strong> for Tailwind compilation — you do NOT also hand-edit <code>hyva-themes.json</code> for them. The manual <code>hyva-themes.json</code> route is for <em>existing</em> modules you make Hyvä-compatible without the fallback extension.", kind: "exam" },

        { h: "Understanding app/etc/hyva-themes.json" },
        { p: "<code>app/etc/hyva-themes.json</code> lists every installed module that should be <strong>scanned for Tailwind configuration / CSS</strong>. The <code>@hyva-themes/hyva-modules</code> npm package reads it during the CSS build and pulls in each module's <code>view/frontend/tailwind/</code> assets (a <code>module.css</code> with <code>@source</code>/<code>@import</code> directives in the modern approach)." },
        { code:
"{\n" +
"  \"extensions\": [\n" +
"    {\n" +
"      \"src\": \"vendor/hyva-themes/magento2-orig-module/src\",\n" +
"      \"key\": \"hyva-themes/magento2-orig-module\"\n" +
"    },\n" +
"    {\n" +
"      \"src\": \"app/code/Vendor/Module\",\n" +
"      \"key\": \"vendor/module\"\n" +
"    }\n" +
"  ]\n" +
"}",
          lang: "json", caption: "app/etc/hyva-themes.json — modules whose Tailwind assets get scanned" },
        { p: "<strong>Making an existing module Hyvä-compatible</strong> (without a full compat module / fallback extension) is the case where you must <em>manually</em> register it for inclusion in <code>hyva-themes.json</code> so the theme scans and imports its CSS. You keep the <code>phtml</code>/CSS/JS compatible with both Luma and Hyvä, and load Hyvä-specific layout via <code>hyva_</code>-prefixed layout XML." },

        { h: "Excluding a module from hyva-themes.json" },
        { p: "To omit a compat module's styles, exclude it. For modules registered via the registry, pass the module name into the <code>exclusions</code> array of <code>Hyva\\CompatModuleFallback\\Observer\\HyvaThemeHyvaConfigGenerateBefore</code> in <code>di.xml</code>." },
        { code:
"<type name=\"Hyva\\CompatModuleFallback\\Observer\\HyvaThemeHyvaConfigGenerateBefore\">\n" +
"    <arguments>\n" +
"        <argument name=\"exclusions\" xsi:type=\"array\">\n" +
"            <item name=\"Hyva_VendorModule\" xsi:type=\"boolean\">true</item>\n" +
"        </argument>\n" +
"    </arguments>\n" +
"</type>",
          lang: "xml", caption: "Exclude a registry-registered compat module from hyva-themes.json" },
        { note: "For modules registered via the Hyvä config registration <em>observer</em>, you instead disable that observer in <code>frontend/events.xml</code> (<code>&lt;observer ... disabled=\"true\"/&gt;</code>). A module may use BOTH methods — then you need both exclusions.", kind: "info" },

        { h: "Core Magento compat modules — re-adding removed blocks" },
        { p: "For Adobe Commerce / B2B modules, the Hyvä reset theme <strong>removes</strong> the original modules' layout XML blocks (commented out for reference). To restore needed blocks in a compat module, create a <code>hyva_default.xml</code> layout file and re-add them there." }
      ],
      keyPoints: [
        "Register the original→compat mapping in <code>etc/frontend/di.xml</code> under <code>CompatModuleRegistry</code>'s <code>compatModules</code> argument; the skeleton already depends on <code>hyva-themes/magento2-compat-module-fallback</code>.",
        "Registry-registered compat modules are added to Tailwind compilation <strong>automatically</strong> — you don't hand-edit <code>hyva-themes.json</code> for them.",
        "<code>app/etc/hyva-themes.json</code> lists modules whose <code>view/frontend/tailwind/</code> assets the <code>@hyva-themes/hyva-modules</code> npm package scans during the CSS build.",
        "Making an <em>existing</em> module Hyvä-compatible (no fallback extension) is the case that needs <strong>manual</strong> registration in <code>hyva-themes.json</code>, plus <code>hyva_</code>-prefixed layout for Hyvä-only logic.",
        "Exclude a registry-registered module via <code>HyvaThemeHyvaConfigGenerateBefore</code>'s <code>exclusions</code> in <code>di.xml</code>; observer-registered ones via <code>frontend/events.xml</code> (<code>disabled=\"true\"</code>)."
      ],
      questions: [
        {
          id: "q-4.3-1", type: "single",
          prompt: "Where and how do you register a module with the compatibility module registry so its templates automatically override the original module's?",
          options: [
            { id: "A", html: "Add an original→compat mapping to the <code>compatModules</code> argument of <code>Hyva\\CompatModuleFallback\\Model\\CompatModuleRegistry</code> in <code>etc/frontend/di.xml</code>." },
            { id: "B", html: "Add the module path to <code>app/etc/hyva-themes.json</code> by hand." },
            { id: "C", html: "Declare a <code>&lt;preference&gt;</code> for the registry in <code>etc/di.xml</code> (global area)." },
            { id: "D", html: "Add a <code>compatModules</code> key to <code>composer.json</code>." }
          ],
          answer: ["A"],
          explain: "The registry is configured through DI: the original→compat map goes into the <code>compatModules</code> argument of <code>CompatModuleRegistry</code> in <code>etc/frontend/di.xml</code> (A). <code>hyva-themes.json</code> (B) is for Tailwind asset scanning and is automatic for registry-registered modules. There is no preference for this (C), and composer.json (D) declares package metadata/dependencies, not the registry mapping.",
          cite: "hyva-themes/compatibility-modules/technical-deep-dive.html"
        },
        {
          id: "q-4.3-2", type: "single",
          prompt: "What is the purpose of the <code>app/etc/hyva-themes.json</code> file?",
          options: [
            { id: "A", html: "It lists installed modules that should be scanned for Tailwind configuration / CSS by the <code>@hyva-themes/hyva-modules</code> npm package during the CSS build." },
            { id: "B", html: "It maps original modules to their compatibility modules for template fallback." },
            { id: "C", html: "It stores the active theme's layout handle order." },
            { id: "D", html: "It registers Alpine.js plugins to load globally." }
          ],
          answer: ["A"],
          explain: "<code>hyva-themes.json</code> is the list of modules whose <code>view/frontend/tailwind/</code> assets the build tool scans (A). The original→compat template mapping lives in the <code>CompatModuleRegistry</code> DI config, not here (B). It has nothing to do with layout handle order (C) or registering Alpine plugins (D).",
          cite: "hyva-themes/compatibility-modules/technical-deep-dive.html"
        },
        {
          id: "q-4.3-3", type: "multi",
          prompt: "Which two statements about registering modules for <code>hyva-themes.json</code> are correct? (Choose two)",
          options: [
            { id: "A", html: "Compatibility modules that use the <code>CompatModuleRegistry</code> are registered for Tailwind compilation automatically." },
            { id: "B", html: "Making an <em>existing</em> module Hyvä-compatible (without the fallback extension) requires manually registering it for inclusion in <code>hyva-themes.json</code>." },
            { id: "C", html: "Every module on the system is always listed in <code>hyva-themes.json</code> regardless of compatibility." },
            { id: "D", html: "Registering in <code>hyva-themes.json</code> is what enables automatic template overrides." }
          ],
          answer: ["A", "B"],
          explain: "Registry-registered compat modules get Tailwind registration automatically (A), while an existing module made compatible without the fallback extension must be registered by hand so its CSS is scanned (B). Not every module is listed — only those that should be scanned (C). Automatic template overrides come from the <code>CompatModuleRegistry</code> fallback, not from <code>hyva-themes.json</code> (D).",
          cite: "hyva-themes/compatibility-modules/getting-started.html"
        },
        {
          id: "q-4.3-4", type: "single",
          prompt: "Writing a compatibility module for a core Adobe Commerce module, you find the original module's layout blocks are missing because the Hyvä reset theme removed them (left as comments). How do you restore the blocks you need?",
          options: [
            { id: "A", html: "Create a <code>hyva_default.xml</code> layout file in the compatibility module and re-add the required blocks there." },
            { id: "B", html: "Edit the Hyvä reset theme's <code>default.xml</code> to un-comment the blocks." },
            { id: "C", html: "Re-enable the original module's <code>default.xml</code> by adding it to <code>hyva-themes.json</code>." },
            { id: "D", html: "Add the blocks via a DI preference on the layout processor." }
          ],
          answer: ["A"],
          explain: "The documented solution is a <code>hyva_default.xml</code> in the compat module that re-adds the blocks — it only applies on Hyvä store views, after the reset removed them (A). You never edit the reset theme itself (B). <code>hyva-themes.json</code> controls Tailwind scanning, not layout (C). A DI preference (D) doesn't restore layout blocks.",
          cite: "hyva-themes/compatibility-modules/core-magento-compat-modules.html"
        }
      ]
    }
  ]
});
