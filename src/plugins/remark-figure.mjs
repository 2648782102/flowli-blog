/*
 * 把 `::figure[name]` 换成登记表里的图。
 *
 * 为什么做成指令而不是直接写 HTML：正文里的裸 <svg> 会被 CommonMark 的
 * HTML 块规则咬住（一个空行就截断），而且字数统计、搜索索引、可访问性
 * 都没人管。走 remark 之后，图始终是一个完整的 HTML 块。
 *
 * 解析由 remark-directive 完成，这里接收到的是 `leafDirective` 节点，
 * 名字在 `node.name`。如果文章里写了一个没登记的名字，或者图形几何有
 * 问题（越界、标签超宽、文字重叠），构建直接失败。
 */
import { FIGURES } from "../figures/defs-index.mjs";
import { renderFigure } from "../figures/kit.mjs";

export function remarkFigure() {
    return (tree) => {
        const targets = [];

        const walk = (node) => {
            if (!Array.isArray(node.children)) return;
            for (const child of node.children) {
                if (child.type === "leafDirective" && child.name === "figure") {
                    targets.push(child);
                } else {
                    walk(child);
                }
            }
        };
        walk(tree);

        if (!targets.length) return;

        const problems = [];
        for (const target of targets) {
            /* remark-directive 4 把方括号里的内容放进 children，而不是 label；
               两者都接受，免得升级解析器时静默失效。 */
            const raw = target.label ?? target.children?.map((child) => child.value ?? "").join("") ?? "";
            const name = raw.trim();
            if (!name) {
                problems.push("::figure 缺少图名，写法：::figure[name]");
                continue;
            }
            const definition = FIGURES[name];
            if (!definition) {
                problems.push(`没有名为 "${name}" 的配图。已登记：${Object.keys(FIGURES).join(", ")}`);
                continue;
            }
            const { html, issues } = renderFigure(definition, { id: name });
            for (const issue of issues) problems.push(`${name}：${issue}`);
            /* 换成 HTML 节点；remark-rehype 会把 html 节点原样输出。 */
            target.type = "html";
            target.value = html;
            delete target.children;
            delete target.label;
            delete target.attributes;
            delete target.data;
        }

        if (problems.length) {
            const lines = problems.map((problem) => `  - ${problem}`).join("\n");
            throw new Error(`配图检查未通过：\n${lines}`);
        }
    };
}
