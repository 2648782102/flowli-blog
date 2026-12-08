import { useEffect, useState } from "react";

import { GlassButton } from "@/components/liquid-glass";

interface Props {
    href: string;
    label: string;
    historyBack?: boolean;
}

const canGoBackWithinSite = () =>
    window.history.length > 1 && window.history.state?.flowliBlogHasPreviousPage === true;

/**
 * The "back" control above article pages, drawn by Liquid Glass.
 *
 * It is a real anchor, so middle-click and modifier-clicks still work; the
 * in-site back behaviour reuses the same history state the plain link did.
 * The label lives in a span with `data-back-label` so the existing history
 * script can keep swapping its text without re-rendering the glass.
 */
export default function GlassHistoryBack({ href, label, historyBack = false }: Props) {
    const [text, setText] = useState(label);
    const [target, setTarget] = useState(href);

    useEffect(() => {
        if (!historyBack) return;
        const sync = () => {
            const canGoBack = canGoBackWithinSite();
            const previousUrl = window.history.state?.flowliBlogPreviousUrl;
            setTarget(canGoBack && typeof previousUrl === "string" ? previousUrl : href);
            setText(canGoBack ? "返回上一页" : label);
        };
        sync();
        document.addEventListener("swup:page:view", sync);
        return () => document.removeEventListener("swup:page:view", sync);
    }, [historyBack, href, label]);

    return (
        <div className="glass-history-back">
            <GlassButton asChild size="sm" material="clear" tint={0.28} pull={false}>
                <a
                    href={target}
                    className="glass-history-back__link"
                    data-history-back={historyBack ? "" : undefined}
                    data-history-back-fallback={historyBack ? href : undefined}
                >
                    <svg
                        className="glass-history-back__arrow"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M15 19l-7-7 7-7"
                        />
                    </svg>
                    <span data-back-label>{text}</span>
                </a>
            </GlassButton>
        </div>
    );
}
