/* Topic 8 — Hyvä Features (19% of exam) */
HYVA.registerTopic({
  id: 8,
  title: "Hyvä Features",
  short: "Hyvä Features",
  weight: 19,
  blurb: "The Hyvä modal/dialog library, server-side product & custom sliders, the in-browser CMS Tailwind JIT compiler, and the Alpine.js JavaScript form-validation library.",
  objectives: [

    /* ===================================================== 8.1 ============ */
    {
      id: "8.1",
      title: "Use the Hyvä modal library to create custom dialogs",
      examNote: "Using multiple modals on the same page, avoiding naming conflicts. Using the return value of the show promise. Updating modal contents depending on outside values when it is opened, e.g. a form in a modal with different values depending on how it is opened.",
      lesson: [
        { p: "Hyvä ships a modal/dialog library built on Alpine.js, Tailwind and a PHP view model (<code>Hyva\\Theme\\ViewModel\\Modal</code>). It is available since theme version <code>1.1.6</code> — if you depend on it from a module, record that version in your <code>composer.json</code>." },

        { h: "Loading the modal JavaScript" },
        { p: "The modal logic is a separate JS file. Add it to a page by including the layout handle <code>hyva_modal</code>; without it, <code>hyva.modal()</code> is undefined." },
        { code:
"<page>\n" +
"    <update handle=\"hyva_modal\"/>\n" +
"</page>",
          lang: "xml", caption: "Make the modal library available on the page" },

        { h: "The Alpine component: hyva.modal()" },
        { p: "Put <code>x-data=\"hyva.modal()\"</code> on the wrapper element. The returned object has exactly four properties — <code>show()</code>, <code>hide()</code>, <code>overlay()</code> and an <code>is{Name}Open</code> state flag. If you need custom state/logic, <strong>merge</strong> it (don't replace these) with the spread operator or <code>Object.assign()</code>." },
        { code:
"<!-- merge custom state onto the modal component -->\n" +
"<div x-data=\"Object.assign({}, hyva.modal(), {counter: 0})\">…</div>\n\n" +
"<!-- or with the spread operator -->\n" +
"<div x-data=\"{...hyva.modal(), n: 0}\">…</div>",
          lang: "html", caption: "Merging the modal view model with your own properties" },

        { h: "Creating a modal with the PHP view model" },
        { p: "Instantiate the view model, call <code>createModal()</code>, configure it with the fluent API (<code>withContent()</code>, <code>withTemplate()</code>, <code>withBlockName()</code>, <code>positionBottom()</code>, <code>addDialogClass()</code>, <code>withAriaLabelledby()</code>, …) and <strong>echo it out</strong>." },
        { code:
"<?php /** @var \\Hyva\\Theme\\ViewModel\\Modal $modalViewModel */\n" +
"$modalViewModel = $viewModels->require(\\Hyva\\Theme\\ViewModel\\Modal::class); ?>\n" +
"<div x-data=\"hyva.modal()\">\n" +
"    <button @click=\"<?= $escaper->escapeHtmlAttr($modal->getShowJs()) ?>\"\n" +
"            type=\"button\" class=\"btn\" aria-haspopup=\"dialog\">\n" +
"        <?= $escaper->escapeHtml(__('Show Modal')) ?>\n" +
"    </button>\n" +
"    <?= $modal = $modalViewModel->createModal()\n" +
"        ->withContent('<h1>Test</h1>')\n" +
"        ->withAriaLabelledby('the-label') ?>\n" +
"</div>",
          lang: "php", caption: "Create + show a modal via the PHP view model" },
        { note: "<code>getShowJs()</code> emits <code>show('&lt;auto-name&gt;', $event)</code>. The first argument is an automatically generated <strong>unique</strong> dialog name and <code>$event</code> identifies the trigger element so focus can return to it after close (accessibility).", kind: "info" },

        { h: "Multiple modals & avoiding naming conflicts" },
        { p: "Each modal needs a <strong>unique</strong> Alpine <code>x-ref</code> name. With a single modal in a component, bare <code>@click=\"show\"</code> / <code>@click=\"hide\"</code> works. The moment there are two modals (or you ship inside a Magento extension where you can't assume you're alone on the page) you <strong>must</strong> pass a unique name: <code>show('modal2', $event)</code>. Reusing a name collides — the second registration clobbers the first and the wrong dialog opens." },
        { code:
"<!-- two modals, each addressed by its own name -->\n" +
"<button @click=\"show('login-modal', $event)\"  aria-haspopup=\"dialog\">Login</button>\n" +
"<button @click=\"show('signup-modal', $event)\" aria-haspopup=\"dialog\">Sign up</button>",
          lang: "html", caption: "Disambiguate modals with unique names" },
        { note: "The PHP view model solves this for you — <code>getShowJs()</code> generates the unique name and passes it. In extensions, always use <code>getShowJs()</code> or hand-pick a unique name; never rely on argument-less <code>show</code>.", kind: "exam" },

        { h: "Using the return / promise to drive a confirmation flow" },
        { p: "Hiding works three ways: <code>hide</code> in JS, the Escape key, or click-away on the backdrop. Visible modals form a stack — <code>hide</code> pops the top one, and from outside the component you can pop the top modal with <code>window.hyva.modal.pop()</code>. That global is the hook for reacting to a modal being dismissed from event observers and callbacks." },
        { code:
"// pop the top modal from anywhere (e.g. after a fetch resolves)\n" +
"window.hyva.modal.pop();",
          lang: "js", caption: "Dismiss the top modal from outside the Alpine scope" },

        { h: "Opening a modal from anywhere" },
        { p: "Since <code>1.1.18</code> you can open a dialog by dispatching the <code>hyva-modal-show</code> event with the target dialog name in the detail. This is how outside code (another component, vanilla JS) triggers a modal." },
        { code:
"// from an Alpine component\n" +
"// @click=\"$dispatch('hyva-modal-show', {dialog: 'my-modal'})\"\n\n" +
"// from anywhere with vanilla JS\n" +
"window.dispatchEvent(\n" +
"  new CustomEvent('hyva-modal-show', {detail: {dialog: 'my-modal', focusAfterHide: '#trigger'}})\n" +
");",
          lang: "js", caption: "Open a modal via the hyva-modal-show event" },

        { h: "Updating modal contents based on how it was opened" },
        { p: "A common requirement: a form inside a modal must show context-specific values depending on which button opened it. Two clean mechanisms:" },
        { ul: [
          "<strong>Merge a method into the component</strong> that mutates shared state before <code>show()</code>, e.g. <code>@click=\"prefill(42); show('edit', $event)\"</code> — the modal markup binds to that state with Alpine, so it reflects the right values when it opens.",
          "<strong>Render the modal from a template/block and push values from PHP.</strong> When the content is a template (<code>withTemplate()</code>), call <code>getContentRenderer()</code> (since <code>1.1.9</code>) to get the Template block and pass values with <code>setData()</code>/<code>assign()</code> before echoing the modal.",
          "<strong>Lazy-load contents over Ajax</strong>: open the modal, fetch the markup, then swap it in with <code>hyva.replaceDomElement('#target-id', html)</code>. The target id appears in the initial placeholder, in the response layout wrapper, and in the replace call."
        ] },
        { code:
"$modal = $modalViewModel->createModal()->withTemplate('My_Module::edit.phtml');\n" +
"$modalBlock = $modal->getContentRenderer();   // the Template block\n" +
"$modalBlock->assign('foo', $foo);              // becomes $foo in the template\n" +
"$modalBlock->setData('bar', $bar);             // $block->getData('bar') in the template\n" +
"?>\n" +
"<?= /* render $modal, NOT $modalBlock */ $modal ?>",
          lang: "php", caption: "Pass outside values into a modal's content template" }
      ],
      keyPoints: [
        "Load the JS with <code>&lt;update handle=\"hyva_modal\"/&gt;</code>; the Alpine component is <code>x-data=\"hyva.modal()\"</code> (four props: <code>show</code>, <code>hide</code>, <code>overlay</code>, <code>is{Name}Open</code>).",
        "Merge custom state, never overwrite the four props: <code>Object.assign({}, hyva.modal(), {...})</code> or <code>{...hyva.modal(), n:0}</code>.",
        "Multiple modals each need a <strong>unique name</strong>. Pass it to <code>show('name', $event)</code>; the PHP view model's <code>getShowJs()</code> generates a unique name automatically — always use it in extensions.",
        "Hide stacks (last in, first out): <code>hide</code>, Escape, click-away, or <code>window.hyva.modal.pop()</code> from outside. Open from anywhere with the <code>hyva-modal-show</code> event (since 1.1.18).",
        "Context-specific modal contents: set shared Alpine state before <code>show()</code>, or push values into the content template via <code>getContentRenderer()->assign()/setData()</code>, or Ajax-swap with <code>hyva.replaceDomElement()</code>."
      ],
      questions: [
        {
          id: "q-8.1-1", type: "single",
          prompt: "You add a second modal to a template that already had one. The original used <code>@click=\"show\"</code> / <code>@click=\"hide\"</code>. After adding the second modal, clicking either trigger opens the wrong dialog. What is the fix?",
          options: [
            { id: "A", html: "Wrap each modal in its own <code>&lt;div x-data=\"hyva.modal()\"&gt;</code> and keep using bare <code>show</code> — names are scoped per component, so nothing else is needed." },
            { id: "B", html: "Give each modal a unique name and call <code>show('login-modal', $event)</code> / <code>show('signup-modal', $event)</code> (or use the PHP view model's <code>getShowJs()</code> which generates a unique name)." },
            { id: "C", html: "Add <code>cache_lifetime=\"false\"</code> to the modal blocks." },
            { id: "D", html: "Call <code>window.hyva.modal.pop()</code> in both click handlers." }
          ],
          answer: ["B"],
          explain: "Bare <code>show</code>/<code>hide</code> only works with a single modal in a component; with two, you must address each by a unique name — <code>show('name', $event)</code> — or let <code>getShowJs()</code> generate one. A (one component per modal) can work but isn't what the question describes and still relies on uniqueness; the documented, extension-safe answer is unique names via the view model. <code>cache_lifetime</code> (C) is unrelated to modals. <code>pop()</code> (D) hides the top modal, it doesn't choose which to open.",
          cite: "view-utilities/modal-dialogs/index.html"
        },
        {
          id: "q-8.1-2", type: "single",
          prompt: "A modal renders a template and must display different values depending on which row's “Edit” button opened it. Using the PHP Modal view model, how do you pass those outside values into the content template?",
          code: { lang: "php", code: "$modal = $modalViewModel->createModal()->withTemplate('My_Module::edit.phtml');" },
          options: [
            { id: "A", html: "Echo <code>$modal->getContentRenderer()</code> directly and pass values to it." },
            { id: "B", html: "Get the Template block with <code>$modal->getContentRenderer()</code>, call <code>assign()</code>/<code>setData()</code> on it, then echo <strong>$modal</strong> (not the block)." },
            { id: "C", html: "There is no way; modal templates can only receive static content via <code>withContent()</code>." },
            { id: "D", html: "Pass the values as the second argument to <code>createModal($values)</code>." }
          ],
          answer: ["B"],
          explain: "<code>getContentRenderer()</code> (since 1.1.9) returns the Template block used to render the modal content; set data with <code>assign()</code>/<code>setData()</code>, then render the <em>modal</em> (echoing the block instead would render the content out of its modal wrapper — A is wrong). <code>withContent()</code> is for static strings, but templates absolutely can receive data (C). <code>createModal()</code> takes no value argument (D).",
          cite: "view-utilities/modal-dialogs/modal-view-model-reference.html"
        },
        {
          id: "q-8.1-3", type: "multi",
          prompt: "Which statements about hiding and opening Hyvä modals are correct? (Choose two)",
          options: [
            { id: "A", html: "When multiple modals are visible, <code>hide</code> closes them in the reverse order they were shown — they behave like a stack." },
            { id: "B", html: "From outside the Alpine component you can close the top modal with <code>window.hyva.modal.pop()</code>." },
            { id: "C", html: "Dispatching <code>hyva-modal-close</code> with the dialog name is the only supported way to hide a modal programmatically." },
            { id: "D", html: "The Escape key and backdrop click-away are disabled by default and must be enabled with <code>overlayEnabled()</code>." }
          ],
          answer: ["A", "B"],
          explain: "Modals form a stack; <code>hide</code> pops the top (A) and <code>window.hyva.modal.pop()</code> does the same from outside the component (B). Escape and click-away are <em>built in</em> (and click-away needs an overlay, which is the default), so D is wrong. The documented open-from-anywhere event is <code>hyva-modal-show</code>; there is no <code>hyva-modal-close</code> requirement (C).",
          cite: "view-utilities/modal-dialogs/opening-a-modal-from-anywhere.html"
        },
        {
          id: "q-8.1-4", type: "single",
          prompt: "You merge custom state into a modal component. Which <code>x-data</code> is correct and safe?",
          options: [
            { id: "A", html: "<code>x-data=\"hyva.modal({counter: 0})\"</code>" },
            { id: "B", html: "<code>x-data=\"Object.assign({}, hyva.modal(), {counter: 0})\"</code>" },
            { id: "C", html: "<code>x-data=\"{counter: 0, show: () => {}, hide: () => {}}\"</code>" },
            { id: "D", html: "<code>x-data=\"hyva.modal()\" x-init=\"counter = 0\"</code> with no merge" }
          ],
          answer: ["B"],
          explain: "The documented pattern is to merge with <code>Object.assign({}, hyva.modal(), {...})</code> (or the spread <code>{...hyva.modal(), counter:0}</code>) — being careful not to overwrite the four built-in props. <code>hyva.modal()</code> takes no state argument (A). Re-declaring <code>show</code>/<code>hide</code> yourself (C) overwrites the library's methods. D never adds <code>counter</code> to the component data, so Alpine has no such reactive property.",
          cite: "view-utilities/modal-dialogs/index.html"
        }
      ]
    },

    /* ===================================================== 8.2 ============ */
    {
      id: "8.2",
      title: "Use and customize the Hyvä product sliders and compare slider implementations",
      examNote: "Changing the item template for a specific product slider, while keeping the regular item template for product listings and other product sliders.",
      lesson: [
        { p: "Hyvä has three slider mechanisms with different jobs. Knowing which one to reach for — and how each controls the item markup — is the heart of this objective." },
        { table: { head: ["Mechanism", "Template / handle", "Item rendering"], rows: [
          ["<strong>SSR product slider</strong>", "<code>Magento_Catalog::product/slider/product-slider.phtml</code> + handle <code>hyva_product_slider</code>", "Fixed <code>product/list/item.phtml</code> (since 1.4.0)"],
          ["<strong>Custom slider</strong> (PHP)", "<code>Hyva\\Theme\\ViewModel\\Slider</code> → <code>getSliderForItems()</code>", "Any template you pass as an argument"],
          ["<strong>x-snap-slider</strong> (Alpine plugin)", "<code>x-snap-slider</code> on markup with <code>[data-track]</code>", "Whatever HTML you write yourself"]
        ] } },

        { h: "The SSR product slider" },
        { p: "Since <code>1.1.9</code> product sliders render server-side (no layout shift, supports swatches + add-to-cart). Add the <code>hyva_product_slider</code> handle and declare a block with the slider template, configured with arguments (<code>title</code>, <code>category_ids</code>, <code>type</code> = related/upsell/crosssell, <code>product_skus</code>, <code>page_size</code>, <code>column_count</code>, filters, sorting…)." },
        { code:
"<page>\n" +
"    <update handle=\"hyva_product_slider\" />\n" +
"    <body>\n" +
"        <referenceContainer name=\"content\">\n" +
"            <block name=\"my-slider\" template=\"Magento_Catalog::product/slider/product-slider.phtml\">\n" +
"                <arguments>\n" +
"                    <argument name=\"title\" xsi:type=\"string\" translate=\"true\">My Awesome Slider</argument>\n" +
"                    <argument name=\"category_ids\" xsi:type=\"string\">25</argument>\n" +
"                    <argument name=\"page_size\" xsi:type=\"number\">8</argument>\n" +
"                </arguments>\n" +
"            </block>\n" +
"        </referenceContainer>\n" +
"    </body>\n" +
"</page>",
          lang: "xml", caption: "A server-side product slider via layout XML" },
        { note: "Exam trap: the old <code>item_template</code> / <code>container_template</code> arguments were <strong>removed</strong> in 1.4.0. The SSR product slider now <em>always</em> renders items with <code>Magento_Catalog/templates/product/list/item.phtml</code> — you can no longer swap the item template per product slider through an argument. (<code>max_visible</code> was renamed to <code>column_count</code>, and the slide-item classes argument to <code>css_classes</code>.)", kind: "exam" },

        { h: "Changing the item template for ONE slider only" },
        { p: "Because the SSR slider's item template is fixed, the documented way to render a slider with a <strong>different item template</strong> — while leaving product listings and other sliders on the default — is the <strong>custom slider view model</strong>. <code>getSliderForItems($itemTemplate, $items)</code> renders each item with the template you pass; an optional <strong>third</strong> argument overrides the slider container template too. This is scoped to that one call, so the regular <code>product/list/item.phtml</code> is untouched everywhere else." },
        { code:
"<?php /** @var \\Hyva\\Theme\\ViewModel\\Slider $sliderViewModel */\n" +
"$sliderViewModel = $viewModels->require(\\Hyva\\Theme\\ViewModel\\Slider::class);\n" +
"$items = $block->getSomeItems(); // collection/array for THIS slider only\n" +
"?>\n" +
"<?= $sliderViewModel\n" +
"        ->getSliderForItems('My_Module::slider-item.phtml', $items)\n" +
"        ->setData('title', __('Some Items'))\n" +
"        ->toHtml() ?>",
          lang: "php", caption: "One slider with its own item template (others stay default)" },
        { code:
"<!-- the item template receives the current item via $block->getData('item') -->\n" +
"<?php $item = $block->getData('item'); ?>\n" +
"<a href=\"<?= $escaper->escapeHtmlAttr($item->getUrl()) ?>\" class=\"...\">\n" +
"    <img src=\"<?= $escaper->escapeHtmlAttr($item->getImage()) ?>\"\n" +
"         alt=\"<?= $escaper->escapeHtmlAttr($item->getName()) ?>\" loading=\"lazy\">\n" +
"</a>",
          lang: "php", caption: "Per-item template for the custom slider" },
        { note: "Override the slider container template with the optional third argument: <code>getSliderForItems('My_Module::my-item.phtml', $items, 'My_Module::my-slider.phtml')</code>. The default container is <code>Magento_Theme/templates/elements/slider-php.phtml</code>.", kind: "tip" },

        { h: "The x-snap-slider Alpine plugin (since 1.4)" },
        { p: "For custom (non-product) sliders, the Alpine <code>x-snap-slider</code> plugin progressively enhances a CSS scroll-snap slider. Structure: an <code>x-data x-snap-slider</code> container with a direct <code>[data-track]</code> child holding the slides. Buttons/pager are wired via <code>data-</code> attributes (<code>data-next</code>, <code>data-prev</code>, <code>data-pager</code>); the <code>.auto-pager</code> modifier auto-generates pager dots. You write the slide markup, so you fully control the item rendering." },
        { code:
"<section x-data x-snap-slider.auto-pager>\n" +
"    <div data-track>\n" +
"        <!-- your own slide markup here -->\n" +
"    </div>\n" +
"    <div data-pager></div>\n" +
"</section>",
          lang: "html", caption: "x-snap-slider with an auto-generated pager" },
        { note: "x-snap-slider follows the CSS scroll-snap spec and intentionally has <strong>no autoplay</strong> (accessibility). For autoplay use Hyvä UI's Marquee Slider (decorative) or SplideJS (full JS slider).", kind: "info" }
      ],
      keyPoints: [
        "Three mechanisms: SSR <strong>product slider</strong> (XML, fixed item template), <strong>custom slider</strong> view model (<code>getSliderForItems</code>, your item template), <strong>x-snap-slider</strong> Alpine plugin (your own markup).",
        "SSR product slider: <code>hyva_product_slider</code> handle + <code>Magento_Catalog::product/slider/product-slider.phtml</code>; configured with arguments (<code>title</code>, <code>category_ids</code>, <code>type</code>, <code>product_skus</code>, <code>page_size</code>, <code>column_count</code>).",
        "Since 1.4.0 the SSR slider's <code>item_template</code>/<code>container_template</code> args are <strong>removed</strong> — items always render with <code>product/list/item.phtml</code>. <code>max_visible</code>→<code>column_count</code>.",
        "To give ONE slider its own item template (others unchanged), use the Slider view model: <code>getSliderForItems('My::item.phtml', $items[, 'My::slider.phtml'])</code>; the item template reads <code>$block->getData('item')</code>.",
        "x-snap-slider (1.4): <code>x-data x-snap-slider</code> + a <code>[data-track]</code> child; <code>.auto-pager</code> generates dots; CSS does the visuals; no autoplay by design."
      ],
      questions: [
        {
          id: "q-8.2-1", type: "single",
          prompt: "On Hyvä 1.4, a developer adds <code>&lt;argument name=\"item_template\" …&gt;</code> to a <code>product-slider.phtml</code> block to change just that slider's item markup. It has no effect. Why?",
          options: [
            { id: "A", html: "The argument must be named <code>items_template</code> (plural)." },
            { id: "B", html: "The <code>item_template</code> argument was removed in 1.4.0 — the SSR product slider always renders items with <code>product/list/item.phtml</code>." },
            { id: "C", html: "You forgot the <code>hyva_product_slider</code> handle, so arguments are ignored." },
            { id: "D", html: "Item templates only apply to <code>crosssell</code> sliders." }
          ],
          answer: ["B"],
          explain: "Since 1.4.0 the SSR product slider's <code>item_template</code> (and <code>container_template</code>) arguments are gone; item rendering is fixed to <code>Magento_Catalog/templates/product/list/item.phtml</code>. There is no <code>items_template</code> (A). A missing handle would break the whole slider, not silently ignore one argument (C), and the fixed-template rule is not type-specific (D).",
          cite: "view-utilities/product-sliders.html"
        },
        {
          id: "q-8.2-2", type: "single",
          prompt: "You need ONE slider with a bespoke item template, while product listings and every other slider keep the default item template. Which approach does this with the smallest blast radius?",
          options: [
            { id: "A", html: "Override <code>Magento_Catalog::product/list/item.phtml</code> in your theme." },
            { id: "B", html: "Use the Slider view model: <code>$sliderViewModel->getSliderForItems('My_Module::slider-item.phtml', $items)->toHtml()</code>." },
            { id: "C", html: "Set <code>&lt;argument name=\"item_template\"&gt;</code> on the SSR product-slider block." },
            { id: "D", html: "Edit <code>product/list/item.phtml</code> and wrap your custom markup in an <code>if</code> on the slider name." }
          ],
          answer: ["B"],
          explain: "The custom Slider view model renders each item with whatever template you pass to <code>getSliderForItems()</code>, scoped to that one call — listings and other sliders stay on the default. Overriding the shared <code>item.phtml</code> (A/D) changes <em>every</em> listing and slider, the opposite of the requirement. The SSR <code>item_template</code> argument no longer exists (C).",
          cite: "view-utilities/custom-sliders.html"
        },
        {
          id: "q-8.2-3", type: "single",
          prompt: "In a custom-slider item template rendered via <code>getSliderForItems()</code>, how does the template obtain the product it should render?",
          options: [
            { id: "A", html: "<code>$item = $block->getData('item');</code>" },
            { id: "B", html: "<code>$item = $this->getCurrentProduct();</code>" },
            { id: "C", html: "It is injected as a Twig variable <code>{{ item }}</code>." },
            { id: "D", html: "<code>$item = $sliderViewModel->getItem();</code>" }
          ],
          answer: ["A"],
          explain: "The slider assigns the current item onto the child block before each render, so the item template reads it with <code>$block->getData('item')</code>. There is no <code>getCurrentProduct()</code> on a generic Template block (B), Hyvä uses .phtml not Twig (C), and the item comes from the block, not the view model (D).",
          cite: "view-utilities/custom-sliders.html"
        },
        {
          id: "q-8.2-4", type: "multi",
          prompt: "Which statements about the Alpine <code>x-snap-slider</code> plugin are correct? (Choose two)",
          options: [
            { id: "A", html: "It requires a container with <code>x-data x-snap-slider</code> and a direct child with the <code>[data-track]</code> attribute." },
            { id: "B", html: "The <code>.auto-pager</code> modifier auto-generates pagination markers, optionally placed inside a <code>[data-pager]</code> element." },
            { id: "C", html: "It provides built-in autoplay, enabled with the <code>.autoplay</code> modifier." },
            { id: "D", html: "It renders the slides' visual styling for you, so no CSS is needed." }
          ],
          answer: ["A", "B"],
          explain: "x-snap-slider needs the <code>x-data x-snap-slider</code> container + a <code>[data-track]</code> child (A), and <code>.auto-pager</code> generates dots, optionally into a <code>[data-pager]</code> container (B). It deliberately has <strong>no autoplay</strong> for accessibility (C), and it is progressive enhancement — the visuals are entirely your CSS (D).",
          cite: "working-with-alpinejs/alpine-plugins/x-snap-slider.html"
        }
      ]
    },

    /* ===================================================== 8.3 ============ */
    {
      id: "8.3",
      title: "Use a custom Tailwind configuration for the CMS Tailwind JIT compiler",
      examNote: "Apply customizations to both the theme and the CMS compiler configuration. Debug why classes are not compiled.",
      lesson: [
        { p: "Tailwind's normal build only scans your <strong>theme template files</strong> at compile time. Classes that content editors type into CMS blocks, pages, or product/category descriptions are never seen at build time, so they're absent from the compiled <code>styles.css</code>. The <code>Hyva_CmsTailwindJit</code> module fixes this by running a <strong>browser-based Tailwind compiler</strong> when content is saved in admin, storing the compiled CSS in the DB and injecting it inline right before the content on the storefront — no runtime cost on page load." },
        { note: "Two separate configurations exist. Your theme's Tailwind config compiles template classes; the CMS JIT compiler has its <em>own</em> config. A class that works in a <code>.phtml</code> template can still be missing in CMS content unless the CMS JIT config also knows about it.", kind: "exam" },

        { table: { head: ["Content type", "DB table"], rows: [
          ["CMS Blocks", "<code>hyva_cms_block_tailwindcss</code>"],
          ["CMS Pages", "<code>hyva_cms_page_tailwindcss</code>"],
          ["Product descriptions", "<code>hyva_catalog_product_tailwindcss</code>"],
          ["Category descriptions", "<code>hyva_catalog_category_tailwindcss</code>"]
        ] } },

        { h: "The two CMS JIT config files (Tailwind v3)" },
        { p: "The CMS JIT compiler looks, by default, for two optional files in your theme:" },
        { ul: [
          "<code>web/tailwind/tailwind.browser-jit-config.js</code> — same shape as <code>tailwind.config.js</code> but evaluated <strong>in the browser</strong> (so it is heavily restricted).",
          "<code>web/tailwind/tailwind.browser-jit.css</code> — custom CSS for CMS content (the CMS compiler <strong>ignores</strong> the regular <code>tailwind-source.css</code>).",
          "Both paths can be relocated via <code>etc/cms-tailwind-jit-theme-config.json</code> (keys <code>tailwindBrowserJitConfigPath</code> / <code>tailwindBrowserJitCssPath</code>). If a file is missing/unreadable the module silently falls back to defaults."
        ] },
        { code:
"// web/tailwind/tailwind.browser-jit-config.js\n" +
"// Only these two imports are allowed in the browser compiler:\n" +
"const { spacing } = require('tailwindcss/defaultTheme');\n" +
"const colors = require('tailwindcss/colors');\n\n" +
"module.exports = {\n" +
"  theme: {\n" +
"    container: { center: true, padding: spacing['6'] },\n" +
"    extend: {\n" +
"      colors: {\n" +
"        'my-gray': '#888877',\n" +
"        primary: { lighter: colors.purple['300'], DEFAULT: colors.purple['800'] }\n" +
"      }\n" +
"    }\n" +
"  }\n" +
"};",
          lang: "js", caption: "A valid browser JIT config (extends colors + container)" },
        { note: "Browser context limits — <strong>allowed</strong>: a <code>module.exports.theme</code> object and exactly two imports (<code>tailwindcss/defaultTheme</code>, <code>tailwindcss/colors</code>). <strong>Not allowed</strong>: other <code>require()</code> calls (custom plugins/files), <code>resolveConfig()</code>, Node fs operations, any code outside <code>module.exports</code>, and <code>@import</code> in the JIT CSS file (no filesystem in the browser).", kind: "warn" },

        { h: "Keeping both configs in sync (Tailwind v3 only)" },
        { p: "To avoid duplicating theme extensions in both configs, append a deep-merge snippet to the end of <code>tailwind.config.js</code> that merges <code>tailwind.browser-jit-config.js</code> in. Then a single edit applies to both template and CMS compilation." },
        { code:
"// end of tailwind.config.js — merge the browser-jit config into the standard config\n" +
"if (require('fs').existsSync('./tailwind.browser-jit-config.js')) {\n" +
"    function isObject(item) {\n" +
"        return (item && typeof item === 'object' && !Array.isArray(item));\n" +
"    }\n" +
"    function mergeDeep(target, ...sources) {\n" +
"        if (!sources.length) return target;\n" +
"        const source = sources.shift();\n" +
"        if (isObject(target) && isObject(source)) {\n" +
"            for (const key in source) {\n" +
"                if (isObject(source[key])) {\n" +
"                    if (!target[key]) Object.assign(target, { [key]: {} });\n" +
"                    mergeDeep(target[key], source[key]);\n" +
"                } else {\n" +
"                    Object.assign(target, { [key]: source[key] });\n" +
"                }\n" +
"            }\n" +
"        }\n" +
"        return mergeDeep(target, ...sources);\n" +
"    }\n" +
"    mergeDeep(module.exports, require('./tailwind.browser-jit-config.js'));\n" +
"}",
          lang: "js", caption: "Deep-merge the CMS JIT config into the theme config (v3)" },

        { h: "Tailwind v4 (Hyvä 1.4+)" },
        { p: "Since Hyvä 1.4, Tailwind v4 is the default and uses CSS-native config — there is <strong>no <code>tailwind.config.js</code> to merge into</strong>, and the browser JIT config can't be extended with imports. Define custom values (colors, spacing, typography) as CSS custom properties via the <code>@theme</code> directive in your theme CSS. Because the CMS JIT compiler runs in the browser against the live page, those variables are already in scope; reference them directly. Put CMS-specific styles in <code>tailwind.browser-jit.css</code>, written against the same custom properties." },
        { code:
"/* web/tailwind/tailwind.browser-jit.css (v4) */\n" +
".cms-callout {\n" +
"    border-left: 4px solid var(--color-primary);\n" +
"    padding: var(--spacing-4);\n" +
"    background: var(--color-primary-lighter);\n" +
"}",
          lang: "css", caption: "Tailwind v4: reference theme @theme custom properties in CMS CSS" },

        { h: "Debugging: why is a class not compiled?" },
        { ul: [
          "The class works in templates but <strong>not in CMS</strong> → the value lives only in the theme config; add it to the CMS JIT config (v3) or reference the theme's CSS custom property in <code>tailwind.browser-jit.css</code> (v4).",
          "A <strong>custom value</strong> (color/spacing) used in CMS isn't defined for the browser compiler → extend it in <code>tailwind.browser-jit-config.js</code> (or sync via deep-merge).",
          "Typos / <strong>dynamically-built class strings</strong> the compiler can't see literally → the JIT scans the saved HTML text; a class assembled at runtime won't be present to scan.",
          "You edited a config but didn't <strong>re-save the content</strong> → compilation happens at save time, so old content keeps its old compiled CSS until re-saved.",
          "Single-quoted classes in Alpine <code>:class</code> bindings → a JIT quote-escaping bug emits the escaped quote literally; add an HTML comment with the unquoted class right before the element so the compiler also generates the working variant. (Avoid <code>:class</code> on strict-CSP pages; prefer data-attribute variants.)",
          "The JIT CSS file used a forbidden <code>@import</code>, or the config had code outside <code>module.exports</code> / a disallowed <code>require()</code> → the file is silently ignored and defaults are used."
        ] },
        { code:
"<!-- workaround for the JIT escaped-quote bug: comment the unquoted class -->\n" +
"<!-- after:content-['bar'] -->\n" +
"<div :class=\"{'after:content-[\\'bar\\']': activeTab === 0}\"></div>",
          lang: "html", caption: "Make a single-quoted Alpine :class compile in CMS content" }
      ],
      keyPoints: [
        "CMS JIT compiles Tailwind classes from CMS content <strong>at save time</strong> in the browser, stores CSS in DB tables, and injects it inline before the content — zero storefront runtime cost.",
        "Two configs: the theme Tailwind config (templates) and the CMS JIT config (<code>web/tailwind/tailwind.browser-jit-config.js</code> + <code>tailwind.browser-jit.css</code>). A class can work in templates yet be missing in CMS.",
        "Browser JIT config (v3) allows only a <code>module.exports.theme</code> object + the two imports <code>tailwindcss/defaultTheme</code> and <code>tailwindcss/colors</code>; no custom <code>require()</code>, <code>resolveConfig()</code>, fs, or <code>@import</code>.",
        "Keep them in sync (v3) with the deep-merge snippet at the end of <code>tailwind.config.js</code>. In v4 there's no JS config to merge — use <code>@theme</code> CSS custom properties and reference them in <code>tailwind.browser-jit.css</code>.",
        "Debug missing classes: not in the CMS config; dynamic/typo class strings the scanner can't see literally; content not re-saved after a config change; single-quoted Alpine <code>:class</code> JIT bug (comment the unquoted class); forbidden config syntax → silent fallback."
      ],
      questions: [
        {
          id: "q-8.3-1", type: "single",
          prompt: "A utility class renders correctly in <code>.phtml</code> templates but is completely unstyled when an editor uses it inside a CMS block. What is the most likely cause?",
          options: [
            { id: "A", html: "The class is only in the theme Tailwind config; the separate CMS JIT compiler config doesn't know about it (or the theme custom property isn't referenced for v4)." },
            { id: "B", html: "CMS content cannot use Tailwind classes at all." },
            { id: "C", html: "The storefront full page cache must be flushed on every request." },
            { id: "D", html: "Tailwind never compiles classes used in templates either." }
          ],
          answer: ["A"],
          explain: "Theme compilation and CMS JIT compilation use <em>separate</em> configurations; a custom value present only in the theme config won't be available to the CMS compiler unless you add it to the browser JIT config (v3) or reference the theme's <code>@theme</code> custom property in the CMS CSS (v4). CMS content can absolutely use Tailwind — that's the module's whole purpose (B). It's a save-time compile, not an FPC problem (C). Template classes do compile (D).",
          cite: "cms/tailwind-jit/configuration.html"
        },
        {
          id: "q-8.3-2", type: "multi",
          prompt: "Which are allowed in a <code>tailwind.browser-jit-config.js</code> file? (Choose two)",
          options: [
            { id: "A", html: "A <code>module.exports.theme</code> configuration object." },
            { id: "B", html: "The imports <code>require('tailwindcss/defaultTheme')</code> and <code>require('tailwindcss/colors')</code>." },
            { id: "C", html: "<code>require()</code> of a custom Tailwind plugin." },
            { id: "D", html: "A <code>resolveConfig()</code> call to inherit the full theme config." }
          ],
          answer: ["A", "B"],
          explain: "Because the config is evaluated in the browser, only a <code>module.exports.theme</code> object (A) and the two specific imports for <code>defaultTheme</code> and <code>colors</code> (B) are supported. Custom-plugin <code>require()</code> (C), <code>resolveConfig()</code> (D), Node fs and any code outside <code>module.exports</code> are not allowed and cause the file to be ignored.",
          cite: "cms/tailwind-jit/configuration.html"
        },
        {
          id: "q-8.3-3", type: "single",
          prompt: "On a Tailwind v3 project, what's the recommended way to avoid maintaining the same theme extensions in both <code>tailwind.config.js</code> and <code>tailwind.browser-jit-config.js</code>?",
          options: [
            { id: "A", html: "Symlink one file to the other." },
            { id: "B", html: "Append a deep-merge snippet to the end of <code>tailwind.config.js</code> that merges <code>tailwind.browser-jit-config.js</code> into it." },
            { id: "C", html: "Add <code>@import './tailwind.browser-jit-config.js'</code> to <code>tailwind.browser-jit.css</code>." },
            { id: "D", html: "Delete the browser JIT config so both fall back to one default." }
          ],
          answer: ["B"],
          explain: "The documented v3 technique is the <code>mergeDeep</code> snippet appended to <code>tailwind.config.js</code> that pulls the browser-jit config in, keeping both in sync from one source. <code>@import</code> of a JS file in CSS is invalid and the JIT CSS can't use filesystem imports anyway (C). Symlinking (A) doesn't reconcile two differently-scoped configs. Deleting the JIT config (D) loses the CMS customizations entirely.",
          cite: "cms/tailwind-jit/configuration.html"
        },
        {
          id: "q-8.3-4", type: "single",
          prompt: "An editor uses a single-quoted Tailwind class inside an Alpine <code>:class</code> binding in CMS content, but the generated CSS contains the escaped quote literally and the style is broken. What's the documented workaround?",
          options: [
            { id: "A", html: "Add an HTML comment containing the unquoted class name immediately before the element." },
            { id: "B", html: "Remove all single quotes and use double quotes inside the binding." },
            { id: "C", html: "Disable the CMS Tailwind JIT module for that page." },
            { id: "D", html: "Move the binding into <code>tailwind.config.js</code> safelist." }
          ],
          answer: ["A"],
          explain: "There's a known JIT quote-escaping bug; placing an HTML comment with the <em>unquoted</em> class right before the element makes the compiler generate the correct variant too, and the browser applies it. Quote-swapping (B) doesn't address the bug. Disabling the module (C) loses all CMS Tailwind compilation. There is no per-binding safelist mechanism in <code>tailwind.config.js</code> for this (D); also, <code>:class</code> should be avoided on strict-CSP pages.",
          cite: "cms/tailwind-jit/alpine-js.html"
        }
      ]
    },

    /* ===================================================== 8.4 ============ */
    {
      id: "8.4",
      title: "Use the Hyvä JavaScript form validation library in custom forms",
      examNote: "Making the form validation library available on the page. Benefits and downsides of browser native HTML5 validation compared to JS validation. Writing custom validation rules.",
      lesson: [
        { p: "Hyvä validates forms primarily with native browser HTML5 input types + the Constraint Validation API — less JS, better accessibility. Since <code>1.1.14</code> there is also an Alpine.js JS validation library for cases where native validation isn't enough (custom messages in a specific spot, custom/async rules)." },

        { h: "Native HTML5 vs JS validation" },
        { table: { head: ["", "Native HTML5", "Hyvä JS validation"], rows: [
          ["Cost", "Free, no JS; right input <code>type</code> also sets the mobile keyboard", "Requires loading + initialising JS"],
          ["Messages", "Built-in, but wording & styling differ across browsers", "Consistent, fully customizable, placeable anywhere"],
          ["Custom rules", "Limited to built-in constraints (+ <code>setCustomValidity</code>)", "Register any rule, including <strong>async</strong> ones"],
          ["When to use", "When an input type/constraint already covers it", "Custom UI/messages, cross-field or server-checked rules"]
        ] } },
        { note: "Native validation downside the exam likes: messages and styling are <strong>inconsistent across browsers</strong>, and you can't easily reposition them. JS validation's downside: it <strong>needs JavaScript</strong> on the page. A purely native form can't do an async server check (e.g. “is this username taken?”) — that needs a JS async rule.", kind: "exam" },

        { h: "1. Make the library available" },
        { p: "Load it with the layout handle <code>hyva_form_validation</code>. Without it, <code>hyva.formValidation</code> is undefined." },
        { code:
"<page>\n" +
"    <update handle=\"hyva_form_validation\"/>\n" +
"</page>",
          lang: "xml", caption: "Enable JS form validation on a page" },
        { note: "In CMS content you can't easily add a layout handle. Render the code inline with the block directive: <code>{{block class=\"Magento\\Framework\\View\\Element\\Template\" template=\"Hyva_Theme::page/js/advanced-form-validation.phtml\"}}</code>.", kind: "tip" },

        { h: "2. Initialise the Alpine component" },
        { p: "Put <code>x-data=\"hyva.formValidation($el)\"</code> on the <code>&lt;form&gt;</code> and wire <code>@submit=\"onSubmit\"</code> to validate the whole form (the library auto-adds <code>novalidate</code> and prevents the default submit until everything passes). Validate single fields with <code>@change=\"onChange\"</code> (or <code>@input</code>/<code>@blur</code>). Merge custom logic with the spread operator." },
        { code:
"<form x-data=\"hyva.formValidation($el)\" @submit=\"onSubmit\">\n" +
"    <div class=\"field field-reserved\">\n" +
"        <input name=\"city\" data-validate='{\"required\": true, \"minlength\": 3}' @change=\"onChange\">\n" +
"    </div>\n" +
"</form>",
          lang: "html", caption: "Initialise validation + declare rules with data-validate" },
        { p: "Rules come from <code>data-validate</code> (parsed with <code>JSON.parse()</code>, so use strict JSON) or native HTML5 attributes. Built-ins include <code>required</code>, <code>minlength</code>/<code>maxlength</code>, <code>pattern</code>, <code>min</code>/<code>max</code>/<code>step</code>, <code>email</code>, <code>password</code>, <code>equalTo</code>. Override a message with <code>data-msg-{rule}</code> (<code>%0</code> = the rule argument). Wrap inputs in <code>field field-reserved</code> to reserve space for messages." },

        { h: "3. Write a custom rule" },
        { p: "Register with <code>hyva.formValidation.addRule(name, fn)</code>. The callback gets <code>(value, options, field, context)</code> and returns <code>true</code> when valid, a message <strong>string</strong> when invalid (or <code>{type:'html', content:'…'}</code> for HTML), or a <strong>Promise</strong> resolving to one of those for async checks." },
        { code:
"hyva.formValidation.addRule('phone', function (value, options, field, context) {\n" +
"    const phoneNumber = value.trim().replace(' ', '');\n" +
"    if (phoneNumber.length !== 9) {\n" +
"        return 'Enter a correct phone number, like XXX XXX XXX'; // invalid -> message\n" +
"    }\n" +
"    return true; // valid\n" +
"});",
          lang: "js", caption: "A synchronous custom validator" },
        { p: "<strong>Async</strong> rules return a Promise — e.g. asking the server whether a username is taken. <code>onSubmit</code> waits for all rules (sync + async) before allowing submit." },
        { code:
"hyva.formValidation.addRule('username', (value, options, field, context) => {\n" +
"    return new Promise(resolve => {\n" +
"        field.element.disabled = true;\n" +
"        fetch(this.url + '?form_key=' + hyva.getFormKey(), {\n" +
"            method: 'post',\n" +
"            body: JSON.stringify({username: value}),\n" +
"            headers: {contentType: 'application/json'}\n" +
"        })\n" +
"            .then(response => response.json())\n" +
"            .then(result => {\n" +
"                resolve(result.ok ? true : hyva.strf('The username \"%0\" is already taken.', value));\n" +
"            })\n" +
"            .finally(() => { field.element.disabled = false; });\n" +
"    });\n" +
"});",
          lang: "js", caption: "An asynchronous custom validator (server check)" },
        { note: "Other hooks: map a rule to an input type or attribute with <code>setInputTypeRuleName('url')</code> / <code>setInputAttributeRuleName('accept', 'validate-file-types')</code>; cross-field rules read other fields via <code>context.fields['country']</code> and <code>context.validateField()</code>; non-error messages via <code>context.addMessages()</code> / <code>addHtmlMessages()</code>.", kind: "info" },

        { h: "Custom submit handling" },
        { p: "For a custom submit, merge your own method and call <code>this.validate()</code> — it returns a Promise that resolves when all fields pass and rejects with the array of invalid fields." },
        { code:
"function initMyForm() {\n" +
"    return {\n" +
"        myFormSubmit(event) {\n" +
"            event.preventDefault();\n" +
"            this.validate()\n" +
"                .then(() => event.target.submit())\n" +
"                .catch((invalid) => { if (invalid.length > 0) invalid[0].focus(); });\n" +
"        }\n" +
"    };\n" +
"}",
          lang: "js", caption: "Custom submit gated on validate()" }
      ],
      keyPoints: [
        "Make it available with <code>&lt;update handle=\"hyva_form_validation\"/&gt;</code> (in CMS, render <code>Hyva_Theme::page/js/advanced-form-validation.phtml</code> via the <code>{{block}}</code> directive).",
        "Initialise: <code>&lt;form x-data=\"hyva.formValidation($el)\" @submit=\"onSubmit\"&gt;</code>; field-level via <code>@change/@input=\"onChange\"</code>. Rules via <code>data-validate</code> (strict JSON, <code>JSON.parse</code>) or HTML5 attributes; <code>field field-reserved</code> wrapper.",
        "Native HTML5: free, no JS, sets the mobile keyboard via input <code>type</code>; downside = inconsistent messages/styling across browsers and no async/cross-field checks.",
        "JS validation: consistent custom messages anywhere, custom + async rules; downside = needs JavaScript. Async server checks (e.g. username taken) require a JS rule, not native.",
        "Custom rule: <code>hyva.formValidation.addRule(name, (value, options, field, context) => …)</code> returning <code>true</code>, a message string, <code>{type:'html',…}</code>, or a Promise (async)."
      ],
      questions: [
        {
          id: "q-8.4-1", type: "single",
          prompt: "Calling <code>hyva.formValidation($el)</code> in <code>x-data</code> throws because <code>hyva.formValidation</code> is undefined. What step was missed?",
          options: [
            { id: "A", html: "Adding <code>&lt;update handle=\"hyva_form_validation\"/&gt;</code> to make the validation library load on the page." },
            { id: "B", html: "Adding the <code>novalidate</code> attribute to the form manually." },
            { id: "C", html: "Importing RequireJS." },
            { id: "D", html: "Setting <code>cache_lifetime=\"false\"</code> on the form block." }
          ],
          answer: ["A"],
          explain: "The JS validation library is loaded by the <code>hyva_form_validation</code> layout handle; without it the global isn't defined. The library adds <code>novalidate</code> automatically (B). Hyvä doesn't use RequireJS (C). <code>cache_lifetime</code> is unrelated (D).",
          cite: "writing-code/form-validation/javascript-form-validation.html"
        },
        {
          id: "q-8.4-2", type: "multi",
          prompt: "Which statements correctly compare native HTML5 validation with the Hyvä JS validation library? (Choose two)",
          options: [
            { id: "A", html: "Native validation requires no JavaScript and the input <code>type</code> also adapts the on-screen keyboard on mobile." },
            { id: "B", html: "Native validation guarantees identical message wording and styling in every browser." },
            { id: "C", html: "An async server-side check (e.g. “is this username taken?”) needs a JS async rule — native validation can't do it." },
            { id: "D", html: "The JS library works without any JavaScript on the page." }
          ],
          answer: ["A", "C"],
          explain: "Native validation is free, JS-less, and the input type drives the mobile keyboard (A); but its messages/styling are inconsistent across browsers — not identical (B). Async/server-dependent checks require a JS async rule (C). The JS library obviously needs JavaScript loaded (D).",
          cite: "writing-code/form-validation/index.html"
        },
        {
          id: "q-8.4-3", type: "single",
          prompt: "How do you register a custom validation rule, and what should the callback return when the value is invalid?",
          code: { lang: "js", code: "hyva.formValidation.addRule('phone', function (value, options, field, context) { /* ... */ });" },
          options: [
            { id: "A", html: "Return <code>false</code> when invalid and <code>true</code> when valid." },
            { id: "B", html: "Return a message <strong>string</strong> (or <code>{type:'html', content:'…'}</code>) when invalid, and <code>true</code> when valid; a Promise is allowed for async rules." },
            { id: "C", html: "Throw an <code>Error</code> with the message when invalid." },
            { id: "D", html: "Return the field element when invalid." }
          ],
          answer: ["B"],
          explain: "A rule callback returns <code>true</code> when valid, otherwise a message string (or an HTML message object), or a Promise resolving to one of those for async validation. Returning plain <code>false</code> (A) isn't the documented contract — the message string both fails the rule and supplies the text. Throwing (C) or returning the element (D) are not how the library reports failures.",
          cite: "writing-code/form-validation/javascript-form-validation.html"
        },
        {
          id: "q-8.4-4", type: "single",
          prompt: "A username field must be checked against the server before the form can submit. Which approach fits the Hyvä JS validation library?",
          options: [
            { id: "A", html: "Add an async custom rule that returns a Promise resolving to <code>true</code> or a message after a <code>fetch()</code>; <code>onSubmit</code> waits for it." },
            { id: "B", html: "Use the native <code>pattern</code> attribute — it can call the server." },
            { id: "C", html: "Use <code>setCustomValidity()</code>, which performs the server request itself." },
            { id: "D", html: "It isn't possible; validation is always synchronous." }
          ],
          answer: ["A"],
          explain: "Async validation is done by returning a Promise from a custom rule; the library's <code>onSubmit</code> blocks submission until all rules (including async) resolve. The native <code>pattern</code> attribute is a static regex with no network capability (B). <code>setCustomValidity()</code> just sets a message string and does no fetching (C). Async validation is explicitly supported (D).",
          cite: "writing-code/form-validation/javascript-form-validation.html"
        }
      ]
    }
  ]
});
