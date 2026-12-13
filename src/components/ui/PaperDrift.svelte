<script lang="ts">
import { onMount } from "svelte";

/*
 * Paper drift — a few scraps of paper falling past the desk.
 *
 * Restraint is the design: a dozen scraps at most, slow enough to read as
 * weight rather than confetti, two tones per scrap so each one carries a
 * fold. Behind everything (the sheet and rail are opaque), so text contrast
 * is never touched. Reduced motion: nothing renders at all — the desk stays
 * the still surface the visual baseline pins.
 */

interface Scrap {
    x: number;
    y: number;
    size: number;
    fall: number;
    sway: number;
    phase: number;
    spin: number;
    angle: number;
    depth: number;
    fold: number;
}

let canvas: HTMLCanvasElement;

const COUNT = 14;

onMount(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forced = window.matchMedia("(forced-colors: active)");
    if (reduce.matches || forced.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let running = true;
    let face = "#eceae4";
    let shade = "#d9d5cc";

    const readTheme = () => {
        const cs = getComputedStyle(document.documentElement);
        const dark = document.documentElement.classList.contains("dark");
        // Scraps are cut from the same stock as the panels: one step off the
        // desk so they read in the margins, never brighter than the sheet.
        face = dark ? "#242e3b" : "#ece9e1";
        shade = dark ? "#1a222d" : "#d8d4c9";
        void cs;
    };
    readTheme();
    const themeObserver = new MutationObserver(readTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    const scraps: Scrap[] = Array.from({ length: COUNT }, () => spawn(true));

    function spawn(anywhere: boolean): Scrap {
        const depth = rand(0.35, 1);
        return {
            x: rand(0, width || window.innerWidth),
            y: anywhere ? rand(0, height || window.innerHeight) : -20,
            size: rand(5, 11) * depth + 3,
            fall: rand(9, 16) * depth,
            sway: rand(8, 22),
            phase: rand(0, Math.PI * 2),
            spin: rand(-0.5, 0.5),
            angle: rand(0, Math.PI * 2),
            depth,
            fold: rand(0.3, 0.6),
        };
    }

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const drawScrap = (s: Scrap, t: number) => {
        const swayX = Math.sin(t * 0.4 + s.phase) * s.sway;
        // The fold opens and closes as it turns: light on one half, shade on
        // the other, split along the scrap's own diagonal.
        const flutter = 0.5 + 0.5 * Math.sin(t * 1.1 + s.phase * 2);
        const w = s.size;
        const h = s.size * (0.62 + 0.2 * flutter);
        ctx.save();
        ctx.translate(s.x + swayX, s.y);
        ctx.rotate(s.angle);
        ctx.globalAlpha = 0.16 + 0.3 * s.depth;
        ctx.beginPath();
        ctx.moveTo(-w / 2, -h / 2);
        ctx.lineTo(w / 2, -h / 2 + h * 0.12);
        ctx.lineTo(w / 2, h / 2);
        ctx.lineTo(-w / 2, h / 2 - h * 0.1);
        ctx.closePath();
        ctx.fillStyle = face;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-w / 2, -h / 2);
        ctx.lineTo(w / 2, -h / 2 + h * 0.12);
        ctx.lineTo(-w / 2 + w * s.fold, h / 2);
        ctx.lineTo(-w / 2, h / 2 - h * 0.1);
        ctx.closePath();
        ctx.globalAlpha *= 0.8;
        ctx.fillStyle = shade;
        ctx.fill();
        ctx.restore();
    };

    const frame = (now: number) => {
        raf = 0;
        if (!running) return;
        const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
        last = now;
        const t = now / 1000;
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < scraps.length; i++) {
            const s = scraps[i];
            s.y += s.fall * dt;
            s.angle += s.spin * dt;
            if (s.y > height + 24) scraps[i] = spawn(false);
            drawScrap(s, t);
        }
        raf = requestAnimationFrame(frame);
    };

    const start = () => {
        if (!raf && running && !document.hidden) {
            last = 0;
            raf = requestAnimationFrame(frame);
        }
    };
    const onVisibility = () => {
        if (document.hidden) {
            cancelAnimationFrame(raf);
            raf = 0;
        } else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onReduce = () => {
        running = !reduce.matches && !forced.matches;
        if (!running) {
            cancelAnimationFrame(raf);
            raf = 0;
            ctx.clearRect(0, 0, width, height);
        } else start();
    };
    reduce.addEventListener("change", onReduce);
    forced.addEventListener("change", onReduce);

    start();

    return () => {
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", onVisibility);
        reduce.removeEventListener("change", onReduce);
        forced.removeEventListener("change", onReduce);
        themeObserver.disconnect();
    };
});
</script>

<canvas bind:this={canvas} class="paper-drift" aria-hidden="true"></canvas>

<style>
    .paper-drift {
        position: fixed;
        inset: 0;
        z-index: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce), (forced-colors: active) {
        .paper-drift {
            display: none;
        }
    }
</style>
