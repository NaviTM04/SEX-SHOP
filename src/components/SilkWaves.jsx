import { useEffect, useRef } from "react";

const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x * .5 + .5, .5 - position.y * .5);
  gl_Position = vec4(position, 0., 1.);
}`;

// Ondula la foto de la tela en sentido contrario a sus pliegues y mueve la luz con cada onda.
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D silk;
uniform vec2 cover;
uniform float aspect;
uniform float time;
uniform float strength;
void main() {
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 across = vec2(.77, .64);
  vec2 along = vec2(-.64, .77);
  float wide = dot(p, across) * 5.2 - time * 2.7 + sin(dot(p, along) * 2.6 + time * 1.1) * 1.2;
  float fine = dot(p, vec2(.35, .94)) * 9. - time * 2.1 + sin(dot(p, across) * 3. - time) * .9;
  vec2 offset = across * cos(wide) * .022 + along * cos(fine) * .008;
  vec2 point = (uv - .5) / (1. + .07 * strength) + offset * strength / vec2(aspect, 1.);
  float light = 1. + (sin(wide) * .2 + sin(fine) * .07) * strength;
  gl_FragColor = vec4(texture2D(silk, point * cover + .5).rgb * light, 1.);
}`;

function createProgram(gl) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

// Si el equipo no puede dibujarla, no pinta nada y queda la foto fija del fondo.
export default function SilkWaves({ mobile, desktop, speed = 1 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl");
    const program = gl && createProgram(gl);
    if (!program) return undefined;

    let frame;
    const image = new Image();
    image.onload = () => {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "position");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);

      const uniform = (name) => gl.getUniformLocation(program, name);
      const uniforms = { cover: uniform("cover"), aspect: uniform("aspect"), time: uniform("time"), strength: uniform("strength") };
      const imageAspect = image.naturalWidth / image.naturalHeight;
      const start = performance.now();
      const draw = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.round(canvas.clientWidth * ratio);
        const height = Math.round(canvas.clientHeight * ratio);
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        }
        const time = (performance.now() - start) / 1000;
        const aspect = width / height;
        const progress = Math.min(time / 0.7, 1);
        gl.uniform2f(uniforms.cover, Math.min(aspect / imageAspect, 1), Math.min(imageAspect / aspect, 1));
        gl.uniform1f(uniforms.aspect, aspect);
        gl.uniform1f(uniforms.time, time * speed);
        gl.uniform1f(uniforms.strength, progress * progress * (3 - 2 * progress));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        frame = requestAnimationFrame(draw);
      };
      draw();
    };
    image.src = window.matchMedia("(min-width: 721px)").matches ? desktop : mobile;

    return () => {
      image.onload = null;
      cancelAnimationFrame(frame);
    };
  }, [mobile, desktop, speed]);

  return <canvas ref={canvasRef} className="intro-splash__silk" aria-hidden="true" />;
}
