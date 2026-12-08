import { defineConfig } from "astro/config";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import svelte, { vitePreprocess } from "@astrojs/svelte";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import swup from "@swup/astro";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import rehypeKatex from "rehype-katex";
import rehypeComponents from "rehype-components";
import rehypeCallouts from "rehype-callouts";
import remarkDirective from "remark-directive";
import remarkMath from "remark-math";
import remarkSectionize from "remark-sectionize";

import { siteConfig } from "./src/config.ts";
import { pluginCollapseButton } from "./src/plugins/expressive-code/collapse-button.ts";
import { pluginCopyButton } from "./src/plugins/expressive-code/copy-button.ts";
import { pluginLanguageBadge } from "./src/plugins/expressive-code/language-badge.ts";
import { GithubCardComponent } from "./src/plugins/rehype-component-github-card.mjs";
import { MusicCardComponent } from "./src/plugins/rehype-component-music-card.mjs";
import { rehypeAdmonitions } from "./src/plugins/rehype-admonitions.mjs";
import { rehypeMermaid } from "./src/plugins/rehype-mermaid.mjs";
import { rehypeLazyLoadMedia } from "./src/plugins/rehype-lazy-load-media.mjs";
import { parseDirectiveNode } from "./src/plugins/remark-directive-rehype.js";
import { remarkExcerpt } from "./src/plugins/remark-excerpt.js";
import { remarkMermaid } from "./src/plugins/remark-mermaid.js";
import { remarkReadingTime } from "./src/plugins/remark-reading-time.mjs";
import { remarkFigure } from "./src/plugins/remark-figure.mjs";

// Ref: https://astro.build/config
export default defineConfig({
    site: siteConfig.siteURL,
    base: "/flowli-blog",
    trailingSlash: "always",
    devToolbar: { enabled: false },
    integrations: [
        swup({
            theme: false,
            animationClass: "transition-swup-", // see https://swup.js.org/options/#animationselector
            containers: ["#swup-container"],
            cache: true,
            preload: { hover: true, visible: true },
            accessibility: true,
            updateHead: true,
            updateBodyClass: false,
            globalInstance: true,
            loadOnIdle: false,
            // Scroll related configuration optimization
            smoothScrolling: false, // Disable smooth scrolling to improve performance and avoid conflicts with anchor navigation
            resolveUrl: (url) => url,
            animateHistoryBrowsing: false,
            skipPopStateHandling: (event) => {
                // Skip anchor link handling, let the browser handle it natively
                return event.state && event.state.url && event.state.url.includes("#");
            },
        }),
        icon({
            iconDir: "public/favicon",
            include: {
                "fa6-brands": ["*"],
                "fa6-regular": ["*"],
                "fa6-solid": ["*"],
                mdi: ["*"],
            },
        }),
        expressiveCode({
            themes: ["github-light", "github-dark"],
            themeCSSSelector: (theme) => `[data-theme="${theme}"]`,
            plugins: [
                pluginCollapsibleSections(),
                pluginLineNumbers(),
                pluginCollapseButton(),
                pluginCopyButton(),
                pluginLanguageBadge(),
            ],
            defaultProps: {
                wrap: true,
                overridesByLang: {
                    shellsession: {
                        showLineNumbers: false,
                    },
                },
            },
            styleOverrides: {
                codeBackground: "var(--codeblock-bg)",
                borderRadius: "0.75rem",
                borderColor: "none",
                codeFontSize: "0.875rem",
                codeFontFamily:
                    "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
                codeLineHeight: "1.5rem",
                frames: {
                    editorBackground: "var(--codeblock-bg)",
                    terminalBackground: "var(--codeblock-bg)",
                    terminalTitlebarBackground: "var(--codeblock-bg)",
                    editorTabBarBackground: "var(--codeblock-bg)",
                    editorActiveTabBackground: "none",
                    editorActiveTabIndicatorBottomColor: "var(--primary)",
                    editorActiveTabIndicatorTopColor: "none",
                    editorTabBarBorderBottomColor: "var(--codeblock-bg)",
                    terminalTitlebarBorderBottomColor: "none",
                    copyButtonBackground: "var(--btn-regular-bg)",
                    copyButtonBackgroundHover: "var(--btn-regular-bg-hover)",
                    copyButtonBackgroundActive: "var(--btn-regular-bg-active)",
                    copyButtonForeground: "var(--btn-content)",
                },
                textMarkers: {
                    delHue: 0,
                    insHue: 180,
                    markHue: 250,
                },
            },
            frames: {
                showCopyToClipboardButton: false,
            },
        }),
        mdx(),
        sitemap(),
        /*
         * React is here for Liquid Glass: its components are React 19 islands
         * that draw themselves in a shared WebGL2 canvas. Everything else on
         * the site stays Astro/Svelte.
         */
        react(),
        svelte({
            preprocess: vitePreprocess(),
        }),
    ],
    markdown: {
        remarkPlugins: [
            remarkMath,
            remarkDirective,
            /* 必须排在 remarkDirective 之后：那时 `::figure[name]` 才是
               leafDirective 节点。又要排在字数统计之前，图注要计入阅读时间，
               但图内标签不该被算成正文。 */
            remarkFigure,
            remarkReadingTime,
            remarkExcerpt,
            remarkSectionize,
            parseDirectiveNode,
            remarkMermaid,
        ],
        rehypePlugins: [
            [
                rehypeAutolinkHeadings,
                {
                    behavior: "append",
                    properties: {
                        className: ["anchor"],
                    },
                    content: {
                        type: "element",
                        tagName: "span",
                        properties: {
                            className: ["anchor-icon"],
                            "data-pagefind-ignore": true,
                        },
                        children: [
                            {
                                type: "text",
                                value: "#",
                            },
                        ],
                    },
                },
            ],
            rehypeSlug,
            rehypeKatex,
            [
                rehypeComponents,
                {
                    components: {
                        github: GithubCardComponent,
                        music: MusicCardComponent,
                    },
                },
            ],
            [
                rehypeCallouts,
                {
                    theme: "github",
                    showIndicator: false,
                    tags: {
                        nonCollapsibleContainerTagName: "blockquote",
                    },
                    props: {
                        containerProps: (node, type) => ({ className: ["admonition", `bdm-${type}`] }),
                        titleProps: { className: "bdm-title" },
                        contentProps: { className: "bdm-content" },
                    },
                },
            ],
            rehypeAdmonitions,
            rehypeMermaid,
            rehypeLazyLoadMedia,
        ],
    },
    vite: {
        plugins: [tailwindcss()],
        build: {
            cssCodeSplit: true,
            cssMinify: "esbuild",
            minify: "esbuild",
            esbuildOptions: {
                drop: process.env.NODE_ENV === "production" ? ["console", "debugger"] : [],
            },
            rollupOptions: {
                onwarn(warning, warn) {
                    if (
                        warning.message.includes("is dynamically imported by") &&
                        warning.message.includes("but also statically imported by")
                    ) {
                        return;
                    }
                    warn(warning);
                },
            },
        },
    },
    //build: {
    //    inlineStylesheets: "always",
    //},
});
