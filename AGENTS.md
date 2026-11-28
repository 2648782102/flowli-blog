# 仓库约定

## 验证

改完代码至少跑一遍：

```sh
pnpm type-check && pnpm check && pnpm css:check && pnpm figures:check && pnpm build
```

动到样式、材质、配图外观时，再加 `pnpm visual:check`。基线只有在确认差异
是有意为之（内容或设计变更）时才更新，不要用它掩盖回归。

## 笔记配图

文章里不要写裸 `<svg>`。用 `::figure[名字]` 引用 `src/figures/defs/` 下的定义：

```markdown
::figure[mcp-layers]
```

新增图：复制 `src/figures/defs/_template.mjs.disabled`，改名去掉 `.disabled`，
然后 `pnpm figures:sync`。绘制 API、检查项和常见坑见 `docs/note-figures.md`。

配图越界、标签超宽、文字重叠都会让构建失败并指出具体文字 —— 这是故意的，
不要为了通过检查去缩小字号或挪坐标，先想清楚这张图要不要放这么多字。

## 样式

CSS 必须落在 `src/styles/` 的六个层目录里，并登记到
`src/layouts/base.astro` 的 import 清单。顺序契约见 `docs/css-architecture.md`。

## 正文

文章放在 `src/content/posts/`，文件名以日期开头（`YYYY-MM-DD-名字.md`），
`published` 必须与文件名日期一致。同一天的多篇文章用字母序作为稳定次级排序。

## 缓存

`.astro/` 缓存键是正文文件，不是插件代码。只改插件或 `src/figures/` 时，
可能需要把 `.astro/` 移走再构建才能看到效果。
