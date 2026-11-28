/*
 * Tool Calling 与 MCP：模型 → 宿主应用里的 Client → MCP Server → 具体实现。
 */
export const alt = "模型向宿主应用发起工具调用，宿主里的 MCP Client 连接 MCP Server，Server 后面是具体实现";
export const caption =
    "Tool Calling 解决「模型怎么发起调用」，MCP 解决「能力怎么被发现、描述和接入」。中间还隔着宿主应用里的 MCP Client，模型与具体实现因此可以各自替换。";
export const view = [720, 262];

export function draw(kit) {
    kit.box({ x: 24, y: 98, w: 98, h: 58, rx: 4, lines: ["决定调用谁"] });
    kit.box({ x: 156, y: 86, w: 106, h: 82, rx: 4, lines: ["宿主应用", "负责连接", "转发请求"] });
    const server = kit.box({ x: 296, y: 62, w: 150, h: 130, rx: 4, tone: "accent", lines: ["name · schema", "capability list"] });

    kit.arrow({ from: [122, 127], to: [152, 127] });
    kit.arrow({ from: [262, 127], to: [292, 127] });

    /* Server 后面的四种实现：从 Server 右缘分别折线连出，避免四条线在
       同一个点上打结。 */
    const implementations = ["文件系统", "浏览器", "数据库", "内部服务"];
    implementations.forEach((name, index) => {
        const y = server.top + 20 + index * 30;
        kit.arrowPath({
            points: [
                [server.right, y],
                [476, y],
                [476, 72 + index * 40],
                [500, 72 + index * 40],
            ],
        });
        kit.rect({ x: 504, y: 58 + index * 40, w: 190, h: 28 });
        kit.text({ x: 520, y: 77 + index * 40, text: name });
    });

    kit.text({ x: 24, y: 84, text: "MODEL", tone: "fm" });
    kit.text({ x: 156, y: 72, text: "CLIENT", tone: "fm" });
    kit.text({ x: 296, y: 50, text: "MCP SERVER", tone: "fm" });
    kit.text({ x: 504, y: 228, text: "具体实现 · 可随时替换", tone: "fm" });

    kit.text({ x: 24, y: 188, text: "不关心实现细节" });
    kit.text({ x: 24, y: 208, text: "换模型不动工具侧" });
    kit.text({ x: 24, y: 244, text: "模型自己不会直接连 MCP Server" });

}
