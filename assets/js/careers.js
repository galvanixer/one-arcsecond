// Moves the drawing at the top of careers.html: the satellite drifts along its
// orbit and the steering mirror turns to keep the beam on it. Without this
// script, or with reduced motion, the drawing in the page stays still.
(() => {
  const drawing = document.querySelector(".page-drawing");
  if (!drawing) return;

  const satellite = drawing.querySelector("[data-satellite]"),
    mirror = drawing.querySelector("[data-mirror]"),
    light = drawing.querySelector("[data-light]"),
    halo = drawing.querySelector("[data-halo]"),
    calm = window.matchMedia("(prefers-reduced-motion: reduce)"),
    still = [
      [satellite, "transform"],
      [mirror, "transform"],
      [light, "d"],
      [halo, "d"],
    ].map(([element, name]) => [element, name, element.getAttribute(name)]);

  const PERIOD = 18000, // ms, there and back
    CENTRE = { x: 470, y: 300 }, // where the beam meets the mirror at rest
    HINGE = { x: 475, y: 305 }, // the middle of the mirror, which it turns around
    DEPTH = Math.hypot(5, 5), // from the hinge to the mirror's face
    EDGES = [278, 322], // top and bottom of the beam before the mirror
    LENS = 290,
    REACH = 62, // how far the satellite drifts to each side
    UNDERSIDE = 8; // from the satellite's centre to its lower edge

  // The orbit is the dashed curve M300 118Q470 22 640 118.
  function orbit(x) {
    const t = (x - 300) / 340;
    return {
      y: 118 - 192 * t * (1 - t),
      tilt: Math.atan2(-192 * (1 - 2 * t), 340),
    };
  }

  function draw(x) {
    const { y, tilt } = orbit(x);
    let aim = 0, // direction of the outgoing beam, clockwise from straight up
      turn = 0,
      meet; // where a ray at a given height meets the mirror

    // The hinge is behind the face, so turning the mirror also moves the point
    // where the light meets it. A few rounds settle both.
    for (let round = 0; round < 6; round += 1) {
      // A mirror turns the light by twice its own turn.
      turn = aim / 2;
      const normal = turn - (3 * Math.PI) / 4,
        slope = Math.tan(turn - Math.PI / 4),
        face = {
          x: HINGE.x + DEPTH * Math.cos(normal),
          y: HINGE.y + DEPTH * Math.sin(normal),
        };
      meet = (height) => ({
        x: face.x + (height - face.y) / slope,
        y: height,
      });
      aim = Math.atan2(x - meet(CENTRE.y).x, CENTRE.y - y);
    }

    const away = { x: Math.sin(aim), y: -Math.cos(aim) },
      down = { x: -Math.sin(tilt), y: Math.cos(tilt) },
      dock = { x: x + down.x * UNDERSIDE, y: y + down.y * UNDERSIDE };

    const [upper, lower] = EDGES.map((edge) => {
      const hit = meet(edge);
      const length =
        ((dock.x - hit.x) * down.x + (dock.y - hit.y) * down.y) /
        (away.x * down.x + away.y * down.y);
      const end = { x: hit.x + away.x * length, y: hit.y + away.y * length };
      return [hit, end].map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
    });

    const degrees = (angle) => ((angle * 180) / Math.PI).toFixed(3);
    satellite.setAttribute(
      "transform",
      `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${degrees(tilt)}) scale(1.6)`,
    );
    mirror.setAttribute(
      "transform",
      `rotate(${degrees(turn)} ${HINGE.x} ${HINGE.y})`,
    );
    light.setAttribute(
      "d",
      `M150 300H206L${LENS} ${EDGES[0]}L${upper[0]}L${upper[1]}` +
        `M206 300L${LENS} ${EDGES[1]}L${lower[0]}L${lower[1]}`,
    );
    halo.setAttribute(
      "d",
      `M206 300L${LENS} ${EDGES[0]}L${upper[0]}L${upper[1]}` +
        `L${lower[1]}L${lower[0]}L${LENS} ${EDGES[1]}Z`,
    );
  }

  let frame = 0,
    last = 0,
    elapsed = 0,
    visible = false;

  function step(now) {
    // A long gap means the tab was hidden, so carry on without a jump.
    elapsed += Math.min(now - last, 100);
    last = now;
    draw(CENTRE.x + REACH * Math.sin((elapsed / PERIOD) * 2 * Math.PI));
    frame = requestAnimationFrame(step);
  }

  function update() {
    cancelAnimationFrame(frame);
    drawing.classList.toggle("is-moving", !calm.matches);
    if (calm.matches) {
      elapsed = 0;
      for (const [element, name, value] of still) {
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
      }
    } else if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }

  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(drawing);
  calm.addEventListener("change", update);
})();
