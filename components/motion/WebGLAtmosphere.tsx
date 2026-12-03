'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_res;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_scroll;
  uniform float u_twist;
  uniform float u_pulse;

  vec3 hueShift(vec3 col, float hueRad) {
    const vec3 k = vec3(0.57735, 0.57735, 0.57735);
    float cosAngle = cos(hueRad);
    return vec3(col * cosAngle + cross(k, col) * sin(hueRad) + k * dot(k, col) * (1.0 - cosAngle));
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_res.xy;
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    vec2 mouse = vec2((u_mouse.x - 0.5) * aspect, (1.0 - u_mouse.y) - 0.5);
    float distMouse = length(p - mouse);
    float mouseGlow = smoothstep(0.68, 0.0, distMouse);

    // Chromatic angular swirl around pointer during active interaction & fast scroll
    float ang = atan(p.y - mouse.y, p.x - mouse.x);
    float vortex = sin(ang * 3.0 + u_time * 1.4 - distMouse * 6.0) * u_pulse * smoothstep(0.95, 0.0, distMouse);

    float t = u_time * 0.14;
    vec2 warp = vec2(
      fbm(p * 1.9 + vec2(t + u_twist * 0.25, u_scroll * 1.25)),
      fbm(p * 1.9 + vec2(-t * 0.8, u_scroll * 0.85 + 3.1))
    );

    float flow = fbm(p * 2.1 + warp * 1.4 + mouse * 0.22 + vortex * 0.14);
    float ribbon = smoothstep(0.36, 0.82, flow);

    // Shift accent ember palette smoothly through crimson -> copper -> coral -> sunset gold on scroll & twist
    float scrollAngle = sin(u_scroll * 6.2831) * 0.42 + u_twist * 0.55;
    vec3 deepEspresso = vec3(0.043, 0.024, 0.020);
    vec3 warmUmber    = hueShift(vec3(0.155, 0.055, 0.032), scrollAngle * 0.45);
    vec3 burntOrange  = hueShift(vec3(1.000, 0.353, 0.212), scrollAngle);
    vec3 emberGold    = hueShift(vec3(1.000, 0.580, 0.300), -scrollAngle * 0.7);

    vec3 col = mix(deepEspresso, warmUmber, ribbon * 0.76);
    col = mix(col, burntOrange, pow(ribbon, 2.5) * 0.28 + mouseGlow * (0.16 + u_pulse * 0.16));
    col += emberGold * smoothstep(0.65, 0.96, flow + vortex * 0.15) * (0.12 + u_pulse * 0.10);

    float vig = smoothstep(1.38, 0.26, length(p));
    col *= (0.72 + 0.28 * vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Fullscreen ambient GPU GLSL ember backdrop reactive to pointer movement & scroll depth.
 * Automatically stays dark/light-aware via subtle opacity blending in globals.
 */
export function WebGLAtmosphere() {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const resLoc = gl.getUniformLocation(program, 'u_res');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const scrollLoc = gl.getUniformLocation(program, 'u_scroll');
    const twistLoc = gl.getUniformLocation(program, 'u_twist');
    const pulseLoc = gl.getUniformLocation(program, 'u_pulse');

    let rafId = 0;
    const pointer = { tx: 0.72, ty: 0.42, cx: 0.72, cy: 0.42 };
    let pulseEnergy = 0;
    let lastY = window.scrollY;
    let smoothTwist = 0;

    const handleResize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.65;
      canvas.width = Math.max(320, Math.floor(window.innerWidth * scale));
      canvas.height = Math.max(240, Math.floor(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const handlePointer = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const speed = Math.hypot(nx - pointer.tx, ny - pointer.ty);
      pointer.tx = nx;
      pointer.ty = ny;
      pulseEnergy = Math.min(1, pulseEnergy + speed * 4.5);
    };

    const handleInteract = () => {
      pulseEnergy = 1;
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointer, { passive: true });
    window.addEventListener('pointerdown', handleInteract, { passive: true });

    const start = performance.now();
    const render = (now: number) => {
      pointer.cx += (pointer.tx - pointer.cx) * 0.08;
      pointer.cy += (pointer.ty - pointer.cy) * 0.08;

      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / docH;
      const dy = (window.scrollY - lastY) * 0.03;
      lastY = window.scrollY;
      smoothTwist += (Math.max(-1, Math.min(1, dy)) - smoothTwist) * 0.12;
      pulseEnergy *= 0.94;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - start) * 0.001);
      gl.uniform2f(mouseLoc, pointer.cx, pointer.cy);
      gl.uniform1f(scrollLoc, scrollRatio);
      gl.uniform1f(twistLoc, smoothTwist);
      gl.uniform1f(pulseLoc, pulseEnergy);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointer);
      window.removeEventListener('pointerdown', handleInteract);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-[0.45] dark-only-shader"
      style={{ mixBlendMode: 'screen' }}
      aria-hidden="true"
    />
  );
}
