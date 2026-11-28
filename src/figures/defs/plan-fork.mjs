/*
 * agent 的工作量规划：同一起点分叉，过渡式多级步骤，直达一步。
 */
export const alt = "从同一起点分叉：过渡式要经过多个中间步骤才到目标，直达只有一步";
export const caption =
    "过渡步骤是人做不完时的折中。模型没有这个限制，把「像人一样分几步」当默认，反而给项目留下多余的结构。";
export const view = [720, 224];

export function draw(kit) {
    const origin = kit.box({ x: 24, y: 94, w: 88, h: 34, label: "现在" });
    const goal = kit.rect({ x: 534, y: 62, w: 170, h: 124, rx: 4, tone: "accent" });
    kit.text({ x: goal.cx, y: goal.cy + 4, text: "目标", anchor: "middle" });

    const forkY = 111;
    kit.line({ from: [origin.right, forkY], to: [136, forkY] });

    /* 上支：三个步骤，再用一个折角接到目标上缘。 */
    const steps = kit.chain({
        x0: 152,
        y: 42,
        steps: [{ width: 100, label: "步骤 1" }, { width: 100, label: "步骤 2" }, { width: 100, label: "步骤 3" }],
    });
    kit.line({ from: [136, forkY], to: [136, 56] });
    kit.line({ from: [136, 56], to: [148, 56] });
    kit.arrowPath({ points: [[steps[2].right, 56], [508, 56], [508, 84], [530, 84]], gap: 4 });

    /* 下支：一条直线到目标。 */
    kit.line({ from: [136, forkY], to: [136, 166] });
    kit.arrow({ from: [136, 166], to: [530, 166], gap: 4 });

    kit.text({ x: 152, y: 30, text: "过渡式 · 按人类工期拆步", tone: "fm" });
    kit.text({ x: 196, y: 156, text: "直达 · 没有中间层", tone: "acc" });
    kit.text({ x: 24, y: 212, text: "过渡式的每一级台阶，都是一份要维护的中间产物" });
}
