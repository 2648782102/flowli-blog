# 笔记配图

配图不再是文章里的手写 SVG，而是 `src/figures/defs/` 下的一份定义。正文只
写一行引用：

```markdown
::figure[mcp-layers]
```

构建时由 `src/plugins/remark-figure.mjs` 换成完整的 figure 块。这样做的原因
是手写 SVG 反复出同一类错：`<svg>` 里多一个空行，CommonMark 就提前闭合
HTML 块，后半段源码被当成代码块印在正文里；文字要手算 y 才居中；箭头容易
画出两个头或插进框线里。这些都不属于"写文章时要操心的事"。

## 新增一张图

1. 复制 `src/figures/defs/_template.mjs.disabled` 为 `src/figures/defs/<名字>.mjs`；
2. 导出 `alt`、`caption`、`view`、`draw`；
3. 在文章里写 `::figure[<名字>]`；
4. 运行 `pnpm figures:sync` 生成索引；
5. `pnpm dev` 看一眼，`pnpm figures:check` 确认没有孤儿定义。

`pnpm build` 会自动先跑一次 `figures:sync`，所以忘了第 4 步也不会构建出
一张缺失的图。

## 绘制 API

坐标是 720 宽的画布单位，和稿纸一致。所有函数都会登记几何，供检查使用。

| 调用 | 用途 |
| --- | --- |
| `kit.box({ x, y, w, h, label, lines, tone })` | 带文字的框，文字自动居中 |
| `kit.rect({ x, y, w, h, tone, dashed })` | 不带文字的框 |
| `kit.text({ x, y, text, tone, anchor })` | 单行文字，`tone` 取 `fs` / `fm` / `acc` |
| `kit.arrow({ from, to })` | 直线箭头，单头，尖端自动留 4pt 间隙 |
| `kit.arrowPath({ points })` | 直角折线箭头，只给终点一个头 |
| `kit.line({ from, to, dashed })` | 直线段 |
| `kit.path({ d })` | 任意路径，曲线用这个 |
| `kit.bars({ x0, baseline, values, width })` | 柱状图，返回每根柱子的范围 |
| `kit.chain({ x0, y, steps })` | 等宽步骤块 + 箭头，返回每块几何 |
| `kit.circle(...)` / `kit.cross(...)` | 锚点、失败标记 |

不要写颜色。只有 `tone: "accent"` 一档强调，其余继承 `--ink-soft`，明暗
主题各自解析。

## 检查

`pnpm figures:sync`（也就是 `build` 里的第一步）渲染每张图并核对：

- 文字是否超出所在框的宽度；
- 元素是否超出画布；
- 文字之间是否重叠；
- 是否缺少 `alt` 或 `caption`。

任何一条不通过，构建直接失败，并指出是哪张图的哪段文字。

`pnpm figures:check` 另外守住：引用的图名存在、没有登记了却没人用的孤儿
图、正文里没有残留手写 `<svg>`。

## 与字数统计的关系

`remark-figure` 排在 `remark-reading-time` 之前：图注（`figcaption`）算正文，
图内标签不算。这也是为什么图内的坐标和标签不会把"沙箱是什么"这种一句话
文章算成 353 字。

## 样式

`src/styles/components/skeuo-read.css` 里的 `.note-figure` 系列规则负责外观和
小屏横向滚动。`kit.mjs` 里的字号常量必须与那里的 `.note-figure text` 保持
一致，否则宽度估算会偏，越界检查会失效。

## 一个容易踩的坑

Astro 会把每篇 markdown 的编译结果缓存在 `.astro/`，缓存键是正文文件。
如果只改了插件或 `src/figures/` 里的代码，正文文件没有变动，`pnpm build`
可能继续输出旧结果 —— 表现为页面上还留着 `::figure[...]` 的旧渲染。

遇到这种情况，把 `.astro/` 移走再构建即可（`mv .astro /tmp/astro-cache-$(date +%s)`）。
全新克隆或 CI 上没有这个问题。
