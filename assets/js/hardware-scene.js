"use strict";

const hardwareVariable = (name) => `var(--${name})`;
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const formatNumber = (value) => Number(value.toFixed(4));
const escapeXml = (value) =>
  String(typeof value === "number" ? formatNumber(value) : value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

function createHardwareScene(origin, scale, azimuthDegrees) {
  const elements = [];
  // Build an orthonormal camera basis from the view angles. Positive
  // camera depth is toward the viewer, so paint distant faces first.
  const azimuth = (azimuthDegrees * Math.PI) / 180;
  const elevation = Math.PI / 6;
  const sinAz = Math.sin(azimuth);
  const cosAz = Math.cos(azimuth);
  const sinEl = Math.sin(elevation);
  const cosEl = Math.cos(elevation);
  const right = [cosAz, -sinAz, 0];
  const up = [sinAz * sinEl, cosAz * sinEl, cosEl];
  const towardViewer = [-sinAz * cosEl, -cosAz * cosEl, sinEl];
  const faces = [],
    proj = (p) => [
      origin[0] + scale * dot(p, right),
      origin[1] - scale * dot(p, up),
    ];
  function el(tag, attrs, content) {
    const attributes = Object.entries(attrs)
      .map(([name, value]) => ` ${name}="${escapeXml(value)}"`)
      .join("");
    elements.push(
      content === undefined
        ? `<${tag}${attributes}/>`
        : `<${tag}${attributes}>${escapeXml(content)}</${tag}>`,
    );
  }
  function face(p, n, fill, stroke = hardwareVariable("ink"), sw = 0.8) {
    if (dot(n, towardViewer) > 0)
      faces.push({
        p,
        fill,
        stroke,
        sw,
        d: p.reduce((s, q) => s + dot(q, towardViewer), 0) / p.length,
      });
  }
  function box(
    x,
    y,
    z,
    a,
    b,
    c,
    cols = ["face", "side", "top"],
    skipTop = false,
  ) {
    const X = x + a,
      Y = y + b,
      Z = z + c;
    face(
      [
        [x, y, z],
        [x, Y, z],
        [x, Y, Z],
        [x, y, Z],
      ],
      [-1, 0, 0],
      hardwareVariable(cols[0]),
    );
    face(
      [
        [X, y, z],
        [X, Y, z],
        [X, Y, Z],
        [X, y, Z],
      ],
      [1, 0, 0],
      hardwareVariable(cols[0]),
    );
    face(
      [
        [x, y, z],
        [X, y, z],
        [X, y, Z],
        [x, y, Z],
      ],
      [0, -1, 0],
      hardwareVariable(cols[1]),
    );
    face(
      [
        [x, Y, z],
        [X, Y, z],
        [X, Y, Z],
        [x, Y, Z],
      ],
      [0, 1, 0],
      hardwareVariable(cols[1]),
    );
    if (!skipTop)
      face(
        [
          [x, y, Z],
          [X, y, Z],
          [X, Y, Z],
          [x, Y, Z],
        ],
        [0, 0, 1],
        hardwareVariable(cols[2]),
      );
  }
  function cylinder(a, b, y, z, r, fill = "face") {
    const lo = Math.min(a, b),
      hi = Math.max(a, b),
      N = 48,
      ring = (x) =>
        Array.from({ length: N }, (_, i) => [
          x,
          y + r * Math.cos((i * 2 * Math.PI) / N),
          z + r * Math.sin((i * 2 * Math.PI) / N),
        ]),
      A = ring(lo),
      B = ring(hi);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N,
        t = ((i + 0.5) * 2 * Math.PI) / N;
      face(
        [A[i], A[j], B[j], B[i]],
        [0, Math.cos(t), Math.sin(t)],
        hardwareVariable(fill),
        hardwareVariable("ink"),
        0.12,
      );
    }
    face(A, [-1, 0, 0], hardwareVariable(fill));
    face(B, [1, 0, 0], hardwareVariable(fill));
  }
  function disk(x, y, z, r, sign, fill) {
    face(
      Array.from({ length: 64 }, (_, i) => [
        x,
        y + r * Math.cos((i * Math.PI) / 32),
        z + r * Math.sin((i * Math.PI) / 32),
      ]),
      [sign, 0, 0],
      hardwareVariable(fill),
      hardwareVariable("ink"),
      0.7,
    );
  }
  function render() {
    faces
      .sort((a, b) => a.d - b.d)
      .forEach((f) =>
        el("polygon", {
          points: f.p
            .map(proj)
            .map((p) => p.map(formatNumber).join(","))
            .join(" "),
          fill: f.fill,
          stroke: f.stroke,
          "stroke-width": f.sw,
          "stroke-linejoin": "round",
        }),
      );
  }
  function line(a, b, color, sw = 1, dash = "", opacity = 1) {
    const A = proj(a),
      B = proj(b);
    return el("line", {
      x1: A[0],
      y1: A[1],
      x2: B[0],
      y2: B[1],
      stroke: color,
      "stroke-width": sw,
      "stroke-dasharray": dash,
      opacity,
    });
  }
  function text(
    x,
    y,
    t,
    col = hardwareVariable("muted"),
    anchor = "start",
    size = 8,
  ) {
    el(
      "text",
      {
        x,
        y,
        fill: col,
        "font-size": size,
        "font-family": "monospace",
        "text-anchor": anchor,
        "letter-spacing": 0.5,
      },
      t,
    );
  }
  function leader(p, x, y, t, anchor = "start") {
    const q = proj(p);
    const leaderY = y + (q[1] > y ? 5 : -13);
    el("polyline", {
      points: `${q[0]},${q[1]} ${x + (anchor === "end" ? -17 : 17)},${leaderY} ${x},${leaderY}`,
      fill: "none",
      stroke: hardwareVariable("muted"),
      "stroke-width": 0.7,
    });
    el("circle", {
      cx: q[0],
      cy: q[1],
      r: 1.5,
      fill: hardwareVariable("muted"),
    });
    text(x, y, t, hardwareVariable("muted"), anchor, 7);
  }
  return {
    proj,
    el,
    box,
    cylinder,
    disk,
    face,
    render,
    line,
    text,
    leader,
    markup: () => elements.join("\n"),
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { createHardwareScene, hardwareVariable };
}
