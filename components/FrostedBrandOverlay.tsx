import React, { useEffect, useRef, useState, useCallback } from 'react';
import { dataService, resolveActiveSeason } from '../services/dataService';

interface FrostedBrandOverlayProps {
  isLightHeader: boolean;
  children: React.ReactNode;
}

type MeltPhase = 'frozen' | 'melting' | 'melted' | 'refreezing';

const ASSET_VERSION = '2.22';
const FROST_DARK_URL = `/assets/seasonal/frost_crust_v2.webp?v=${ASSET_VERSION}`;
const FROST_LIGHT_URL = `/assets/seasonal/frost_crust_light_v2.webp?v=${ASSET_VERSION}`;

const IDLE_REFREEZE_MS = 14000;
const MELT_DURATION_S = 3.5;
const REFREEZE_DURATION_S = 2.6;

// Canvas padding around the "Salons Aneri" wordmark (leaves breathing room for sun halo & droplets)
const PAD_LEFT = 52;
const PAD_RIGHT = 52;
const PAD_TOP = 34;
const PAD_BOTTOM = 42;

// Frost texture overhang around the wordmark (100% symmetrical coverage of "Salons Aneri")
const FROST_PAD_X = 30;
const FROST_PAD_Y = 18;

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;

uniform sampler2D uFrostTex;
uniform vec4 uFrostRect;    // (x0, y0, x1, y1) in GL bottom-up UV space
uniform float uHasTex;      // 1.0 once frost texture uploaded, 0.0 fallback procedural frost
uniform float uMelt;        // 0.0 = fully frozen, 1.0 = fully melted
uniform float uSunMode;     // 1.0 during warm sun melt, 0.0 during quiet refreeze / static frozen
uniform float uTime;        // elapsed seconds during active animation
uniform float uAspect;      // canvas width / height
uniform float uIsLight;     // 0.0 = dark hero header, 1.0 = light scrolled header

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(11.7, 7.3);
    a *= 0.5;
  }
  return v;
}

void main() {
  // Guaranteed soft fade to zero at all 4 canvas edges so no rectangle can ever appear
  float outerMask =
    smoothstep(0.0, 0.11, vUv.x) *
    (1.0 - smoothstep(0.89, 1.0, vUv.x)) *
    smoothstep(0.0, 0.13, vUv.y) *
    (1.0 - smoothstep(0.87, 1.0, vUv.y));

  if (outerMask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Normalized coordinates inside the frost overlay rectangle
  vec2 frostSize = max(vec2(0.001), uFrostRect.zw - uFrostRect.xy);
  vec2 fUv = (vUv - uFrostRect.xy) / frostSize;
  float insideFrost =
    step(0.0, fUv.x) * step(fUv.x, 1.0) *
    step(0.0, fUv.y) * step(fUv.y, 1.0);

  // Sample photorealistic feathered hoarfrost texture unconditionally (WebGL1 driver-safe)
  vec4 rawTex = texture2D(uFrostTex, clamp(fUv, 0.0, 1.0));
  vec4 texFrost = rawTex * insideFrost * uHasTex;

  // Domain-warped organic fBM field for delicate feathery frost melt fronts
  vec2 np = vec2(vUv.x * uAspect * 1.45, vUv.y * 1.45);
  vec2 warp = vec2(
    fbm(np * 1.9 + vec2(1.7, 9.2)),
    fbm(np * 1.9 + vec2(8.3, 2.8))
  );
  float crystalN = fbm(np * 3.5 + warp * 0.92);
  float fineN = fbm(np * 9.0 + warp * 1.35);
  float orgField = crystalN * 0.72 + fineN * 0.28;

  // Sun sweeps smoothly across the wordmark from upper-left to right-middle
  float sunSweep = clamp((uMelt - 0.03) / 0.80, 0.0, 1.0);
  float smoothSweep = smoothstep(0.0, 1.0, sunSweep);
  vec2 sunPos = vec2(
    mix(0.08, 0.92, smoothSweep),
    mix(0.68, 0.48, smoothSweep) + sin(sunSweep * 3.14159) * 0.09
  );

  // Overall sun envelope (wakes swiftly on scroll/hover, dissolves gracefully at end)
  float sunEnvelope =
    uSunMode *
    smoothstep(0.0, 0.08, uMelt) *
    (1.0 - smoothstep(0.76, 0.99, uMelt));

  // Melt wave: organic diagonal sweep + direct radial warmth right under the sun
  float sweepCoord = clamp(fUv.x * 0.86 + (1.0 - fUv.y) * 0.14, 0.0, 1.0);
  vec2 dSun = (vUv - sunPos) * vec2(uAspect, 1.0);
  float sunDist = length(dSun);

  float front;
  if (uSunMode > 0.5) {
    // Sunlight carves organic pockets starting from upper-left
    float radialWarm = exp(-sunDist * 2.55) * 0.36;
    float meltWave = uMelt * 1.55 - 0.18;
    front = meltWave - (sweepCoord * 0.64 + orgField * 0.42 - radialWarm);
  } else {
    // Quiet refreeze creeps back organically from outer crystalline edges
    float edgeDist = length((fUv - vec2(0.5)) * vec2(1.1, 1.6));
    float freezeWave = uMelt * 1.48 - 0.14;
    front = freezeWave - ((1.0 - edgeDist * 0.52) * 0.55 + orgField * 0.48);
  }

  // Smooth crystalline ice mask: 1 = frozen ice intact, 0 = melted clear
  float iceAlphaMask = 1.0 - smoothstep(-0.075, 0.105, front);

  // Ensure crisp ends (fully frozen at 0, fully clear at 1)
  iceAlphaMask *= (1.0 - smoothstep(0.86, 0.99, uMelt));
  if (uMelt <= 0.002) {
    iceAlphaMask = 1.0;
  }

  // Wet molten edge meniscus strictly where solid frost dissolves into warm water
  float meltRim =
    smoothstep(-0.15, -0.005, front) *
    (1.0 - smoothstep(0.015, 0.16, front)) *
    smoothstep(0.01, 0.08, uMelt) *
    (1.0 - smoothstep(0.84, 0.98, uMelt));

  // Soft cold glow behind the intact frost (strictly hits 0 inside frost bounds)
  float fDist = length(fUv - vec2(0.5));
  float coldGlowMask =
    insideFrost *
    (1.0 - smoothstep(0.08, 0.47, fDist)) *
    iceAlphaMask *
    (uIsLight > 0.5 ? 0.15 : 0.18);

  vec3 coldGlowCol = uIsLight > 0.5
    ? vec3(0.49, 0.83, 0.99)
    : vec3(0.82, 0.94, 1.0);

  // Base frost layer color + alpha
  float fAlpha = texFrost.a * iceAlphaMask * 0.96;
  vec3 fRgb = texFrost.rgb;

  // Fallback subtle procedural frost if texture hasn't finished decoding yet
  if (uHasTex < 0.5 && insideFrost > 0.5) {
    float pEdge = 1.0 - smoothstep(0.16, 0.48, fDist);
    fAlpha = smoothstep(0.45, 0.82, orgField) * pEdge * iceAlphaMask * 0.65;
    fRgb = uIsLight > 0.5 ? vec3(0.08, 0.52, 0.78) : vec3(0.90, 0.96, 1.0);
  }

  // Glistening wet molten meniscus hugging ONLY actual visible frost crystals
  float icePresence = uHasTex > 0.5
    ? texFrost.a
    : insideFrost * smoothstep(0.42, 0.78, orgField);
  float wetSheen = meltRim * smoothstep(0.06, 0.45, icePresence) * insideFrost;
  vec3 rimGold = uIsLight > 0.5 ? vec3(0.92, 0.55, 0.08) : vec3(1.0, 0.84, 0.48);
  vec3 rimAqua = uIsLight > 0.5 ? vec3(0.05, 0.65, 0.91) : vec3(0.75, 0.95, 1.0);

  // Delicate diamond sparkles flickering inside the melting crystalline meniscus
  float spCell = hash21(floor(vUv * vec2(uAspect * 44.0, 44.0)));
  float spPulse = pow(max(0.0, sin(uTime * (6.0 + spCell * 9.0) + spCell * 40.0)), 14.0);
  float sparkle = wetSheen * spPulse * step(0.80, spCell) * (uSunMode > 0.5 ? 1.0 : 0.35);

  // Warm solar subsurface illumination bleeding into nearby frost crystals
  float frostWarmth = exp(-sunDist * 2.15) * sunEnvelope * fAlpha;
  vec3 warmTint = uIsLight > 0.5 ? vec3(1.0, 0.78, 0.36) : vec3(1.0, 0.85, 0.52);
  fRgb = mix(fRgb, fRgb * 0.55 + warmTint * 0.68, clamp(frostWarmth * 0.88 + wetSheen * uSunMode * 0.55, 0.0, 1.0));

  // Compose base premultiplied color (cold glow + frost + molten rim + sparkle)
  float baseAlpha = coldGlowMask + fAlpha * (1.0 - coldGlowMask);
  vec3 basePremul = coldGlowCol * coldGlowMask + fRgb * fAlpha * (1.0 - coldGlowMask * 0.5);

  float rimAlpha = wetSheen * (uIsLight > 0.5 ? 0.65 : 0.76);
  vec3 rimCol = mix(rimAqua, rimGold, uSunMode * (0.45 + 0.55 * exp(-sunDist * 2.8)));
  basePremul = basePremul * (1.0 - rimAlpha * 0.35) + rimCol * rimAlpha;
  baseAlpha = max(baseAlpha, rimAlpha * 0.88);

  vec3 sparkleCol = uIsLight > 0.5 ? vec3(1.0, 0.90, 0.55) : vec3(1.0, 0.98, 0.88);
  basePremul += sparkleCol * sparkle * 0.95;
  baseAlpha = max(baseAlpha, sparkle * 0.82);

  // Subtle warm winter sunbeam: glowing core + atmospheric halo + soft irregular rays + lens glint
  if (sunEnvelope > 0.002) {
    float ang = atan(dSun.y, dSun.x);
    float rayWave1 = pow(0.5 + 0.5 * sin(ang * 5.0 + uTime * 0.25 + sin(ang * 3.0) * 0.65), 4.0);
    float rayWave2 = pow(0.5 + 0.5 * sin(ang * 8.0 - uTime * 0.16 + cos(ang * 2.0) * 0.9), 6.0);
    float rays = (rayWave1 * 0.65 + rayWave2 * 0.55) * exp(-sunDist * 2.6) * smoothstep(0.02, 0.14, sunDist);

    // Core + soft golden corona + wide gentle ambient warmth
    float core = exp(-sunDist * sunDist * 36.0);
    float halo = exp(-sunDist * 4.4);
    float warmth = exp(-sunDist * 1.95);

    // Thin horizontal cinema-grade warm sun glint
    float anamorphic = exp(-abs(dSun.y) * 38.0) * exp(-abs(dSun.x) * 2.2) * (uIsLight > 0.5 ? 0.24 : 0.42);

    vec3 coreCol = uIsLight > 0.5 ? vec3(1.0, 0.95, 0.72) : vec3(1.0, 0.99, 0.90);
    vec3 haloCol = uIsLight > 0.5 ? vec3(0.96, 0.62, 0.12) : vec3(1.0, 0.78, 0.34);
    vec3 warmCol = uIsLight > 0.5 ? vec3(0.92, 0.52, 0.10) : vec3(0.98, 0.64, 0.18);

    float sunIntensity = uIsLight > 0.5 ? 0.62 : 0.92;
    vec3 sunPremul =
      (warmCol * warmth * 0.24 +
       haloCol * halo * 0.54 +
       haloCol * rays * 0.36 +
       coreCol * core * 0.92 +
       coreCol * anamorphic * 0.58) * sunEnvelope * sunIntensity;

    float sunAlpha = clamp(
      (warmth * 0.20 + halo * 0.46 + rays * 0.30 + core * 0.85 + anamorphic * 0.42) * sunEnvelope * sunIntensity,
      0.0,
      1.0
    );

    basePremul = basePremul + sunPremul * (1.0 - basePremul * 0.35);
    baseAlpha = clamp(baseAlpha + sunAlpha * (1.0 - baseAlpha * 0.55), 0.0, 1.0);
  }

  // Delicate glistening meltwater droplets slipping down after the sun warms each letter
  if (uSunMode > 0.5 && uMelt > 0.16 && uMelt < 0.98) {
    float dropAccum = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float trigger = 0.20 + fi * 0.075 + hash21(vec2(fi, 3.1)) * 0.04;
      float dt = (uMelt - trigger) / 0.34;
      if (dt > 0.0 && dt < 1.0) {
        float xNorm = 0.14 + (fi / 7.0) * 0.72 + (hash21(vec2(fi, 9.4)) - 0.5) * 0.05;
        float startY = uFrostRect.y + frostSize.y * (0.30 + hash21(vec2(fi, 5.7)) * 0.16);
        float dropY = startY - (dt * dt) * 0.34;
        vec2 dp = (vUv - vec2(uFrostRect.x + frostSize.x * xNorm, dropY)) * vec2(uAspect, 1.0);
        // Slightly teardrop-elongated vertical shape
        dp.y *= 0.72;
        float r = mix(0.015, 0.025, hash21(vec2(fi, 1.9)));
        float d = length(dp);
        float body = 1.0 - smoothstep(r * 0.28, r, d);
        float glint = 1.0 - smoothstep(0.0, r * 0.45, length(dp - vec2(-r * 0.22, r * 0.24)));
        float fade = smoothstep(0.0, 0.18, dt) * (1.0 - smoothstep(0.62, 1.0, dt));
        dropAccum += (body * 0.55 + glint * 0.95) * fade;
      }
    }
    if (dropAccum > 0.01) {
      float dAlpha = clamp(dropAccum, 0.0, 0.9);
      vec3 dCol = uIsLight > 0.5 ? vec3(0.95, 0.76, 0.38) : vec3(1.0, 0.94, 0.78);
      basePremul += dCol * dAlpha * 0.85;
      baseAlpha = clamp(baseAlpha + dAlpha * 0.72, 0.0, 1.0);
    }
  }

  // Strictly clip total alpha with soft edge vignette (zero rectangular artifacts)
  basePremul *= outerMask;
  baseAlpha *= outerMask;

  // Premultiplied alpha safety clamp (never exceed alpha in RGB)
  baseAlpha = clamp(baseAlpha, 0.0, 1.0);
  basePremul = clamp(basePremul, vec3(0.0), vec3(baseAlpha));

  gl_FragColor = vec4(basePremul, baseAlpha);
}
`;

function readVisitorHidden(): boolean {
  try {
    return (
      typeof sessionStorage !== 'undefined' && sessionStorage.getItem('aneri_snow_paused') === '1'
    );
  } catch {
    return false;
  }
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const FrostedBrandOverlay: React.FC<FrostedBrandOverlayProps> = ({ isLightHeader, children }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const glRef = useRef<WebGLRenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const textureRef = useRef<WebGLTexture | null>(null);
  const uniformsRef = useRef<{
    uFrostTex: WebGLUniformLocation | null;
    uFrostRect: WebGLUniformLocation | null;
    uHasTex: WebGLUniformLocation | null;
    uMelt: WebGLUniformLocation | null;
    uSunMode: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
    uAspect: WebGLUniformLocation | null;
    uIsLight: WebGLUniformLocation | null;
  } | null>(null);

  const rafRef = useRef<number | null>(null);
  const refreezeTimerRef = useRef<number | null>(null);
  const hasTexRef = useRef<boolean>(false);
  const activeTexUrlRef = useRef<string>('');
  const isLightRef = useRef<boolean>(isLightHeader);
  const meltProgressRef = useRef<number>(0); // 0 = frozen, 1 = melted
  const sunModeRef = useRef<number>(0);
  const phaseRef = useRef<MeltPhase>('frozen');
  const animStartRef = useRef<number>(0);
  const freezeReadyAtRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() + 450 : 0);
  const lockedScrollYRef = useRef<number>(typeof window !== 'undefined' ? window.scrollY : 0);

  const [isWinterActive, setIsWinterActive] = useState<boolean>(() => {
    const cfg = dataService.getSnowConfig();
    return cfg.enabled && !readVisitorHidden() && resolveActiveSeason(cfg.seasonMode) === 'winter';
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [fallbackPhase, setFallbackPhase] = useState<MeltPhase>('frozen');
  const [frostLoadFailed, setFrostLoadFailed] = useState<boolean>(false);

  const prevWinterActiveRef = useRef<boolean>(isWinterActive);

  useEffect(() => {
    isLightRef.current = isLightHeader;
  }, [isLightHeader]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const drawFrame = useCallback((elapsedSeconds: number) => {
    const gl = glRef.current;
    const program = programRef.current;
    const u = uniformsRef.current;
    const container = containerRef.current;
    const canvas = canvasRef.current;

    if (!gl || !program || !u || !container || !canvas) return;

    const w = container.offsetWidth || 190;
    const h = container.offsetHeight || 32;
    const cw = w + PAD_LEFT + PAD_RIGHT;
    const ch = h + PAD_TOP + PAD_BOTTOM;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(cw * dpr));
    const targetH = Math.max(1, Math.round(ch * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    gl.viewport(0, 0, targetW, targetH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);

    // Compute exact normalized GL bottom-up UV bounds of the symmetrical frost overlay
    const x0 = (PAD_LEFT - FROST_PAD_X) / cw;
    const x1 = (PAD_LEFT + w + FROST_PAD_X) / cw;
    const yTop0 = (PAD_TOP - FROST_PAD_Y) / ch;
    const yTop1 = (PAD_TOP + h + FROST_PAD_Y) / ch;
    const y0 = 1.0 - yTop1;
    const y1 = 1.0 - yTop0;

    gl.activeTexture(gl.TEXTURE0);
    if (textureRef.current) {
      gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
    }

    gl.uniform1i(u.uFrostTex, 0);
    gl.uniform4f(u.uFrostRect, x0, y0, x1, y1);
    gl.uniform1f(u.uHasTex, hasTexRef.current ? 1.0 : 0.0);
    gl.uniform1f(u.uMelt, meltProgressRef.current);
    gl.uniform1f(u.uSunMode, sunModeRef.current);
    gl.uniform1f(u.uTime, elapsedSeconds);
    gl.uniform1f(u.uAspect, cw / ch);
    gl.uniform1f(u.uIsLight, isLightRef.current ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }, []);

  const uploadFrostTexture = useCallback(
    (url: string) => {
      const gl = glRef.current;
      if (!gl || activeTexUrlRef.current === url) return;
      activeTexUrlRef.current = url;
      hasTexRef.current = false;

      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const currentGl = glRef.current;
        if (!currentGl || activeTexUrlRef.current !== url) return;

        let tex = textureRef.current;
        if (!tex) {
          tex = currentGl.createTexture();
          textureRef.current = tex;
        }
        if (!tex) return;

        currentGl.bindTexture(currentGl.TEXTURE_2D, tex);
        currentGl.pixelStorei(currentGl.UNPACK_FLIP_Y_WEBGL, 1);
        currentGl.pixelStorei(currentGl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
        currentGl.texParameteri(currentGl.TEXTURE_2D, currentGl.TEXTURE_WRAP_S, currentGl.CLAMP_TO_EDGE);
        currentGl.texParameteri(currentGl.TEXTURE_2D, currentGl.TEXTURE_WRAP_T, currentGl.CLAMP_TO_EDGE);
        currentGl.texParameteri(currentGl.TEXTURE_2D, currentGl.TEXTURE_MIN_FILTER, currentGl.LINEAR);
        currentGl.texParameteri(currentGl.TEXTURE_2D, currentGl.TEXTURE_MAG_FILTER, currentGl.LINEAR);
        currentGl.texImage2D(currentGl.TEXTURE_2D, 0, currentGl.RGBA, currentGl.RGBA, currentGl.UNSIGNED_BYTE, img);

        hasTexRef.current = true;
        drawFrame(0);
      };
      img.onerror = () => {
        if (activeTexUrlRef.current === url) {
          setFrostLoadFailed(true);
        }
      };
      img.src = url;
    },
    [drawFrame]
  );

  const startMeltAnimation = useCallback(() => {
    if (!isWinterActive || reducedMotion) return;
    if (phaseRef.current !== 'frozen') return;

    phaseRef.current = 'melting';
    sunModeRef.current = 1.0;
    animStartRef.current = performance.now();
    setFallbackPhase('melting');

    if (webglFailed) {
      if (refreezeTimerRef.current) window.clearTimeout(refreezeTimerRef.current);
      refreezeTimerRef.current = window.setTimeout(() => {
        phaseRef.current = 'frozen';
        setFallbackPhase('frozen');
        lockedScrollYRef.current = window.scrollY;
        freezeReadyAtRef.current = performance.now() + 500;
      }, IDLE_REFREEZE_MS);
      return;
    }

    stopLoop();
    const tick = (now: number) => {
      const elapsed = (now - animStartRef.current) / 1000;
      const t = Math.min(1, elapsed / MELT_DURATION_S);
      meltProgressRef.current = easeInOutCubic(t);
      drawFrame(elapsed);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        sunModeRef.current = 0.0;
        meltProgressRef.current = 1.0;
        phaseRef.current = 'melted';
        drawFrame(0);
        setFallbackPhase('melted');
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [drawFrame, isWinterActive, reducedMotion, stopLoop, webglFailed]);

  const startRefreezeAnimation = useCallback(() => {
    if (!isWinterActive || reducedMotion) return;
    if (phaseRef.current === 'frozen' || phaseRef.current === 'refreezing') return;

    phaseRef.current = 'refreezing';
    sunModeRef.current = 0.0;
    animStartRef.current = performance.now();
    setFallbackPhase('refreezing');

    if (webglFailed) {
      phaseRef.current = 'frozen';
      setFallbackPhase('frozen');
      lockedScrollYRef.current = window.scrollY;
      freezeReadyAtRef.current = performance.now() + 500;
      return;
    }

    stopLoop();
    const startVal = meltProgressRef.current;
    const tick = (now: number) => {
      const elapsed = (now - animStartRef.current) / 1000;
      const t = Math.min(1, elapsed / REFREEZE_DURATION_S);
      meltProgressRef.current = startVal * (1 - easeInOutCubic(t));
      drawFrame(elapsed);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        meltProgressRef.current = 0.0;
        phaseRef.current = 'frozen';
        lockedScrollYRef.current = window.scrollY;
        freezeReadyAtRef.current = performance.now() + 500;
        drawFrame(0);
        setFallbackPhase('frozen');
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [drawFrame, isWinterActive, reducedMotion, stopLoop, webglFailed]);

  const scheduleRefreeze = useCallback(() => {
    if (refreezeTimerRef.current) window.clearTimeout(refreezeTimerRef.current);
    refreezeTimerRef.current = window.setTimeout(() => {
      startRefreezeAnimation();
    }, IDLE_REFREEZE_MS);
  }, [startRefreezeAnimation]);

  const resetInstantFrozen = useCallback(() => {
    stopLoop();
    if (refreezeTimerRef.current) window.clearTimeout(refreezeTimerRef.current);
    meltProgressRef.current = 0;
    sunModeRef.current = 0;
    phaseRef.current = 'frozen';
    lockedScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
    freezeReadyAtRef.current = typeof performance !== 'undefined' ? performance.now() + 450 : 0;
    setFallbackPhase('frozen');
    drawFrame(0);
  }, [drawFrame, stopLoop]);

  // Sync strictly with admin winter season setting AND visitor "Hide snow" toggle
  useEffect(() => {
    const syncConfig = () => {
      const cfg = dataService.getSnowConfig();
      const active = cfg.enabled && !readVisitorHidden() && resolveActiveSeason(cfg.seasonMode) === 'winter';
      if (active && !prevWinterActiveRef.current) {
        resetInstantFrozen();
      } else if (!active && prevWinterActiveRef.current) {
        stopLoop();
        if (refreezeTimerRef.current) window.clearTimeout(refreezeTimerRef.current);
      }
      prevWinterActiveRef.current = active;
      setIsWinterActive(active);
    };
    syncConfig();
    const unsubscribe = dataService.subscribe(syncConfig);
    window.addEventListener('aneri-seasonal-visibility', syncConfig);
    return () => {
      unsubscribe();
      window.removeEventListener('aneri-seasonal-visibility', syncConfig);
    };
  }, [resetInstantFrozen, stopLoop]);

  // Respect OS reduced-motion setting
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Initialize WebGL1 shader program (only when winter mode is active)
  useEffect(() => {
    if (!isWinterActive || reducedMotion || webglFailed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: 'low-power'
    });

    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setWebglFailed(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglFailed(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglFailed(true);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    glRef.current = gl;
    programRef.current = program;
    uniformsRef.current = {
      uFrostTex: gl.getUniformLocation(program, 'uFrostTex'),
      uFrostRect: gl.getUniformLocation(program, 'uFrostRect'),
      uHasTex: gl.getUniformLocation(program, 'uHasTex'),
      uMelt: gl.getUniformLocation(program, 'uMelt'),
      uSunMode: gl.getUniformLocation(program, 'uSunMode'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uAspect: gl.getUniformLocation(program, 'uAspect'),
      uIsLight: gl.getUniformLocation(program, 'uIsLight')
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    activeTexUrlRef.current = '';
    uploadFrostTexture(isLightRef.current ? FROST_LIGHT_URL : FROST_DARK_URL);
    drawFrame(0);

    const onResize = () => drawFrame(0);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      stopLoop();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (textureRef.current) {
        gl.deleteTexture(textureRef.current);
        textureRef.current = null;
      }
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      glRef.current = null;
      programRef.current = null;
      uniformsRef.current = null;
      hasTexRef.current = false;
      activeTexUrlRef.current = '';
    };
  }, [drawFrame, isWinterActive, reducedMotion, stopLoop, uploadFrostTexture, webglFailed]);

  // Swap light/dark frost texture cleanly when header transitions between hero & scrolled state
  useEffect(() => {
    setFrostLoadFailed(false);
    if (!isWinterActive || reducedMotion || webglFailed || !glRef.current) return;
    uploadFrostTexture(isLightHeader ? FROST_LIGHT_URL : FROST_DARK_URL);
    drawFrame(0);
  }, [drawFrame, isLightHeader, isWinterActive, reducedMotion, uploadFrostTexture, webglFailed]);

  // Scroll, wheel & touch triggers (strictly active in winter mode)
  useEffect(() => {
    if (!isWinterActive || reducedMotion) return;

    const triggerOrExtend = () => {
      if (performance.now() < freezeReadyAtRef.current) return;
      if (phaseRef.current === 'frozen') {
        startMeltAnimation();
        scheduleRefreeze();
      } else if (phaseRef.current === 'melting' || phaseRef.current === 'melted') {
        scheduleRefreeze();
      }
    };

    const handleScroll = () => {
      if (phaseRef.current === 'frozen') {
        if (Math.abs(window.scrollY - lockedScrollYRef.current) > 8) {
          triggerOrExtend();
        }
      } else {
        scheduleRefreeze();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 4) triggerOrExtend();
    };

    const handleTouchMove = () => triggerOrExtend();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isWinterActive, reducedMotion, scheduleRefreeze, startMeltAnimation]);

  useEffect(() => {
    return () => {
      stopLoop();
      if (refreezeTimerRef.current) window.clearTimeout(refreezeTimerRef.current);
    };
  }, [stopLoop]);

  if (!isWinterActive || reducedMotion) {
    return <>{children}</>;
  }

  const frostUrl = isLightHeader ? FROST_LIGHT_URL : FROST_DARK_URL;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        if (phaseRef.current === 'frozen') {
          startMeltAnimation();
          scheduleRefreeze();
        }
      }}
      onClick={() => {
        if (phaseRef.current === 'frozen') {
          startMeltAnimation();
          scheduleRefreeze();
        }
      }}
      className="relative inline-flex items-baseline"
    >
      {/* Crisp Brand Wordmark */}
      <span className="relative z-10">{children}</span>

      {/* GPU WebGL Shader Canvas: Feathered Frost + Warm Golden Winter Sun Melt */}
      {!webglFailed ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none select-none absolute z-20 max-w-none"
          style={{
            maxWidth: 'none',
            left: `-${PAD_LEFT}px`,
            top: `-${PAD_TOP}px`,
            width: `calc(100% + ${PAD_LEFT + PAD_RIGHT}px)`,
            height: `calc(100% + ${PAD_TOP + PAD_BOTTOM}px)`
          }}
        />
      ) : (
        /* Graceful fallback if WebGL is disabled on device */
        !frostLoadFailed && (
          <img
            src={frostUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setFrostLoadFailed(true)}
            className="pointer-events-none select-none absolute z-20 max-w-none object-fill transition-opacity duration-1000"
            style={{
              maxWidth: 'none',
              left: `-${FROST_PAD_X}px`,
              top: `-${FROST_PAD_Y}px`,
              width: `calc(100% + ${FROST_PAD_X * 2}px)`,
              height: `calc(100% + ${FROST_PAD_Y * 2}px)`,
              opacity: fallbackPhase === 'frozen' ? 0.96 : 0
            }}
          />
        )
      )}
    </div>
  );
};

export default FrostedBrandOverlay;
