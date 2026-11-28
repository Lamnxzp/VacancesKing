import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Full-screen fluid mesh gradient & liquid silk shader (Stripe / Apple style)
const FRAGMENT_SHADER = `
precision highp float;

uniform float uTime;
uniform vec2 uRes;
uniform vec2 uView;
uniform vec2 uPointer;
uniform float uProgress;
uniform float uLight;
uniform vec3 uBg;
uniform vec3 uColorA;
uniform vec3 uColorB;

// Smooth 2D Simplex Noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  // Normalize by viewport height (uView.y) rather than full canvas height (uRes.y)
  // so overscroll bleed and taller scrollable views never stretch or zoom the mesh.
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / max(1.0, uView.y);

  // Smooth interactive drift with mouse
  p -= uPointer * 0.12;
  float t = uTime * 0.14;

  // Layered fluid mesh warp (organic, full-bleed, zero seams)
  float n1 = snoise(p * 0.85 + vec2(t * 0.7, -t * 0.4));
  float n2 = snoise(p * 1.15 + vec2(-t * 0.5, t * 0.65) + n1 * 0.65);
  float n3 = snoise(p * 0.65 - vec2(t * 0.3, t * 0.45) + n2 * 0.5);

  // Derive a rich 3rd complementary highlight tint from the seasonal pair
  vec3 uColorC = mix(uColorA, uColorB, 0.5) * mix(1.25, 1.05, uLight) + mix(vec3(0.06, 0.05, 0.09), vec3(0.02), uLight);

  // Smooth spatial color pools covering 100% of the screen
  float wA = smoothstep(-0.55, 0.75, n1 * 0.65 + n2 * 0.35 + p.x * 0.28);
  float wB = smoothstep(-0.55, 0.75, n2 * 0.6 + n3 * 0.4 - p.y * 0.32);
  float wC = smoothstep(-0.2, 0.85, n3 * 0.7 - n1 * 0.3 + sin(p.x - p.y + t) * 0.25);

  // Base ambient tint so the screen is NEVER flat black
  vec3 base = mix(uBg + (uColorA + uColorB) * 0.14, uBg, uLight);
  vec3 col = base;

  float k = mix(0.78, 0.65, uLight);
  col = mix(col, uColorA, wA * k);
  col = mix(col, uColorB, wB * k * 0.88);
  col = mix(col, uColorC, wC * mix(0.42, 0.32, uLight));

  // Soft liquid-silk specular crest
  float silk = pow(smoothstep(0.15, 0.95, 0.5 + 0.5 * sin(n2 * 3.2 + p.x * 1.4 - t * 1.2 + uProgress * 3.1415)), 2.2);
  col += mix(uColorA, uColorB, 0.5) * silk * mix(0.18, 0.09, uLight);

  // Fine cinema grain
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 60.0) - 0.5) * 0.024;
  col += grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log || "Shader compilation failed");
  }
  return shader;
}

export default function ShaderCanvas({
  palette,
  progress = 0,
  isLight = false,
  enabled = true,
}) {
  const canvasRef = useRef(null);
  const targetRef = useRef({ palette, progress, isLight });

  useEffect(() => {
    targetRef.current = { palette, progress, isLight };
  }, [palette, progress, isLight]);

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) return undefined;

    let program;
    let vs;
    let fs;
    let buffer;
    let raf = 0;
    let lost = false;

    try {
      vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program));
      }

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
    } catch (err) {
      console.warn("WebGL mesh fallback:", err);
      return undefined;
    }

    const posLoc = gl.getAttribLocation(program, "aPos");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uRes = gl.getUniformLocation(program, "uRes");
    const uView = gl.getUniformLocation(program, "uView");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uProgress = gl.getUniformLocation(program, "uProgress");
    const uLight = gl.getUniformLocation(program, "uLight");
    const uBg = gl.getUniformLocation(program, "uBg");
    const uColorA = gl.getUniformLocation(program, "uColorA");
    const uColorB = gl.getUniformLocation(program, "uColorB");

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const initPal = targetRef.current.palette;
    const curBg = [...initPal[0]];
    const curA = [...initPal[1]];
    const curB = [...initPal[2]];
    let curLight = targetRef.current.isLight ? 1 : 0;

    let viewW = 1;
    let viewH = 1;

    const resize = () => {
      if (lost) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cssW = canvas.clientWidth || window.innerWidth;
      const cssH = canvas.clientHeight || window.innerHeight;
      const w = Math.max(1, Math.floor(cssW * dpr));
      const h = Math.max(1, Math.floor(cssH * dpr));
      viewW = Math.max(1, Math.floor(window.innerWidth * dpr));
      viewH = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const startTs = performance.now();

    const renderFrame = (now) => {
      if (lost) return;
      const elapsed = motion.matches ? 2.0 : (now - startTs) * 0.001;

      const {
        palette: tgt,
        progress: prog,
        isLight: light,
      } = targetRef.current;
      const lerp = 0.05;
      for (let i = 0; i < 3; i++) {
        curBg[i] += (tgt[0][i] - curBg[i]) * lerp;
        curA[i] += (tgt[1][i] - curA[i]) * lerp;
        curB[i] += (tgt[2][i] - curB[i]) * lerp;
      }
      curLight += ((light ? 1 : 0) - curLight) * lerp;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uView, viewW, viewH);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uProgress, prog / 100);
      gl.uniform1f(uLight, curLight);
      gl.uniform3fv(uBg, curBg);
      gl.uniform3fv(uColorA, curA);
      gl.uniform3fv(uColorB, curB);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const loop = (now) => {
      raf = 0;
      if (document.hidden || lost) return;
      renderFrame(now);
      if (!motion.matches) raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (document.hidden || lost) return;
      if (motion.matches) renderFrame(performance.now());
      else raf = requestAnimationFrame(loop);
    };

    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.ty = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };

    const onContextLost = (e) => {
      e.preventDefault();
      lost = true;
      cancelAnimationFrame(raf);
    };

    resize();
    kick();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", kick);
    motion.addEventListener("change", kick);
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", kick);
      motion.removeEventListener("change", kick);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="vk-shader-layer" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
