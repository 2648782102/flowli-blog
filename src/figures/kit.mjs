/*
 * 笔记配图的绘制工具。
 *
 * 之前的八张图是手写的内联 SVG，反复出过同样的错：
 *
 *   1. `<svg>` 里打了空行，CommonMark 提前闭合 HTML 块，后半段源码被当成
 *      代码块印在页面上。图现在由这里生成，正文里不再有裸 SVG。
 *   2. 文字居中要手算 y；改一个字，框就压不住了。box() 自己排。
 *   3. 手写箭头容易画出两个头，或把尖端插进框线里。
 *   4. 标签出框、标签互相压住，只有截图才看得出来。
 *
 * 所以这里的做法是：所有元素在绘制时登记几何，report 一次性报出越界、
 * 超宽和重叠。坐标是 720 宽画布单位，与稿纸一致；缩放交给 CSS。
 */

/*
 * 字号和字距必须与 skeuo-read.css 里的 .note-figure text 规则一致，
 * 否则宽度估算会偏，超宽检查就失效。改动那边时同步这里。
 */
export const TYPE = {
    fs: { size: 10.5, spacing: 0 },
    fm: { size: 9.5, spacing: 0.12 },
    acc: { size: 10.5, spacing: 0 },
};

/* 粗略字符步进：CJK 全宽，拉丁按类别取平均。只用于越界与重叠判断，
   不追求字体级精确，所以另外留了 6% 的余量在测量结果里。 */
function advance(char) {
    const code = char.codePointAt(0);
    if (code >= 0x2e80) return 1;
    if (char === " ") return 0.3;
    if (/[A-Z]/.test(char)) return 0.66;
    if (/[a-z]/.test(char)) return 0.53;
    if (/[0-9]/.test(char)) return 0.58;
    if (/[·—–→÷×]/.test(char)) return 0.85;
    if (/[.,:;!?'"()[\]{}\/|+-]/.test(char)) return 0.32;
    return 0.56;
}

export function measureText(text, tone = "fs") {
    const type = TYPE[tone] ?? TYPE.fs;
    const chars = [...String(text)];
    if (!chars.length) return 0;
    const base = chars.reduce((sum, char) => sum + advance(char), 0) * type.size;
    const tracking = Math.max(0, chars.length - 1) * type.spacing * type.size;
    return (base + tracking) * 1.06;
}

const round = (value) => Math.round(value * 100) / 100;

const escape = (value) =>
    String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

export function createKit([width, height], { id = "figure" } = {}) {
    /* 箭头 id 由图名决定，而不是递增计数：同一张图在开发服务器里反复渲染
       也拿到同一个 id，截图逐像素比对时不会因为 id 变化而抖动。 */
    const markerId = `fig-arrow-${id}`;
    const shapes = [];
    const labels = [];
    const issues = [];

    const cls = (...names) => {
        const value = names.filter(Boolean).join(" ");
        return value ? ` class="${value}"` : "";
    };

    function guard(label, x0, y0, x1, y1) {
        if (x0 < -0.5 || y0 < -0.5 || x1 > width + 0.5 || y1 > height + 0.5) {
            issues.push(
                `"${label}" 超出画布 (${round(x0)}, ${round(y0)})–(${round(x1)}, ${round(y1)})，画布 ${width}×${height}`,
            );
        }
    }

    /* 唯一的文字入口：登记几何并生成标记。anchor 只影响 x 的基准点。 */
    function label({ x, y, text, tone = "fs", anchor = "start", maxWidth, owner }) {
        const type = TYPE[tone] ?? TYPE.fs;
        const textWidth = measureText(text, tone);
        const left = anchor === "middle" ? x - textWidth / 2 : anchor === "end" ? x - textWidth : x;
        const box = {
            left,
            right: left + textWidth,
            top: y - type.size * 0.78,
            bottom: y + type.size * 0.24,
        };
        if (maxWidth !== undefined && textWidth > maxWidth + 0.5) {
            issues.push(
                `"${text}" 宽 ${round(textWidth)}，超出容器 ${round(maxWidth)}${owner ? `（${owner}）` : ""}`,
            );
        }
        guard(text, box.left, box.top, box.right, box.bottom);
        labels.push({ ...box, text });
        shapes.push(
            `<text${cls(tone)} x="${round(x)}" y="${round(y)}"${
                anchor === "middle" ? ' text-anchor="middle"' : anchor === "end" ? ' text-anchor="end"' : ""
            }>${escape(text)}</text>`,
        );
        return box;
    }

    /* 框内多行文字：垂直居中，逐行检查是否超出框宽。 */
    function boxText({ x, y, w, h, lines, tone, padding }) {
        if (!lines?.length) return;
        const type = TYPE[tone] ?? TYPE.fs;
        const leading = type.size * 1.55;
        const startY = y + h / 2 - ((lines.length - 1) * leading) / 2 + type.size * 0.36;
        for (const [index, line] of lines.entries()) {
            label({
                x: x + w / 2,
                y: startY + index * leading,
                text: line,
                tone,
                anchor: "middle",
                maxWidth: w - padding * 2,
                owner: lines.join(" / "),
            });
        }
    }

    const kit = {
        width,
        height,

        rect({ x, y, w, h, rx = 3, tone, dashed = false }) {
            shapes.push(
                `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${rx}"${cls(
                    tone === "accent" && "accent",
                    dashed && "dashed",
                )}/>`,
            );
            return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, left: x, right: x + w, top: y, bottom: y + h };
        },

        box({ x, y, w, h, rx = 3, tone, dashed = false, label: text, lines, toneLabel = "fs", padding = 9 }) {
            const rect = kit.rect({ x, y, w, h, rx, tone, dashed });
            boxText({ x, y, w, h, lines: lines ?? (text === undefined ? [] : [text]), tone: toneLabel, padding });
            return rect;
        },

        text: label,

        line({ from, to, dashed = false, tone }) {
            shapes.push(
                `<path d="M${round(from[0])} ${round(from[1])} L ${round(to[0])} ${round(
                    to[1],
                )}"${cls(tone === "accent" && "accent", dashed && "dashed")}/>`,
            );
        },

        /* 折线/曲线都走这里。points 为 [x, y] 序列，直角折线用 arrowPath。 */
        path({ d, dashed = false, tone }) {
            shapes.push(`<path d="${d}"${cls(tone === "accent" && "accent", dashed && "dashed")}/>`);
        },

        arrow({ from, to, dashed = false, tone, gap = 4 }) {
            const dx = to[0] - from[0];
            const dy = to[1] - from[1];
            const length = Math.hypot(dx, dy);
            if (length < 1) {
                issues.push(`箭头长度为零：${JSON.stringify(from)} → ${JSON.stringify(to)}`);
                return;
            }
            const endX = to[0] - (dx / length) * gap;
            const endY = to[1] - (dy / length) * gap;
            shapes.push(
                `<path d="M${round(from[0])} ${round(from[1])} L ${round(endX)} ${round(
                    endY,
                )}" marker-end="url(#${markerId})"${cls(tone === "accent" && "accent", dashed && "dashed")}/>`,
            );
        },

        /* 直角折线箭头，只给终点一个头。 */
        arrowPath({ points, dashed = false, tone, gap = 4 }) {
            if (points.length < 2) {
                issues.push("arrowPath 至少需要两个点");
                return;
            }
            const last = points[points.length - 1];
            const prev = points[points.length - 2];
            const length = Math.hypot(last[0] - prev[0], last[1] - prev[1]) || 1;
            const endX = last[0] - ((last[0] - prev[0]) / length) * gap;
            const endY = last[1] - ((last[1] - prev[1]) / length) * gap;
            const d = points
                .slice(0, -1)
                .map(([x, y], index) => `${index === 0 ? "M" : "L"}${round(x)} ${round(y)}`)
                .concat(`L ${round(endX)} ${round(endY)}`)
                .join(" ");
            shapes.push(
                `<path d="${d}" marker-end="url(#${markerId})"${cls(
                    tone === "accent" && "accent",
                    dashed && "dashed",
                )}/>`,
            );
        },

        circle({ cx, cy, r = 3, tone, filled = false }) {
            shapes.push(
                `<circle cx="${round(cx)}" cy="${round(cy)}" r="${r}"${
                    filled ? ' fill="currentColor"' : ""
                }${cls(tone === "accent" && "accent")}/>`,
            );
        },

        cross({ cx, cy, size = 8, tone = "accent" }) {
            const half = size / 2;
            shapes.push(
                `<path d="M${round(cx - half)} ${round(cy - half)} L ${round(cx + half)} ${round(
                    cy + half,
                )} M ${round(cx + half)} ${round(cy - half)} L ${round(cx - half)} ${round(cy + half)}"${cls(
                    tone === "accent" && "accent",
                )}/>`,
            );
        },

        /* 柱状图。从 baseline 向上，返回每根柱子的横向范围，便于在下方标注。 */
        /* accentIndex 为 undefined 时全部实心描边；hollowFrom 之后的柱子虚化，
           用来表示"这部分不参与抽样"。 */
        bars({ x0, baseline, values, width, gap = 10, accentIndex, hollowFrom }) {
            return values.map((value, index) => {
                const x = x0 + index * (width + gap);
                const hollow = hollowFrom !== undefined && index >= hollowFrom;
                shapes.push(
                    `<rect x="${round(x)}" y="${round(baseline - value)}" width="${width}" height="${round(
                        value,
                    )}" rx="2"${cls(accentIndex === index && "accent", hollow && "dashed")}/>`,
                );
                return { x, right: x + width, cx: x + width / 2, top: baseline - value };
            });
        },

        /* 等宽步骤块 + 单头箭头，返回每块的几何，后面可以继续放说明。 */
        chain({ x0, y, height = 28, steps, gap = 20 }) {
            const rects = [];
            let cursor = x0;
            for (const [index, step] of steps.entries()) {
                const rect = kit.box({ x: cursor, y, w: step.width, h: height, label: step.label });
                rects.push(rect);
                cursor += step.width;
                if (index < steps.length - 1) {
                    kit.arrow({ from: [cursor, y + height / 2], to: [cursor + gap, y + height / 2] });
                    cursor += gap;
                }
            }
            return rects;
        },

        report() {
            for (let i = 0; i < labels.length; i += 1) {
                for (let j = i + 1; j < labels.length; j += 1) {
                    const a = labels[i];
                    const b = labels[j];
                    const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                    const dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                    if (dx > 0.5 && dy > 0.5) {
                        issues.push(`文字重叠："${a.text}" 与 "${b.text}"`);
                    }
                }
            }
            return { issues, labels };
        },

        svg({ alt }) {
            return [
                `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(alt)}">`,
                "  <defs>",
                `    <marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">`,
                '      <path d="M1 1 L8 5 L1 9" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
                "    </marker>",
                "  </defs>",
                /* 只有几何形状进这个组：文字要继承 currentColor 作为 fill，
                   不能被 fill="none" 抹掉。 */
                '  <g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round">',
                ...shapes.filter((shape) => !shape.startsWith("<text")).map((shape) => `    ${shape}`),
                "  </g>",
                ...shapes.filter((shape) => shape.startsWith("<text")).map((shape) => `  ${shape}`),
                "</svg>",
            ].join("\n");
        },
    };

    return kit;
}

export function renderFigure({ alt, caption, view, draw }, { id } = {}) {
    const kit = createKit(view, { id });
    draw(kit);
    const { issues } = kit.report();
    if (!alt) issues.push("缺少 alt（图形的可访问名称）");
    if (!caption) issues.push("缺少 caption（图注）");
    const html = [
        '<figure class="note-figure" data-pagefind-ignore>',
        '<div class="note-figure-scroll">',
        kit.svg({ alt: alt ?? "" }),
        "</div>",
        '<p class="note-figure-hint" aria-hidden="true">横向滑动可看全图</p>',
        `<figcaption>${escape(caption ?? "")}</figcaption>`,
        "</figure>",
    ].join("\n");
    return { html, issues };
}
