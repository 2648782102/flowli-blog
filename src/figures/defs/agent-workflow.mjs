/*
 * 从人工串行推进，转向 Agent 并行探索、人类设定边界与验收。
 */
export const alt = "传统流程由人逐步串行推进；重构后的流程由人定义目标和验收标准，Agent 并行探索并自检，再交由人判断";
export const caption = "不是把 Agent 塞进旧流程，而是重新安排分工：人负责目标、边界和最终判断，Agent 承担并行执行与自检。";
export const view = [720, 270];

export function draw(kit) {
    kit.text({ x: 28, y: 34, text: "旧流程 · 人工串行推进", tone: "fm" });
    const old = kit.chain({
        x0: 28,
        y: 56,
        steps: [
            { width: 142, label: "拆需求" },
            { width: 142, label: "逐步实现" },
            { width: 142, label: "人工检查" },
            { width: 142, label: "继续推进" },
        ],
    });
    kit.text({ x: 28, y: 145, text: "重构流程 · 目标明确，探索并行", tone: "fm" });
    kit.box({ x: 28, y: 170, w: 138, h: 48, label: "人：目标与边界", tone: "accent" });
    kit.arrow({ from: [170, 194], to: [204, 194] });
    kit.box({ x: 210, y: 170, w: 300, h: 48, label: "Agent：并行探索、实现、自检" });
    kit.arrow({ from: [514, 194], to: [548, 194] });
    kit.box({ x: 554, y: 170, w: 138, h: 48, label: "人：验收与决策", tone: "accent" });
    kit.text({ x: 210, y: 246, text: "多方案同时试，关键证据汇总后再判断", tone: "fs" });
}
