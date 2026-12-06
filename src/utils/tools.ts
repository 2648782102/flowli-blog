const toolModules = import.meta.glob("../content/tools/*.json", { eager: true });

export type ToolKind = "mcp" | "skill" | "plugin" | "other";
export type ToolStatus = "active" | "occasional" | "archived";

export interface ToolItem {
    id: string;
    name: string;
    type: ToolKind;
    use: string;
    link?: string;
    config?: string;
    status: ToolStatus;
    tags?: string[];
    featured?: boolean;
}

export interface ToolGroup {
    type: ToolKind;
    label: string;
    hint: string;
    items: ToolItem[];
}

const KIND_ORDER: ToolKind[] = ["mcp", "skill", "plugin", "other"];

const KIND_LABEL: Record<ToolKind, string> = {
    mcp: "MCP",
    skill: "Skill",
    plugin: "Plugin",
    other: "其他",
};

const KIND_HINT: Record<ToolKind, string> = {
    mcp: "给模型接外部能力",
    skill: "给助手一套做事方法",
    plugin: "装进编辑器或客户端的能力包",
    other: "暂时归不到上面的小工具",
};

const STATUS_LABEL: Record<ToolStatus, string> = {
    active: "在用",
    occasional: "备用",
    archived: "归档",
};

const STATUS_ORDER: ToolStatus[] = ["active", "occasional", "archived"];

export const toolsData: ToolItem[] = Object.entries(toolModules)
    .map(([path, mod]: [string, any]) => ({
        id: path.split("/").pop()?.replace(/\.json$/, "") ?? "",
        ...mod.default,
    }))
    .sort((first, second) => {
        const kind = KIND_ORDER.indexOf(first.type) - KIND_ORDER.indexOf(second.type);
        if (kind !== 0) return kind;
        const status = STATUS_ORDER.indexOf(first.status ?? "active") - STATUS_ORDER.indexOf(second.status ?? "active");
        if (status !== 0) return status;
        return first.name.localeCompare(second.name, "zh-Hans-CN");
    });

export const toolGroups: ToolGroup[] = KIND_ORDER.map((type) => ({
    type,
    label: KIND_LABEL[type],
    hint: KIND_HINT[type],
    items: toolsData.filter((tool) => tool.type === type),
})).filter((group) => group.items.length > 0);

export const toolStats = {
    total: toolsData.length,
    groups: toolGroups.length,
    active: toolsData.filter((tool) => tool.status === "active").length,
};

export function statusLabel(status: ToolStatus): string {
    return STATUS_LABEL[status] ?? status;
}
