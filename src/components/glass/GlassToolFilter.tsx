import { useState } from "react";

import { GlassTabs } from "@/components/liquid-glass";

export interface ToolFilterOption {
    value: string;
    label: string;
}

interface Props {
    options: ToolFilterOption[];
}

export default function GlassToolFilter({ options }: Props) {
    const [value, setValue] = useState("all");

    const select = (next: string) => {
        setValue(next);
        let visible = 0;
        document
            .querySelectorAll<HTMLElement>(".tool-group[data-tool-type]")
            .forEach((group) => {
                const show = next === "all" || group.dataset.toolType === next;
                group.hidden = !show;
                if (show) visible += 1;
            });
        const empty = document.getElementById("tools-empty");
        if (empty) empty.hidden = visible !== 0;
    };

    return (
        <div className="glass-tool-filter">
            <GlassTabs
                aria-label="按类型筛选工具"
                value={value}
                onValueChange={select}
                options={options}
                size="md"
                highlightClassName="glass-tool-filter__lens"
                className="glass-tool-filter__tabs"
            />
        </div>
    );
}
