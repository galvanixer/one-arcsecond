// Jump links, progress line, folding science notes, the one-arcsecond object
// viewer for index.html, and the contact form on every page that has one.
(() => {
  "use strict";
  const main = document.getElementById("main"),
    topbar = document.querySelector(".topbar"),
    progress = document.getElementById("jump-progress"),
    narrow = window.matchMedia("(max-width: 850px)"),
    calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let jump, buttons, sections;
  function syncJumpOffset() {
    main.style.setProperty("--jump-top", `${topbar.offsetHeight}px`);
    update();
  }
  function update() {
    if (!jump) return;
    const line = Math.max(
      window.innerHeight * 0.4,
      topbar.offsetHeight + jump.offsetHeight + 11,
    );
    let active;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) active = section.id;
    });
    buttons.forEach((button) => {
      if (button.dataset.jump === active) {
        button.setAttribute("aria-current", "location");
      } else {
        button.removeAttribute("aria-current");
      }
    });
    const room = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${room > 0 ? Math.min(window.scrollY / room, 1) : 0})`;
  }
  function foldNotes() {
    main
      .querySelectorAll(".v2-science")
      .forEach((note) => (note.open = !narrow.matches));
  }

  // Object viewer. Each drawing has its feet at y = 0 and its middle at x = 0.
  // `box` is the drawing's viewBox and `span` the part being measured, in the
  // same units; the span is scaled to fill the far side of the triangle.
  const objects = [
    {
      name: "₹1 coin",
      file: "indian-1-rupee-coin",
      metres: 0.02,
      size: "20 mm",
      measure: "Width",
      across: true,
      text: "A coin from your pocket, seen from just under an hour's walk away.",
      box: [-69, -136.5, 138, 138],
      span: 135,
    },
    {
      name: "Diya",
      file: "traditional-diya",
      metres: 0.06,
      size: "6 cm",
      measure: "Width",
      across: true,
      text: "A small clay lamp, lit at festivals across India, seen from a little farther than airliners fly above the ground.",
      box: [-69, -87, 138, 88],
      span: 133,
    },
    {
      name: "PSLV rocket",
      file: "pslv",
      metres: 44.4,
      size: "44.4 m",
      measure: "Height",
      text: "One of India's best-known rockets, seen from about 70% of the Earth's diameter away.",
      box: [-14, -139.5, 28, 141],
      span: 138,
    },
    {
      name: "Statue of Unity",
      file: "statue-of-unity",
      metres: 182,
      size: "182 m",
      measure: "Height without base",
      text: "India's tribute to Sardar Patel, seen from slightly farther than the height of geostationary orbit.",
      box: [-45.5, -145.5, 91, 161],
      span: 144,
    },
    {
      name: "Mount Kailash",
      file: "mount-kailash",
      metres: 6638,
      size: "6,638 m",
      measure: "Height above sea level",
      text: "Sacred to millions in India and beyond, Mount Kailash rises in Tibet. Its height would look this small from more than three times as far as the Moon.",
      box: [-98.5, -115.5, 197, 117],
      span: 114,
    },
  ];
  const arcsecond = Math.PI / 648000;
  let current = 0,
    shown = 0,
    counting = 0;
  const kilometres = (object) =>
    object.metres / (2 * Math.tan(arcsecond / 2)) / 1000;
  // Three significant figures, written out in full so the growth is visible.
  const distanceText = (km) =>
    `${Number(km.toPrecision(km < 10 ? 2 : 3)).toLocaleString("en-US")} km`;
  function setText(viewer, name, text) {
    viewer
      .querySelectorAll(`[data-object-${name}]`)
      .forEach((element) => (element.textContent = text));
  }
  function showObject(index, animate) {
    const viewer = main.querySelector("[data-viewer]");
    if (!viewer || index < 0 || index >= objects.length) return;
    const object = objects[index],
      target = kilometres(object),
      from = shown || target,
      forward = index >= current,
      scale = 160 / object.span,
      [x, y, width, height] = object.box,
      art = viewer.querySelector("[data-object-art]");
    current = index;
    ["light", "dark"].forEach((theme) => {
      const image = art.querySelector(`.only-${theme}`);
      image.setAttribute(
        "href",
        `assets/images/one-arcsecond-objects/${object.file}-${theme}.svg`,
      );
      image.setAttribute("x", 608 + x * scale);
      image.setAttribute("y", 250 + y * scale);
      image.setAttribute("width", width * scale);
      image.setAttribute("height", height * scale);
    });
    viewer
      .querySelector("[data-object-guides]")
      .setAttribute("visibility", object.across ? "hidden" : "visible");
    viewer
      .querySelector("[data-object-width]")
      .setAttribute("visibility", object.across ? "visible" : "hidden");
    setText(viewer, "count", `${index + 1} of ${objects.length}`);
    setText(viewer, "name", object.name);
    setText(viewer, "text", object.text);
    setText(viewer, "size", object.size);
    setText(viewer, "label", object.measure);
    setText(viewer, "measure", object.measure);
    viewer.querySelectorAll("[data-object-step]").forEach((step, i) => {
      if (i === index) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    viewer.querySelectorAll("[data-object-move]").forEach((button) => {
      const next = index + Number(button.dataset.objectMove);
      button.setAttribute("aria-disabled", !objects[next]);
    });
    const summary = `${object.name}, ${object.size}, looks one arcsecond in size from ${distanceText(target)} away.`;
    viewer.querySelector(".v2-diagram").setAttribute("aria-label", summary);
    cancelAnimationFrame(counting);
    shown = target;
    if (!animate) {
      setText(viewer, "distance", distanceText(target));
      return;
    }
    setText(viewer, "announce", summary);
    if (calm.matches) {
      setText(viewer, "distance", distanceText(target));
      return;
    }
    art.animate(
      [
        { opacity: 0, transform: `translateX(${forward ? 20 : -20}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 280, easing: "ease-out" },
    );
    // Count through the distances in between, by equal factors, not steps.
    const start = performance.now();
    const count = (now) => {
      const t = Math.min(Math.max((now - start) / 700, 0), 1),
        eased = 1 - (1 - t) ** 3;
      setText(
        viewer,
        "distance",
        distanceText(t === 1 ? target : from * (target / from) ** eased),
      );
      if (t < 1) counting = requestAnimationFrame(count);
    };
    counting = requestAnimationFrame(count);
  }
  main.addEventListener("click", (event) => {
    const move = event.target.closest("[data-object-move]"),
      step = event.target.closest("[data-object-step]");
    if (move) showObject(current + Number(move.dataset.objectMove), true);
    if (step) showObject(Number(step.dataset.objectStep), true);
  });
  main.addEventListener("keydown", (event) => {
    if (!event.target.closest("[data-viewer]")) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    showObject(current + by, true);
  });
  let touch = null;
  main.addEventListener(
    "touchstart",
    (event) => {
      touch = event.target.closest(".v2-diagram")
        ? event.changedTouches[0]
        : null;
    },
    { passive: true },
  );
  main.addEventListener(
    "touchend",
    (event) => {
      if (!touch) return;
      const x = event.changedTouches[0].clientX - touch.clientX,
        y = event.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) {
        showObject(current + (x < 0 ? 1 : -1), true);
      }
    },
    { passive: true },
  );

  // The address that every form writes to: Home, Careers and Connect. This one is
  // temporary. With the company's own address, set showContactAddress to true and
  // each form also shows it under its button.
  const contactAddress = "tanulgupta123@outlook.com";
  const showContactAddress = false;

  // The contact form has no server behind it. It hands the message to the
  // visitor's own email app, where they check it and press send.
  main.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-mail-to]");
    if (!form) return;
    event.preventDefault();
    const field = (name) => form.elements[name]?.value.trim() ?? "",
      area = field("area"),
      sender = [field("name"), field("organisation")].filter(Boolean),
      subject = `${form.dataset.mailSubject ?? "Enquiry"} from ${sender.join(", ")}${area && ` (${area})`}`,
      body = [field("message"), "", ...sender, ...(area ? [area] : [])].join("\n").replace(/\r?\n/g, "\r\n");
    window.location.href = `mailto:${contactAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.querySelector("[data-mail-status]").textContent =
      "If nothing opened, this device may not have an email app set up. Your message is still here, so you can copy it.";
  });
  function showAddress() {
    const form = main.querySelector("[data-mail-to]");
    if (!form || !showContactAddress) return;
    const line = form.querySelector("[data-mail-address]"),
      link = line.querySelector("a");
    link.href = `mailto:${contactAddress}`;
    link.textContent = contactAddress;
    line.hidden = false;
  }

  // A link with data-goto opens another page at one of its sections.
  let goto = null;
  main.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("[data-goto]");
    goto = link ? link.dataset.goto : null;
  });

  // site.js replaces the page content on every navigation.
  function pageChanged() {
    jump = main.querySelector("#jump");
    buttons = jump?.querySelectorAll("[data-jump]");
    sections = main.querySelectorAll("[data-section]");
    progress.hidden = !jump;
    foldNotes();
    showAddress();
    showObject(0, false);
    update();
    const section = goto && document.getElementById(goto);
    goto = null;
    if (section) {
      section.scrollIntoView({ behavior: "instant" });
      section.querySelector("h2").focus({ preventScroll: true });
    }
  }
  main.addEventListener("click", (event) => {
    const button = event.target.closest("[data-jump]");
    if (!button) return;
    const section = document.getElementById(button.dataset.jump);
    section.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" });
    section.querySelector("h2").focus({ preventScroll: true });
  });
  new MutationObserver(pageChanged).observe(main, { childList: true });
  new ResizeObserver(syncJumpOffset).observe(topbar);
  narrow.addEventListener("change", foldNotes);
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  pageChanged();
  syncJumpOffset();
})();
