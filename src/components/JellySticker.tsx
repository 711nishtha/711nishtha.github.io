import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, scrollVelocity } from '../lib/motion';

/**
 * The avatar, printed on a soft sticker you can grab and stretch.
 *
 * A grid of nodes, each held to its rest position by a spring and coupled to its
 * neighbours (a damped membrane). Grabbing pins a Gaussian handful of nodes to the
 * pointer; releasing lets the membrane ring back. The physics runs at a fixed
 * 1/240 s step so it behaves identically at 60 Hz and 144 Hz, and the loop sleeps
 * whenever the sheet is at rest or off-screen.
 */

const N = 34; // cells per side
const M = N + 1; // nodes per side
const OVER = 1.56; // canvas extent relative to the sticker, so stretches never clip
const H = 1 / 240;
const K_REST = 120; // spring to rest position
const K_NEIGH = 2600; // membrane coupling
const DAMP = 7.5;
const BORDER = 0.034;
const RADIUS = 0.11;

const VS = `
attribute vec2 a_rest; attribute vec2 a_disp; attribute float a_shade;
uniform float u_over; uniform float u_tilt;
varying vec2 v_uv; varying float v_shade;
void main(){
  v_uv = a_rest; v_shade = a_shade;
  vec2 p = a_rest + a_disp - 0.5;
  float c = cos(u_tilt), s = sin(u_tilt);
  p = vec2(c*p.x - s*p.y, s*p.x + c*p.y);
  gl_Position = vec4(p.x * 2.0 / u_over, -p.y * 2.0 / u_over, 0.0, 1.0);
}`;

const FS = `
precision mediump float;
uniform sampler2D u_tex; uniform float u_border; uniform float u_radius; uniform float u_px;
varying vec2 v_uv; varying float v_shade;
float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
void main(){
  vec2 p = v_uv - 0.5;
  float outer = rbox(p, vec2(0.5), u_radius);
  float inner = rbox(p, vec2(0.5 - u_border), u_radius - u_border * 0.6);
  float aOuter = 1.0 - smoothstep(-u_px, u_px, outer);
  if (aOuter <= 0.0) discard;
  vec2 iuv = (v_uv - u_border) / (1.0 - 2.0 * u_border);
  vec3 img = texture2D(u_tex, clamp(iuv, 0.0, 1.0)).rgb;
  vec3 paper = vec3(0.985, 0.972, 0.945);
  float mImg = 1.0 - smoothstep(-u_px, u_px, inner);
  vec3 col = mix(paper, img, mImg) * v_shade;
  gl_FragColor = vec4(col * aOuter, aOuter);
}`;

type Props = { src: string; alt: string; tiltDeg?: number; className?: string };

export function JellySticker({ src, alt, tiltDeg = -6, className = '' }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pokeRef = useRef<() => void>(() => {});
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) return;

    const tilt = (tiltDeg * Math.PI) / 180;
    const count = M * M;
    const rest = new Float32Array(count * 2);
    const ux = new Float32Array(count), uy = new Float32Array(count);
    const vx = new Float32Array(count), vy = new Float32Array(count);
    const dyn = new Float32Array(count * 3);
    for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++) { rest[k++] = i / N; rest[k++] = j / N; }
    const idx = new Uint16Array(N * N * 6);
    for (let j = 0, k = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * M + i, b = a + 1, c = a + M, d = c + 1;
        idx.set([a, c, b, b, c, d], k);
        k += 6;
      }

    // ——— GL setup ———
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const restBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, restBuf);
    gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
    const aRest = gl.getAttribLocation(prog, 'a_rest');
    gl.enableVertexAttribArray(aRest);
    gl.vertexAttribPointer(aRest, 2, gl.FLOAT, false, 0, 0);

    const dynBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
    const aDisp = gl.getAttribLocation(prog, 'a_disp');
    const aShade = gl.getAttribLocation(prog, 'a_shade');
    gl.enableVertexAttribArray(aDisp);
    gl.vertexAttribPointer(aDisp, 2, gl.FLOAT, false, 12, 0);
    gl.enableVertexAttribArray(aShade);
    gl.vertexAttribPointer(aShade, 1, gl.FLOAT, false, 12, 8);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

    const U = (n: string) => gl.getUniformLocation(prog, n);
    gl.uniform1f(U('u_over'), OVER);
    gl.uniform1f(U('u_tilt'), tilt);
    gl.uniform1f(U('u_border'), BORDER);
    gl.uniform1f(U('u_radius'), RADIUS);
    const uPx = U('u_px');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    // ——— sizing ———
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      canvas.width = w;
      canvas.height = w;
      gl.viewport(0, 0, w, w);
      gl.uniform1f(uPx, 1.2 / (w / OVER));
      wakeUp();
    };
    const ro = new ResizeObserver(resize);

    // ——— physics ———
    let brush: { u: number; v: number; nodes: [number, number, number, number][]; px: number; py: number } | null = null;

    function step(dt: number) {
      for (let j = 0; j < M; j++)
        for (let i = 0; i < M; i++) {
          const k = j * M + i;
          const l = i > 0 ? k - 1 : k, r = i < N ? k + 1 : k, t = j > 0 ? k - M : k, b = j < N ? k + M : k;
          const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k];
          const ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
          vx[k] += (K_NEIGH * lx * (N / 34) - K_REST * ux[k] - DAMP * vx[k]) * dt;
          vy[k] += (K_NEIGH * ly * (N / 34) - K_REST * uy[k] - DAMP * vy[k]) * dt;
        }
      if (brush)
        for (const [k, w, u0, v0] of brush.nodes) {
          const K = 2400 * w, D = 70 * w;
          vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
          vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
        }
      for (let k = 0; k < count; k++) { ux[k] += vx[k] * dt; uy[k] += vy[k] * dt; }
    }

    function impulse(u: number, v: number, dx: number, dy: number, radius: number) {
      const r2 = radius * radius;
      for (let k = 0; k < count; k++) {
        const ax = rest[k * 2] - u, ay = rest[k * 2 + 1] - v;
        const w = Math.exp(-(ax * ax + ay * ay) / r2);
        vx[k] += dx * w;
        vy[k] += dy * w;
      }
      wakeUp();
    }

    function energy() {
      let e = 0;
      for (let k = 0; k < count; k++) e += vx[k] * vx[k] + vy[k] * vy[k] + 40 * (ux[k] * ux[k] + uy[k] * uy[k]);
      return e / count;
    }

    // ——— pointer mapping: undo the tilt so a grab lands where it looks like it does ———
    // The canvas rect is cached and only re-read after a scroll or resize, so the
    // page-wide pointermove listener never forces a layout.
    let rect: DOMRect | null = null;
    const invalidate = () => (rect = null);
    const getRect = () => (rect ??= canvas.getBoundingClientRect());
    const toUv = (x: number, y: number) => {
      const r = getRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const s = r.width / OVER; // sticker size in px (canvas is square & unrotated)
      const dx = (x - cx) / s, dy = (y - cy) / s;
      const c = Math.cos(-tilt), sn = Math.sin(-tilt);
      return [c * dx - sn * dy + 0.5, sn * dx + c * dy + 0.5] as const;
    };
    const inside = (u: number, v: number) => u > 0.01 && v > 0.01 && u < 0.99 && v < 0.99;

    let pressed = false;
    let lastX = 0, lastY = 0;
    let pointerId = -1;

    const onDown = (e: PointerEvent) => {
      const [u, v] = toUv(e.clientX, e.clientY);
      if (!inside(u, v)) return;
      pressed = true;
      pointerId = e.pointerId;
      wrap.setPointerCapture(e.pointerId);
      const nodes: [number, number, number, number][] = [];
      const r2 = 0.3 * 0.3;
      for (let k = 0; k < count; k++) {
        const dx = rest[k * 2] + ux[k] - u, dy = rest[k * 2 + 1] + uy[k] - v;
        const w = Math.exp(-(dx * dx + dy * dy) / r2);
        if (w > 0.02) nodes.push([k, w, ux[k], uy[k]]);
      }
      brush = { u, v, nodes, px: 0, py: 0 };
      wrap.dataset.state = 'grab';
      wakeUp();
      e.preventDefault();
    };
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      const [u, v] = toUv(e.clientX, e.clientY);
      if (pressed && brush) {
        let px = u - brush.u, py = v - brush.v;
        const L = Math.hypot(px, py), lim = 0.3;
        if (L > 0) {
          const k = (lim * (1 - Math.exp(-L / lim))) / L; // soft saturation: never tears
          px *= k;
          py *= k;
        }
        brush.px = px;
        brush.py = py;
        wakeUp();
      } else if (inside(u, v) && e.pointerType === 'mouse') {
        // Rubbing the surface: accumulate, and apply once per animation frame.
        const s = getRect().width / OVER;
        rub.u = u;
        rub.v = v;
        rub.dx += (dx / s) * 1.4;
        rub.dy += (dy / s) * 1.4;
        rub.on = true;
        wakeUp();
      }
    };
    const rub = { u: 0, v: 0, dx: 0, dy: 0, on: false };
    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      brush = null;
      delete wrap.dataset.state;
      if (pointerId >= 0 && wrap.hasPointerCapture(pointerId)) wrap.releasePointerCapture(pointerId);
      wakeUp();
    };

    wrap.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    pokeRef.current = () => {
      impulse(0.5, 0.42, 0, 2.2, 0.32);
      impulse(0.3, 0.6, -0.9, 0, 0.2);
    };

    // ——— loop ———
    let raf = 0, running = false, visible = true, acc = 0, last = performance.now(), lastScroll = 0;
    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // scroll makes the sticker jiggle: the top lags behind the bottom
      const sv = scrollVelocity();
      const dsv = sv - lastScroll;
      lastScroll = sv;
      if (Math.abs(dsv) > 0.4 && !pressed) impulse(0.5, 0.1, 0, -dsv * 0.03, 0.45);
      if (rub.on) {
        impulse(rub.u, rub.v, rub.dx, rub.dy, 0.12);
        rub.dx = rub.dy = 0;
        rub.on = false;
      }
      acc += dt;
      let steps = 0;
      while (acc >= H && steps < 14) { step(H); acc -= H; steps++; }
      if (steps === 14) acc = 0;

      // upload displacement + shading (stretch → lighter, compression → darker)
      for (let j = 0, o = 0; j < M; j++)
        for (let i = 0; i < M; i++) {
          const k = j * M + i;
          dyn[o++] = ux[k];
          dyn[o++] = uy[k];
          let sh = 1;
          if (i > 0 && i < N && j > 0 && j < N) {
            const div = (ux[k + 1] - ux[k - 1] + uy[k + M] - uy[k - M]) * N * 0.5;
            sh = Math.max(0.86, Math.min(1.1, 1 + div * 0.18));
          }
          dyn[o++] = sh;
        }
      gl!.bindBuffer(gl!.ARRAY_BUFFER, dynBuf);
      gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, dyn);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawElements(gl!.TRIANGLES, idx.length, gl!.UNSIGNED_SHORT, 0);

      if (!visible || (!pressed && energy() < 1e-7)) { running = false; return; }
      raf = requestAnimationFrame(frame);
    }
    function wakeUp() {
      if (running || !visible || !ready) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) wakeUp();
    });

    // ——— texture ———
    let ready = false;
    let disposed = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(U('u_tex'), 0);
      ready = true;
      setLive(true);
      resize();
      ro.observe(canvas);
      io.observe(wrap);
      // a small hello once it is on screen
      setTimeout(() => impulse(0.5, 0.35, 0, -1.6, 0.4), 900);
    };
    img.src = src;

    return () => {
      disposed = true;
      img.onload = null;
      running = false;
      visible = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      // Deliberately not calling loseContext(): React may re-run this effect on the
      // same canvas (StrictMode), and getContext() would hand back the dead context.
    };
  }, [src, tiltDeg]);

  return (
    <div
      ref={wrapRef}
      className={`group relative aspect-square touch-pan-y select-none ${live ? 'cursor-grab data-[state=grab]:cursor-grabbing' : ''} ${className}`}
    >
      {/* Contact shadow — a static gradient, so the moving sheet never re-rasterises a filter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[9%] left-[4%] right-[8%] h-[22%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(23,18,15,.3),rgba(23,18,15,.1)_55%,transparent)]"
      />
      {/* Static sticker: shown until WebGL is ready, and always under reduced motion */}
      <img
        src={src}
        alt={alt}
        width={720}
        height={720}
        fetchPriority="high"
        draggable={false}
        className="absolute inset-0 h-full w-full rounded-[11%] border-[clamp(6px,1.2vw,12px)] border-[#fbf8f1] object-cover shadow-[0_18px_40px_-18px_rgba(23,18,15,.55)] transition-opacity duration-300"
        style={{ transform: `rotate(${tiltDeg}deg)`, opacity: live ? 0 : 1 }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${OVER * 100}%` }}
      />
      {live && (
        <button
          type="button"
          onClick={() => pokeRef.current()}
          className="label absolute -bottom-9 right-0 whitespace-nowrap py-2 text-muted transition-colors hover:text-red max-md:hidden"
        >
          <span aria-hidden="true">↳ </span>drag me — or poke
        </button>
      )}
    </div>
  );
}
