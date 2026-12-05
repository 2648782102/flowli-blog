/*
 * Agent 时代的新瓶颈：验证、决策与淘汰。
 */
export const alt = "实现之后还需要验证结果、决定是否采用，并及时淘汰低价值方向";
export const caption = "生成只是起点。可信产出还要经过验证、决策和止损，避免把更快的执行误认为更高的价值。";
export const view = [720, 210];

export function draw(kit) {
    const items = [
        { x: 36, title: "VERIFY", label: "验证结果", detail: "正确吗？满足需求吗？" },
        { x: 268, title: "DECIDE", label: "决定取舍", detail: "值得上线或继续吗？" },
        { x: 500, title: "KILL", label: "及时淘汰", detail: "是否应该停止？" },
    ];
    items.forEach((item, i) => {
        kit.text({ x: item.x + 88, y: 48, text: item.title, tone: "fm", anchor: "middle" });
        kit.box({ x: item.x, y: 70, w: 176, h: 46, label: item.label, tone: i === 2 ? "accent" : "default" });
        kit.text({ x: item.x + 88, y: 151, text: item.detail, anchor: "middle" });
        if (i < items.length - 1) kit.arrow({ from: [item.x + 180, 93], to: [item.x + 228, 93] });
    });
    kit.text({ x: 36, y: 190, text: "执行越便宜，判断与止损越不能缺席" });
}
