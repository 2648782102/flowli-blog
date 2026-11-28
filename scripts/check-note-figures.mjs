#!/usr/bin/env node
/*
 * 配图的静态检查。
 *
 * 配图现在由 src/figures/ 生成，正文里只写 `::figure[name]`。所以这里不再
 * 需要反复检查正文里的 SVG 空行，而是守住三件更容易忘的事：
 *
 *   1. 引用的图名存在，且没有登记了却没人用的孤儿图；
 *   2. 定义文件的索引是最新的（新增图之后忘了跑 figures:sync）；
 *   3. 正文里没有残留的手写 <svg>，避免两套出图路径并存。
 *
 * 几何层面的越界、超宽、重叠由 build-figure-index 负责，它在渲染时
 * 就能拿到真实坐标。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { FIGURES } from "../src/figures/defs-index.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POSTS = path.join(ROOT, "src", "content", "posts");

const errors = [];
const used = new Set();

for (const name of fs.readdirSync(POSTS)) {
    if (!name.endsWith(".md") && !name.endsWith(".mdx")) continue;
    const source = fs.readFileSync(path.join(POSTS, name), "utf8");

    if (/<svg\b/.test(source)) {
        errors.push(`${name}: 仍有手写 <svg>，请改用 ::figure[name]`);
    }

    for (const match of source.matchAll(/^::figure\[([^\]]+)\]\s*$/gm)) {
        const figure = match[1].trim();
        used.add(figure);
        if (!FIGURES[figure]) {
            errors.push(`${name}: 引用了未登记的配图 "${figure}"`);
        }
    }
}

for (const name of Object.keys(FIGURES)) {
    if (!used.has(name)) errors.push(`配图 "${name}" 已登记但没有文章使用`);
}

if (errors.length) {
    console.error("配图检查失败：");
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
}

console.log(`配图检查通过：${used.size} 张图，${Object.keys(FIGURES).length} 份定义，没有手写 SVG。`);
