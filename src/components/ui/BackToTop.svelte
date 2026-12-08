<script lang="ts">
import { onMount } from "svelte";
import Icon from "@components/common/icon.svelte";

let hidden = $state(true);
let btn: HTMLButtonElement;

const THRESHOLD = 480;

function sync() {
    const show = window.scrollY > THRESHOLD;
    hidden = !show;
    // toc.ts watches this legacy class to lift the floating TOC out of the way.
    btn?.classList.toggle("hide", !show);
}

function toTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

onMount(() => {
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    document.addEventListener("swup:page:view", sync);
    return () => {
        window.removeEventListener("scroll", sync);
        document.removeEventListener("swup:page:view", sync);
    };
});
</script>

<button
    bind:this={btn}
    id="back-to-top-btn"
    type="button"
    aria-label="返回顶部"
    class="back-to-top float-control hide"
    class:is-hidden={hidden}
    onclick={toTop}
>
    <Icon icon="material-symbols:arrow-upward-rounded" class="text-[1.25rem]" />
</button>

<style>
    .back-to-top {
        position: fixed;
        right: 1.25rem;
        bottom: 1.5rem;
        z-index: 40;
        display: grid;
        place-items: center;
        width: 2.5rem;
        height: 2.5rem;
        border: 1px solid var(--hairline);
        border-radius: var(--r-md);
        background: var(--enamel);
        color: var(--ink-soft);
        box-shadow: var(--lift-1);
        cursor: pointer;
    }
    .back-to-top:hover {
        color: var(--accent);
        box-shadow: var(--lift-2);
    }
    .back-to-top:active {
        translate: 0 1px;
        box-shadow: var(--sink-1);
    }
    @media (max-width: 767px) {
        .back-to-top {
            right: 0.85rem;
            bottom: 1rem;
        }
    }
</style>
