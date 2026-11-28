/*
 * Temperature 与 Top-p 的真实顺序：logits → ÷T → softmax → top-p。
 * 低温更尖、高温更平，画成同一条曲线的两种形状；top-p 只截掉尾部。
 */
export const alt = "原始 logits 先除以温度再做 softmax，得到调尖或调平的概率分布，最后按 top-p 截出候选集合";
export const caption =
    "顺序是 logits → 除以温度 → softmax → top-p：温度改变分布的形状，top-p 再按累积概率划出候选集合。";
export const view = [720, 236];

export function draw(kit) {
    /* 左：原始 logits，一根根柱子。 */
    kit.line({ from: [38, 176], to: [214, 176] });
    kit.bars({ x0: 52, baseline: 176, values: [88, 64, 42, 26, 16], width: 26, accentIndex: 0 });
    kit.text({ x: 38, y: 74, text: "LOGITS", tone: "fm" });
    kit.text({ x: 52, y: 200, text: "原始分数" });

    kit.arrow({ from: [228, 130], to: [266, 130] });

    /* 中：两种温度下的分布。低温一条高而窄，高温一条低而宽。 */
    kit.line({ from: [282, 176], to: [458, 176] });
    kit.path({ d: "M282 172 C 312 170, 322 88, 352 88 C 382 88, 392 172, 458 176" });
    kit.path({ d: "M282 176 C 316 174, 332 140, 366 140 C 400 140, 420 174, 458 178", dashed: true });
    kit.text({ x: 282, y: 74, text: "÷ T → SOFTMAX", tone: "fm" });
    kit.text({ x: 296, y: 200, text: "实线低温 · 虚线高温" });

    kit.arrow({ from: [470, 130], to: [506, 130] });

    /* 右：top-p 截断后的候选集合，尾部虚化表示不参与抽样。 */
    kit.rect({ x: 514, y: 92, w: 176, h: 84, rx: 4 });
    kit.line({ from: [522, 160], to: [682, 160] });
    kit.bars({ x0: 530, baseline: 160, values: [52, 28, 14, 9, 6], width: 24, accentIndex: 0, hollowFrom: 3 });
    kit.text({ x: 514, y: 74, text: "TOP-P 截断", tone: "fm" });
    kit.text({ x: 522, y: 200, text: "保留头部，其余不参与抽样" });
    kit.text({ x: 38, y: 222, text: "温度在 softmax 之前生效" });
}
