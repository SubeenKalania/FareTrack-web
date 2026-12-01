import { useEffect, useRef } from "react";

const vertexSrc = `
attribute vec2 p;
void main() {
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const fragSrc = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

const vec3 base = vec3(0.039, 0.047, 0.063);
const vec3 teal = vec3(0.102, 1.0, 0.918);
const vec3 teal2 = vec3(0.118, 0.91, 0.8);
const vec3 gold = vec3(0.949, 0.769, 0.427);

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 blob(vec2 uv, vec2 center, float radius, vec3 color, float strength) {
  float d = length(uv - center);
  float w = exp(-(d * d) / (radius * radius));
  return (color - base) * strength * w;
}

void main() {
  float a = uRes.x / uRes.y;
  vec2 uv = gl_FragCoord.xy / uRes.y;
  float t = uTime * 4.0;

  vec3 col = base;
  col += blob(uv, vec2(a * (0.20 + 0.22 * sin(t * 0.33)), 0.80 - 0.30 * sin(t * 0.27 + 1.0)), 0.55, teal, 0.060);
  col += blob(uv, vec2(a * (0.85 + 0.18 * sin(t * 0.29 + 2.0)), 0.80 - 0.28 * sin(t * 0.34)), 0.50, gold, 0.060);
  col += blob(uv, vec2(a * (0.45 + 0.25 * sin(t * 0.26 + 4.0)), 0.10 + 0.25 * sin(t * 0.31 + 0.5)), 0.45, teal2, 0.080);
  col += blob(uv, vec2(a * (0.80 + 0.15 * sin(t * 0.37 + 1.0)), 0.15 + 0.25 * sin(t * 0.23 + 3.0)), 0.40, gold, 0.080);

  float noise = hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 17.0) - 1.0;
  col += noise / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`;

function makeShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function Background() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const program = gl.createProgram();
    gl.attachShader(program, makeShader(gl, gl.VERTEX_SHADER, vertexSrc));
    gl.attachShader(program, makeShader(gl, gl.FRAGMENT_SHADER, fragSrc));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frameId = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function draw(now) {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduceMotion ? 0 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduceMotion) {
        frameId = requestAnimationFrame(draw);
      }
    }

    function onResize() {
      resize();
      if (reduceMotion) {
        draw(performance.now());
      }
    }

    resize();
    frameId = requestAnimationFrame(draw);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 h-full w-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

export default Background;