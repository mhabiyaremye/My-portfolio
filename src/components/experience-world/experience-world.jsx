import { useEffect, useRef } from "react";

const vertexShader = `
attribute vec3 aPosition;
attribute float aSize;
attribute vec3 aColor;
uniform mat4 uProjection;
uniform mat4 uView;
uniform float uTime;
varying vec3 vColor;
varying float vDepth;
void main() {
  vec3 p = aPosition;
  float pulse = 1.0 + 0.035 * sin(uTime * 0.8 + aPosition.y * 7.0);
  p *= pulse;
  vec4 viewPosition = uView * vec4(p, 1.0);
  gl_Position = uProjection * viewPosition;
  gl_PointSize = max(1.0, aSize * (260.0 / -viewPosition.z));
  vColor = aColor;
  vDepth = clamp((-viewPosition.z - 2.0) / 12.0, 0.0, 1.0);
}
`;

const fragmentShader = `
precision mediump float;
varying vec3 vColor;
varying float vDepth;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;
  float glow = 1.0 - smoothstep(0.02, 0.5, d);
  gl_FragColor = vec4(vColor * (0.72 + glow * 0.8), glow * (0.72 - vDepth * 0.22));
}
`;

const techNodes = [
  { name: "React", color: [0.25, 0.78, 0.95], position: [0.0, 1.12, 0.12] },
  { name: "JavaScript", color: [0.96, 0.78, 0.28], position: [0.92, 0.42, 0.34] },
  { name: "Node.js", color: [0.45, 0.84, 0.53], position: [0.78, -0.55, 0.28] },
  { name: "Express", color: [0.75, 0.82, 0.91], position: [0.0, -1.1, 0.25] },
  { name: "PostgreSQL", color: [0.38, 0.61, 0.92], position: [-0.86, -0.55, 0.32] },
  { name: "GitHub", color: [0.78, 0.83, 0.9], position: [-0.95, 0.42, 0.3] },
];

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function makePerspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function rotatePoint(point, angleY, angleX) {
  const [x, y, z] = point;
  const cy = Math.cos(angleY);
  const sy = Math.sin(angleY);
  const cx = Math.cos(angleX);
  const sx = Math.sin(angleX);
  const rx = x * cy - z * sy;
  const rz = x * sy + z * cy;
  return [rx, y * cx - rz * sx, y * sx + rz * cx];
}

function ExperienceWorld() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return undefined;

    const vs = createShader(gl, gl.VERTEX_SHADER, vertexShader);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return undefined;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;

    const positions = [];
    const sizes = [];
    const colors = [];
    const count = 1100;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      positions.push(Math.cos(theta) * radius * 1.45, y * 1.45, Math.sin(theta) * radius * 1.45);
      sizes.push(i % 13 === 0 ? 3.4 : 1.15);
      colors.push(0.18 + (i % 7) * 0.012, 0.58 + (i % 5) * 0.035, 0.82 + (i % 4) * 0.025);
    }

    const nodePositions = techNodes.map((node) => node.position);
    nodePositions.forEach((point, index) => {
      positions.push(...point);
      sizes.push(7.5);
      colors.push(...techNodes[index].color);
    });

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const interleaved = new Float32Array(positions.length / 3 * 7);
    for (let i = 0; i < positions.length / 3; i += 1) {
      interleaved.set(positions.slice(i * 3, i * 3 + 3), i * 7);
      interleaved[i * 7 + 3] = sizes[i];
      interleaved.set(colors.slice(i * 3, i * 3 + 3), i * 7 + 4);
    }
    gl.bufferData(gl.ARRAY_BUFFER, interleaved, gl.STATIC_DRAW);

    const linkVertices = [];
    nodePositions.forEach((point, index) => {
      const next = nodePositions[(index + 1) % nodePositions.length];
      linkVertices.push(...point, ...next);
      linkVertices.push(...point, 0, 0, 0);
    });
    const linkBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, linkBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(linkVertices), gl.STATIC_DRAW);

    const attributes = {
      position: gl.getAttribLocation(program, "aPosition"),
      size: gl.getAttribLocation(program, "aSize"),
      color: gl.getAttribLocation(program, "aColor"),
    };
    const uniforms = {
      projection: gl.getUniformLocation(program, "uProjection"),
      view: gl.getUniformLocation(program, "uView"),
      time: gl.getUniformLocation(program, "uTime"),
    };

    let frame = 0;
    let scrollProgress = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let width = 0;
    let height = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.7);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const updateScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = max > 0 ? window.scrollY / max : 0;
    };

    const updatePointer = (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 0.32;
      targetY = (event.clientY / window.innerHeight - 0.5) * 0.22;
    };

    const bindAttributes = (stride, hasSize) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(attributes.position);
      gl.vertexAttribPointer(attributes.position, 3, gl.FLOAT, false, stride, 0);
      if (hasSize) {
        gl.enableVertexAttribArray(attributes.size);
        gl.vertexAttribPointer(attributes.size, 1, gl.FLOAT, false, stride, 12);
        gl.enableVertexAttribArray(attributes.color);
        gl.vertexAttribPointer(attributes.color, 3, gl.FLOAT, false, stride, 16);
      } else {
        gl.disableVertexAttribArray(attributes.size);
        gl.vertexAttrib1f(attributes.size, 1.4);
        gl.disableVertexAttribArray(attributes.color);
        gl.vertexAttrib3f(attributes.color, 0.12, 0.52, 0.72);
      }
    };

    const render = (time) => {
      const seconds = time * 0.001;
      pointerX += (targetX - pointerX) * 0.035;
      pointerY += (targetY - pointerY) * 0.035;
      const rotation = (reducedMotion ? 0 : seconds * 0.075) + scrollProgress * Math.PI * 1.55;
      const tilt = Math.sin(scrollProgress * Math.PI * 2) * 0.16 + pointerY;
      const cameraDistance = 5.3 + Math.sin(scrollProgress * Math.PI) * 0.55;
      const projection = makePerspective(Math.PI / 3.1, width / Math.max(height, 1), 0.1, 40);
      const view = new Float32Array([
        Math.cos(rotation + pointerX), 0, Math.sin(rotation + pointerX), 0,
        Math.sin(tilt) * Math.sin(rotation), Math.cos(tilt), -Math.sin(tilt) * Math.cos(rotation), 0,
        -Math.cos(tilt) * Math.sin(rotation), Math.sin(tilt), Math.cos(tilt) * Math.cos(rotation), 0,
        0, 0, -cameraDistance, 1,
      ]);

      gl.clearColor(0.025, 0.045, 0.085, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(program);
      gl.uniformMatrix4fv(uniforms.projection, false, projection);
      gl.uniformMatrix4fv(uniforms.view, false, view);
      gl.uniform1f(uniforms.time, reducedMotion ? 0 : seconds);

      bindAttributes(28, true);
      gl.drawArrays(gl.POINTS, 0, positions.length / 3);

      gl.bindBuffer(gl.ARRAY_BUFFER, linkBuffer);
      gl.disableVertexAttribArray(attributes.size);
      gl.vertexAttrib1f(attributes.size, 1.1);
      gl.disableVertexAttribArray(attributes.color);
      gl.vertexAttrib3f(attributes.color, 0.08, 0.4, 0.62);
      gl.enableVertexAttribArray(attributes.position);
      gl.vertexAttribPointer(attributes.position, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, linkVertices.length / 3);

      if (!reducedMotion) frame = window.requestAnimationFrame(render);
    };

    resize();
    updateScroll();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", updatePointer, { passive: true });
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", updatePointer);
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(linkBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div className="experience-world" aria-hidden="true">
      <canvas ref={canvasRef} className="experience-world__canvas" />
      <div className="experience-world__vignette" />
      <div className="experience-world__grain" />
    </div>
  );
}

export default ExperienceWorld;
