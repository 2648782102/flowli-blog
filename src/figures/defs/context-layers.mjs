/*
 * AI 应用开发：输入上下文 → 固定的模型 → 输出。
 * 想说明的是"工作量在两端，不在中间"。
 */
export const alt = "模型固定不动，应用开发集中在输入上下文与输出结构两端";
export const caption =
    "模型是常量，上下文是变量。应用开发的工程动作——写入什么、怎么排序、何时压缩、何时丢弃——决定模型看到什么。";
export const view = [720, 232];

export function draw(kit) {
    const model = kit.rect({ x: 286, y: 66, w: 148, h: 104, rx: 5 });
    kit.text({ x: model.cx, y: model.cy - 6, text: "权重不变", anchor: "middle" });
    kit.text({ x: model.cx, y: model.cy + 14, text: "变的是喂进去的东西", anchor: "middle" });

    const inputs = ["系统提示", "检索结果", "工具结果 · 历史"];
    inputs.forEach((label, index) => {
        kit.box({ x: 34, y: 72 + index * 40, w: 140 - index * 12, h: 26, label });
    });

    const outputs = ["回复文本", "结构化数据", "工具调用"];
    outputs.forEach((label, index) => {
        kit.box({ x: 546, y: 72 + index * 40, w: 140 - index * 12, h: 26, label });
    });

    kit.arrow({ from: [180, 124], to: [282, 124] });
    kit.arrow({ from: [438, 124], to: [542, 124] });

    kit.text({ x: 34, y: 52, text: "CONTEXT IN", tone: "fm" });
    kit.text({ x: 286, y: 52, text: "MODEL · 固定", tone: "fm" });
    kit.text({ x: 546, y: 52, text: "OUTPUT", tone: "fm" });

    kit.text({ x: 34, y: 208, text: "应用层真正的工作量在这里", tone: "acc" });
}
