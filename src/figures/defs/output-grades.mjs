/*
 * agent 的输出：平铺长文 vs 分级结构。
 */
export const alt = "同样的信息量，平铺成一大段时关键点被淹没；分级后关键结论浮到最上层";
export const caption = "信息量不变，变的只是层级。把结论放在最上层，细读与否交给读者决定。";
export const view = [720, 226];

export function draw(kit) {
    const flat = kit.rect({ x: 40, y: 46, w: 272, h: 152, rx: 4 });
    /* 平铺的六行文字，最后一行短一截，看起来才像真正的段落。 */
    [76, 96, 116, 136, 156, 176].forEach((y, index) => {
        kit.line({ from: [64, y], to: [index === 4 ? 236 : 288, y] });
    });

    kit.arrow({ from: [flat.right + 4, 122], to: [394, 122], gap: 4 });

    const rows = [
        { label: "结论 · 需要你决定的事", tone: "accent" },
        { label: "关键细节" },
        { label: "过程与依据" },
        { label: "背景与参考" },
    ];
    rows.forEach((row, index) => {
        kit.box({
            x: 398,
            y: 46 + index * 40,
            w: index === 3 ? 230 : 284,
            h: index === 0 ? 34 : 26,
            tone: row.tone,
            label: row.label,
        });
    });

    kit.text({ x: 40, y: 34, text: "FLAT", tone: "fm" });
    kit.text({ x: 398, y: 34, text: "GRADED", tone: "fm" });
    kit.text({ x: 40, y: 216, text: "重点被埋在段落里，只能靠通读去找" });
}
