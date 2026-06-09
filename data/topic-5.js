/* Topic 5 — Tailwind CSS and Hyvä (14% of exam) */
HYVA.registerTopic({
  id: 5,
  title: "Tailwind CSS and Hyvä",
  short: "Tailwind & Hyvä",
  weight: 14,
  blurb: "Customising a theme through the Tailwind config (extend vs replace), re-skinning with CSS variables instead of template overrides, and self-hosting custom fonts with metric-overrides so they never need preloading.",
  objectives: [

    /* ===================================================== 5.1 ============ */
    {
      id: "5.1",
      title: "Customize a theme using the theme Tailwind configuration",
      examNote: "Changing of the color theme, breakpoints etc. Demonstrate an understanding of the extends section in the tailwind.config.js",
      lesson: [
        { p: "Hyvä styles its templates with <strong>Tailwind's utility-first classes</strong> (since Default Theme v1.4.x it ships Tailwind v4; v1.2.x/v1.3.x ship v3). Class names like <code>bg-primary</code>, <code>md:w-1/2</code> or <code>border-secondary</code> map onto values declared in the theme's Tailwind configuration. To re-colour, re-space or re-breakpoint a theme you change those values — not the markup." },

        { h: "Where the config lives (v3 vs v4)" },
        { p: "In <strong>Tailwind v3</strong> (Hyvä ≤ 1.3.x) the configuration is JavaScript in <code>web/tailwind/tailwind.config.js</code>. In <strong>Tailwind v4</strong> (Hyvä ≥ 1.4.0) most theming moved into CSS — colours and tokens are declared with the <code>@theme</code> directive in <code>web/tailwind/tailwind-source.css</code> — but the exam still tests the v3 <code>tailwind.config.js</code> mental model, and a <code>tailwind.config.js</code> can still be referenced from v4. Know both; the <code>theme</code> / <code>theme.extend</code> distinction below is identical in spirit across versions." },

        { h: "theme: {…}  vs  theme.extend: {…} — the single most-tested point" },
        { p: "Inside the <code>theme</code> object, a key you set <strong>directly</strong> (e.g. <code>theme.colors</code>, <code>theme.screens</code>) <strong>completely REPLACES</strong> Tailwind's built-in scale for that key. A key you set inside <code>theme.extend</code> <strong>ADDS to / MERGES with</strong> the defaults, leaving everything Tailwind ships intact." },
        { note: "Put <code>colors</code> straight under <code>theme</code> and you wipe out every default colour — <code>bg-gray-100</code>, <code>text-red-500</code>, etc. all stop generating. Put it under <code>theme.extend</code> and your colours are added alongside the defaults. This replace-vs-merge behaviour is the classic Topic 5 trap.", kind: "exam" },
        { code:
"// web/tailwind/tailwind.config.js (Tailwind v3 mental model)\n" +
"const defaultTheme = require('tailwindcss/defaultTheme');\n" +
"const { mergeTailwindConfig } = require('@hyva-themes/hyva-modules');\n\n" +
"module.exports = mergeTailwindConfig({\n" +
"  theme: {\n" +
"    extend: {\n" +
"      // ADDED to Tailwind's defaults — bg-gray-*, text-red-* still work\n" +
"      colors: {\n" +
"        primary: {\n" +
"          lighter: '#3b82f6',\n" +
"          DEFAULT: '#1d4ed8',\n" +
"          darker:  '#1e3a8a',\n" +
"        },\n" +
"        secondary: '#c9c9c9',\n" +
"      },\n" +
"      screens: {\n" +
"        // ADD one new breakpoint; sm/md/lg/xl/2xl are preserved\n" +
"        '3xl': '1920px',\n" +
"      },\n" +
"      spacing: {\n" +
"        // ADD a bespoke spacing token -> p-18, m-18, gap-18, ...\n" +
"        '18': '4.5rem',\n" +
"      },\n" +
"      fontFamily: {\n" +
"        // ADD a font-brand utility, keep font-sans/serif/mono\n" +
"        brand: ['Roboto', 'ui-sans-serif', 'system-ui', 'sans-serif'],\n" +
"      },\n" +
"    },\n" +
"  },\n" +
"});",
          lang: "js", caption: "theme.extend ADDS to the defaults (the safe, usual choice)" },
        { code:
"// DANGER: keys directly under theme REPLACE the default scale\n" +
"module.exports = mergeTailwindConfig({\n" +
"  theme: {\n" +
"    // Only these breakpoints now exist. sm/md/lg/xl/2xl are GONE,\n" +
"    // so every `md:` / `lg:` class in Hyvä's templates stops compiling.\n" +
"    screens: {\n" +
"      tablet: '640px',\n" +
"      desktop: '1024px',\n" +
"    },\n" +
"    // Only `bg-brand` / `text-brand` exist now. bg-gray-100 etc. are GONE.\n" +
"    colors: {\n" +
"      brand: '#1d4ed8',\n" +
"      white: '#ffffff',\n" +
"    },\n" +
"  },\n" +
"});",
          lang: "js", caption: "theme (no extend) wipes Tailwind's defaults for that key" },
        { note: "If you really must replace a scale but keep the defaults too, re-import and spread them: <code>sans: ['Roboto', ...defaultTheme.fontFamily.sans]</code>, or <code>screens: { ...defaultTheme.screens, '3xl': '1920px' }</code>. That is how you replace selectively without losing the built-ins.", kind: "tip" },

        { h: "Changing the colour theme" },
        { p: "Utility classes such as <code>bg-primary</code> and <code>border-secondary</code> resolve to whatever <code>colors.primary</code> / <code>colors.secondary</code> are set to in the config. Re-skinning a Hyvä store is mostly a matter of editing those colour tokens (or, in v4, the <code>--color-*</code> CSS variables) and rebuilding — the templates never change." },

        { h: "Changing breakpoints" },
        { p: "<code>screens</code> drives every responsive prefix (<code>sm:</code>, <code>md:</code>, <code>lg:</code>, …). Adding one under <code>extend</code> gives you a new prefix; redefining the whole <code>screens</code> object under <code>theme</code> redefines the entire responsive system — and silently breaks every Hyvä template that uses a prefix you didn't redeclare." },

        { h: "Don't forget the rebuild" },
        { p: "Tailwind only emits CSS for classes it can find in the scanned source files, so after any config change you must recompile: <code>npm run build</code> for production (writes <code>web/css/styles.css</code>) or <code>npm run watch</code> (alias <code>npm start</code> since 1.4.0) during development." },
        { code:
"cd app/design/frontend/Acme/default/web/tailwind\n" +
"npm ci --ignore-scripts   # clean, reproducible install\n" +
"npm run build             # -> web/css/styles.css (minified)",
          lang: "bash", caption: "Recompile after editing the Tailwind config" }
      ],
      keyPoints: [
        "A key set directly under <code>theme</code> <strong>REPLACES</strong> Tailwind's default scale for that key; a key under <code>theme.extend</code> <strong>ADDS</strong> to the defaults.",
        "<code>theme.colors = {…}</code> wipes every default colour; <code>theme.screens = {…}</code> wipes <code>sm/md/lg/xl/2xl</code> and breaks the responsive prefixes Hyvä's templates rely on.",
        "Re-skin by editing colour tokens (<code>colors.primary</code> etc. in v3, <code>--color-*</code> via <code>@theme</code> in v4) — utilities like <code>bg-primary</code> follow the token, templates stay untouched.",
        "To replace a scale yet keep defaults, spread them in: <code>['Roboto', ...defaultTheme.fontFamily.sans]</code> or <code>{ ...defaultTheme.screens, '3xl': '1920px' }</code>.",
        "Always rebuild after a config change: <code>npm run build</code> (prod) / <code>npm run watch</code> (dev) — Tailwind only generates classes it actually finds."
      ],
      questions: [
        {
          id: "q-5.1-1", type: "single",
          prompt: "In <code>tailwind.config.js</code>, what is the difference between putting a key inside <code>theme: {…}</code> directly versus inside <code>theme.extend: {…}</code>?",
          options: [
            { id: "A", html: "There is no functional difference; <code>extend</code> is only a style convention." },
            { id: "B", html: "A key under <code>theme</code> directly <strong>replaces</strong> Tailwind's defaults for that key; a key under <code>theme.extend</code> is <strong>merged with</strong> (added to) the defaults." },
            { id: "C", html: "A key under <code>theme</code> is merged with the defaults; a key under <code>theme.extend</code> replaces them." },
            { id: "D", html: "<code>theme.extend</code> only works for colours; everything else must go directly under <code>theme</code>." }
          ],
          answer: ["B"],
          explain: "Keys placed directly under <code>theme</code> override (replace) Tailwind's built-in scale for that key, while keys under <code>theme.extend</code> are merged on top of the defaults. C reverses the rule. There is a real functional difference (A), and <code>extend</code> applies to any theme key, not just colours (D).",
          cite: "working-with-tailwindcss/index.html"
        },
        {
          id: "q-5.1-2", type: "single",
          prompt: "A developer wants to add a single custom colour <code>brand</code> while keeping all of Tailwind's default colours (e.g. <code>bg-gray-100</code>) working. Which config is correct?",
          options: [
            { id: "A", html: "<code>theme: { colors: { brand: '#1d4ed8' } }</code>", code: { lang: "js", code: "module.exports = mergeTailwindConfig({\n  theme: { colors: { brand: '#1d4ed8' } }\n});" } },
            { id: "B", html: "<code>theme: { extend: { colors: { brand: '#1d4ed8' } } }</code>", code: { lang: "js", code: "module.exports = mergeTailwindConfig({\n  theme: { extend: { colors: { brand: '#1d4ed8' } } }\n});" } },
            { id: "C", html: "<code>colors: { brand: '#1d4ed8' }</code> at the top level of the config." },
            { id: "D", html: "<code>safelist: ['bg-brand']</code> only." }
          ],
          answer: ["B"],
          explain: "Adding under <code>theme.extend.colors</code> merges <code>brand</code> alongside Tailwind's defaults, so <code>bg-gray-100</code> still compiles. Option A places <code>colors</code> directly under <code>theme</code>, which replaces the entire default palette — only <code>brand</code> would exist. <code>colors</code> at the top level (C) is not a valid Tailwind config location. <code>safelist</code> (D) forces a class to generate but doesn't define the colour token.",
          cite: "working-with-tailwindcss/index.html"
        },
        {
          id: "q-5.1-3", type: "single",
          prompt: "A theme defines <code>theme: { screens: { tablet: '640px', desktop: '1024px' } }</code> (not under <code>extend</code>). After rebuilding, many Hyvä templates lose their responsive behaviour. Why?",
          options: [
            { id: "A", html: "Because <code>screens</code> placed directly under <code>theme</code> replaces the entire breakpoint set, so the default <code>sm:</code>/<code>md:</code>/<code>lg:</code>/<code>xl:</code>/<code>2xl:</code> prefixes used throughout Hyvä's templates no longer generate." },
            { id: "B", html: "Because breakpoint names must always be <code>sm</code>/<code>md</code>/<code>lg</code>; custom names are ignored." },
            { id: "C", html: "Because Tailwind v4 dropped support for the <code>screens</code> key entirely." },
            { id: "D", html: "Because <code>npm run build</code> never compiles responsive variants in production." }
          ],
          answer: ["A"],
          explain: "Directly under <code>theme</code>, <code>screens</code> replaces the default breakpoints. Hyvä's templates are full of <code>md:</code>, <code>lg:</code> etc.; with only <code>tablet</code>/<code>desktop</code> defined, those prefixes stop compiling. Custom names are allowed (B). <code>screens</code> still exists conceptually (C). The build does compile responsive variants — for breakpoints that are defined (D).",
          cite: "working-with-tailwindcss/index.html"
        },
        {
          id: "q-5.1-4", type: "single",
          prompt: "You must replace the default sans-serif font stack with Roboto first, but still keep Tailwind's fallback fonts behind it. What is the idiomatic way?",
          code: { lang: "js", code: "const defaultTheme = require('tailwindcss/defaultTheme');" },
          options: [
            { id: "A", html: "<code>theme: { extend: { fontFamily: { sans: ['Roboto', ...defaultTheme.fontFamily.sans] } } }</code>" },
            { id: "B", html: "<code>theme: { fontFamily: { sans: ['Roboto'] } }</code>" },
            { id: "C", html: "Add <code>'Roboto'</code> to the <code>safelist</code> array." },
            { id: "D", html: "Set <code>--font-sans</code> in <code>requirejs-config.js</code>." }
          ],
          answer: ["A"],
          explain: "Prepending Roboto and spreading <code>...defaultTheme.fontFamily.sans</code> keeps the original fallback stack — the documented approach. Option B replaces the whole stack with just Roboto, losing the system fallbacks. <code>safelist</code> (C) controls which classes are emitted, not the font stack. RequireJS (D) isn't used in Hyvä and has nothing to do with Tailwind theming.",
          cite: "building-your-theme/custom-fonts.html"
        }
      ]
    },

    /* ===================================================== 5.2 ============ */
    {
      id: "5.2",
      title: "Use CSS variables to customize a Hyvä theme",
      examNote: "Declaring and using CSS variables to avoid template overrides.",
      lesson: [
        { p: "Tailwind's downside is that styles live <em>in the markup</em>, not in a stylesheet — so re-skinning normally means editing templates. <strong>CSS variables (custom properties)</strong> solve this: map your Tailwind colour tokens onto <code>var(--…)</code> references once, and from then on you re-skin by redefining the variable. Every utility that resolves to that token updates, with <strong>zero template overrides</strong>." },

        { h: "Declare a variable, consume it via the token" },
        { p: "In <strong>Tailwind v4</strong> (Hyvä ≥ 1.4.0) Tailwind is built around CSS variables, so no special setup is needed. The colour variables are declared in the theme's <code>tailwind-source.css</code> with the <code>@theme</code> directive, and a token may simply <em>refer</em> to another variable:" },
        { code:
"/* web/tailwind/tailwind-source.css (Tailwind v4) */\n" +
"@theme {\n" +
"    --color-bg: var(--color-primary-lighter);\n" +
"    --color-fg: var(--color-primary-darker);\n" +
"    --color-fg-secondary: var(--color-primary);\n" +
"    --color-surface: var(--color-white);\n" +
"}",
          lang: "css", caption: "Map Tailwind colour tokens onto CSS variables with @theme" },
        { p: "Because <code>--color-bg</code> drives the <code>bg-bg</code> utility (and friends), changing <code>--color-primary-lighter</code> in one place recolours every element using <code>bg-bg</code> — no template touched." },

        { h: "Re-skin without overriding templates (the exam point)" },
        { p: "This is what makes CSS variables the answer to \"avoid template overrides\". A merchant, a child theme, or a per-store-view <code>:root</code> block can override the variable; the utilities follow automatically. You change a value, not a <code>.phtml</code>." },
        { code:
"/* A child theme / store-view re-skin: override the vars, not the markup */\n" +
":root {\n" +
"    --color-primary-lighter: #f0abfc;\n" +
"    --color-primary:         #c026d3;\n" +
"    --color-primary-darker:  #86198f;\n" +
"}\n\n" +
"/* Scope to one store view via a body class -> different skin, same templates */\n" +
"body.store-view-de {\n" +
"    --color-primary: #16a34a;\n" +
"}",
          lang: "css", caption: "Override variables to re-skin — templates stay identical" },

        { h: "Tailwind v3 — twProps / twVar declare the variables for you" },
        { p: "In <strong>Tailwind v3</strong> (Hyvä ≤ 1.3.x) CSS variables work too, but a naive <code>colors: { primary: 'var(--color-primary)' }</code> breaks Tailwind's opacity modifiers. The <code>@hyva-themes/hyva-modules</code> package ships <code>twProps</code> and <code>twVar</code> (since v1.0.10) which convert your static values into CSS variables <strong>while keeping opacity modifiers working</strong> (they use <code>color-mix</code> internally)." },
        { code:
"// web/tailwind/tailwind.config.js (Tailwind v3)\n" +
"const { twProps, mergeTailwindConfig } = require('@hyva-themes/hyva-modules');\n" +
"const colors = require('tailwindcss/colors');\n\n" +
"module.exports = mergeTailwindConfig({\n" +
"  theme: {\n" +
"    extend: {\n" +
"      colors: twProps({\n" +
"        primary: {\n" +
"          lighter: colors.blue['600'],\n" +
"          DEFAULT: colors.blue['700'],\n" +
"          darker:  colors.blue['800'],\n" +
"        },\n" +
"      }),\n" +
"    },\n" +
"  },\n" +
"});",
          lang: "js", caption: "twProps turns every token inside it into a CSS variable" },
        { note: "<code>twProps</code> keeps the original value as the <em>fallback</em>: <code>colors: twProps({ primary: { DEFAULT: colors.blue['700'] }})</code> emits <code>var(--color-primary, #1d4ed8)</code>. The theme works out of the box, yet <code>--color-primary</code> can still be redefined elsewhere. <code>twVar('primary-lighter', colors.blue['600'])</code> does the same for a single value.", kind: "info" },

        { h: "Arbitrary values — reference a variable that isn't a token" },
        { p: "If a variable isn't wired into a utility token, Tailwind's <strong>arbitrary value</strong> syntax lets you reference it inline: <code>text-[var(--alt-color)]</code>. Useful, but use sparingly — overusing arbitrary values bloats the generated CSS; prefer defining the variable as a token and using it globally." },
        { code:
"<div class=\"text-[var(--alt-color)]\">Custom Text Color</div>",
          lang: "html", caption: "Arbitrary value referencing a CSS variable" },

        { h: "Bridging server-side values into styles" },
        { p: "Tailwind can't bake request-time PHP values into class names, but a CSS variable set via an inline <code>style</code> attribute can. This is the canonical way to feed a dynamic value (e.g. a gallery thumbnail size) into a Tailwind layout." },
        { code:
"<div\n" +
"  class=\"grid grid-rows-[auto_var(--thumbs-size)]\"\n" +
"  style=\"--thumbs-size: <?= $smallWidth ?>px;\"\n" +
">\n" +
"  <!-- Gallery Content -->\n" +
"</div>",
          lang: "html", caption: "PHP -> CSS variable -> Tailwind arbitrary value" },
        { note: "Same trick for dynamic class numbers Tailwind can't pre-scan: <code>columns-(--columns-number)</code> with <code>style=\"--columns-number: &lt;?= $n ?&gt;;\"</code> instead of a static <code>columns-&lt;?= $n ?&gt;</code> the compiler can't see.", kind: "tip" }
      ],
      keyPoints: [
        "Map Tailwind colour tokens onto CSS variables (<code>@theme { --color-bg: var(--color-primary-lighter); }</code> in v4) so re-skinning means editing a variable, not a template.",
        "Override the variable in <code>:root</code>, a child theme, or a per-store-view <code>body</code> class — every utility that resolves to that token updates automatically, <strong>no <code>.phtml</code> override needed</strong>.",
        "Tailwind v4 is built on CSS variables (no setup). Tailwind v3 needs <code>twProps</code>/<code>twVar</code> from <code>@hyva-themes/hyva-modules</code> so opacity modifiers keep working; the original value becomes the <code>var()</code> fallback.",
        "Reference a non-token variable with an arbitrary value: <code>text-[var(--alt-color)]</code> — but don't overuse it (CSS bloat); prefer tokens.",
        "Bridge request-time PHP values into Tailwind by setting a CSS variable inline: <code>style=\"--thumbs-size: &lt;?= $w ?&gt;px;\"</code> consumed by <code>grid-rows-[auto_var(--thumbs-size)]</code>."
      ],
      questions: [
        {
          id: "q-5.2-1", type: "single",
          prompt: "What is the primary reason to map Tailwind colour tokens onto CSS variables in a Hyvä theme?",
          options: [
            { id: "A", html: "It lets a child theme or store view re-skin the site by redefining a variable, with no template (<code>.phtml</code>) overrides." },
            { id: "B", html: "It reduces the number of HTTP requests the browser makes." },
            { id: "C", html: "It is the only way to use the <code>bg-primary</code> utility class." },
            { id: "D", html: "CSS variables are required for Tailwind to purge unused classes." }
          ],
          answer: ["A"],
          explain: "CSS variables decouple the value from the markup: change <code>--color-primary</code> and every utility bound to that token updates, so re-skinning needs no template overrides — the documented benefit. It has nothing to do with request count (B). <code>bg-primary</code> works whether or not the token points at a variable (C). Purging is driven by content scanning, not variables (D).",
          cite: "working-with-tailwindcss/css-variables-plus-tailwindcss.html"
        },
        {
          id: "q-5.2-2", type: "single",
          prompt: "In Tailwind v4 (Hyvä 1.4.0+), where and how are the theme's colour CSS variables declared?",
          options: [
            { id: "A", html: "In <code>tailwind-source.css</code> using the <code>@theme</code> directive, e.g. <code>--color-bg: var(--color-primary-lighter);</code>." },
            { id: "B", html: "Only inside <code>tailwind.config.js</code> under <code>theme.colors</code>." },
            { id: "C", html: "In <code>app/etc/hyva-themes.json</code>." },
            { id: "D", html: "Inside each <code>.phtml</code> as inline <code>style</code> attributes." }
          ],
          answer: ["A"],
          explain: "Tailwind v4 is built around CSS variables; the main colour variables are declared in <code>tailwind-source.css</code> with the <code>@theme</code> directive and can refer to other variables. <code>tailwind.config.js</code> theme.colors (B) is the v3 approach. <code>hyva-themes.json</code> (C) configures content paths, not colours. Inline styles (D) are for request-time dynamic values, not the theme palette.",
          cite: "working-with-tailwindcss/css-variables-plus-tailwindcss.html"
        },
        {
          id: "q-5.2-3", type: "multi",
          prompt: "In a Tailwind v3 Hyvä theme, why use <code>twProps</code> / <code>twVar</code> from <code>@hyva-themes/hyva-modules</code> rather than hand-writing <code>colors: { primary: 'var(--color-primary)' }</code>? (Choose two)",
          options: [
            { id: "A", html: "They convert the config's static values into CSS variables while keeping the original value as the <code>var()</code> fallback." },
            { id: "B", html: "They correctly preserve Tailwind's opacity modifiers (e.g. <code>bg-primary/50</code>) regardless of colour syntax." },
            { id: "C", html: "They eliminate the need to run <code>npm run build</code> after a colour change." },
            { id: "D", html: "They are the only way to define more than one colour in a v3 theme." }
          ],
          answer: ["A", "B"],
          explain: "<code>twProps</code>/<code>twVar</code> emit values like <code>var(--color-primary, #1d4ed8)</code> — the static value becomes the fallback (A) — and, by using <code>color-mix</code> internally, they keep opacity modifiers working (B), which a naive <code>var()</code> token breaks. You still rebuild after changes (C). You can define colours without these helpers; they just add the variable + opacity benefits (D).",
          cite: "working-with-tailwindcss/css-variables-plus-tailwindcss.html"
        },
        {
          id: "q-5.2-4", type: "single",
          prompt: "A gallery component must size a grid row from a PHP value computed at request time. Tailwind can't pre-scan a dynamic class name. What is the recommended Hyvä pattern?",
          code: { lang: "html", code: "<!-- $smallWidth is computed server-side -->" },
          options: [
            { id: "A", html: "Set a CSS variable inline from PHP and consume it via an arbitrary value: <code>class=\"grid grid-rows-[auto_var(--thumbs-size)]\" style=\"--thumbs-size: &lt;?= $smallWidth ?&gt;px;\"</code>." },
            { id: "B", html: "Write the value straight into the class: <code>class=\"grid-rows-[auto_&lt;?= $smallWidth ?&gt;px]\"</code> and rebuild." },
            { id: "C", html: "Add every possible pixel value to the Tailwind <code>safelist</code>." },
            { id: "D", html: "Compute the grid in JavaScript after load and skip Tailwind entirely." }
          ],
          answer: ["A"],
          explain: "Tailwind can't see values produced at request time, so you assign them to a CSS variable inline and reference that variable from the class — the documented bridge between server-side logic and Tailwind. Inlining the PHP into the class name (B) produces a string the compiler can't resolve into real CSS. Safelisting every pixel value (C) is impractical and bloats CSS. Bypassing Tailwind (D) throws away the utility approach unnecessarily.",
          cite: "working-with-tailwindcss/css-variables-plus-tailwindcss.html"
        }
      ]
    },

    /* ===================================================== 5.3 ============ */
    {
      id: "5.3",
      title: "Use custom fonts with the lowest possible impact on performance metrics",
      examNote: "Local font files vs CDNs. Required steps to use a custom font in Hyvä. Using size-adjust and ascent-override to avoid preloading.",
      lesson: [
        { p: "Adding a font in Hyvä is always the same three steps — <strong>load the file, register it with <code>@font-face</code>, then use it</strong> — but doing it carelessly hurts Core Web Vitals. The exam focuses on two performance decisions: <strong>local files vs a CDN</strong>, and <strong>fallback metric-overrides instead of preloading</strong>." },

        { h: "Local font files vs a CDN (Google Fonts)" },
        { p: "Loading fonts straight from Google's servers adds a <strong>third-party connection</strong> (extra DNS + preconnect handshakes) and — critically — is <strong>not GDPR-compliant by default</strong>; German sites have been fined for it. <strong>Self-host the files</strong> instead: full control, no third-party connection, no privacy problem. Use Google Webfonts Helper to download the <code>woff2</code> files and the matching CSS." },
        { note: "For a European audience, self-hosting isn't just faster — it's a legal requirement. Treat \"load from Google Fonts CDN\" as the wrong answer whenever GDPR/EU is in scope.", kind: "exam" },

        { h: "Step 1 — place the font files" },
        { p: "Drop the files in <code>web/fonts/</code> inside your theme. Stick to <strong><code>woff2</code></strong> only — browser support is universal and the legacy formats (<code>.ttf</code>, <code>.otf</code>, <code>.eot</code>) are no longer needed." },
        { code:
"web/\n" +
"└── fonts/\n" +
"    ├── roboto-regular.woff2\n" +
"    └── roboto-bold.woff2",
          lang: "bash", caption: "Self-hosted font files in the theme" },

        { h: "Step 2 — register with @font-face (one block per weight/style)" },
        { p: "Add the declarations to a CSS file in the theme, e.g. <code>web/tailwind/theme/typography.css</code>. Paths are relative to the generated CSS in <code>web/css/</code>, so <code>../fonts/</code> resolves to <code>web/fonts/</code>. Use <code>font-display: swap</code> so text renders immediately in a fallback and swaps when the font arrives." },
        { code:
"/* web/tailwind/theme/typography.css */\n" +
"@font-face {\n" +
"    font-family: 'Roboto';\n" +
"    font-style: normal;\n" +
"    font-weight: 400;\n" +
"    font-display: swap;\n" +
"    src: url('../fonts/roboto-regular.woff2') format('woff2');\n" +
"}\n" +
"@font-face {\n" +
"    font-family: 'Roboto';\n" +
"    font-style: normal;\n" +
"    font-weight: 700;\n" +
"    font-display: swap;\n" +
"    src: url('../fonts/roboto-bold.woff2') format('woff2');\n" +
"}",
          lang: "css", caption: "@font-face only registers the font — the browser fetches it on first use" },
        { note: "<code>@font-face</code> does <strong>not</strong> load the file; it only registers it. The browser fetches the <code>woff2</code> only when the font is actually used in a <code>font-family</code> declaration.", kind: "info" },

        { h: "Step 3 — use it (plain CSS or a Tailwind utility)" },
        { p: "Apply it with a normal <code>font-family</code> rule, or register it in the Tailwind config so a utility class generates it. In <strong>v4</strong> use the <code>--font-*</code> namespace inside <code>@theme</code>; in <strong>v3</strong> use <code>theme.extend.fontFamily</code>." },
        { code:
"/* Plain CSS */\n" +
"body { font-family: 'Roboto', sans-serif; }\n\n" +
"/* Tailwind v4: override font-sans, or add a font-brand utility */\n" +
"@theme {\n" +
"    --font-sans:  'Roboto', ui-sans-serif, system-ui, sans-serif;\n" +
"    --font-brand: 'Roboto', ui-sans-serif, system-ui, sans-serif; /* -> font-brand */\n" +
"}",
          lang: "css", caption: "Use the font directly or expose it as a Tailwind utility" },

        { h: "font-display: swap (and the alternatives)" },
        { table: { head: ["Value", "Behaviour"], rows: [
          ["<code>swap</code>", "Show fallback instantly, swap when font loads — recommended for most cases"],
          ["<code>optional</code>", "Use the font only if it loads very quickly, otherwise keep the fallback"],
          ["<code>block</code>", "Hide text briefly while the font loads — avoid unless you have a good reason"],
          ["<code>fallback</code>", "Short block period, then swap — a middle ground"]
        ] } },

        { h: "Preloading vs metric-overrides — the headline exam point" },
        { p: "Preloading a font <em>sounds</em> like a win, but it <strong>blocks the first render and hurts LCP</strong> — especially for above-the-fold fonts, where it can make things worse, not better. The better approach is to make an accurate <strong>fallback</strong> font whose metrics match the web font, so swapping it in causes <strong>no layout shift (CLS)</strong> — which in turn removes the reason to preload at all." },
        { p: "You do this with the metric-override descriptors on a fallback <code>@font-face</code>: <code>size-adjust</code>, <code>ascent-override</code>, <code>descent-override</code> and <code>line-gap-override</code>. They scale and re-shape a local system font so it occupies the same space as the web font; when <code>swap</code> fires, nothing reflows." },
        { code:
"/* The real web font (self-hosted, swap) */\n" +
"@font-face {\n" +
"    font-family: 'Roboto';\n" +
"    font-style: normal; font-weight: 400; font-display: swap;\n" +
"    src: url('../fonts/roboto-regular.woff2') format('woff2');\n" +
"}\n\n" +
"/* A metric-matched fallback so the swap causes NO layout shift */\n" +
"@font-face {\n" +
"    font-family: 'Roboto Fallback';\n" +
"    src: local('Arial');\n" +
"    size-adjust: 100.06%;\n" +
"    ascent-override: 92.5%;\n" +
"    descent-override: 24.3%;\n" +
"    line-gap-override: 0%;\n" +
"}\n\n" +
"/* Fallback metrics match -> safe to NOT preload */\n" +
"body { font-family: 'Roboto', 'Roboto Fallback', sans-serif; }",
          lang: "css", caption: "size-adjust / ascent-override make the fallback match — no preload needed" },
        { note: "Exam scope literally says \"Using <code>size-adjust</code> and <code>ascent-override</code> to avoid preloading.\" The chain: matched fallback metrics → no CLS on swap → no need to block render by preloading → better LCP. Some tools compute these override values automatically for Google Fonts.", kind: "exam" },
        { p: "If you have <em>tested</em> and decided preloading really is right, Hyvä supports it via <code>&lt;font src=\"fonts/roboto.woff2\"/&gt;</code> in <code>Magento_Theme/layout/default_head_blocks.xml</code> — but treat it as the exception, not the default." },
        { code:
"<!-- Magento_Theme/layout/default_head_blocks.xml -->\n" +
"<!-- Only if you've measured that preloading helps here -->\n" +
"<font src=\"fonts/roboto.woff2\"/>",
          lang: "xml", caption: "Preload a font (use sparingly — it blocks first render)" }
      ],
      keyPoints: [
        "Three steps to add a font in Hyvä: (1) place <code>woff2</code> in <code>web/fonts/</code>, (2) register each weight/style with <code>@font-face</code> (use <code>font-display: swap</code>), (3) use it via <code>font-family</code> or a Tailwind <code>--font-*</code> / <code>fontFamily</code> entry.",
        "Self-host over CDN: a Google Fonts CDN adds a third-party connection and is <strong>not GDPR-compliant</strong> by default (EU fines). Download files via Google Webfonts Helper and serve them yourself.",
        "<code>@font-face</code> only <em>registers</em> a font; the browser fetches the file only when it's actually used. Stick to <code>woff2</code>.",
        "Preloading blocks first render and hurts <strong>LCP</strong> — avoid it as a default. Instead set a metric-matched fallback with <code>size-adjust</code>, <code>ascent-override</code>, <code>descent-override</code>, <code>line-gap-override</code> so the swap causes no <strong>CLS</strong>, removing the need to preload.",
        "Preload only after measuring, via <code>&lt;font src=\"fonts/roboto.woff2\"/&gt;</code> in <code>default_head_blocks.xml</code>."
      ],
      questions: [
        {
          id: "q-5.3-1", type: "single",
          prompt: "For a store serving a European audience, why does Hyvä recommend self-hosting font files instead of loading them from the Google Fonts CDN?",
          options: [
            { id: "A", html: "Loading directly from Google's servers is not GDPR-compliant by default (EU sites have been fined) and adds a third-party connection; self-hosting avoids both." },
            { id: "B", html: "Google Fonts only serves <code>.ttf</code>, which Hyvä can't use." },
            { id: "C", html: "Self-hosted fonts don't need a <code>@font-face</code> declaration." },
            { id: "D", html: "The CDN version can't use <code>font-display: swap</code>." }
          ],
          answer: ["A"],
          explain: "The documented reasons are GDPR compliance and removing a third-party connection — self-hosting (e.g. files from Google Webfonts Helper) fixes both. Google Fonts can serve woff2 (B). Self-hosted fonts still need <code>@font-face</code> (C). The CDN CSS can include <code>display=swap</code> (D).",
          cite: "building-your-theme/custom-fonts.html"
        },
        {
          id: "q-5.3-2", type: "single",
          prompt: "The exam scope says to use <code>size-adjust</code> and <code>ascent-override</code> \"to avoid preloading\". What problem do these descriptors solve, and how does that remove the need to preload?",
          options: [
            { id: "A", html: "They compress the woff2 file so it downloads fast enough that preloading is unnecessary." },
            { id: "B", html: "They make a fallback font's metrics match the web font, so swapping it in causes no layout shift (CLS) — which removes the reason to block render by preloading and protects LCP." },
            { id: "C", html: "They tell the browser to cache the font forever, so it's only fetched once." },
            { id: "D", html: "They are required arguments of the <code>&lt;font&gt;</code> preload tag." }
          ],
          answer: ["B"],
          explain: "<code>size-adjust</code>/<code>ascent-override</code> (and <code>descent-override</code>/<code>line-gap-override</code>) reshape a fallback font to occupy the same space as the web font, so the swap produces no CLS. With layout shift eliminated, you no longer need to preload (which blocks first render and hurts LCP). They don't compress files (A) or control caching (C), and they belong on a fallback <code>@font-face</code>, not the preload tag (D).",
          cite: "building-your-theme/custom-fonts.html"
        },
        {
          id: "q-5.3-3", type: "multi",
          prompt: "Which statements about preloading custom fonts in Hyvä are correct? (Choose two)",
          options: [
            { id: "A", html: "Preloading blocks the first render and can hurt LCP, especially for above-the-fold fonts." },
            { id: "B", html: "Preloading should be the default for every custom font to guarantee fast text." },
            { id: "C", html: "If you've measured that it helps, you preload with <code>&lt;font src=\"fonts/roboto.woff2\"/&gt;</code> in <code>default_head_blocks.xml</code>." },
            { id: "D", html: "Preloading automatically prevents layout shift, replacing the need for fallback metric-overrides." }
          ],
          answer: ["A", "C"],
          explain: "Preloading blocks first render and can worsen LCP (A), so it's an exception you reach for only after testing — and then via the <code>&lt;font&gt;</code> tag in <code>default_head_blocks.xml</code> (C). It is not the default (B), and it does not prevent layout shift — that's what the fallback <code>size-adjust</code>/<code>ascent-override</code> approach is for (D).",
          cite: "building-your-theme/custom-fonts.html"
        },
        {
          id: "q-5.3-4", type: "single",
          prompt: "What is the correct role of an <code>@font-face</code> rule, and which file format should you use in a modern Hyvä theme?",
          options: [
            { id: "A", html: "<code>@font-face</code> only registers the font; the browser fetches the file only when the font is actually used. Use <code>woff2</code> only." },
            { id: "B", html: "<code>@font-face</code> immediately downloads every declared font on page load. Provide <code>.ttf</code>, <code>.otf</code> and <code>.eot</code> for compatibility." },
            { id: "C", html: "<code>@font-face</code> must live in <code>default_head_blocks.xml</code>, not CSS. Use <code>.woff</code>." },
            { id: "D", html: "<code>@font-face</code> applies the font to <code>body</code> automatically. Use <code>.eot</code> for IE support." }
          ],
          answer: ["A"],
          explain: "<code>@font-face</code> registers a font; the actual fetch is deferred until the font is used in a <code>font-family</code> declaration. Modern browser support makes <code>woff2</code> the only format you need — the legacy formats are unnecessary (B, D). It's declared in a CSS file such as <code>typography.css</code>, not in layout XML (C), and it does not auto-apply to <code>body</code> (D).",
          cite: "building-your-theme/custom-fonts.html"
        }
      ]
    }
  ]
});
