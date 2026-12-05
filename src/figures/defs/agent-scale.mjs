/*
 * Agent 效率跃迁：每个数量级都改变主要瓶颈。
 */
export const alt = "从二倍提速到百倍探索，Agent 效率提升会推动工作方式和瓶颈逐级变化";
export const caption = "效率不是简单地把同一件事做快：从单点执行，到并行协作、流程重构，最后是重新选择值得做的事。";
export const view = [720, 220];

export function draw(kit) {
    const stages = [
        { x: 20, n: "2x", title: "执行提速", detail: "实现速度", tone: "default" },
        { x: 198, n: "5x", title: "任务并行", detail: "拆分与协作", tone: "default" },
        { x: 376, n: "10x", title: "流程重构", detail: "验证结果", tone: "default" },
        { x: 554, n: "100x", title: "重新选题", detail: "判断方向", tone: "accent" },
    ];
    stages.forEach((s, i) => {
        kit.box({ x: s.x, y: 68, w: 146, h: 54, label: s.n, tone: s.tone });
        kit.text({ x: s.x + 73, y: 143, text: s.title, anchor: "middle", tone: s.tone === "accent" ? "acc" : "fs" });
        kit.text({ x: s.x + 73, y: 174, text: s.detail, anchor: "middle" });
        if (i < stages.length - 1) {
            kit.arrow({ from: [s.x + 150, 95], to: [s.x + 174, 95] });
        }
    });
    kit.text({ x: 20, y: 36, text: "效率数量级 · 工作方式随之改变", tone: "fm" });
}
