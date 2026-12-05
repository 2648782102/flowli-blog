/*
 * 由 scripts/build-figure-index.mjs 生成，不要手改。
 * 新增配图：在 src/figures/defs/ 下加文件，然后运行 pnpm figures:sync。
 */
import * as agentJudgment from "./defs/agent-judgment.mjs";
import * as agentScale from "./defs/agent-scale.mjs";
import * as agentWorkflow from "./defs/agent-workflow.mjs";
import * as contextLayers from "./defs/context-layers.mjs";
import * as mcpLayers from "./defs/mcp-layers.mjs";
import * as memoryTracks from "./defs/memory-tracks.mjs";
import * as outputGrades from "./defs/output-grades.mjs";
import * as planFork from "./defs/plan-fork.mjs";
import * as promptContext from "./defs/prompt-context.mjs";
import * as samplingOrder from "./defs/sampling-order.mjs";
import * as sandboxBoundary from "./defs/sandbox-boundary.mjs";

export const FIGURES = {
    "agent-judgment": agentJudgment,
    "agent-scale": agentScale,
    "agent-workflow": agentWorkflow,
    "context-layers": contextLayers,
    "mcp-layers": mcpLayers,
    "memory-tracks": memoryTracks,
    "output-grades": outputGrades,
    "plan-fork": planFork,
    "prompt-context": promptContext,
    "sampling-order": samplingOrder,
    "sandbox-boundary": sandboxBoundary,
};
