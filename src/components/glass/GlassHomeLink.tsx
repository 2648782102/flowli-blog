import { GlassButton } from "@/components/liquid-glass";

interface Props {
    href: string;
    label: string;
}

export default function GlassHomeLink({ href, label }: Props) {
    return (
        <GlassButton asChild size="lg" material="clear" tint={0.16} pull={false}>
            <a href={href} className="glass-home-link">
                <svg
                    className="glass-home-link__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5"
                    />
                </svg>
                <span>{label}</span>
            </a>
        </GlassButton>
    );
}
