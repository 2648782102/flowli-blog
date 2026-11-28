/*
 * Prompt 到底在做什么：上下文 → 多层注意力 → 下一个 token 的概率分布。
 */
export const alt = "上下文中的 token 经多层注意力重新加权，得到下一个 token 的概率分布";
export const caption =
    "Prompt 不直接指定方向。它往上下文里加 token，这些 token 在多层注意力中持续参与计算，最后改变的是下一个 token 的概率分布。";
export const view = [720, 236];

export function draw(kit) {
    const tokenWidths = [176, 140, 164, 120, 158];
    tokenWidths.forEach((width, index) => {
        kit.rect({
            x: 34,
            y: 54 + index * 25,
            w: width,
            h: 15,
            tone: index === 2 || index === 4 ? "accent" : undefined,
        });
    });

    kit.arrow({ from: [216, 120], to: [262, 120] });

    [60, 100, 140].forEach((y) => kit.rect({ x: 262, y, w: 186, h: 22, rx: 4 }));

    kit.arrow({ from: [452, 120], to: [512, 120] });

    kit.line({ from: [512, 176], to: [700, 176], dashed: true });
    const bars = [22, 58, 96, 70, 34, 20];
    bars.forEach((height, index) => {
        kit.rect({
            x: 516 + index * 32,
            y: 176 - height,
            w: 22,
            h: height,
            tone: index === 3 ? "accent" : undefined,
        });
    });

    kit.text({ x: 34, y: 32, text: "CONTEXT", tone: "fm" });
    kit.text({ x: 262, y: 32, text: "ATTENTION", tone: "fm" });
    kit.text({ x: 516, y: 32, text: "NEXT TOKEN", tone: "fm" });

    kit.text({ x: 34, y: 204, text: "上下文是一条 token 序列" });
    kit.text({ x: 262, y: 204, text: "每层重新加权，Hidden State 更新" });
    kit.text({ x: 516, y: 204, text: "下一个 token 的条件概率" });
}
