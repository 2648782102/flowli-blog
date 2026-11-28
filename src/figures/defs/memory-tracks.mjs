/*
 * 三类记忆：对话历史滚动压缩、属性长期稳定、事件按价值筛选。
 */
export const alt = "三种记忆的留存方式：对话历史滚动压缩，属性长期稳定，事件按价值筛选";
export const caption =
    "三条轨道是三种不同的留存策略：对话历史压缩成摘要，属性作为稳定的事实长期保留，事件只有具备持续价值才值得写入。";
export const view = [720, 236];

export function draw(kit) {
    const trackStart = 150;
    const trackEnd = 690;

    /* 行一：一段段窗口，最后收成一个摘要块。 */
    kit.line({ from: [trackStart, 46], to: [trackEnd, 46], dashed: true });
    for (let index = 0; index < 5; index += 1) {
        kit.rect({ x: 150 + index * 72, y: 34, w: 66, h: 24 });
    }
    kit.line({ from: [510, 46], to: [548, 46], tone: "accent" });
    kit.rect({ x: 552, y: 34, w: 128, h: 24, tone: "accent" });

    /* 行二：一条稳定的线，两端各一个锚点。 */
    kit.line({ from: [trackStart, 116], to: [618, 116] });
    kit.circle({ cx: 150, cy: 116, r: 3.5, filled: true });
    kit.circle({ cx: 618, cy: 116, r: 3.5, filled: true });

    /* 行三：散落的事件，只有具备持续价值的两个被标出来。 */
    kit.line({ from: [trackStart, 186], to: [trackEnd, 186], dashed: true });
    const events = [
        { x: 182, keep: false },
        { x: 258, keep: false },
        { x: 322, keep: true },
        { x: 452, keep: false },
        { x: 566, keep: true },
        { x: 652, keep: false },
    ];
    for (const event of events) {
        kit.circle({ cx: event.x, cy: 186, r: 4, tone: event.keep ? "accent" : undefined, filled: true });
    }

    kit.text({ x: 30, y: 51, text: "对话历史" });
    kit.text({ x: 30, y: 70, text: "SUMMARY", tone: "fm" });
    kit.text({ x: 30, y: 121, text: "属性" });
    kit.text({ x: 30, y: 140, text: "SEMANTIC", tone: "fm" });
    kit.text({ x: 30, y: 191, text: "事件" });
    kit.text({ x: 30, y: 210, text: "EPISODIC", tone: "fm" });

    kit.text({ x: 552, y: 26, text: "滚动压缩" });
    kit.text({ x: 618, y: 106, text: "稳定", anchor: "end" });
    kit.text({ x: 322, y: 218, text: "按价值筛选", anchor: "middle" });
}
