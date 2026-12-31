import { useEffect, useRef } from "react";

const vertexShader = [
  "attribute vec3 aPosition;",
  "attribute vec3 aNormal;",
  "uniform mat4 uProjection;",
  "uniform mat4 uView;",
  "uniform mat4 uModel;",
  "varying vec3 vNormal;",
  "varying vec3 vPosition;",
  "void main() {",
  "  vec4 worldPosition = uModel * vec4(aPosition, 1.0);",
  "  vPosition = worldPosition.xyz;",
  "  vNormal = normalize(mat3(uModel) * aNormal);",
  "  gl_Position = uProjection * uView * worldPosition;",
  "}",
].join("\n");

const fragmentShader = [
  "precision mediump float;",
  "uniform vec3 uTint;",
  "varying vec3 vNormal;",
  "varying vec3 vPosition;",
  "void main() {",
  "  vec3 normal = normalize(vNormal);",
  "  vec3 lightDirection = normalize(vec3(-0.65, 0.85, 1.2));",
  "  vec3 viewDirection = normalize(vec3(0.0, 0.0, 6.0) - vPosition);",
  "  float diffuse = max(dot(normal, lightDirection), 0.0);",
  "  float specular = pow(max(dot(reflect(-lightDirection, normal), viewDirection), 0.0), 28.0);",
  "  float rim = pow(1.0 - max(dot(normal, viewDirection), 0.0), 2.2);",
  "  vec3 color = uTint * (0.3 + diffuse * 0.72) + vec3(0.92, 0.78, 0.58) * specular * 0.62;",
  "  color += uTint * rim * 0.28;",
  "  gl_FragColor = vec4(color, 1.0);",
  "}",
].join("\n");

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function multiply(a, b) {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      out[column * 4 + row] =
        a[row] * b[column * 4] +
        a[4 + row] * b[column * 4 + 1] +
        a[8 + row] * b[column * 4 + 2] +
        a[12 + row] * b[column * 4 + 3];
    }
  }
  return out;
}

function rotation(x, y, z) {
  const sx = Math.sin(x), cx = Math.cos(x);
  const sy = Math.sin(y), cy = Math.cos(y);
  const sz = Math.sin(z), cz = Math.cos(z);
  const rx = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]);
  const ry = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
  const rz = new Float32Array([cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  return multiply(multiply(rz, ry), rx);
}

function subtract(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function normalize(vector) {
  const length = Math.hypot(...vector) || 1;
  return vector.map((value) => value / length);
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function knotGeometry(segments = 240, sides = 20, tubeRadius = 0.105) {
  const data = [];
  const point = (t) => {
    const wave = 2 + Math.cos(3 * t);
    return [
      wave * Math.cos(2 * t) * 0.48,
      wave * Math.sin(2 * t) * 0.48,
      Math.sin(3 * t) * 0.48,
    ];
  };

  for (let i = 0; i < segments; i += 1) {
    const t0 = (i / segments) * Math.PI * 2;
    const t1 = ((i + 1) / segments) * Math.PI * 2;
    const buildRing = (t) => {
      const center = point(t);
      const tangent = normalize(subtract(point(t + 0.001), point(t - 0.001)));
      const reference = Math.abs(tangent[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1];
      const normal = normalize(cross(tangent, reference));
      const binormal = normalize(cross(tangent, normal));
      return Array.from({ length: sides + 1 }, (_, side) => {
        const angle = (side / sides) * Math.PI * 2;
        const radial = [
          normal[0] * Math.cos(angle) + binormal[0] * Math.sin(angle),
          normal[1] * Math.cos(angle) + binormal[1] * Math.sin(angle),
          normal[2] * Math.cos(angle) + binormal[2] * Math.sin(angle),
        ];
        return {
          position: center.map((value, axis) => value + radial[axis] * tubeRadius),
          normal: radial,
        };
      });
    };
    const ringA = buildRing(t0);
    const ringB = buildRing(t1);
    for (let side = 0; side < sides; side += 1) {
      const a = ringA[side], b = ringA[side + 1];
      const c = ringB[side], d = ringB[side + 1];
      [a, c, b, b, c, d].forEach((vertex) => data.push(...vertex.position, ...vertex.normal));
    }
  }
  return new Float32Array(data);
}

function torusGeometry(majorSegments = 160, minorSegments = 10, radius = 1.62, tube = 0.012) {
  const data = [];
  for (let i = 0; i < majorSegments; i += 1) {
    const u0 = (i / majorSegments) * Math.PI * 2;
    const u1 = ((i + 1) / majorSegments) * Math.PI * 2;
    for (let j = 0; j < minorSegments; j += 1) {
      const v0 = (j / minorSegments) * Math.PI * 2;
      const v1 = ((j + 1) / minorSegments) * Math.PI * 2;
      const vertex = (u, v) => {
        const normal = [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)];
        const ringRadius = radius + tube * Math.cos(v);
        return {
          position: [ringRadius * Math.cos(u), tube * Math.sin(v), ringRadius * Math.sin(u)],
          normal,
        };
      };
      const a = vertex(u0, v0), b = vertex(u1, v0);
      const c = vertex(u0, v1), d = vertex(u1, v1);
      [a, c, b, c, d, b].forEach((item) => data.push(...item.position, ...item.normal));
    }
  }
  return new Float32Array(data);
}

function createMesh(gl, data) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return { buffer, count: data.length / 6 };
}

function ExperienceWorld() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) return undefined;

    const vertex = createShader(gl, gl.VERTEX_SHADER, vertexShader);
    const fragment = createShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vertex || !fragment) return undefined;

    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return undefined;
    }

    const sculpture = createMesh(gl, knotGeometry());
    const orbit = createMesh(gl, torusGeometry());
    const positionLocation = gl.getAttribLocation(program, "aPosition");
    const normalLocation = gl.getAttribLocation(program, "aNormal");
    const projectionLocation = gl.getUniformLocation(program, "uProjection");
    const viewLocation = gl.getUniformLocation(program, "uView");
    const modelLocation = gl.getUniformLocation(program, "uModel");
    const tintLocation = gl.getUniformLocation(program, "uTint");

    let frame = 0;
    let width = 1;
    let height = 1;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let startTime = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(canvas.clientWidth, 1);
      height = Math.max(canvas.clientHeight, 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const updatePointer = (event) => {
      const bounds = canvas.getBoundingClientRect();
      targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.42;
      targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.32;
    };

    const draw = (mesh, model, tint) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      gl.enableVertexAttribArray(positionLocation);
      gl.enableVertexAttribArray(normalLocation);
      gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(normalLocation, 3, gl.FLOAT, false, 24, 12);
      gl.uniformMatrix4fv(modelLocation, false, model);
      gl.uniform3fv(tintLocation, tint);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    };

    const render = (time) => {
      if (!startTime) startTime = time;
      const elapsed = reducedMotion ? 0 : (time - startTime) * 0.001;
      pointerX += (targetX - pointerX) * 0.045;
      pointerY += (targetY - pointerY) * 0.045;

      const projection = perspective(Math.PI / 3.05, width / height, 0.1, 40);
      const view = new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, -5.1, 1,
      ]);
      const rotationY = elapsed * 0.18 + pointerX;
      const rotationX = -0.22 + pointerY + Math.sin(elapsed * 0.32) * 0.045;
      const bob = Math.sin(elapsed * 0.55) * 0.045;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.uniformMatrix4fv(projectionLocation, false, projection);
      gl.uniformMatrix4fv(viewLocation, false, view);

      const sculptureModel = rotation(rotationX, rotationY, 0.12);
      sculptureModel[13] = bob;
      draw(sculpture, sculptureModel, [0.42, 0.30, 0.22]);

      const orbitOne = rotation(1.06 + pointerY * 0.3, elapsed * -0.08, -0.5);
      orbitOne[13] = bob * 0.5;
      draw(orbit, orbitOne, [0.52, 0.48, 0.36]);

      const orbitTwo = rotation(0.36, -0.72 + elapsed * 0.055, 0.78);
      orbitTwo[13] = -bob * 0.6;
      draw(orbit, orbitTwo, [0.35, 0.43, 0.34]);

      if (!reducedMotion) frame = window.requestAnimationFrame(render);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", updatePointer, { passive: true });
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", updatePointer);
      gl.deleteBuffer(sculpture.buffer);
      gl.deleteBuffer(orbit.buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return (
    <div className="experience-world" aria-label="Animated three-dimensional abstract sculpture">
      <canvas ref={canvasRef} className="experience-world__canvas" aria-hidden="true" />
      <div className="experience-world__halo" aria-hidden="true" />
      <div className="experience-world__caption" aria-hidden="true">
        <span>FORM / 01</span>
        <span>DESIGNING USEFUL SYSTEMS</span>
      </div>
      <div className="experience-world__axis" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

export default ExperienceWorld;
