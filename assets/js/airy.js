/* The rings behind the founders section on company.html: Airy patterns, the
   image that a telescope with a round opening makes of a star. The rings sit at
   their true radii (dark at 1.22, 2.23, 3.24... wavelength / diameter). The
   brightness is on a logarithmic scale, or only the first ring would show.
   Where two patterns overlap, their intensities add, as for two separate stars. */
(() => {
  const canvas = document.querySelector("canvas.airy");
  if (!canvas) return;

  const section = canvas.parentElement;
  // Centres as fractions of the section's width and height.
  const centres = { both: [[0, 0.3], [1, 0.17]], one: [[1, 0.17]] };
  const FLOOR = 4e-5; // intensity where the logarithmic scale levels off

  // Bessel function J1, from the usual polynomial approximations.
  function besselJ1(x) {
    if (x < 8) {
      const y = x * x;
      return (
        (x * (72362614232 + y * (-7895059235 + y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 + y * -30.16036606)))))) /
        (144725228442 + y * (2300535178 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y)))))
      );
    }
    const z = 8 / x;
    const y = z * z;
    const phase = x - 2.356194491;
    const p = 1 + y * (0.00183105 + y * (-0.00003516396496 + y * (0.000002457520174 + y * -0.000000240337019)));
    const q = 0.04687499995 + y * (-0.0002002690873 + y * (0.000008449199096 + y * (-0.00000088228987 + y * 0.000000105787412)));
    return Math.sqrt(0.636619772 / x) * (Math.cos(phase) * p - z * Math.sin(phase) * q);
  }

  const intensity = (x) => (x < 1e-4 ? 1 : ((2 * besselJ1(x)) / x) ** 2);

  function draw() {
    const width = section.clientWidth;
    const height = section.clientHeight;
    if (!width || !height) return;
    const dark = document.documentElement.dataset.theme === "dark";
    const [red, green, blue] = dark ? [180, 161, 255] : [34, 37, 34];
    const strength = dark ? 0.6 : 0.24;
    const unit = Math.min(50, Math.max(24, width * 0.031)); // pixels per wavelength / diameter
    const points = (centres[canvas.dataset.pattern] || centres.both).map(([x, y]) => [x * width, y * height]);

    // Intensity against distance, four steps to the pixel.
    const table = new Float32Array(Math.ceil(Math.hypot(width, height)) * 4 + 8);
    for (let i = 0; i < table.length; i++) table[i] = intensity((Math.PI * i) / 4 / unit);

    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const image = context.createImageData(width, height);
    const scale = (255 * strength) / Math.log(1 + 1 / FLOOR);
    for (let row = 0, k = 0; row < height; row++) {
      for (let column = 0; column < width; column++, k += 4) {
        let sum = 0;
        for (const [x, y] of points) sum += table[(Math.sqrt((column - x) ** 2 + (row - y) ** 2) * 4) | 0];
        image.data[k] = red;
        image.data[k + 1] = green;
        image.data[k + 2] = blue;
        image.data[k + 3] = scale * Math.log(1 + sum / FLOOR) + Math.random() - 0.5; // the noise hides banding
      }
    }
    context.putImageData(image, 0, 0);
  }

  let frame;
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  new ResizeObserver(redraw).observe(section);
  new MutationObserver(redraw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
})();
