#!/usr/bin/env node
/*
 * 生成 src/figures/defs-index.mjs，并顺带校验每张图。
 *
 * 为什么需要这一步：remark 插件在 Vite 的 SSR 里运行，动态 import
 * （`await import(path.join(...))`）无法被静态分析，构建时模块运行器会
 * 提前关闭。静态索引既绕开这个问题，也让"有哪些图"变成可见的清单。
 *
 * 校验内容：
 *   - 定义导出了 alt / caption / view / draw
 *   - 绘制时没有越界、标签超宽、文字重叠
 *
 * 用法：
 *   node scripts/build-figure-index.mjs          # 生成 + 校验
 *   node scripts/build-figure-index.mjs --check  # 只校验，索引过期则失败
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { renderFigure } from "../src/figures/kit.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFS = path.join(ROOT, "src", "figures", "defs");
const INDEX = path.join(ROOT, "src", "figures", "defs-index.mjs");
const checkOnly = process.argv.includes("--check");

const names = fs
    .readdirSync(DEFS)
    .filter((name) => name.endsWith(".mjs"))
    .map((name) => name.slice(0, -".mjs".length))
    .sort();

const problems = [];

for (const name of names) {
    const definition = await import(path.join(DEFS, `${name}.mjs`));
    for (const key of ["alt", "caption", "view", "draw"]) {
        if (!definition[key]) problems.push(`${name}：缺少导出 ${key}`);
    }
    if (!Array.isArray(definition.view) || definition.view.length !== 2) {
        problems.push(`${name}：view 必须是 [宽, 高]`);
        continue;
    }
    if (!problems.some((problem) => problem.startsWith(`${name}：`))) {
        const { issues } = renderFigure(definition, { id: name });
        for (const issue of issues) problems.push(`${name}：${issue}`);
    }
}

const imports = names
    .map((name) => `import * as ${name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())} from "./defs/${name}.mjs";`)
    .join("\n");
const entries = names
    .map((name) => `    "${name}": ${name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())},`)
    .join("\n");

const source = `/*
 * 由 scripts/build-figure-index.mjs 生成，不要手改。
 * 新增配图：在 src/figures/defs/ 下加文件，然后运行 pnpm figures:sync。
 */
${imports}

export const FIGURES = {
${entries}
};
`;

if (problems.length) {
    console.error("配图定义有问题：");
    for (const problem of problems) console.error(`- ${problem}`);
    process.exit(1);
}

const current = fs.existsSync(INDEX) ? fs.readFileSync(INDEX, "utf8") : "";
if (checkOnly) {
    if (current !== source) {
        console.error("src/figures/defs-index.mjs 已过期，请运行 pnpm figures:sync");
        process.exit(1);
    }
    console.log(`配图索引已同步：${names.length} 张`);
} else {
    if (current !== source) fs.writeFileSync(INDEX, source);
    console.log(`配图索引已生成：${names.length} 张（${names.join(", ")}）`);
}
