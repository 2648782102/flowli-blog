/*
 * 沙箱：一条提前写死的边界，声明过的能力放行，未声明的直接失败。
 */
export const alt = "进程位于沙箱内，声明过的能力穿过边界放行，未声明的请求在边界上被拒绝";
export const caption =
    "沙箱的核心不是某个具体技术，而是一条提前写死的边界：声明过的能力放行，其余一律拒绝。虚拟机、容器、系统调用过滤都可以用来实现它。";
export const view = [720, 244];

export function draw(kit) {
    const box = kit.rect({ x: 34, y: 60, w: 192, h: 140, rx: 5 });
    kit.text({ x: box.cx, y: 126, text: "目标进程", anchor: "middle" });
    kit.text({ x: box.cx, y: 146, text: "只能做被允许的事", anchor: "middle" });

    kit.line({ from: [286, 42], to: [286, 208], tone: "accent" });

    const abilities = ["读写范围", "网络出口", "资源上限"];
    abilities.forEach((label, index) => {
        const y = 95 + index * 31;
        kit.arrow({ from: [226, y], to: [282, y], gap: 0 });
        kit.arrow({ from: [290, y], to: [422, y], gap: 4 });
        kit.box({ x: 426, y: y - 14, w: 150, h: 28, label });
        kit.line({ from: [576, y], to: [646, y], dashed: true });
    });

    /* 未声明的请求：线停在边界上，用一个叉表示拒绝。 */
    kit.line({ from: [226, 188], to: [274, 188], dashed: true });
    kit.cross({ cx: 286, cy: 188, size: 16 });
    kit.text({ x: 302, y: 192, text: "未声明 · 直接失败", tone: "acc" });

    kit.text({ x: 286, y: 30, text: "BOUNDARY", tone: "fm", anchor: "middle" });
    kit.text({ x: 34, y: 48, text: "SANDBOX", tone: "fm" });
    kit.text({ x: 426, y: 68, text: "声明过的能力", tone: "fm" });
    kit.text({ x: 34, y: 232, text: "边界由外部策略写死，进程无法自行放宽" });
}
