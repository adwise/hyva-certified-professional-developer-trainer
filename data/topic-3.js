/* Topic 3 — Themes (5% of exam) */
HYVA.registerTopic({
  id: 3,
  title: "Themes",
  short: "Themes",
  weight: 5,
  blurb: "Sharing Tailwind configuration and CSS between a Hyvä parent and child theme — because, unlike Luma's LessCSS, nothing inherits automatically.",
  objectives: [

    /* ===================================================== 3.1 ============ */
    {
      id: "3.1",
      title: "Share styles and Tailwind configuration between themes",
      examNote: "Common customizations in a child theme tailwind.config.js.",
      lesson: [
        { p: "The single mental model the exam tests here: <strong>Hyvä child themes do <em>not</em> inherit Tailwind config or CSS from their parent automatically</strong>. In a Luma theme, LessCSS files were inherited through the theme fallback chain by default. In Hyvä — built on TailwindCSS — files such as <code>tailwind.config.js</code> and the CSS partials are <strong>not</strong> inherited if they are missing in the child theme. You must <em>explicitly</em> import the settings and styles you want from the parent." },
        { note: "Hyvä release 1.4.0 moved to <strong>Tailwind v4</strong>. The Professional Developer exam predates that and is grounded on the <strong>Tailwind v3</strong> workflow (Default Theme v1.2.x / v1.3.x) where the config lives in <code>web/tailwind/tailwind.config.js</code>. Learn the v3 <code>presets</code>/<code>content</code> mechanics first; know that v4 replaces the JS <code>content</code> array with <code>hyva-sources</code> + <code>hyva.config.json</code>.", kind: "exam" },

        { h: "The web/tailwind directory" },
        { p: "A Hyvä theme keeps its Tailwind build inputs under <code>web/tailwind</code>. From Hyvä 1.4.0 the CSS source directories are structured like this (older 1.3.x layouts are flatter):" },
        { code:
"app/design/frontend/<Vendor>/<theme>/\n" +
"└── web/\n" +
"    └── tailwind/\n" +
"        ├── tailwind.config.js     # the Tailwind config (v3)\n" +
"        ├── package.json           # build scripts + tailwind/postcss deps\n" +
"        ├── postcss.config.js      # postcss pipeline (hyva-modules merge)\n" +
"        ├── tailwind-source.css    # the CSS entry that @imports the partials\n" +
"        ├── base/                  # Hyvä preflight / classless defaults\n" +
"        ├── components/            # toolbar, button, form, messages styles\n" +
"        ├── utilities/             # custom utilities\n" +
"        ├── theme/                 # page-specific / custom styles\n" +
"        └── generated/             # hyva-source.css / hyva-tokens.css (generated)",
          lang: "bash", caption: "web/tailwind layout (Hyvä 1.4.0+ CSS dirs)" },
        { ul: [
          "<code>base/</code> — Hyvä's preflight CSS (better defaults than stock Tailwind preflight); also the example of classless styling.",
          "<code>components/</code> — styles for components like toolbar, button, form and messages.",
          "<code>utilities/</code> — custom utilities.",
          "<code>theme/</code> — page-specific or custom styles (this is where you add your own).",
          "<code>generated/</code> — <code>hyva-source.css</code> and <code>hyva-tokens.css</code>, produced by the <code>npx hyva-sources</code> / <code>npx hyva-tokens</code> commands. Generated output, not hand-edited."
        ] },

        { h: "Sharing the Tailwind config: presets" },
        { p: "The simplest way to inherit a parent theme's whole Tailwind configuration and then override parts of it is the Tailwind <strong>presets</strong> mechanism. The child <code>require()</code>s the parent's <code>tailwind.config.js</code> and lists it under <code>presets</code>. Hyvä's <code>@hyva-themes/hyva-modules</code> package supplies <code>mergeTailwindConfig()</code>, which the child config exports through." },
        { code:
"const { mergeTailwindConfig } = require(\"@hyva-themes/hyva-modules\");\n" +
"const parentTheme = require(\n" +
"    \"../../../../../../../vendor/hyva-themes/magento2-default-theme/web/tailwind/tailwind.config.js\"\n" +
");\n\n" +
"/** @type {import('tailwindcss').Config} */\n" +
"module.exports = mergeTailwindConfig({\n" +
"    presets: [parentTheme],   // inherit the parent theme's whole config\n" +
"    content: [\n" +
"        // Your child theme's own template paths...\n" +
"        // ...AND the parent theme's paths (see below) — otherwise its\n" +
"        // classes get purged.\n" +
"    ],\n" +
"    theme: {\n" +
"        extend: {\n" +
"            // Your overrides go here\n" +
"        }\n" +
"    }\n" +
"});",
          lang: "js", caption: "Child tailwind.config.js — inherit the parent via presets" },
        { note: "<code>presets</code> is the recommended, simplest path — it inherits the <em>entire</em> parent config (colors, screens, fonts, plugins) and lets you override any part. Do <strong>not</strong> copy the parent's config file and edit it: that forks it and you lose every future parent change.", kind: "tip" },

        { h: "Sharing the config: require only the parts you need" },
        { p: "For granular control you can skip <code>presets</code> and selectively <code>require</code> the parent config, merging only the slice you want — e.g. just the screen breakpoints — and spreading them into your own <code>theme.extend</code>." },
        { code:
"const { mergeTailwindConfig } = require(\"@hyva-themes/hyva-modules\");\n" +
"const parentTheme = require(\n" +
"    \"../../../../../../../vendor/hyva-themes/magento2-default-theme/web/tailwind/tailwind.config.js\"\n" +
");\n\n" +
"/** @type {import('tailwindcss').Config} */\n" +
"module.exports = mergeTailwindConfig({\n" +
"    theme: {\n" +
"        extend: {\n" +
"            screens: {\n" +
"                ...parentTheme.theme.extend.screens,  // inherit parent breakpoints\n" +
"                \"3xl\": \"2200px\",                       // add a custom one\n" +
"            },\n" +
"        },\n" +
"    },\n" +
"});",
          lang: "js", caption: "Inherit only the parent's breakpoints, then extend" },

        { h: "Why the child MUST include the parent's content paths" },
        { p: "Tailwind's JIT engine only generates CSS for classes it actually finds while scanning the files listed in the <code>content</code> array; everything else is <strong>purged</strong> from the output. A child theme renders many templates that still live in the parent theme (Hyvä's fallback chain serves the parent's <code>.phtml</code> when the child doesn't override them). If the child's <code>content</code> array doesn't include the parent's <code>.phtml</code>/<code>.xml</code> paths, Tailwind never sees the classes those parent templates use — so they get stripped and those pages render unstyled." },
        { code:
"content: [\n" +
"    // This child theme's own sources\n" +
"    '../../**/*.phtml',\n" +
"    './tailwind/**/*.css',\n" +
"    '../../../../../../../app/code/**/view/frontend/templates/**/*.phtml',\n" +
"    // The PARENT theme's templates — required so its classes aren't purged\n" +
"    '../../../../../../../vendor/hyva-themes/magento2-default-theme/**/*.phtml',\n" +
"    // Hyvä-compatible module sources\n" +
"    '../../../../../../../vendor/hyva-themes/**/src/**/*.phtml',\n" +
"],",
          lang: "js", caption: "content[] must list the parent theme's templates too" },
        { note: "Symptom of the classic mistake: a child theme looks broken on pages it doesn't override (e.g. checkout, account) even though the parent looks fine — because those parent templates' utility classes were purged. The fix is always \"add the parent's content paths\", never \"add <code>unsafe-inline</code>\" or \"copy the templates down\".", kind: "warn" },

        { h: "Common child-theme tailwind.config.js customizations" },
        { p: "Day-to-day a child theme overrides brand-level design tokens through <code>theme.extend</code> while inheriting everything else from the parent preset:" },
        { code:
"const { mergeTailwindConfig } = require(\"@hyva-themes/hyva-modules\");\n" +
"const parentTheme = require(\n" +
"    \"../../../../../../../vendor/hyva-themes/magento2-default-theme/web/tailwind/tailwind.config.js\"\n" +
");\n\n" +
"module.exports = mergeTailwindConfig({\n" +
"    presets: [parentTheme],\n" +
"    content: [ /* child + parent paths */ ],\n" +
"    theme: {\n" +
"        extend: {\n" +
"            colors: {\n" +
"                primary: { DEFAULT: '#1b4332', lighter: '#2d6a4f' },\n" +
"                secondary: '#d8f3dc',\n" +
"            },\n" +
"            fontFamily: {\n" +
"                sans: ['Inter', 'ui-sans-serif', 'system-ui'],\n" +
"            },\n" +
"            screens: {\n" +
"                '3xl': '2200px',\n" +
"            },\n" +
"        },\n" +
"    },\n" +
"});",
          lang: "js", caption: "Typical brand overrides: colors, fontFamily, screens" },
        { ul: [
          "<code>presets: [parentTheme]</code> — inherit the parent's full config.",
          "<code>theme.extend.colors</code> — re-skin brand colors (these feed utilities like <code>bg-primary</code>, <code>text-secondary</code>).",
          "<code>theme.extend.fontFamily</code> — swap brand typefaces.",
          "<code>theme.extend.screens</code> — add/override breakpoints (spread the parent's first if you only want to <em>add</em> one).",
          "<code>content</code> — the child's own paths <strong>plus the parent theme's template paths</strong>."
        ] },
        { note: "<code>theme.extend.X</code> <em>adds to / overrides keys within</em> the inherited scale; putting a key directly under <code>theme.X</code> (not <code>extend</code>) <strong>replaces the whole scale</strong>, discarding every inherited value. For brand tweaks you almost always want <code>extend</code>.", kind: "exam" },

        { h: "Sharing CSS between themes" },
        { p: "Config isn't the only thing that doesn't inherit — neither does CSS. To reuse styles, <code>@import</code> the specific parent CSS files you need into the child's <code>tailwind-source.css</code>. Import individual partials, not the whole parent <code>tailwind-source.css</code> (that re-imports tailwindcss itself and produces redundant output)." },
        { code:
"/* child theme web/tailwind/tailwind-source.css */\n\n" +
"/* Import specific partials from the Hyvä default theme */\n" +
"@import \"../../../../../../../vendor/hyva-themes/magento2-default-theme/web/tailwind/base\";\n" +
"@import \"../../../../../../../vendor/hyva-themes/magento2-default-theme/web/tailwind/components\";\n" +
"@import \"../../../../../../../vendor/hyva-themes/magento2-default-theme/web/tailwind/theme\";\n" +
"@import \"../../../../../../../vendor/hyva-themes/magento2-default-theme/web/tailwind/utilities\";\n\n" +
"/* Import from another custom theme in the same folder */\n" +
"@import \"../../../acme-theme/web/tailwind/your-parent-theme-styles.css\";",
          lang: "css", caption: "Reuse parent CSS via @import in tailwind-source.css" },
        { p: "Two related mechanisms round this out:" },
        { ul: [
          "<strong>CSS variables (custom properties)</strong> are the <em>recommended</em> way to build variations (e.g. a dark mode): the parent defines structure with variables (colors, fonts, spacing) and a child theme just supplies new values for those variables — no CSS or config duplication. Declare the values in <code>:root</code> (global CSS imported by <code>tailwind-source.css</code>), in the Magento Design Configuration, or in a <code>&lt;style&gt;</code> block in a <code>.phtml</code> for dynamic values.",
          "<strong>Module CSS merging</strong> via <code>@hyva-themes/hyva-modules</code> (v3 <code>postcss.config.js</code>) / built into <code>hyva-sources</code> (v4) auto-merges CSS from Hyvä-compatible modules so you don't import each manually; exclude a module's CSS with <code>excludeDirs</code> (v3) or <code>tailwind.exclude</code> in <code>hyva.config.json</code> (v4)."
        ] }
      ],
      keyPoints: [
        "Hyvä child themes do <strong>not</strong> inherit Tailwind config or CSS automatically (unlike Luma's LessCSS) — you must explicitly import them.",
        "Inherit the whole parent config with <code>presets: [parentTheme]</code> via <code>mergeTailwindConfig()</code> from <code>@hyva-themes/hyva-modules</code>; <code>require()</code> the parent's <code>tailwind.config.js</code>. Never copy & edit it.",
        "The child's <code>content</code> array <strong>must include the parent theme's template paths</strong>, or Tailwind's JIT purges classes only used by parent <code>.phtml</code> and those pages render unstyled.",
        "Common child overrides go in <code>theme.extend</code>: <code>colors</code>, <code>fontFamily</code>, <code>screens</code> (spread <code>...parentTheme.theme.extend.screens</code> to only add a breakpoint). <code>theme.X</code> without <code>extend</code> replaces the whole scale.",
        "Share CSS by <code>@import</code>-ing specific parent partials (base/components/theme/utilities) into the child's <code>tailwind-source.css</code> — not the whole parent source. CSS variables are the recommended way to build variations."
      ],
      questions: [
        {
          id: "q-3.1-1", type: "single",
          prompt: "A new Hyvä child theme is created with only a <code>tailwind.config.js</code> that sets one custom color and nothing else. The storefront loses almost all of the parent theme's styling. What is the most likely cause?",
          options: [
            { id: "A", html: "Hyvä child themes inherit the parent's Tailwind config automatically, so the custom color overwrote everything." },
            { id: "B", html: "The child theme doesn't inherit the parent config; without <code>presets: [parentTheme]</code> (or requiring it) the child config defines only the one color." },
            { id: "C", html: "The parent theme's LessCSS files weren't compiled for the child." },
            { id: "D", html: "<code>cache_lifetime</code> on the layout block was left at <code>false</code>." }
          ],
          answer: ["B"],
          explain: "Unlike Luma's LessCSS, Hyvä themes do not inherit Tailwind config from a parent automatically — a child <code>tailwind.config.js</code> that doesn't pull the parent in (via <code>presets</code> or <code>require()</code>) <em>is</em> the whole config, so everything else is lost (B). Inheritance is exactly what does NOT happen (A). Hyvä uses TailwindCSS, not LessCSS (C). Block caching (D) is unrelated to a theme losing its Tailwind config.",
          cite: "hyva-themes/working-with-tailwindcss/sharing-common-css-between-themes.html"
        },
        {
          id: "q-3.1-2", type: "single",
          prompt: "Which is the simplest, upgrade-safe way for a Hyvä child theme's <code>tailwind.config.js</code> to inherit the parent theme's entire Tailwind configuration and then override parts of it?",
          code: { lang: "js", code:
"const { mergeTailwindConfig } = require(\"@hyva-themes/hyva-modules\");\n" +
"const parentTheme = require(\".../magento2-default-theme/web/tailwind/tailwind.config.js\");" },
          options: [
            { id: "A", html: "Copy the parent's <code>tailwind.config.js</code> into the child theme and edit the values you need." },
            { id: "B", html: "List the parent config under <code>presets: [parentTheme]</code> in the child's exported config." },
            { id: "C", html: "Symlink the parent's <code>web/tailwind</code> directory into the child theme." },
            { id: "D", html: "Add the parent theme to the layout fallback chain in <code>theme.xml</code> so the config inherits." }
          ],
          answer: ["B"],
          explain: "<code>presets: [parentTheme]</code> inherits the parent's whole config and lets you override any part — the recommended, simplest method (B). Copying the file (A) forks it: you lose every future parent change. Symlinking (C) isn't the documented mechanism and still wouldn't let you override cleanly. <code>theme.xml</code> fallback governs template/static-asset fallback, not Tailwind config inheritance (D).",
          cite: "hyva-themes/working-with-tailwindcss/sharing-common-css-between-themes.html"
        },
        {
          id: "q-3.1-3", type: "single",
          prompt: "A child theme inherits the parent via <code>presets</code> and overrides its brand color. Pages the child overrides look correct, but pages it does <em>not</em> override (served from the parent's <code>.phtml</code>) render with missing/utility-less styling in production. What did the developer forget?",
          options: [
            { id: "A", html: "To add the parent theme's template paths to the child's <code>content</code> array, so Tailwind's JIT purged the classes only used by parent templates." },
            { id: "B", html: "To set <code>unsafe-inline</code> in the CSP <code>style-src</code> directive." },
            { id: "C", html: "To run <code>setup:upgrade</code> after editing the config." },
            { id: "D", html: "To copy every parent <code>.phtml</code> file down into the child theme." }
          ],
          answer: ["A"],
          explain: "Tailwind only emits CSS for classes it finds in the files listed in <code>content</code>; anything else is purged. Classes used only by parent templates aren't scanned unless the parent's paths are in the child's <code>content</code> — so they vanish from the build (A). CSP (B) governs script/style execution, not which utilities Tailwind generates. <code>setup:upgrade</code> (C) doesn't rebuild Tailwind CSS. Copying every parent template down (D) defeats the fallback chain and is the opposite of the intended fix.",
          cite: "hyva-themes/working-with-tailwindcss/sharing-common-css-between-themes.html"
        },
        {
          id: "q-3.1-4", type: "multi",
          prompt: "Which of these are appropriate, common customizations to put in a Hyvä child theme's <code>tailwind.config.js</code> when inheriting the parent via <code>presets</code>? (Choose three)",
          options: [
            { id: "A", html: "<code>theme.extend.colors</code> to re-skin the brand palette (e.g. <code>primary</code>, <code>secondary</code>)." },
            { id: "B", html: "<code>theme.extend.fontFamily</code> to swap the brand typeface." },
            { id: "C", html: "<code>theme.extend.screens</code> to add a custom breakpoint (spreading <code>...parentTheme.theme.extend.screens</code> first)." },
            { id: "D", html: "Re-declaring every utility class by hand in a top-level <code>@layer utilities</code> so nothing is purged." }
          ],
          answer: ["A", "B", "C"],
          explain: "Re-skinning colors (A), swapping fonts (B), and adding breakpoints via <code>screens</code> (C) are the textbook brand-level overrides — all done through <code>theme.extend</code> so the inherited scale is preserved. Hand-declaring every utility (D) is never the answer: purging is solved by configuring <code>content</code> correctly, not by re-writing Tailwind's output by hand.",
          cite: "hyva-themes/working-with-tailwindcss/sharing-common-css-between-themes.html"
        },
        {
          id: "q-3.1-5", type: "single",
          prompt: "A child theme needs to reuse a few CSS partials from the Hyvä default theme. What is the correct approach?",
          code: { lang: "css", code:
"/* child web/tailwind/tailwind-source.css */\n" +
"@import \".../magento2-default-theme/web/tailwind/components\";" },
          options: [
            { id: "A", html: "<code>@import</code> the specific parent partials you need (e.g. <code>components</code>, <code>theme</code>) into the child's <code>tailwind-source.css</code>." },
            { id: "B", html: "<code>@import</code> the parent's entire <code>tailwind-source.css</code> so you get everything at once." },
            { id: "C", html: "Add the CSS to <code>requirejs-config.js</code> in the child theme." },
            { id: "D", html: "Place the parent CSS in the child's <code>generated/</code> directory." }
          ],
          answer: ["A"],
          explain: "Import only the specific partials you want to share (A). Importing the whole parent <code>tailwind-source.css</code> (B) re-imports tailwindcss itself and produces redundant duplicate output — the docs explicitly warn against it. RequireJS (C) isn't part of the Hyvä CSS pipeline. <code>generated/</code> (D) holds machine-generated <code>hyva-source.css</code>/<code>hyva-tokens.css</code> and is not where you hand-place imports.",
          cite: "hyva-themes/working-with-tailwindcss/sharing-common-css-between-themes.html"
        },
        {
          id: "q-3.1-6", type: "single",
          prompt: "In a Hyvä theme's <code>web/tailwind</code> directory, which subdirectory holds the machine-generated <code>hyva-source.css</code> and <code>hyva-tokens.css</code> produced by the <code>npx hyva-sources</code> / <code>npx hyva-tokens</code> commands?",
          options: [
            { id: "A", html: "<code>base/</code>" },
            { id: "B", html: "<code>theme/</code>" },
            { id: "C", html: "<code>generated/</code>" },
            { id: "D", html: "<code>utilities/</code>" }
          ],
          answer: ["C"],
          explain: "<code>generated/</code> contains the generated <code>hyva-source.css</code> and <code>hyva-tokens.css</code> — output of the hyva-modules commands, not hand-edited (C). <code>base/</code> is the Hyvä preflight / classless-styling example (A). <code>theme/</code> is for page-specific or custom styles you write (B). <code>utilities/</code> holds custom utilities (D).",
          cite: "hyva-themes/working-with-tailwindcss/hyva-theme-css-files.html"
        }
      ]
    }
  ]
});
