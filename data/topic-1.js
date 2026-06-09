/* Topic 1 — Layout XML, Blocks & View Models (10% of exam) */
HYVA.registerTopic({
  id: 1,
  title: "Layout XML, Blocks & View Models",
  short: "Layout & Blocks",
  weight: 10,
  blurb: "Layout merging the upgrade-safe way, finding & ordering layout handles, and using the block_html cache without shipping stale or CSP-broken HTML.",
  objectives: [

    /* ===================================================== 1.1 ============ */
    {
      id: "1.1",
      title: "Use Layout Merging for theme customization",
      examNote: "Adding a block to a container. Effects of redeclaring a block from a parent theme in a child theme. Avoiding code duplication with custom layout handles. Moving a child block from a container into a template block.",
      lesson: [
        { p: "Magento builds a page by <strong>merging</strong> layout XML from every theme in the fallback chain, lowest priority first, ending with the active theme. The single most-tested idea in this objective is the difference between <code>&lt;block&gt;</code> and <code>&lt;referenceBlock&gt;</code> when you customise something that already exists in a parent theme such as <code>Hyva/default</code>." },

        { h: "block vs referenceBlock — the upgrade-safety rule" },
        { p: "When the merge process meets a <code>&lt;block&gt;</code> tag it <strong>registers a new record</strong> keyed by the block name (class, template, arguments, parent). If it later meets <em>another</em> <code>&lt;block&gt;</code> with the <strong>same name</strong>, it <strong>discards the existing record and replaces it entirely</strong>. A <code>&lt;referenceBlock&gt;</code> tag instead <strong>updates the existing record</strong>, leaving everything you didn't touch intact." },
        { note: "In a child theme, customise an existing parent block with <code>&lt;referenceBlock name=\"…\"&gt;</code> — never by copying the parent's <code>&lt;block&gt;</code> declaration and editing it.", kind: "tip" },
        { code:
"<!-- ❌ WRONG: copying the parent block into the child theme -->\n" +
"<!-- app/design/frontend/Acme/child/Magento_Theme/layout/default.xml -->\n" +
"<block class=\"Magento\\Framework\\View\\Element\\Template\"\n" +
"       name=\"copyright\"\n" +
"       template=\"Acme_Child::html/copyright.phtml\"/>\n\n" +
"<!-- ✅ RIGHT: reference the existing block and change only what you need -->\n" +
"<referenceBlock name=\"copyright\" template=\"Acme_Child::html/copyright.phtml\"/>",
          lang: "xml", caption: "Customising a parent-theme block in a child theme" },
        { p: "<strong>Why it matters for upgrades:</strong> if the parent theme later adds or changes an argument on that block, a copied <code>&lt;block&gt;</code> in your child theme <strong>masks the change</strong> — you keep the old declaration and silently lose the new behaviour, producing subtle bugs that are painful to track down. A <code>&lt;referenceBlock&gt;</code> automatically inherits any new arguments the parent adds." },

        { h: "Adding a block to a container" },
        { p: "To add new output, reference the target <strong>container</strong> and nest a <code>&lt;block&gt;</code> inside it. Use <code>before</code>/<code>after</code> (a sibling name, or <code>-</code> for first/last) to position it." },
        { code:
"<referenceContainer name=\"content.top\">\n" +
"    <block class=\"Magento\\Framework\\View\\Element\\Template\"\n" +
"           name=\"acme.usp.bar\"\n" +
"           template=\"Acme_Theme::usp-bar.phtml\"\n" +
"           before=\"-\"/>\n" +
"</referenceContainer>",
          lang: "xml", caption: "Add a brand-new block to a container" },

        { h: "Moving a child block from a container into a template block" },
        { p: "Sometimes a block lives directly in a container but you want it rendered <em>inside</em> another block's template. Two steps: (1) <code>&lt;move&gt;</code> it so it becomes a child of the target block, then (2) render it from that block's template with <code>getChildHtml()</code>." },
        { code:
"<!-- 1) make the block a child of the target template block -->\n" +
"<move element=\"acme.usp.bar\" destination=\"header.container\"/>",
          lang: "xml", caption: "Layout: move the block under a new parent" },
        { code:
"<?php /** @var \\Magento\\Framework\\View\\Element\\Template $block */ ?>\n" +
"<header>\n" +
"    <?= $block->getChildHtml('acme.usp.bar') ?>\n" +
"</header>",
          lang: "php", caption: "Template: render the moved child by name" },
        { note: "<code>getChildHtml('name')</code> renders one named child. <code>getChildHtml()</code> with no argument renders <em>all</em> children in order. A child is only renderable from a template if it is actually a child of <em>that</em> block in the layout tree.", kind: "info" },

        { h: "Avoiding code duplication with custom layout handles" },
        { p: "If the same layout changes are needed on several pages, don't repeat the XML. Put it once in a <strong>custom handle</strong> file and pull that handle into each page with <code>&lt;update handle=\"…\"/&gt;</code>. You can also add a handle from PHP." },
        { code:
"<!-- Shared instructions: Acme_Theme/layout/acme_promo.xml -->\n" +
"<page xmlns:xsi=\"...\" layout=\"1column\">\n" +
"    <body>\n" +
"        <referenceContainer name=\"content.top\">\n" +
"            <block name=\"acme.promo\" template=\"Acme_Theme::promo.phtml\"/>\n" +
"        </referenceContainer>\n" +
"    </body>\n" +
"</page>\n\n" +
"<!-- Pull the shared handle into a specific page, e.g. cms_index_index.xml -->\n" +
"<page><update handle=\"acme_promo\"/></page>",
          lang: "xml", caption: "Define shared layout once, include it everywhere" },
        { code:
"// From a controller / action, add a handle programmatically\n" +
"$this->resultPage->addHandle('acme_promo');\n\n" +
"// Or, lower level, on the layout's update object\n" +
"$page->getLayout()->getUpdate()->addHandle('acme_promo');",
          lang: "php", caption: "Adding a custom handle from PHP" }
      ],
      keyPoints: [
        "Child theme customising an <em>existing</em> parent block → <code>referenceBlock</code> (updates the record). Brand-new output → <code>block</code> inside a <code>referenceContainer</code>.",
        "A second <code>&lt;block&gt;</code> with the same name <strong>replaces</strong> the whole record; <code>&lt;referenceBlock&gt;</code> <strong>merges</strong>. Copying a parent <code>&lt;block&gt;</code> masks future parent changes on upgrade.",
        "Move a block under a new parent with <code>&lt;move element destination&gt;</code>, then render it with <code>&lt;?= $block->getChildHtml('name') ?&gt;</code>.",
        "Reuse layout across pages with <code>&lt;update handle=\"custom_handle\"/&gt;</code> (or <code>addHandle()</code> in PHP) instead of duplicating XML."
      ],
      questions: [
        {
          id: "q-1.1-1", type: "single",
          prompt: "A child theme of <code>Hyva/default</code> needs to swap the template of the existing <code>copyright</code> block. Which layout instruction is the upgrade-safe choice?",
          options: [
            { id: "A", html: "Copy the parent's <code>&lt;block name=\"copyright\" …&gt;</code> declaration into the child theme and edit the <code>template</code> attribute." },
            { id: "B", html: "Use <code>&lt;referenceBlock name=\"copyright\" template=\"…\"/&gt;</code> in the child theme." },
            { id: "C", html: "Use <code>&lt;referenceContainer name=\"copyright\"&gt;</code> and add a new block inside it." },
            { id: "D", html: "Delete the block with <code>&lt;referenceBlock name=\"copyright\" remove=\"true\"/&gt;</code> and re-add it as a new <code>&lt;block&gt;</code>." }
          ],
          answer: ["B"],
          explain: "<code>referenceBlock</code> <em>updates</em> the existing block record, so any new arguments the parent theme adds in a future release still apply. Copying the parent <code>&lt;block&gt;</code> (A) registers a fresh record that replaces the parent's and masks future changes. <code>referenceContainer</code> (C) targets containers, not blocks. Removing and re-adding (D) is the same masking problem with extra steps.",
          cite: "writing-code/layout-and-templates/referencing-parent-theme-blocks.html"
        },
        {
          id: "q-1.1-2", type: "single",
          prompt: "During layout merging, what happens when Magento meets a second <code>&lt;block&gt;</code> tag that has the <strong>same name</strong> as one already registered?",
          options: [
            { id: "A", html: "It merges the new arguments into the existing block record." },
            { id: "B", html: "It throws a duplicate-block-name exception." },
            { id: "C", html: "It discards the existing record and replaces it entirely with the new one." },
            { id: "D", html: "It renders both blocks in document order." }
          ],
          answer: ["C"],
          explain: "A repeated <code>&lt;block&gt;</code> of the same name fully replaces the prior record (class, template, arguments). Merging is what <code>&lt;referenceBlock&gt;</code> does (A). There is no duplicate exception (B), and only one record survives so both never render (D).",
          cite: "writing-code/layout-and-templates/referencing-parent-theme-blocks.html"
        },
        {
          id: "q-1.1-3", type: "single",
          prompt: "A block currently sits directly in the <code>content.top</code> container. You want it rendered inside the <code>header.container</code> block's template instead. After moving it in layout, how do you output it from the header template?",
          code: { lang: "xml", code: "<move element=\"acme.usp.bar\" destination=\"header.container\"/>" },
          options: [
            { id: "A", html: "<code>&lt;?= $block->getChildHtml('acme.usp.bar') ?&gt;</code>" },
            { id: "B", html: "<code>&lt;?= $block->getBlockHtml('acme.usp.bar') ?&gt;</code>" },
            { id: "C", html: "<code>&lt;?= $this->getLayout()->getBlock('acme.usp.bar') ?&gt;</code>" },
            { id: "D", html: "Nothing — once moved, the block renders automatically wherever its parent renders." }
          ],
          answer: ["A"],
          explain: "After <code>&lt;move&gt;</code> makes it a child of <code>header.container</code>, you render it by name with <code>getChildHtml('acme.usp.bar')</code>. <code>getBlockHtml()</code> (B) renders any block on the layout regardless of parentage but isn't the intended pattern here and returns nothing useful unless the block exists; the point of the move is to make it a child. Returning the block object (C) doesn't echo HTML. A template block does not auto-render named children (D) — only containers render their children automatically.",
          cite: "writing-code/layout-and-templates/referencing-parent-theme-blocks.html"
        },
        {
          id: "q-1.1-4", type: "single",
          prompt: "The same promo block must appear on five different CMS and category pages. What keeps the layout DRY (no duplicated XML)?",
          options: [
            { id: "A", html: "Define the block once in a custom handle file and pull it into each page with <code>&lt;update handle=\"acme_promo\"/&gt;</code>." },
            { id: "B", html: "Paste the same <code>&lt;referenceContainer&gt;</code> block into each page's layout file." },
            { id: "C", html: "Put the block in <code>default.xml</code> so it shows on every page, then remove it everywhere it shouldn't appear." },
            { id: "D", html: "Create one giant layout handle named <code>all_pages</code> that Magento applies automatically." }
          ],
          answer: ["A"],
          explain: "A custom handle holds the instructions once; <code>&lt;update handle=\"…\"/&gt;</code> (or <code>addHandle()</code> in PHP) includes it where needed. Pasting (B) is the duplication you're avoiding. <code>default.xml</code> + removals (C) is fragile and noisy. There is no auto-applied <code>all_pages</code> handle (D).",
          cite: "writing-code/layout-and-templates/the-hyva_-layout-handles.html"
        }
      ]
    },

    /* ===================================================== 1.2 ============ */
    {
      id: "1.2",
      title: "Use Layout handles to implement customizations",
      examNote: "Determining the action layout handle for a page. Determining all layout handles applied to a route. Impact of layout handle merge order.",
      lesson: [
        { p: "A <strong>layout handle</strong> is a named bucket of layout instructions. Magento collects the handles that apply to the current request, then merges their XML in order to build the page. Knowing which handles apply — and in what order — tells you exactly where to put a customisation." },

        { h: "The action (page-type) handle" },
        { p: "Every routed page has a handle equal to its <strong>full action name</strong>: <code>{routeId}_{controller}_{action}</code>, all lower-case. This is the most specific page-type handle." },
        { table: { head: ["Page", "Full action name = handle"], rows: [
          ["CMS home page", "<code>cms_index_index</code>"],
          ["Catalog product view", "<code>catalog_product_view</code>"],
          ["Catalog category view", "<code>catalog_category_view</code>"],
          ["Checkout cart", "<code>checkout_cart_index</code>"],
          ["Customer account dashboard", "<code>customer_account_index</code>"]
        ] } },
        { note: "On a product page you also get more granular handles such as <code>catalog_product_view_type_simple</code> (by product type) and <code>catalog_product_view_id_42</code> (by id). They are more specific than the bare action handle and merge after it.", kind: "info" },

        { h: "The Hyvä hyva_ prefixed handles" },
        { p: "On a Hyvä store view, <strong>for every handle that applies, Magento also applies a second handle with an <code>hyva_</code> prefix, loaded immediately after the original</strong>. So <code>default</code> → <code>hyva_default</code>, <code>cms_index_index</code> → <code>hyva_cms_index_index</code>, and so on." },
        { p: "Because the prefixed handle loads <em>after</em> the original, putting your overrides in <code>hyva_*</code> handles lets a single module ship Luma layout <em>and</em> Hyvä-only overrides side by side — the <code>hyva_*</code> files only take effect when a Hyvä theme is active in that store view." },
        { code:
"<!-- Acme_Module/view/frontend/layout/hyva_catalog_product_view.xml -->\n" +
"<!-- Only applied on Hyvä store views, AFTER catalog_product_view.xml -->\n" +
"<page xmlns:xsi=\"...\">\n" +
"    <body>\n" +
"        <referenceBlock name=\"product.info.stock.sku\" remove=\"true\"/>\n" +
"    </body>\n" +
"</page>",
          lang: "xml", caption: "Hyvä-only override via the hyva_ handle" },
        { code:
"// Detect a Hyvä store view in PHP\n" +
"public function __construct(\\Hyva\\Theme\\Service\\CurrentTheme $currentTheme) {\n" +
"    $this->currentTheme = $currentTheme;\n" +
"}\n" +
"// ...\n" +
"if ($this->currentTheme->isHyva()) { /* Hyvä-specific logic */ }",
          lang: "php", caption: "Hyva\\Theme\\Service\\CurrentTheme::isHyva()" },

        { h: "Determining all handles applied to a route" },
        { p: "At runtime the active handles live on the layout's update object. Read them with <code>getHandles()</code>:" },
        { code:
"/** @var \\Magento\\Framework\\View\\Result\\Page $page */\n" +
"$handles = $page->getLayout()->getUpdate()->getHandles();\n" +
"// e.g. ['default','catalog_product_view','catalog_product_view_type_simple',\n" +
"//        'catalog_product_view_id_42','hyva_default','hyva_catalog_product_view', ...]",
          lang: "php", caption: "List every handle applied to the current page" },
        { note: "You can also see the handles in the page source: Magento renders them into the <code>&lt;body&gt;</code> tag's <code>data-container=\"body\"</code>/CSS classes and, in developer mode, template hints expose the layout structure. The most reliable programmatic source is <code>getUpdate()->getHandles()</code>.", kind: "tip" },

        { h: "Impact of merge order" },
        { ul: [
          "Handles merge in the order they were added: <code>default</code> first, then the page-type/action handle, then more specific id/type handles, then the matching <code>hyva_*</code> handles.",
          "Later handles override earlier ones — that's exactly why <code>hyva_*</code> (added last) can override Luma layout.",
          "<strong>Within</strong> a single handle, instructions run top-to-bottom and <code>referenceBlock</code>/<code>referenceContainer</code> merge into existing records.",
          "When you add handles yourself with <code>addHandle()</code>, the order you add them in is the order they merge."
        ] }
      ],
      keyPoints: [
        "Action handle = full action name <code>route_controller_action</code> (e.g. product page = <code>catalog_product_view</code>, home = <code>cms_index_index</code>).",
        "Every handle gets an <code>hyva_</code>-prefixed twin loaded <strong>after</strong> it — put Hyvä-only overrides there; they apply only on Hyvä store views.",
        "List applied handles at runtime with <code>$page->getLayout()->getUpdate()->getHandles()</code>.",
        "Merge order: default → action → id/type → hyva_*; later wins. Detect Hyvä in PHP with <code>CurrentTheme::isHyva()</code>."
      ],
      questions: [
        {
          id: "q-1.2-1", type: "single",
          prompt: "What is the action (page-type) layout handle for a catalog product view page?",
          options: [
            { id: "A", html: "<code>product_view</code>" },
            { id: "B", html: "<code>catalog_product_view</code>" },
            { id: "C", html: "<code>catalog_product_index</code>" },
            { id: "D", html: "<code>hyva_product_page</code>" }
          ],
          answer: ["B"],
          explain: "The action handle is the full action name <code>{route}_{controller}_{action}</code> → <code>catalog_product_view</code>. The action is <code>view</code>, not <code>index</code> (C). There is no bare <code>product_view</code> (A), and <code>hyva_*</code> handles are derived twins, not the action handle itself (D).",
          cite: "writing-code/layout-and-templates/the-hyva_-layout-handles.html"
        },
        {
          id: "q-1.2-2", type: "multi",
          prompt: "Which statements about Hyvä's <code>hyva_</code> prefixed layout handles are correct? (Choose two)",
          options: [
            { id: "A", html: "They are applied <strong>after</strong> their matching non-prefixed handle, so they can override it." },
            { id: "B", html: "They are applied <strong>before</strong> the non-prefixed handle to set defaults." },
            { id: "C", html: "They are only applied when a Hyvä theme is active in the current store view." },
            { id: "D", html: "They replace the original handle entirely, which is why Luma layout no longer runs." }
          ],
          answer: ["A", "C"],
          explain: "For every applied handle Hyvä adds an <code>hyva_</code> twin that loads <em>after</em> the original (A) and only on Hyvä store views (C) — that is what lets one module serve both Luma and Hyvä. They don't load first (B), and they don't replace the original handle; the Luma handle still runs, the <code>hyva_*</code> one merges on top (D).",
          cite: "writing-code/layout-and-templates/the-hyva_-layout-handles.html"
        },
        {
          id: "q-1.2-3", type: "single",
          prompt: "You need to confirm, at runtime, every layout handle Magento applied to the current request. What's the correct call?",
          options: [
            { id: "A", html: "<code>$page->getLayout()->getUpdate()->getHandles()</code>" },
            { id: "B", html: "<code>$page->getLayout()->getAllBlocks()</code>" },
            { id: "C", html: "<code>$page->getConfig()->getHandles()</code>" },
            { id: "D", html: "<code>$this->_request->getHandles()</code>" }
          ],
          answer: ["A"],
          explain: "Applied handles live on the layout's update object: <code>getLayout()->getUpdate()->getHandles()</code>. <code>getAllBlocks()</code> (B) returns block instances, not handles. There is no <code>getHandles()</code> on the page config (C) or on the request (D).",
          cite: "writing-code/layout-and-templates/the-hyva_-layout-handles.html"
        }
      ]
    },

    /* ===================================================== 1.3 ============ */
    {
      id: "1.3",
      title: "Use the Magento block cache (block_html) effectively",
      examNote: "Caching a block in the block_html cache. Possible issues that can arise from using the block_html cache.",
      lesson: [
        { p: "The <code>block_html</code> cache stores the rendered HTML of individual blocks so they don't have to be regenerated on every request. It's powerful for expensive blocks, but it has sharp edges around stale data and Content-Security-Policy that the exam loves to probe." },

        { h: "What causes a block to be cached?" },
        { p: "A block is stored in <code>block_html</code> when it has a <code>cache_lifetime</code> data value that is <strong>not <code>false</code> and not <code>null</code></strong>. A value of <code>0</code> means \"cache forever\" (never expires). The lifetime can be set from layout XML, the block class, or even the template." },
        { code:
"<block name=\"example\" template=\"Magento_Theme::block-with-a-script.phtml\">\n" +
"    <arguments>\n" +
"        <argument name=\"cache_lifetime\" xsi:type=\"string\">3600</argument>\n" +
"    </arguments>\n" +
"</block>",
          lang: "xml", caption: "Cache a block's HTML for one hour" },
        { p: "To <strong>exclude</strong> a block from the cache, set <code>cache_lifetime</code> to <code>false</code> — and you must do it at the <em>same level</em> it was originally set (layout, class, or template). From layout you override it with a <code>referenceBlock</code>:" },
        { code:
"<referenceBlock name=\"example\">\n" +
"    <arguments>\n" +
"        <argument name=\"cache_lifetime\" xsi:type=\"boolean\">false</argument>\n" +
"    </arguments>\n" +
"</referenceBlock>",
          lang: "xml", caption: "Disable block_html caching for a block" },

        { h: "Issue 1 — stale content (cache tags)" },
        { p: "Cached HTML must be invalidated when its data changes. Blocks declare tags via <code>getCacheTags()</code> (block_html) and <code>getIdentities()</code> from <code>IdentityInterface</code> (FPC / <code>X-Magento-Tags</code>). The catch in Hyvä: <strong>view models can't natively add cache tags</strong>, because Magento steers you toward generic <code>Template</code> blocks + view models, and a view model has no API to tag the block." },
        { p: "Hyvä's fix: a view model may implement <code>IdentityInterface</code>; Hyvä's <code>ViewModelRegistry</code> collects those tags during render and merges them into the page's <code>X-Magento-Tags</code> header and Block HTML cache records." },
        { code:
"class CurrentProduct implements\n" +
"    \\Magento\\Framework\\View\\Element\\Block\\ArgumentInterface,\n" +
"    \\Magento\\Framework\\DataObject\\IdentityInterface\n" +
"{\n" +
"    public function __construct(private \\Magento\\Framework\\Registry $registry) {}\n\n" +
"    public function getIdentities(): array\n" +
"    {\n" +
"        $product = $this->registry->registry('current_product');\n" +
"        return $product instanceof \\Magento\\Framework\\DataObject\\IdentityInterface\n" +
"            ? $product->getIdentities()   // e.g. ['cat_p_123']\n" +
"            : [];\n" +
"    }\n" +
"}",
          lang: "php", caption: "A Hyvä view model that contributes cache tags" },
        { note: "Without correct tags, an edited product/category can keep serving <strong>stale</strong> HTML from block_html or Varnish until something else clears the cache. This is the classic block_html footgun.", kind: "warn" },

        { h: "Issue 2 — inline scripts + strict CSP" },
        { p: "When <code>unsafe-inline</code> is removed from <code>script-src</code>, inline scripts inside a cached block break:" },
        { ul: [
          "<strong>Uncached pages</strong> use a per-request <code>nonce</code> on each script. The nonce baked into the cached HTML won't match later requests, so the script silently won't run.",
          "<strong>FPC-cached pages</strong> use script SHAs in the CSP header. If the block was already in block_html when the page rendered, its inline script isn't re-registered, so its SHA is missing from the header and the script is blocked."
        ] },
        { p: "<strong>Fix:</strong> keep scripts out of cached blocks. Either exclude the whole block from <code>block_html</code> (regenerates every request), or — cheaper — <strong>extract just the inline script into a separate, uncached template block</strong>, preserving the cache benefit for the rest." },

        { h: "Issue 3 — the top menu on custom uncached routes" },
        { p: "The top-menu block (<code>topmenu_generic</code>) is cached and shown on every page. If you add a custom <em>uncached</em> route, exclude it there to avoid the CSP/nonce problem:" },
        { code:
"<referenceBlock name=\"topmenu_generic\">\n" +
"    <arguments>\n" +
"        <argument name=\"cache_lifetime\" xsi:type=\"boolean\">false</argument>\n" +
"    </arguments>\n" +
"</referenceBlock>",
          lang: "xml", caption: "Exclude the top menu from block_html on an uncached route" },
        { note: "In PHP, check whether the current page will be stored in FPC with <code>$this->layout->isCacheable()</code>.", kind: "tip" }
      ],
      keyPoints: [
        "A block is cached in <code>block_html</code> when <code>cache_lifetime</code> is <strong>not false and not null</strong> (<code>0</code> = never expires).",
        "Disable caching by setting <code>cache_lifetime</code> to <code>false</code> at the same level it was set (layout/class/template).",
        "View models can't natively tag cache — Hyvä lets them implement <code>IdentityInterface::getIdentities()</code> and the <code>ViewModelRegistry</code> collects the tags. Missing tags ⇒ stale HTML.",
        "Inline script in a cached block + strict CSP = broken nonce (uncached pages) or missing SHA (FPC). Fix by extracting the script into a separate <strong>uncached</strong> block.",
        "Exclude <code>topmenu_generic</code> from block_html on custom uncached routes."
      ],
      questions: [
        {
          id: "q-1.3-1", type: "single",
          prompt: "Which condition causes a block's HTML to be stored in the <code>block_html</code> cache?",
          options: [
            { id: "A", html: "The block class extends <code>AbstractBlock</code>." },
            { id: "B", html: "Its <code>cache_lifetime</code> data value is anything other than <code>false</code> or <code>null</code> (including <code>0</code>)." },
            { id: "C", html: "Only when <code>cache_lifetime</code> is a positive integer; <code>0</code> disables caching." },
            { id: "D", html: "Whenever the full page cache is enabled." }
          ],
          answer: ["B"],
          explain: "Any non-<code>false</code>, non-<code>null</code> <code>cache_lifetime</code> caches the block; <code>0</code> means cache forever (so it does NOT disable it — that rules out C). Extending <code>AbstractBlock</code> alone (A) doesn't cache anything, and FPC (D) is a separate layer.",
          cite: "writing-code/csp/csp-and-block-caching.html"
        },
        {
          id: "q-1.3-2", type: "single",
          prompt: "A cached block contains an inline <code>&lt;script&gt;</code>. The site runs strict CSP (no <code>unsafe-inline</code>) and the script intermittently fails to execute. What is the recommended fix that keeps the caching benefit?",
          options: [
            { id: "A", html: "Add <code>unsafe-inline</code> back to <code>script-src</code>." },
            { id: "B", html: "Extract the inline script into a separate template block that is <strong>not</strong> cached in <code>block_html</code>, leaving the rest of the block cached." },
            { id: "C", html: "Increase the block's <code>cache_lifetime</code> so the nonce lives longer." },
            { id: "D", html: "Move the script into <code>requirejs-config.js</code>." }
          ],
          answer: ["B"],
          explain: "The robust fix is to keep scripts out of cached blocks. Pulling just the script into its own uncached block fixes the nonce/SHA mismatch while the expensive markup stays cached. Re-adding <code>unsafe-inline</code> (A) defeats the CSP. A longer lifetime (C) doesn't help — nonces are per-request and change every time. RequireJS (D) isn't used in Hyvä.",
          cite: "writing-code/csp/csp-and-block-caching.html"
        },
        {
          id: "q-1.3-3", type: "single",
          prompt: "In a Hyvä theme, you want a view model to contribute cache tags so an edited product invalidates the pages that use it. What must the view model do?",
          options: [
            { id: "A", html: "Implement <code>Magento\\Framework\\DataObject\\IdentityInterface</code> and return tags from <code>getIdentities()</code>." },
            { id: "B", html: "Override <code>getCacheTags()</code> — only blocks can declare tags, never view models." },
            { id: "C", html: "Call <code>$block->setCacheLifetime()</code> from the template." },
            { id: "D", html: "Add the tags to <code>requirejs-config.js</code>." }
          ],
          answer: ["A"],
          explain: "Hyvä's <code>ViewModelRegistry</code> automatically collects identities from view models that implement <code>IdentityInterface</code> and merges them into <code>X-Magento-Tags</code> and block_html records. Stock Magento view models can't tag cache (B describes the limitation Hyvä solves). Setting a cache <em>lifetime</em> (C) controls whether it's cached, not invalidation. RequireJS (D) is irrelevant.",
          cite: "performance/view-model-cache-tags.html"
        }
      ]
    }
  ]
});
