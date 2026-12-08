# 完整性审计 2026-12-09

目标：还三类欠账——功能深度、UI 一致性、交互/动画。每条落到文件与元素，标优先级。
P0=死功能/明显不一致，P1=体验缺口，P2=打磨。

## 死功能 / 缺失功能

| # | 位置 | 问题 | 优先级 |
| --- | --- | --- | --- |
| F1 | `src/components/sidebar/toc.ts:172`、`src/styles/foundation/editorial-paper.css:251` | 返回顶部：JS 监听 `#back-to-top-btn`、CSS 有 `.back-to-top-wrapper`，但**没有任何组件渲染该按钮**，功能完全死掉 | P0 |
| F2 | `src/components/archivePanel.svelte` | 归档无关键词搜索、无「无结果」态；筛选只靠 URL query，页面上没有可点的筛选入口/清除按钮 | P1 |
| F3 | `src/pages/tools.astro` | 筛选只有类型透镜，无关键词搜索、无「无结果」态 | P1 |
| F4 | `src/pages/skills.astro:127`、`src/pages/projects.astro:112` | 分类为空直接 `return null`，整页无空状态；无筛选/排序 | P1 |
| F5 | `src/pages/timeline.astro` | 无类型筛选、无空状态 | P1 |
| F6 | `src/pages/albums/[id]/index.astro` | 详情无键盘左右切换/计数提示（lightbox 由 fancybox 提供，需确认） | P2 |
| F7 | `src/components/comment.astro` | 评论 `enable:false`，无加载/失败态骨架（启用后才暴露） | P2 |

## UI 一致性

| # | 位置 | 问题 | 优先级 |
| --- | --- | --- | --- |
| U1 | `src/pages/archive.astro`、`about.astro`、`albums.astro` 等 header | 标题/描述用裸 `text-neutral-900 dark:text-neutral-100`、`text-neutral-600`，不走 `--ink/--ink-soft` token，深色对比与字阶不统一 | P0 |
| U2 | `src/pages/albums.astro` `<style>`、`src/pages/diary.astro` `<style>`、`src/pages/404.astro` `<style>` | 页内私有 `transition-all duration-300`、`fadeInUp .3s ease-out`、硬编码 `rgb(30 61 96)`、`border-radius:8px`，绕过 token 与六层 CSS | P0 |
| U3 | `src/components/pagination.astro` | 当前页 `bg-(--primary) text-white dark:text-black/70`、省略号用 icon、禁用态仅 `.disabled` 类无 `aria-disabled`；圆角 `rounded-lg` 与控件 `--r-md` 不齐 | P1 |
| U4 | `src/pages/diary.astro` `.moments-header` | 硬编码深蓝底 `rgb(30 61 96)` 在深色主题下与纸面冲突 | P0 |
| U5 | 各页 header 间距 | `mb-8`/`mb-3`/`py-6`/`px-9` 散落，无统一页头节奏 | P1 |

## 交互 / 动画

| # | 位置 | 问题 | 优先级 |
| --- | --- | --- | --- |
| A1 | `src/components/ui/ReadingProgress.svelte:58` | `transition: width 90ms linear` 不走 motion token | P1 |
| A2 | `src/pages/albums.astro`、`diary.astro`、`404.astro` `<style>` | 进场动画各写一套 `fadeInUp`，无统一 stagger/位移 token，且未受 reduced-motion 保护 | P0 |
| A3 | 列表页（archive/tools/projects/skills/timeline/albums/diary） | 无统一列表进场；hover 位移幅度各页不一 | P1 |
| A4 | `src/styles/motion/motion.css` | 只有 sheet-catch/settle/relight，缺「列表进场」「浮控件显隐」token 与 keyframes | P1 |
| A5 | 返回顶部（见 F1） | 显隐无过渡 token | P0 |

## 分批计划

1. **B1 设计 token 与控件统一**：U1/U2/U4 页头与页内私有样式收敛；pagination U3；motion 层补 list-enter / float-control token（A4）。
2. **B2 死功能与列表体验**：F1 返回顶部渲染+接线；F2/F3 搜索与无结果态；F4/F5 空状态。
3. **B3 动效收口**：A1/A2/A3 统一引用 motion token，reduced-motion 全覆盖。
4. **B4 次级页打磨**：F6/F7、U5 页头节奏。

每批跑 `type-check && check && css:check && figures:check && build`，动样式加 `visual:check`；基线仅在确认有意变更时更新。
