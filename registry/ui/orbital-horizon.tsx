"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type OrbitalHorizonPreset = "Dawn" | "Eclipse" | "Solaris" | "Nebula" | "Cryo";

export const ORBITAL_HORIZON_PRESETS: Record<
  OrbitalHorizonPreset,
  {
    warmColor: string;
    coolColor: string;
    backgroundColor: string;
    horizon: number;
    curvature: number;
    sunPosition: number;
    sunrise: number;
    spread: number;
    atmosphere: number;
    thickness: number;
    rim: number;
    flare: number;
    airglow: number;
    clouds: number;
    stars: number;
    aurora: number;
    bloom: number;
  }
> = {
  Dawn: {
    warmColor: "#FF9FFC",
    coolColor: "#5227FF",
    backgroundColor: "#0A0A0A",
    horizon: 0.72,
    curvature: 1.0,
    sunPosition: 0.15,
    sunrise: 1.0,
    spread: 0.4,
    atmosphere: 1.0,
    thickness: 1.0,
    rim: 1.0,
    flare: 1.0,
    airglow: 0.5,
    clouds: 0.5,
    stars: 0.5,
    aurora: 1.0,
    bloom: 0.5,
  },
  Eclipse: {
    warmColor: "#FDBA74",
    coolColor: "#4338CA",
    backgroundColor: "#050507",
    horizon: 0.7,
    curvature: 1.15,
    sunPosition: 0.0,
    sunrise: 0.85,
    spread: 0.35,
    atmosphere: 1.1,
    thickness: 0.9,
    rim: 1.25,
    flare: 1.35,
    airglow: 0.4,
    clouds: 0.35,
    stars: 0.85,
    aurora: 0.6,
    bloom: 0.65,
  },
  Solaris: {
    warmColor: "#FDE047",
    coolColor: "#EA580C",
    backgroundColor: "#0B0706",
    horizon: 0.74,
    curvature: 0.95,
    sunPosition: -0.2,
    sunrise: 1.2,
    spread: 0.55,
    atmosphere: 1.25,
    thickness: 1.15,
    rim: 1.1,
    flare: 1.25,
    airglow: 0.65,
    clouds: 0.65,
    stars: 0.35,
    aurora: 0.4,
    bloom: 0.6,
  },
  Nebula: {
    warmColor: "#67E8F9",
    coolColor: "#A855F7",
    backgroundColor: "#07060B",
    horizon: 0.71,
    curvature: 1.05,
    sunPosition: 0.25,
    sunrise: 0.95,
    spread: 0.45,
    atmosphere: 1.15,
    thickness: 1.1,
    rim: 1.05,
    flare: 0.9,
    airglow: 0.8,
    clouds: 0.55,
    stars: 0.75,
    aurora: 1.4,
    bloom: 0.55,
  },
  Cryo: {
    warmColor: "#E0F2FE",
    coolColor: "#0284C7",
    backgroundColor: "#05080D",
    horizon: 0.73,
    curvature: 1.0,
    sunPosition: 0.1,
    sunrise: 0.9,
    spread: 0.38,
    atmosphere: 0.95,
    thickness: 0.95,
    rim: 1.15,
    flare: 0.85,
    airglow: 0.55,
    clouds: 0.45,
    stars: 0.7,
    aurora: 1.15,
    bloom: 0.45,
  },
};

export interface OrbitalHorizonProps extends React.HTMLAttributes<HTMLDivElement> {
  preset?: OrbitalHorizonPreset;
  warmColor?: string;
  coolColor?: string;
  backgroundColor?: string;
  horizon?: number;
  curvature?: number;
  tilt?: number;
  sunPosition?: number;
  sunrise?: number;
  spread?: number;
  atmosphere?: number;
  thickness?: number;
  rim?: number;
  flare?: number;
  airglow?: number;
  clouds?: number;
  stars?: number;
  aurora?: number;
  speed?: number;
  drift?: number;
  parallax?: number;
  bloom?: number;
  grain?: number;
  autoAurora?: boolean;
  interactive?: boolean;
  intro?: boolean;
  paused?: boolean;
}

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uWarm;
uniform vec3 uCool;
uniform vec3 uBg;
uniform float uHorizon;
uniform float uCurvature;
uniform float uTilt;
uniform float uSunPos;
uniform float uSunrise;
uniform float uSpread;
uniform float uAtmosphere;
uniform float uThickness;
uniform float uRim;
uniform float uFlare;
uniform float uAirglow;
uniform float uClouds;
uniform float uStars;
uniform float uAurora;
uniform float uDrift;
uniform float uParallax;
uniform float uBloom;
uniform float uGrain;
uniform float uAutoAurora;
uniform float uIntro;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = p * 2.03 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return v;
}

float starLayer(vec2 uv, float scale, float density) {
  vec2 gv = fract(uv * scale) - 0.5;
  vec2 id = floor(uv * scale);
  float rnd = hash21(id);
  if (rnd < 1.0 - density) return 0.0;
  vec2 off = vec2(hash21(id + 11.3), hash21(id + 27.9)) - 0.5;
  float d = length(gv - off * 0.65);
  float twinkle = 0.65 + 0.35 * sin(uTime * (1.2 + rnd * 2.5) + rnd * 6.283);
  return smoothstep(0.09, 0.0, d) * twinkle * (0.35 + 0.65 * fract(rnd * 17.3));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);

  // Subtle pointer parallax & tilt rotation
  vec2 ptr = (uPointer - 0.5) * uParallax * 0.08;
  float rad = radians(uTilt);
  mat2 rot = mat2(cos(rad), -sin(rad), sin(rad), cos(rad));
  p = rot * p;

  // Planetary sphere limb geometry
  float R = mix(4.2, 1.25, clamp(uCurvature, 0.1, 2.0) * 0.5);
  float limbPeakY = (0.5 - uHorizon) * 1.0 + 0.18;
  vec2 planetCenter = vec2(ptr.x * 0.25, limbPeakY - R + ptr.y * 0.18);
  float distToCenter = length(p - planetCenter);
  float alt = distToCenter - R; // > 0 in space, < 0 inside planet

  vec3 col = uBg;

  // Starfield (only above planet limb)
  float spaceMask = smoothstep(-0.004, 0.012, alt);
  if (uStars > 0.001 && spaceMask > 0.001) {
    vec2 starUv = (vUv - 0.5) * vec2(aspect, 1.0) + ptr * 0.35 + vec2(uTime * 0.002 * uDrift, 0.0);
    float s1 = starLayer(starUv, 34.0, 0.12 * uStars);
    float s2 = starLayer(starUv + 0.37, 68.0, 0.08 * uStars);
    col += vec3(0.88, 0.90, 1.0) * (s1 * 0.9 + s2 * 0.55) * spaceMask;
  }

  // Sun / horizon light source position along the limb
  float sunX = uSunPos * aspect * 0.55 + ptr.x * 0.4;
  vec2 sunDir = normalize(vec2(sunX, limbPeakY) - planetCenter);
  vec2 sunPosOnLimb = planetCenter + sunDir * R;
  float distToSun = length(p - sunPosOnLimb);
  float alongLimb = abs(p.x - sunPosOnLimb.x);

  // Atmospheric scattering & twilight glow
  float atmoScale = max(0.04, 0.13 * uThickness);
  float atmoFade = exp(-max(alt, 0.0) / atmoScale) * spaceMask;
  float sunFalloff = exp(-alongLimb / max(0.12, uSpread * 1.4));
  vec3 atmoColor = mix(uCool, uWarm, clamp(sunFalloff * 0.85 + 0.15, 0.0, 1.0));
  col += atmoColor * atmoFade * 0.52 * uAtmosphere * (0.45 + 0.55 * sunFalloff);

  // Upper-atmosphere airglow band
  float airglowBand = exp(-pow((alt - 0.035 * uThickness) / (0.045 * uThickness), 2.0)) * spaceMask;
  col += mix(uCool, uWarm, 0.35) * airglowBand * 0.22 * uAirglow;

  // Subtle aurora curtains above limb
  float auroraAmp = uAurora * (0.65 + 0.35 * uAutoAurora * sin(uTime * 0.45));
  if (auroraAmp > 0.01 && alt > 0.0) {
    float aNoise = fbm(vec2(p.x * 3.2 - uTime * 0.12 * uDrift, alt * 11.0 + uTime * 0.08));
    float aBand = exp(-max(alt - 0.015, 0.0) / (0.14 * uThickness)) * smoothstep(0.38, 0.82, aNoise);
    vec3 aCol = mix(uCool, uWarm, 0.5 + 0.5 * sin(p.x * 4.0 + uTime * 0.3));
    col += aCol * aBand * 0.22 * auroraAmp * spaceMask;
  }

  // Crisp glowing planetary rim
  float rimSharp = exp(-abs(alt) / max(0.0025, 0.0065 * uThickness));
  float rimSoft = exp(-abs(alt) / max(0.008, 0.024 * uThickness));
  vec3 rimTint = mix(uCool, uWarm, clamp(sunFalloff * 0.9, 0.0, 1.0));
  col += rimTint * (rimSharp * 1.15 + rimSoft * 0.45) * uRim * (0.55 + 0.45 * sunFalloff);

  // Solar core & horizon flare
  float flareCore = exp(-distToSun * 18.0) * uFlare * uSunrise;
  float flareHalo = exp(-distToSun * 4.5) * uFlare * uSunrise;
  float horizBeam = exp(-abs(p.y - sunPosOnLimb.y) * 55.0) * exp(-alongLimb * 3.2) * uFlare * uSunrise;
  col += mix(uWarm, vec3(1.0), 0.75) * (flareCore * 1.35 + horizBeam * 0.55);
  col += uWarm * flareHalo * 0.55 * (1.0 + uBloom * 0.6);

  // Planet surface & cloud limb haze (inside planet, alt < 0)
  float planetMask = 1.0 - spaceMask;
  if (planetMask > 0.001) {
    float cloudFbm = fbm(vec2(p.x * 5.5 + uTime * 0.04 * uDrift, (alt) * 14.0));
    float limbBounce = exp(alt / 0.07) * (0.45 + 0.55 * sunFalloff);
    vec3 surfaceCol = uBg * 0.75 + mix(uCool, uWarm, sunFalloff * 0.7) * limbBounce * 0.35;
    surfaceCol += mix(uCool, uWarm, 0.5) * cloudFbm * limbBounce * 0.28 * uClouds;
    col = mix(col, surfaceCol, planetMask);
    // Keep bright rim bleeding slightly over edge
    col += rimTint * rimSharp * 0.45 * uRim * planetMask;
  }

  // Soft bloom lift
  col += col * col * 0.22 * uBloom;

  // Film grain
  if (uGrain > 0.001) {
    float g = hash21(vUv * uResolution + fract(uTime * 13.7)) - 0.5;
    col += g * uGrain * 0.06;
  }

  col *= uIntro;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function hexToRgbNorm(hex: string): [number, number, number] {
  const c = hex.replace("#", "").trim();
  if (c.length === 3) {
    return [
      (parseInt(c[0] + c[0], 16) || 0) / 255,
      (parseInt(c[1] + c[1], 16) || 0) / 255,
      (parseInt(c[2] + c[2], 16) || 0) / 255,
    ];
  }
  if (c.length === 6) {
    return [
      (parseInt(c.slice(0, 2), 16) || 0) / 255,
      (parseInt(c.slice(2, 4), 16) || 0) / 255,
      (parseInt(c.slice(4, 6), 16) || 0) / 255,
    ];
  }
  return [0.04, 0.04, 0.04];
}

/**
 * OrbitalHorizon renders a WebGL2 planetary dawn shader with a curved limb,
 * atmospheric scattering, solar flare, starfield, clouds, and aurora curtains.
 */
export function OrbitalHorizon({
  preset = "Dawn",
  warmColor,
  coolColor,
  backgroundColor,
  horizon,
  curvature,
  tilt = 0,
  sunPosition,
  sunrise,
  spread,
  atmosphere,
  thickness,
  rim,
  flare,
  airglow,
  clouds,
  stars,
  aurora,
  speed = 0.5,
  drift = 0.5,
  parallax = 0.5,
  bloom,
  grain = 0.25,
  autoAurora = false,
  interactive = true,
  intro = true,
  paused = false,
  className,
  style,
  ...props
}: OrbitalHorizonProps) {
  const presetCfg = ORBITAL_HORIZON_PRESETS[preset] ?? ORBITAL_HORIZON_PRESETS.Dawn;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const isVisibleRef = React.useRef(true);
  const pointerRef = React.useRef({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 });

  const latestRef = React.useRef({
    warmColor: warmColor ?? presetCfg.warmColor,
    coolColor: coolColor ?? presetCfg.coolColor,
    backgroundColor: backgroundColor ?? presetCfg.backgroundColor,
    horizon: horizon ?? presetCfg.horizon,
    curvature: curvature ?? presetCfg.curvature,
    tilt,
    sunPosition: sunPosition ?? presetCfg.sunPosition,
    sunrise: sunrise ?? presetCfg.sunrise,
    spread: spread ?? presetCfg.spread,
    atmosphere: atmosphere ?? presetCfg.atmosphere,
    thickness: thickness ?? presetCfg.thickness,
    rim: rim ?? presetCfg.rim,
    flare: flare ?? presetCfg.flare,
    airglow: airglow ?? presetCfg.airglow,
    clouds: clouds ?? presetCfg.clouds,
    stars: stars ?? presetCfg.stars,
    aurora: aurora ?? presetCfg.aurora,
    speed,
    drift,
    parallax,
    bloom: bloom ?? presetCfg.bloom,
    grain,
    autoAurora,
    interactive,
    intro,
    paused,
  });

  latestRef.current = {
    warmColor: warmColor ?? presetCfg.warmColor,
    coolColor: coolColor ?? presetCfg.coolColor,
    backgroundColor: backgroundColor ?? presetCfg.backgroundColor,
    horizon: horizon ?? presetCfg.horizon,
    curvature: curvature ?? presetCfg.curvature,
    tilt,
    sunPosition: sunPosition ?? presetCfg.sunPosition,
    sunrise: sunrise ?? presetCfg.sunrise,
    spread: spread ?? presetCfg.spread,
    atmosphere: atmosphere ?? presetCfg.atmosphere,
    thickness: thickness ?? presetCfg.thickness,
    rim: rim ?? presetCfg.rim,
    flare: flare ?? presetCfg.flare,
    airglow: airglow ?? presetCfg.airglow,
    clouds: clouds ?? presetCfg.clouds,
    stars: stars ?? presetCfg.stars,
    aurora: aurora ?? presetCfg.aurora,
    speed,
    drift,
    parallax,
    bloom: bloom ?? presetCfg.bloom,
    grain,
    autoAurora,
    interactive,
    intro,
    paused,
  };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      return () => {
        canvas.removeEventListener("webglcontextlost", handleContextLost);
      };
    }

    if (gl.isContextLost()) {
      gl.getExtension("WEBGL_lose_context")?.restoreContext();
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, "aPosition");
    if (posLoc >= 0) {
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    }

    const u = {
      uResolution: gl.getUniformLocation(prog, "uResolution"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uPointer: gl.getUniformLocation(prog, "uPointer"),
      uWarm: gl.getUniformLocation(prog, "uWarm"),
      uCool: gl.getUniformLocation(prog, "uCool"),
      uBg: gl.getUniformLocation(prog, "uBg"),
      uHorizon: gl.getUniformLocation(prog, "uHorizon"),
      uCurvature: gl.getUniformLocation(prog, "uCurvature"),
      uTilt: gl.getUniformLocation(prog, "uTilt"),
      uSunPos: gl.getUniformLocation(prog, "uSunPos"),
      uSunrise: gl.getUniformLocation(prog, "uSunrise"),
      uSpread: gl.getUniformLocation(prog, "uSpread"),
      uAtmosphere: gl.getUniformLocation(prog, "uAtmosphere"),
      uThickness: gl.getUniformLocation(prog, "uThickness"),
      uRim: gl.getUniformLocation(prog, "uRim"),
      uFlare: gl.getUniformLocation(prog, "uFlare"),
      uAirglow: gl.getUniformLocation(prog, "uAirglow"),
      uClouds: gl.getUniformLocation(prog, "uClouds"),
      uStars: gl.getUniformLocation(prog, "uStars"),
      uAurora: gl.getUniformLocation(prog, "uAurora"),
      uDrift: gl.getUniformLocation(prog, "uDrift"),
      uParallax: gl.getUniformLocation(prog, "uParallax"),
      uBloom: gl.getUniformLocation(prog, "uBloom"),
      uGrain: gl.getUniformLocation(prog, "uGrain"),
      uAutoAurora: gl.getUniformLocation(prog, "uAutoAurora"),
      uIntro: gl.getUniformLocation(prog, "uIntro"),
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisibleRef.current = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    let rafId = 0;
    let simTime = 0;
    let prevNow = performance.now();
    const mountTime = prevNow;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) * 0.001));
      prevNow = now;
      if (!isVisibleRef.current || document.hidden || gl.isContextLost()) return;

      const p = latestRef.current;
      if (!p.paused) {
        simTime += dt * p.speed;
      }

      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.08;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.08;

      const introFactor = p.intro
        ? Math.min(1, (now - mountTime) / 900)
        : 1;

      const [wr, wg, wb] = hexToRgbNorm(p.warmColor);
      const [cr, cg, cb] = hexToRgbNorm(p.coolColor);
      const [br, bg, bb] = hexToRgbNorm(p.backgroundColor);

      gl.useProgram(prog);
      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, simTime);
      gl.uniform2f(u.uPointer, pointerRef.current.x, pointerRef.current.y);
      gl.uniform3f(u.uWarm, wr, wg, wb);
      gl.uniform3f(u.uCool, cr, cg, cb);
      gl.uniform3f(u.uBg, br, bg, bb);
      gl.uniform1f(u.uHorizon, p.horizon);
      gl.uniform1f(u.uCurvature, p.curvature);
      gl.uniform1f(u.uTilt, p.tilt);
      gl.uniform1f(u.uSunPos, p.sunPosition);
      gl.uniform1f(u.uSunrise, p.sunrise);
      gl.uniform1f(u.uSpread, p.spread);
      gl.uniform1f(u.uAtmosphere, p.atmosphere);
      gl.uniform1f(u.uThickness, p.thickness);
      gl.uniform1f(u.uRim, p.rim);
      gl.uniform1f(u.uFlare, p.flare);
      gl.uniform1f(u.uAirglow, p.airglow);
      gl.uniform1f(u.uClouds, p.clouds);
      gl.uniform1f(u.uStars, p.stars);
      gl.uniform1f(u.uAurora, p.aurora);
      gl.uniform1f(u.uDrift, p.drift);
      gl.uniform1f(u.uParallax, p.parallax);
      gl.uniform1f(u.uBloom, p.bloom);
      gl.uniform1f(u.uGrain, p.grain);
      gl.uniform1f(u.uAutoAurora, p.autoAurora ? 1 : 0);
      gl.uniform1f(u.uIntro, introFactor);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      setTimeout(() => {
        if (!canvas.isConnected) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }, 50);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!latestRef.current.interactive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerRef.current.targetX = (e.clientX - rect.left) / rect.width;
    pointerRef.current.targetY = 1.0 - (e.clientY - rect.top) / rect.height;
  };

  const handlePointerLeave = () => {
    pointerRef.current.targetX = 0.5;
    pointerRef.current.targetY = 0.5;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative w-full h-full overflow-hidden select-none rounded-2xl bg-[#0A0A0A]",
        className
      )}
      style={style}
      {...props}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
