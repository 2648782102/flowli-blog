#!/usr/bin/env node
/*
 * Guards the inline diagrams in post front matter bodies.
 *
 * Why this exists: CommonMark ends an HTML block at the first blank line. A
 * blank line inside an inline `<svg>` therefore closes the block, and every
 * following line is parsed as Markdown — which renders the remaining SVG
 * source as a fenced code sample directly under a half-drawn figure. The page
 * still builds, `astro check` still passes, and it only shows up when you
 * look at the article.
 *
 * Cleaned twice by hand already. This makes it mechanical.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POSTS = path.join(ROOT, "src", "content", "posts");

const errors = [];

for (const name of fs.readdirSync(POSTS)) {
    if (!name.endsWith(".md")) continue;
    const file = path.join(POSTS, name);
    const source = fs.readFileSync(file, "utf8");
    if (!source.includes("<svg")) continue;

    const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

    /* A blank line inside the block splits it. */
    const svgs = [...body.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((match) => match[0]);
    const opened = (body.match(/<svg\b/g) ?? []).length;
    if (svgs.length !== opened) {
        errors.push(`${name}: an <svg> element is not closed`);
    }
    for (const svg of svgs) {
        if (/\n[ \t]*\n/.test(svg)) {
            errors.push(`${name}: blank line inside <svg> — Markdown will close the block and print the rest as code`);
        }
    }

    /* Every figure needs an accessible name and a caption. */
    const figures = body.match(/<figure class="note-figure"[\s\S]*?<\/figure>/g) ?? [];
    for (const figure of figures) {
        if (!/<svg[^>]*role="img"/.test(figure)) errors.push(`${name}: diagram is missing role="img"`);
        if (!/<svg[^>]*aria-label="[^"]+"/.test(figure)) errors.push(`${name}: diagram is missing aria-label`);
        if (!/<figcaption>/.test(figure)) errors.push(`${name}: diagram is missing a caption`);
    }
}

if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
}

console.log("Note figures OK: no blank lines inside <svg>, all captioned.");
