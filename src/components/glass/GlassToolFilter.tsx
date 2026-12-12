import { useState } from "react";

import { GlassTabs } from "@/components/liquid-glass";

export interface ToolFilterOption {
    value: string;
    label: string;
    glyph?: string;
    count?: number;
}

interface Props {
    options: ToolFilterOption[];
    total: number;
}

export default function GlassToolFilter({ options, total }: Props) {
    const [value, setValue] = useState("all");
    const [shown, setShown] = useState(total);

    const select = (next: string) => {
        setValue(next);
        let visible = 0;
        let items = 0;
        document
            .querySelectorAll<HTMLElement>(".tool-group[data-tool-type]")
            .forEach((group) => {
                const show = next === "all" || group.dataset.toolType === next;
                group.hidden = !show;
                if (show) {
                    visible += 1;
                    items += group.querySelectorAll(".tool-card").length;
                }
            });
        setShown(items);
        const empty = document.getElementById("tools-empty");
        if (empty) empty.hidden = visible !== 0;
    };

    return (
        <div className="glass-tool-filter">
            <GlassTabs
                aria-label="按类型筛选工具"
                value={value}
                onValueChange={select}
                options={options.map((option) => ({
                    value: option.value,
                    label: (
                        <span className="glass-tool-filter__label">
                            {option.glyph && (
                                <span className="glass-tool-filter__glyph" aria-hidden="true">
                                    {option.glyph}
                                </span>
                            )}
                            {option.label}
                            {typeof option.count === "number" && (
                                <span className="glass-tool-filter__count">{option.count}</span>
                            )}
                        </span>
                    ),
                }))}
                size="md"
                highlightClassName="glass-tool-filter__lens"
                className="glass-tool-filter__tabs"
            />
            <span className="glass-tool-filter__summary" aria-live="polite">
                {shown} / {total} 件
            </span>
        </div>
    );
}
