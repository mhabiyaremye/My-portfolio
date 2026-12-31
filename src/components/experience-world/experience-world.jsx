import { useEffect, useRef } from "react";

const vertexShader = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;
varying vec3 vNormal;
varying vec3 vPosition;
void main() {
  vec4 worldPosition = uModel * vec4(aPosition, 1.0);
  vPosition = worldPosition.xyz;
  vNormal = normalize(mat3(uModel) * aNormal);
  gl_Position = uProjection * uView * worldPosition;
}
`;

const fragmentShader = `
precision mediump float;
uniform vec3 uTint;
varying vec3 vNormal;
varying vec3 vPosition;
void main() {
  vec3 normal = normalize(vNormal);
  vec3 light = normalize(vec3(-0.55, 0.8, 1.0));
  float diffuse = max(dot(normal, light), 0.0);
  vec3 viewDirection = normalize(vec3(0.0, 0.0, 5.0) - vPosition);
  float rim = pow(1.0 - max(dot(normal, viewDirection), 0.0), 2.4);
  float lightValue = 0.28 + diffuse * 0.7 + rim * 0.32;
  vec3 color = uTint * lightValue;
  gl_FragColor = vec4(color, 1.0);
}
`;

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

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0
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

function rotation(x, y, z, tx = 0, ty = 0, tz = 0) {
  const sx = Math.sin(x), cx = Math.cos(x);
  const sy = Math.sin(y), cy = Math.cos(y);
  const sz = Math.sin(z), cz = Math.cos(z);
  const rx = new Float32Array([1,0,0,0, 0,cx,sx,0, 0,-sx,cx,0, 0,0,0,1]);
  const ry = new Float32Array([cy,0,-sy,0, 0,1,0,0, sy,0,cy,0, 0,0,0,1]);
  const rz = new Float32Array([cz,sz,0,0, -sz,cz,0,0, 0,0,1,0, 0,0,0,1]);
  const model = multiply(multiply(rz, ry), rx);
  model[12] = tx; model[13] = ty; model[14] = tz;
  return model;
}

function sphereGeometry(latitudeBands = 48, longitudeBands = 64) {
  const data = [];
  for (let lat = 0; lat < latitudeBands; lat += 1) {
    const a0 = Math.PI * lat / latitudeBands - Math.PI / 2;
    const a1 = Math.PI * (lat + 1) / latitudeBands - Math.PI / 2;
    for (let lon = 0; lon < longitudeBands; lon += 1) {
      const b0 = Math.PI * 2 * lon / longitudeBands;
      const b1 = Math.PI * 2 * (lon + 1) / longitudeBands;
      const p = (a, b) => [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)];
      const v00 = p(a0, b0), v01 = p(a0, b1), v10 = p(a1, b0), v11 = p(a1, b1);
      [v00,v10,v01, v01,v10,v11].forEach((v) => data.push(...v, ...v));
    }
  }
  return new Float32Array(data);
}

function torusGeometry(majorSegments = 112, minorSegments = 14, radius = 1.48, tube = 0.032) {
  const data = [];
  for (let i = 0; i < majorSegments; i += 1) {
    const u0 = i / majorSegments * Math.PI * 2;
    const u1 = (i + 1) / majorSegments * Math.PI * 2;
    for (let j = 0; j < minorSegments; j += 1) {
      const v0 = j / minorSegments * Math.PI * 2;
      const v1 = (j + 1) / minorSegments * Math.PI * 2;
      const p = (u, v) => {
        const c = radius + tube * Math.cos(v);
        const normal = [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)];
        return [[c * Math.cos(u), tube * Math.sin(v), c * Math.sin(u)], normal];
      };
      const a = p(u0,v0), b = p(u1,v0), c = p(u0,v1), d = p(u1,v1);
      [a,c,b, c,d,b].forEach(([position, normal]) => data.push(...position, ...normal));
    }
  }
  return new Float32Array(data);
}

function sphereGridGeometry(latitudeLines = 13, longitudeLines = 20, segments = 72, radius = 1.012) {
  const data = [];
  const point = (latitude, longitude) => {
    const normal = [
      Math.cos(latitude) * Math.cos(longitude),
      Math.sin(latitude),
      Math.cos(latitude) * Math.sin(longitude)
    ];
    return [normal.map((value) => value * radius), normal];
  };

  for (let lat = 1; lat < latitudeLines; lat += 1) {
    const latitude = Math.PI * (lat / latitudeLines - 0.5);
    for (let step = 0; step < segments; step += 1) {
      const a = point(latitude, step / segments * Math.PI * 2);
      const b = point(latitude, (step + 1) / segments * Math.PI * 2);
      data.push(...a[0], ...a[1], ...b[0], ...b[1]);
    }
  }

  for (let lon = 0; lon < longitudeLines; lon += 1) {
    const longitude = lon / longitudeLines * Math.PI * 2;
    for (let step = 0; step < segments; step += 1) {
      const a = point(Math.PI * (step / segments - 0.5), longitude);
      const b = point(Math.PI * ((step + 1) / segments - 0.5), longitude);
      data.push(...a[0], ...a[1], ...b[0], ...b[1]);
    }
  }
  return new Float32Array(data);
}

function makeMesh(gl, data) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return { buffer, count: data.length / 6 };
}

function ExperienceWorld() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) return undefined;

    const vs = createShader(gl, gl.VERTEX_SHADER, vertexShader);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return undefined;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return undefined;
    }

    const sphere = makeMesh(gl, sphereGeometry());
    const sphereGrid = makeMesh(gl, sphereGridGeometry());
    const torus = makeMesh(gl, torusGeometry());
    const positionLocation = gl.getAttribLocation(program, "aPosition");
    const normalLocation = gl.getAttribLocation(program, "aNormal");
    const projectionLocation = gl.getUniformLocation(program, "uProjection");
    const viewLocation = gl.getUniformLocation(program, "uView");
    const modelLocation = gl.getUniformLocation(program, "uModel");
    const tintLocation = gl.getUniformLocation(program, "uTint");

    let frame = 0;
    let width = 0;
    let height = 0;
    let scroll = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const updateScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll = max > 0 ? window.scrollY / max : 0;
    };
    const updatePointer = (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 0.22;
      targetY = (event.clientY / window.innerHeight - 0.5) * 0.16;
    };
    const drawMesh = (mesh, model, tint, mode = gl.TRIANGLES) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      gl.enableVertexAttribArray(positionLocation);
      gl.enableVertexAttribArray(normalLocation);
      gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(normalLocation, 3, gl.FLOAT, false, 24, 12);
      gl.uniformMatrix4fv(modelLocation, false, model);
      gl.uniform3fv(tintLocation, tint);
      gl.drawArrays(mode, 0, mesh.count);
    };

    const render = (time) => {
      const seconds = time * 0.001;
      pointerX += (targetX - pointerX) * 0.035;
      pointerY += (targetY - pointerY) * 0.035;
      const motion = reducedMotion ? 0 : seconds * 0.24;
      const turn = motion + scroll * Math.PI * 1.6 + pointerX;
      const tilt = pointerY + Math.sin(scroll * Math.PI * 2) * 0.12;
      const projection = perspective(Math.PI / 3.2, width / Math.max(height, 1), 0.1, 40);
      const horizontalOffset = width < 640 ? -0.08 : -0.92;
      const view = new Float32Array([
        1,0,0,0, 0,Math.cos(tilt),Math.sin(tilt),0, 0,-Math.sin(tilt),Math.cos(tilt),0,
        horizontalOffset,0,-5.1,1
      ]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.uniformMatrix4fv(projectionLocation, false, projection);
      gl.uniformMatrix4fv(viewLocation, false, view);

      const float = reducedMotion ? 0 : Math.sin(seconds * 0.42) * 0.12;\n      const sphereModel = rotation(tilt * 0.6, turn, motion * 0.3, 0, float, 0);
      drawMesh(sphere, sphereModel, [0.24, 0.28, 0.25]);
      drawMesh(sphereGrid, sphereModel, [0.48, 0.52, 0.45], gl.LINES);
      drawMesh(torus, rotation(0.72 + pointerY, turn * 0.62, 0.38, 0, float * 0.7, 0), [0.66, 0.34, 0.22]);
      drawMesh(torus, rotation(1.18, -turn * 0.46, -0.56, 0, -float * 0.55, 0), [0.34, 0.43, 0.35]);
      drawMesh(torus, rotation(-0.42, turn * 0.28, 0.94, 0, float * 0.35, 0), [0.72, 0.59, 0.40]);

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
      gl.deleteBuffer(sphere.buffer);
      gl.deleteBuffer(sphereGrid.buffer);
      gl.deleteBuffer(torus.buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div className="experience-world" aria-hidden="true">
      <canvas ref={canvasRef} className="experience-world__canvas" />
      <div className="experience-world__vignette" />
    </div>
  );
}

export default ExperienceWorld;
