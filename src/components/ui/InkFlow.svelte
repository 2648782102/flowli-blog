<script lang="ts">
import { onMount } from "svelte";

/*
 * Ink flow — the desk is a shallow tray of inked water.
 *
 * A real incompressible fluid solve (semi-Lagrangian advection, vorticity
 * confinement, Jacobi pressure projection) on half-float WebGL2 textures.
 * The pointer stirs it; slow autonomous emitters keep it alive when nobody
 * touches it. Dye is mixed from the theme's own ink/accent so light mode is
 * sumi on paper and dark mode is luminous ink in water. It lives behind the
 * sheet (z-index 0), so reading contrast is untouched.
 *
 * Degradation: reduced motion / forced colours / no WebGL2 / context loss →
 * nothing renders, the desk stays the still surface the baseline pins.
 * Hidden tab pauses the loop. All FBOs are small (≤ 512 on the long edge).
 */

let canvas: HTMLCanvasElement;

const SIM = 160;
const DYE = 512;
const PRESSURE_ITERS = 20;
const CURL = 14;
const VEL_DISS = 0.4;
const DYE_DISS = 1.1;
const SPLAT_FORCE = 3200;
const SPLAT_RADIUS = 0.0011;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const frag = (body: string) => `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 outColor;
${body}`;

const ADVECT = frag(`
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDiss;
void main(){
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  outColor = texture(uSource, coord) / (1.0 + uDiss * uDt);
}`);

const SPLAT = frag(`
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec3 uColor;
uniform vec2 uPoint;
uniform float uRadius;
void main(){
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 base = texture(uTarget, vUv).xyz;
  outColor = vec4(base + exp(-dot(p,p)/uRadius) * uColor, 1.0);
}`);

const CURL_SH = frag(`
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main(){
  float L = texture(uVelocity, vUv - vec2(uTexel.x,0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexel.x,0)).y;
  float T = texture(uVelocity, vUv + vec2(0,uTexel.y)).x;
  float B = texture(uVelocity, vUv - vec2(0,uTexel.y)).x;
  outColor = vec4(0.5*(R-L-T+B), 0.0, 0.0, 1.0);
}`);

const VORTICITY = frag(`
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uCurlAmt;
uniform float uDt;
void main(){
  float L = texture(uCurl, vUv - vec2(uTexel.x,0)).x;
  float R = texture(uCurl, vUv + vec2(uTexel.x,0)).x;
  float T = texture(uCurl, vUv + vec2(0,uTexel.y)).x;
  float B = texture(uCurl, vUv - vec2(0,uTexel.y)).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T)-abs(B), abs(R)-abs(L));
  force /= length(force) + 1e-4;
  force *= uCurlAmt * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy + force * uDt;
  outColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
}`);

const DIVERGENCE = frag(`
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main(){
  float L = texture(uVelocity, vUv - vec2(uTexel.x,0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexel.x,0)).x;
  float T = texture(uVelocity, vUv + vec2(0,uTexel.y)).y;
  float B = texture(uVelocity, vUv - vec2(0,uTexel.y)).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vUv.x - uTexel.x < 0.0) L = -C.x;
  if (vUv.x + uTexel.x > 1.0) R = -C.x;
  if (vUv.y + uTexel.y > 1.0) T = -C.y;
  if (vUv.y - uTexel.y < 0.0) B = -C.y;
  outColor = vec4(0.5*(R-L+T-B), 0.0, 0.0, 1.0);
}`);

const PRESSURE = frag(`
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
void main(){
  float L = texture(uPressure, vUv - vec2(uTexel.x,0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x,0)).x;
  float T = texture(uPressure, vUv + vec2(0,uTexel.y)).x;
  float B = texture(uPressure, vUv - vec2(0,uTexel.y)).x;
  float div = texture(uDivergence, vUv).x;
  outColor = vec4((L+R+T+B-div)*0.25, 0.0, 0.0, 1.0);
}`);

const GRADIENT = frag(`
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main(){
  float L = texture(uPressure, vUv - vec2(uTexel.x,0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x,0)).x;
  float T = texture(uPressure, vUv + vec2(0,uTexel.y)).x;
  float B = texture(uPressure, vUv - vec2(0,uTexel.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy - vec2(R-L, T-B);
  outColor = vec4(vel, 0.0, 1.0);
}`);

const DISPLAY = frag(`
uniform sampler2D uDye;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uDark;
uniform vec2 uTexel;
float bodyAt(vec2 uv){
  vec3 d = texture(uDye, uv).rgb;
  return d.r + d.g + d.b;
}
void main(){
  // Five taps blur the dye a touch: the sim runs coarse, and ink should
  // bloom softly rather than show the grid it was solved on.
  vec3 dye = texture(uDye, vUv).rgb * 0.4
    + texture(uDye, vUv + vec2(uTexel.x, 0.0)).rgb * 0.15
    + texture(uDye, vUv - vec2(uTexel.x, 0.0)).rgb * 0.15
    + texture(uDye, vUv + vec2(0.0, uTexel.y)).rgb * 0.15
    + texture(uDye, vUv - vec2(0.0, uTexel.y)).rgb * 0.15;
  float body = clamp(dye.r + dye.g + dye.b, 0.0, 1.6);
  vec3 tint = (dye.r * uInk + dye.g * uAccent + dye.b * uInk * 0.55) / max(body, 1e-3);
  // Ink pools where it is thick: the rim of a bloom darkens before the core.
  float rim = clamp(bodyAt(vUv + uTexel * 2.0) + bodyAt(vUv - uTexel * 2.0) - 2.0 * body, 0.0, 0.5);
  float alpha = 1.0 - exp(-body * 1.15);
  // A wash behind the paper, never a second focal layer: most of the ink
  // stays in the outer margins, and the centre holds the reading column.
  float centre = 1.0 - smoothstep(0.12, 0.42, abs(vUv.x - 0.5));
  alpha *= mix(0.10, 0.22, uDark) * (1.0 - centre * 0.72);
  tint *= 1.0 - rim * mix(0.35, 0.0, uDark);
  outColor = vec4(tint * alpha, alpha);
}`);

interface FBO {
    tex: WebGLTexture;
    fb: WebGLFramebuffer;
    w: number;
    h: number;
}
interface DoubleFBO {
    read: FBO;
    write: FBO;
    swap: () => void;
}

onMount(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forced = window.matchMedia("(forced-colors: active)");
    if (reduce.matches || forced.matches) return;

    const gl = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
    });
    if (!gl) return;
    if (!gl.getExtension("EXT_color_buffer_float")) return;

    let dead = false;
    let raf = 0;
    let last = 0;
    let running = true;

    const compile = (type: number, src: string) => {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            console.warn("inkflow shader:", gl.getShaderInfoLog(sh));
            return null;
        }
        return sh;
    };
    const program = (fs: string) => {
        const vs = compile(gl.VERTEX_SHADER, VERT);
        const fsSh = compile(gl.FRAGMENT_SHADER, fs);
        if (!vs || !fsSh) return null;
        const prog = gl.createProgram()!;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fsSh);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
        const uniforms: Record<string, WebGLUniformLocation | null> = {};
        const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < count; i++) {
            const name = gl.getActiveUniform(prog, i)!.name;
            uniforms[name] = gl.getUniformLocation(prog, name);
        }
        return { prog, uniforms };
    };

    const progs = {
        advect: program(ADVECT),
        splat: program(SPLAT),
        curl: program(CURL_SH),
        vorticity: program(VORTICITY),
        divergence: program(DIVERGENCE),
        pressure: program(PRESSURE),
        gradient: program(GRADIENT),
        display: program(DISPLAY),
    };
    if (Object.values(progs).some((p) => !p)) return;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const makeFBO = (w: number, h: number): FBO => {
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        const fb = gl.createFramebuffer()!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return { tex, fb, w, h };
    };
    const makeDouble = (w: number, h: number): DoubleFBO => {
        const a = makeFBO(w, h);
        const b = makeFBO(w, h);
        const pair = {
            read: a,
            write: b,
            swap() {
                const t = pair.read;
                pair.read = pair.write;
                pair.write = t;
            },
        };
        return pair;
    };

    const dims = (base: number) => {
        const aspect = canvas.width / Math.max(canvas.height, 1);
        return aspect >= 1
            ? { w: base, h: Math.max(2, Math.round(base / aspect)) }
            : { w: Math.max(2, Math.round(base * aspect)), h: base };
    };

    let velocity: DoubleFBO;
    let dye: DoubleFBO;
    let pressure: DoubleFBO;
    let divergence: FBO;
    let curl: FBO;

    const alloc = () => {
        const sim = dims(SIM);
        const dyeDim = dims(DYE);
        velocity = makeDouble(sim.w, sim.h);
        dye = makeDouble(dyeDim.w, dyeDim.h);
        pressure = makeDouble(sim.w, sim.h);
        divergence = makeFBO(sim.w, sim.h);
        curl = makeFBO(sim.w, sim.h);
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(window.innerWidth * dpr);
        canvas.height = Math.round(window.innerHeight * dpr);
        alloc();
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const bind = (p: NonNullable<ReturnType<typeof program>>, target: FBO | null) => {
        gl.useProgram(p.prog);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
        gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
    };
    const attach = (p: NonNullable<ReturnType<typeof program>>, name: string, tex: WebGLTexture, unit: number) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(p.uniforms[name], unit);
    };
    const quad = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Theme dye colours, read from the same tokens the site inks itself with.
    let ink: [number, number, number] = [0.09, 0.1, 0.11];
    let accent: [number, number, number] = [0.15, 0.26, 0.38];
    let dark = 0;
    const hex = (css: string): [number, number, number] => {
        const m = css.trim().match(/^#([0-9a-f]{6})$/i);
        if (!m) return [0.5, 0.5, 0.5];
        const v = m[1];
        return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) as [number, number, number];
    };
    const readTheme = () => {
        const cs = getComputedStyle(document.documentElement);
        dark = document.documentElement.classList.contains("dark") ? 1 : 0;
        ink = hex(cs.getPropertyValue("--ink"));
        accent = hex(cs.getPropertyValue("--accent"));
    };
    readTheme();
    const themeObserver = new MutationObserver(readTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const splat = (x: number, y: number, dx: number, dy: number, dyeMix: [number, number, number], radius = SPLAT_RADIUS) => {
        const p = progs.splat!;
        bind(p, velocity.write);
        attach(p, "uTarget", velocity.read.tex, 0);
        gl.uniform1f(p.uniforms.uAspect, canvas.width / canvas.height);
        gl.uniform2f(p.uniforms.uPoint, x, y);
        gl.uniform3f(p.uniforms.uColor, dx, dy, 0);
        gl.uniform1f(p.uniforms.uRadius, radius);
        quad();
        velocity.swap();
        bind(p, dye.write);
        attach(p, "uTarget", dye.read.tex, 0);
        gl.uniform3f(p.uniforms.uColor, dyeMix[0], dyeMix[1], dyeMix[2]);
        quad();
        dye.swap();
    };

    // Pointer stirs the water.
    let px = -1;
    let py = -1;
    const onPointer = (e: PointerEvent) => {
        const x = e.clientX / window.innerWidth;
        const y = 1 - e.clientY / window.innerHeight;
        if (px >= 0) {
            const dx = (x - px) * SPLAT_FORCE;
            const dy = (y - py) * SPLAT_FORCE;
            if (Math.abs(dx) + Math.abs(dy) > 0.4) {
                const accentBias = Math.random() < 0.3 ? 0.5 : 0.06;
        splat(x, y, dx, dy, [0.22, accentBias * 0.35, 0.07]);
            }
        }
        px = x;
        py = y;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // Autonomous emitters: two slow orbits keep the tray alive untouched.
    const emitters = [
        { phase: 0, speed: 0.06, rx: 0.12, ry: 0.26, cx: 0.1, cy: 0.55 },
        { phase: Math.PI, speed: -0.045, rx: 0.12, ry: 0.28, cx: 0.9, cy: 0.42 },
    ];
    let emitClock = 0;

    const step = (dt: number, t: number) => {
        const simTexel = [1 / velocity.read.w, 1 / velocity.read.h];

        emitClock += dt;
        if (emitClock > 0.16) {
            emitClock = 0;
            for (const em of emitters) {
                const a = t * em.speed * Math.PI * 2 + em.phase;
                const x = em.cx + Math.cos(a) * em.rx;
                const y = em.cy + Math.sin(a * 1.3) * em.ry;
                const dx = -Math.sin(a) * em.rx * em.speed * 900;
                const dy = Math.cos(a * 1.3) * em.ry * em.speed * 900;
                const accentBias = em.speed > 0 ? 0.05 : 0.4;
                splat(x, y, dx, dy, [0.12, accentBias * 0.3, 0.04], SPLAT_RADIUS * 1.8);
            }
        }

        let p = progs.curl!;
        bind(p, curl);
        attach(p, "uVelocity", velocity.read.tex, 0);
        gl.uniform2f(p.uniforms.uTexel, simTexel[0], simTexel[1]);
        quad();

        p = progs.vorticity!;
        bind(p, velocity.write);
        attach(p, "uVelocity", velocity.read.tex, 0);
        attach(p, "uCurl", curl.tex, 1);
        gl.uniform2f(p.uniforms.uTexel, simTexel[0], simTexel[1]);
        gl.uniform1f(p.uniforms.uCurlAmt, CURL);
        gl.uniform1f(p.uniforms.uDt, dt);
        quad();
        velocity.swap();

        p = progs.divergence!;
        bind(p, divergence);
        attach(p, "uVelocity", velocity.read.tex, 0);
        gl.uniform2f(p.uniforms.uTexel, simTexel[0], simTexel[1]);
        quad();

        p = progs.pressure!;
        attach(p, "uDivergence", divergence.tex, 1);
        gl.uniform2f(p.uniforms.uTexel, simTexel[0], simTexel[1]);
        for (let i = 0; i < PRESSURE_ITERS; i++) {
            bind(p, pressure.write);
            attach(p, "uPressure", pressure.read.tex, 0);
            quad();
            pressure.swap();
        }

        p = progs.gradient!;
        bind(p, velocity.write);
        attach(p, "uPressure", pressure.read.tex, 0);
        attach(p, "uVelocity", velocity.read.tex, 1);
        gl.uniform2f(p.uniforms.uTexel, simTexel[0], simTexel[1]);
        quad();
        velocity.swap();

        p = progs.advect!;
        bind(p, velocity.write);
        attach(p, "uVelocity", velocity.read.tex, 0);
        attach(p, "uSource", velocity.read.tex, 0);
        gl.uniform2f(p.uniforms.uTexel, simTexel[0], simTexel[1]);
        gl.uniform1f(p.uniforms.uDt, dt);
        gl.uniform1f(p.uniforms.uDiss, VEL_DISS);
        quad();
        velocity.swap();

        bind(p, dye.write);
        attach(p, "uVelocity", velocity.read.tex, 0);
        attach(p, "uSource", dye.read.tex, 1);
        gl.uniform2f(p.uniforms.uTexel, simTexel[0], simTexel[1]);
        gl.uniform1f(p.uniforms.uDiss, DYE_DISS);
        quad();
        dye.swap();
    };

    const render = () => {
        const p = progs.display!;
        bind(p, null);
        attach(p, "uDye", dye.read.tex, 0);
        gl.uniform3f(p.uniforms.uInk, ink[0], ink[1], ink[2]);
        gl.uniform3f(p.uniforms.uAccent, accent[0], accent[1], accent[2]);
        gl.uniform1f(p.uniforms.uDark, dark);
        gl.uniform2f(p.uniforms.uTexel, 1.5 / dye.read.w, 1.5 / dye.read.h);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        quad();
        gl.disable(gl.BLEND);
    };

    const frame = (now: number) => {
        raf = 0;
        if (!running || dead) return;
        const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
        last = now;
        step(dt, now / 1000);
        render();
        raf = requestAnimationFrame(frame);
    };
    const start = () => {
        if (!raf && running && !dead && !document.hidden) {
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

    const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
        raf = 0;
    };
    const onPref = () => {
        if (reduce.matches || forced.matches) stop();
        else {
            running = true;
            start();
        }
    };
    reduce.addEventListener("change", onPref);
    forced.addEventListener("change", onPref);

    const onLost = (e: Event) => {
        e.preventDefault();
        dead = true;
        stop();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    // An opening stir so the first frame is already alive.
    splat(0.09, 0.62, 130, 60, [0.3, 0.05, 0.08], SPLAT_RADIUS * 2);
    splat(0.91, 0.4, -110, -45, [0.06, 0.18, 0.04], SPLAT_RADIUS * 2);
    start();

    return () => {
        dead = true;
        stop();
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", onVisibility);
        reduce.removeEventListener("change", onPref);
        forced.removeEventListener("change", onPref);
        canvas.removeEventListener("webglcontextlost", onLost);
        themeObserver.disconnect();
        const ext = gl.getExtension("WEBGL_lose_context");
        ext?.loseContext();
    };
});
</script>

<canvas bind:this={canvas} class="ink-flow" aria-hidden="true"></canvas>

<style>
    .ink-flow {
        position: fixed;
        inset: 0;
        z-index: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce), (forced-colors: active) {
        .ink-flow {
            display: none;
        }
    }
</style>
