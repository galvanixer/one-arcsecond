(() => {
  "use strict";
  const root = document.getElementById("site"),
    main = document.getElementById("main"),
    $ = (id) => document.getElementById(id),
    theme = $("theme"),
    mobile = $("mobile"),
    menu = $("menu"),
    search = $("search"),
    query = $("query"),
    results = $("results"),
    searchToggles = root.querySelectorAll("[data-search-toggle]"),
    searchClose = search.querySelector("[data-search-close]"),
    navigationLinks = root.querySelectorAll(
      ".nav a, .mobile-nav a, .desktop-connect",
    );
  const imageBase = new URL("../images/", document.currentScript.src);
  const heroSatellitePath = (appearance) =>
    new URL(`hero-satellite-${appearance === "dark" ? "dark" : "light"}.svg`, imageBase).href;
  const networkPath = (appearance, layout = "") =>
    new URL(`network-architecture${layout}-${appearance === "dark" ? "dark" : "light"}.svg`, imageBase).href;
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    const network = $("network-figure");
    if (network) {
      network.querySelector("source").srcset = networkPath(t, "-phone");
      network.querySelector("img").src = networkPath(t);
    }
    const satellite = $("hero-satellite");
    if (satellite) satellite.src = heroSatellitePath(t);
    theme.innerHTML =
      t === "dark"
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M20.5 15.3A9 9 0 0 1 8.7 3.5 9 9 0 1 0 20.5 15.3Z"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="12" cy="12" r="4"/><path d="M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4"/></svg>';
    theme.setAttribute(
      "aria-label",
      `Switch to ${t === "dark" ? "light" : "dark"} theme`,
    );
  }
  let saved;
  try {
    saved = localStorage.getItem("oa-theme");
  } catch {}
  setTheme(saved === "dark" ? "dark" : "light");
  theme.onclick = () => {
    const t =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(t);
    try {
      localStorage.setItem("oa-theme", t);
    } catch {}
  };
  function setMenuOpen(open) {
    mobile.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
  }
  function setSearchOpen(open) {
    search.hidden = !open;
    searchToggles.forEach((button) =>
      button.setAttribute("aria-expanded", open),
    );
    if (open) {
      query.focus();
      searchResults();
    }
  }
  menu.onclick = () => {
    const open = !mobile.classList.contains("open");
    setMenuOpen(open);
    if (!open) setSearchOpen(false);
  };
  let searchReturnFocus;
  searchToggles.forEach((button) => {
    button.addEventListener("click", () => {
      const open = search.hidden;
      if (open) {
        searchReturnFocus = button;
        if (button.hasAttribute("data-close-menu")) {
          setMenuOpen(false);
          searchReturnFocus = menu;
        }
      }
      setSearchOpen(open);
    });
  });
  if (searchClose) {
    const closeSearch = () => {
      setSearchOpen(false);
      if (searchReturnFocus?.getClientRects().length) {
        searchReturnFocus.focus();
      } else {
        root.querySelector(".head .brand").focus();
      }
    };
    searchClose.addEventListener("click", closeSearch);
    root.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!search.hidden) {
        event.preventDefault();
        closeSearch();
      } else if (mobile.classList.contains("open")) {
        event.preventDefault();
        setMenuOpen(false);
        menu.focus();
      }
    });
  }
  root
    .querySelector("[data-skip-navigation]")
    ?.addEventListener("click", (event) => {
      event.preventDefault();
      main.focus();
    });
  const v = (n) => `var(--${n})`,
    m = (a, b) => /* HTML */ `
      <div class="index m">
        <span>${a}</span>
        <span>${b}</span>
      </div>
    `,
    link = (label, page) => /* HTML */ `
      <button class="link" data-page="${page}">
        ${label}
        <span>↗</span>
      </button>
    `,
    pagehead = (n, title, desc) => /* HTML */ `
      <div class="pagehead wrap">
        <div class="m accent">${n}</div>
        <h1>${title}</h1>
        <p>${desc}</p>
      </div>
    `;
  function grid(w, h, step = 22) {
    let d = "";
    for (let x = 0; x <= w; x += step) d += `M${x} 0V${h}`;
    for (let y = 0; y <= h; y += step) d += `M0 ${y}H${w}`;
    return /* HTML */ `
      <path d="${d}" fill="none" stroke="var(--grid)" stroke-width=".7" />
    `;
  }
  function diagram(type) {
    let body = "";
    if (type === "angle") {
      body = /* HTML */ `
        <g fill="none" stroke="var(--muted)" stroke-width=".7">
          ${[24, 42, 60, 78]
            .map((r) => /* HTML */ ` <circle cx="160" cy="96" r="${r}" /> `)
            .join("")}
          <path d="M160 9V183M65 96H255" stroke-dasharray="3 4" />
        </g>
        <path
          d="M160 96L238 96M160 96L232 66"
          stroke="var(--accent)"
          stroke-width="1.5"
        />
        <path
          d="M198 96A38 38 0 0 0 195.1 81.38"
          stroke="var(--accent)"
          stroke-width="1.2"
          fill="none"
        />
        <text
          x="205"
          y="82"
          font-size="17"
          fill="var(--accent)"
          font-family="monospace"
        >
          1″
        </text>
        <text
          x="9"
          y="183"
          font-family="monospace"
          font-size="7"
          fill="var(--muted)"
        >
          ANGLE EXAGGERATED / NTS
        </text>
      `;
    } else if (type === "tracking") {
      body = /* HTML */ `
        <g fill="none" stroke="var(--muted)" stroke-width=".7">
          ${[19, 35, 51, 67]
            .map((r) => /* HTML */ ` <circle cx="160" cy="96" r="${r}" /> `)
            .join("")}
          <path d="M160 12V180M77 96H243" />
        </g>
        <circle cx="193" cy="66" r="13" fill="var(--accent)" opacity=".12" />
        <path
          d="M193 66L160 96"
          stroke="var(--accent)"
          stroke-dasharray="3 4"
          stroke-width="1.3"
        />
        <circle cx="193" cy="66" r="4" fill="var(--accent)" />
        <circle cx="160" cy="96" r="3" fill="none" stroke="var(--accent)" />
        <text
          x="207"
          y="57"
          font-family="monospace"
          font-size="8"
          fill="var(--accent)"
        >
          BEACON
        </text>
      `;
    } else if (type === "network") {
      body = /* HTML */ `
        <g fill="none" stroke="var(--muted)" stroke-width=".7">
          <ellipse
            cx="160"
            cy="96"
            rx="131"
            ry="58"
            transform="rotate(-18 160 96)"
            stroke-dasharray="4 5"
          />
          <circle
            cx="160"
            cy="96"
            r="43"
            fill="var(--bg)"
            stroke="var(--ink)"
          />
          <ellipse cx="160" cy="96" rx="18" ry="43" />
          <ellipse cx="160" cy="96" rx="43" ry="17" />
          <path d="M117 96H203M160 53V139" />
        </g>
        <path
          d="M49 54L192 21L277 113L123 173L49 54"
          stroke="var(--accent)"
          stroke-width="1.2"
          fill="none"
        />
        ${[
          [49, 54],
          [192, 21],
          [277, 113],
          [123, 173],
        ]
          .map(
            ([x, y]) => /* HTML */ `
              <g
                transform="translate(${x} ${y}) rotate(-18)"
                stroke="var(--ink)"
                stroke-width=".8"
              >
                <rect x="-6" y="-6" width="12" height="12" fill="var(--face)" />
                <rect
                  x="-21"
                  y="-3"
                  width="13"
                  height="6"
                  fill="var(--solar)"
                />
                <rect x="8" y="-3" width="13" height="6" fill="var(--solar)" />
              </g>
            `,
          )
          .join("")}
      `;
    } else if (type === "optics") {
      body = /* HTML */ `
        <path d="M15 96H305" stroke="var(--muted)" stroke-dasharray="4 4" />
        <path
          d="M154 24Q117 96 154 168Q191 96 154 24Z"
          stroke="var(--ink)"
          stroke-width="1.2"
          fill="var(--surface)"
        />
        <path
          d="M16 48H154L280 96M16 144H154L280 96M16 96H280"
          fill="none"
          stroke="var(--accent)"
          stroke-width="1.4"
        />
        <circle cx="280" cy="96" r="2.7" fill="var(--accent)" />
        <text
          x="260"
          y="116"
          font-family="monospace"
          font-size="8"
          fill="var(--muted)"
        >
          FOCUS
        </text>
      `;
    } else if (type === "signal") {
      body = /* HTML */ `
        <path
          d="M10 60H310M10 132H310"
          stroke="var(--muted)"
          stroke-width=".7"
          stroke-dasharray="4 5"
        />
        <path
          d="M16 132V60H56V132H96V60H176V132H216V60H256V132H304"
          fill="none"
          stroke="var(--accent)"
          stroke-width="1.5"
        />
        ${[1, 0, 1, 1, 0, 1, 0]
          .map(
            (n, i) => /* HTML */ `
              <text
                x="${36 + i * 40}"
                y="153"
                text-anchor="middle"
                fill="var(--muted)"
                font-family="monospace"
                font-size="10"
              >
                ${n}
              </text>
            `,
          )
          .join("")}
      `;
    } else if (type === "delay") {
      body = /* HTML */ `
        <g fill="none" stroke="var(--muted)" stroke-width=".9">
          <circle
            cx="55"
            cy="96"
            r="28"
            fill="var(--surface)"
            stroke="var(--ink)"
          />
          <ellipse cx="55" cy="96" rx="12" ry="28" />
          <ellipse cx="55" cy="96" rx="28" ry="10" />
          <circle
            cx="269"
            cy="96"
            r="14"
            fill="var(--surface)"
            stroke="var(--ink)"
          />
        </g>
        <path
          d="M83 96H255"
          stroke="var(--accent)"
          stroke-width="1.4"
          stroke-dasharray="4 5"
        />
        <circle cx="168" cy="96" r="4" fill="var(--accent)" />
        <text
          x="55"
          y="145"
          text-anchor="middle"
          font-family="monospace"
          font-size="9"
          fill="var(--muted)"
        >
          EMITTER
        </text>
        <text
          x="269"
          y="145"
          text-anchor="middle"
          font-family="monospace"
          font-size="9"
          fill="var(--muted)"
        >
          RECEIVER
        </text>
      `;
    }
    return /* HTML */ `
      <svg
        class="drawing"
        viewBox="0 0 320 192"
        aria-label="${type} conceptual scientific illustration"
        role="img"
      >
        ${grid(320, 192)}${body}
        <path
          d="M5 5H15M5 5V15M315 5H305M315 5V15M5 187H15M5 187V177M315 187H305M315 187V177"
          stroke="var(--muted)"
          stroke-width=".6"
          fill="none"
        />
      </svg>
    `;
  }
  const articles = [
    {
      id: "angle",
      cat: "Science",
      title: "The extraordinary scale of one arcsecond.",
      summary:
        "An almost imperceptible angle. A surprisingly large displacement.",
      time: "Illustrated essay",
      type: "angle",
      paragraphs: [
        "One arcsecond is one three-thousand-six-hundredth of a degree. Although it is a tiny angle, its importance becomes apparent when the distance between two objects grows.",
        "For a small angular deviation θ, the transverse displacement at a distance L is approximately Lθ, when θ is expressed in radians. A one-arcsecond deviation over 1,000 kilometres corresponds to approximately 4.85 metres.",
        "This is why optical communication between distant spacecraft requires careful attention to angular alignment. The beam must illuminate the receiving aperture despite relative motion and pointing disturbances.",
      ],
    },
    {
      id: "tracking",
      cat: "Engineering",
      title: "How do two satellites find each other?",
      summary:
        "The challenge of establishing and maintaining an optical link in orbit.",
      time: "Technical explainer",
      type: "tracking",
      paragraphs: [
        "Before two satellites can exchange information using a narrow optical beam, they need to establish a line of sight. Estimated orbital positions and spacecraft attitude provide the initial pointing direction.",
        "Acquisition systems then search the region of uncertainty. Once an optical signal is detected, tracking systems refine the pointing direction and compensate for motion.",
        "The precise implementation depends on the terminal architecture, optical field of view, relative dynamics and communication requirements. This is the general problem of pointing, acquisition and tracking.",
      ],
    },
    {
      id: "network",
      cat: "Exploration",
      title: "What would an internet in space look like?",
      summary:
        "From independent spacecraft to interconnected orbital infrastructure.",
      time: "Perspective",
      type: "network",
      paragraphs: [
        "A satellite network allows information to move between spacecraft instead of requiring every satellite to communicate directly with a ground station.",
        "Inter-satellite links can support data relay across a constellation. Optical links offer a means of transmitting high data rates using narrow beams, subject to engineering and operational constraints.",
        "As these networks evolve, routing, interoperability, line-of-sight geometry and reliability become increasingly important. The network is as much a systems engineering problem as an optical one.",
      ],
    },
    {
      id: "optics",
      cat: "Science",
      title: "Why does a laser beam spread?",
      summary: "Understanding diffraction, wavelength and beam divergence.",
      time: "Scientific explainer",
      type: "optics",
      paragraphs: [
        "Even a carefully formed laser beam spreads as it propagates. This behavior follows from the wave nature of light and the finite size of the transmitting aperture.",
        "For an ideal Gaussian beam, the far-field divergence depends on the wavelength and the beam waist. A larger beam waist generally produces a smaller divergence.",
        "Optical communication systems balance aperture size, pointing accuracy, link distance and available optical power.",
      ],
    },
  ];
  function articleTile(a) {
    return /* HTML */ `
      <article class="article">
        ${diagram(a.type)}
        <div class="m accent">${a.cat}</div>
        <h3>${a.title}</h3>
        <div class="m muted">${a.time}</div>
        <button data-page="article-${a.id}">Read article ↗</button>
      </article>
    `;
  }
  function figure(id, title, foot) {
    const illustration =
      id === "sat"
        ? /* HTML */ `<img
            id="hero-satellite"
            src="${heroSatellitePath(document.documentElement.dataset.theme)}"
            width="450"
            height="390"
            alt="Two spacecraft connected by a violet optical beam"
          />`
        : /* HTML */ `<svg
            id="${id}"
            viewBox="0 0 380 300"
            role="img"
            aria-label="${title}"
          ></svg>`;
    return /* HTML */ `
      <div class="figure graph">
        <div class="fighead m">
          <span>${title}</span>
          <span>+</span>
        </div>
        ${illustration}
        <div class="figfoot m">
          <span>${foot}</span>
          <span>NTS</span>
        </div>
      </div>
    `;
  }
  function disciplines() {
    return /* HTML */ `
      <div class="three">
        <div class="cell">
          <div class="m muted">01 / Optical systems</div>
          ${diagram("optics")}
          <h3>Optics</h3>
          <p>Forming, directing and collecting beams of light.</p>
        </div>
        <div class="cell">
          <div class="m muted">02 / Control systems</div>
          ${diagram("tracking")}
          <h3>Pointing & tracking</h3>
          <p>Finding distant terminals and maintaining alignment.</p>
        </div>
        <div class="cell">
          <div class="m muted">03 / Digital systems</div>
          ${diagram("signal")}
          <h3>Communications</h3>
          <p>Encoding and recovering information carried by light.</p>
        </div>
      </div>
    `;
  }
  function product() {
    return /* HTML */ `
      <div class="product">
        ${figure(
          "terminal",
          "Fig. 03 / Terminal architecture",
          "Conceptual optical terminal",
        )}
        <div class="product-copy">
          <div class="m accent">Optical inter-satellite links</div>
          <h2>ISL-H</h2>
          <p>
            An optical communication terminal being developed to enable direct,
            high-speed data exchange between spacecraft.
          </p>
          ${link("Explore the technology", "technology")}
          <div class="status m">
            Development programme
            <br />
            Conceptual hardware illustration
          </div>
        </div>
      </div>
    `;
  }
  function arcExperiment() {
    return /* HTML */ `
      <div class="experiment graph">
        <div class="m muted">Experiment 001 / Angular displacement</div>
        <svg
          viewBox="0 0 320 155"
          fill="none"
          role="img"
          aria-label="Exaggerated angular displacement diagram"
        >
          <path d="M18 105H297" stroke="var(--muted)" stroke-dasharray="4 4" />
          <path d="M18 105L297 30" stroke="var(--accent)" stroke-width="1.4" />
          <path
            d="M70 105A52 52 0 0 0 68.2 91.5"
            stroke="var(--accent)"
            stroke-width="1.2"
          />
          <circle cx="18" cy="105" r="2.5" fill="var(--ink)" />
          <path
            d="M297 30V105M291 30H303M291 105H303"
            stroke="var(--accent)"
            stroke-width=".8"
          />
          <path
            d="M18 126H297M18 121V131M297 121V131"
            stroke="var(--muted)"
            stroke-width=".7"
          />
          <g fill="var(--accent)" font-family="monospace" font-size="10">
            <text x="78" y="93">1″</text>
            <text x="287" y="69" text-anchor="end" data-offset>4.85 m</text>
          </g>
          <text
            x="157"
            y="140"
            text-anchor="middle"
            fill="var(--muted)"
            font-family="monospace"
            font-size="9"
            data-distance
          >
            1,000 km
          </text>
          <text
            x="5"
            y="10"
            font-family="monospace"
            font-size="7"
            fill="var(--muted)"
          >
            ANGLE EXAGGERATED / NOT TO SCALE
          </text>
        </svg>
        <label>
          Distance
          <span data-distance>1,000 km</span>
        </label>
        <input
          type="range"
          min="100"
          max="5000"
          step="100"
          value="1000"
          data-experiment="angle"
          aria-label="Communication distance in kilometres"
        />
        <div class="result">
          <div>
            <div class="m muted">Transverse displacement</div>
            <strong data-offset>4.85 m</strong>
          </div>
          <div class="m accent formula">θ = 4.848 μrad</div>
        </div>
      </div>
    `;
  }
  function lightExperiment() {
    return /* HTML */ `
      <div class="experiment graph">
        <div class="m muted">Experiment 002 / Propagation delay</div>
        ${diagram("delay")}
        <label>
          Distance
          <span data-lightdist>384,400 km</span>
        </label>
        <input
          type="range"
          min="1000"
          max="1000000"
          step="100"
          value="384400"
          data-experiment="light"
          aria-label="Signal propagation distance in kilometres"
        />
        <div class="result">
          <div>
            <div class="m muted">One-way light time</div>
            <strong data-lighttime>1.282 s</strong>
          </div>
          <span class="m accent formula">t = L / c</span>
        </div>
      </div>
    `;
  }
  function closing() {
    return /* HTML */ `
      <section class="closing wrap graph">
        <div>
          <div class="m accent">The next frontier / Connect</div>
          <h2>
            Let's build a more connected
            <span class="accent">space.</span>
          </h2>
        </div>
        <div>
          <p>
            For research collaborations, industry partnerships and conversations
            about the future of optical communication.
          </p>
          ${link("Connect with us", "contact")}
        </div>
      </section>
    `;
  }
  function networkFigure() {
    const t = document.documentElement.dataset.theme;
    return /* HTML */ `
      <figure class="story-network-figure">
        <picture id="network-figure">
          <source
            media="(max-width: 760px)"
            srcset="${networkPath(t, "-phone")}"
            width="390"
            height="620"
          />
          <img
            src="${networkPath(t)}"
            width="1200"
            height="760"
            loading="lazy"
            alt="Schematic of an optical network. An aircraft links to a satellite in low Earth orbit, which passes data through a geostationary relay to a second low Earth orbit satellite. That satellite links to a ship and sends data down to an optical ground station, which connects to a network centre by fibre."
          />
        </picture>
        <figcaption class="m muted">
          <span>Fig. 03 / Network architecture</span>
          <span>Schematic</span>
        </figcaption>
      </figure>
    `;
  }
  // The home page, as set out in HOME_PAGE_CONTENT.md: one link, the terminal
  // that makes it, the precision it needs and the network it could lead to,
  // then the Journal and Connect.
  function storyHome() {
    const [lead, ...more] = ["tracking", "optics", "network"].map((id) =>
      articles.find((a) => a.id === id),
    );
    return /* HTML */ `
      <section class="hero">
        <div class="hero-copy">
          <div class="m accent eyebrow">
            <span class="dot"></span>
            Engineering the optical frontier
          </div>
          <h1>
            Connecting
            <br />
            space
            <br />
            through
            <span class="accent">light.</span>
          </h1>
          <p>
            We are building the optical terminals that let spacecraft exchange
            data directly, through beams of light.
          </p>
          ${link("Explore our technology", "technology")}
        </div>
        ${figure(
          "sat",
          "Fig. 01 / Optical link",
          "Inter-satellite communication",
        )}
      </section>
      <section class="story-bridge wrap">
        <p>
          A spacecraft can pass data to another that relays it onward. Each hop
          needs an optical terminal at both ends.
        </p>
      </section>
      <section class="story-build wrap">
        ${figure(
          "terminal",
          "Fig. 02 / Terminal architecture",
          "Conceptual hardware illustration",
        )}
        <div class="copy">
          <h2>ISL-H</h2>
          <p class="story-purpose">
            Our optical terminal for direct, high-speed data exchange between
            spacecraft.
          </p>
          <div class="status m">In development</div>
          <p>
            To keep the link open, the terminal has to stay pointed at another
            spacecraft as their positions change.
          </p>
          ${link("See the technology", "technology")}
        </div>
      </section>
      <section class="story-precision wrap">
        <div class="story-panel experiment">
          <div class="copy">
            <h2>How far off is one arcsecond?</h2>
            <p>
              One arcsecond is 1/3,600 of a degree. Across the distances between
              spacecraft, even that is enough to matter.
            </p>
            ${link("Explore the science", "science")}
          </div>
          <div class="story-trial">
            <div class="story-miss" data-offset>4.85 m</div>
            <div class="story-range">
              off target at
              <span data-distance>1,000 km</span>
            </div>
            <input
              type="range"
              min="100"
              max="5000"
              step="100"
              value="1000"
              data-experiment="angle"
              aria-label="Distance between spacecraft in kilometres"
            />
            <div class="story-scale m muted" aria-hidden="true">
              <span class="formula">100 km</span>
              <span class="formula">5,000 km</span>
            </div>
          </div>
        </div>
      </section>
      <section class="story-network wrap">
        <div class="story-network-copy">
          <h2>Hold the link, and space becomes a network.</h2>
          <p>
            Optical links can carry data from an aircraft or a ship, from orbit
            to orbit, and down to the ground. Every one of them begins with two
            terminals finding each other.
          </p>
        </div>
        ${networkFigure()}
      </section>
      <section class="story-journal wrap">
        <div class="m muted">From the Journal</div>
        <div>
          <h2>
            <a href="#article-${lead.id}" data-page="article-${lead.id}">
              ${lead.title}
            </a>
          </h2>
          <ul>
            ${more
              .map(
                (a) => /* HTML */ `
                  <li>
                    <a href="#article-${a.id}" data-page="article-${a.id}">
                      ${a.title}
                    </a>
                  </li>
                `,
              )
              .join("")}
          </ul>
          ${link("Visit the Journal", "journal")}
        </div>
      </section>
      <section class="story-close wrap">
        <h2>
          Let's build a more connected
          <span class="accent">space.</span>
        </h2>
        <div class="copy">
          <p>
            Planning a mission that needs optical links, or researching optics
            and precision pointing? We'd like to talk.
          </p>
          <button class="connect story-connect" data-page="contact">
            Connect with us
          </button>
          <div class="story-actions">
            ${link("Our story", "company")} ${link("Careers", "careers")}
          </div>
        </div>
      </section>
    `;
  }
  function home() {
    // A page can supply its own home content in a template (index_version2.html).
    const template = $("home-template");
    if (template) return template.innerHTML;
    if (main.hasAttribute("data-story-home")) return storyHome();
    return /* HTML */ `
      <section class="hero">
        <div class="hero-copy">
          <div class="m accent eyebrow">
            <span class="dot"></span>
            Engineering the optical frontier
          </div>
          <h1>
            Connecting
            <br />
            space
            <br />
            through
            <span class="accent">light.</span>
          </h1>
          <p>
            We develop optical communication technologies for a future where
            spacecraft exchange information through beams of light.
          </p>
          ${link("Explore our technology", "technology")}
        </div>
        ${figure(
          "sat",
          "Fig. 01 / Optical link",
          "Inter-satellite communication",
        )}
      </section>
      <div class="strip">
        <div>
          <span class="m accent">01</span>
          Optical engineering
        </div>
        <div>
          <span class="m accent">02</span>
          Precision pointing
        </div>
        <div>
          <span class="m accent">03</span>
          Communications
        </div>
      </div>
      <section class="section wrap">
        ${m("01 / The bigger picture", "Space as a network")}
        <div class="two">
          ${diagram("network")}
          <div class="copy">
            <div class="m accent">From spacecraft to infrastructure</div>
            <h2>Space is becoming a network.</h2>
            <p>
              Satellites are becoming part of a growing infrastructure that
              depends on the exchange of information. Optical communication
              offers a way to connect these systems across vast distances, using
              light itself to carry data.
            </p>
            ${link("Discover the science", "science")}
          </div>
        </div>
      </section>
      <section class="section wrap section-no-divider">
        ${m("02 / Technology", "Optical systems")}
        <div class="two">
          <h2>
            Extraordinary distances.
            <br />
            Exceptional precision.
          </h2>
          <p>
            Establishing an optical link between moving spacecraft brings
            together precision optics, pointing and tracking, electronics, and
            high-speed digital communications.
          </p>
        </div>
      </section>
      ${product()}
      <div class="section-divider">${disciplines()}</div>
      <section class="section wrap science">
        ${m("03 / A moment of discovery", "Interactive science")}
        <div class="two">
          <div class="copy">
            <div class="big">1″</div>
            <h2>How small is one arcsecond?</h2>
            <p>
              Across the vast distances of space, even a tiny angular deviation
              becomes significant. Explore the scale of precision.
            </p>
            ${link("More scientific explorations", "science")}
          </div>
          ${arcExperiment()}
        </div>
      </section>
      <section class="section wrap">
        ${m("04 / Our Journal", "Ideas worth exploring")}
        <div class="section-head">
          <div class="copy">
            <h2>Curiosity has no boundaries.</h2>
            <p>
              Stories, explanations and ideas from the world of science and
              engineering.
            </p>
          </div>
          ${link("Visit the Journal", "journal")}
        </div>
        <div class="articlegrid">
          ${articles.slice(0, 3).map(articleTile).join("")}
        </div>
      </section>
      <section class="section wrap">
        ${m("05 / One Arcsecond", "People & purpose")}
        <div class="two">
          <div class="copy">
            <h2>Curiosity is where engineering begins.</h2>
            <p>
              We bring together scientific research and engineering to address a
              fundamental challenge of space exploration: connecting systems
              separated by extraordinary distances.
            </p>
            ${link("Our story", "company")}
          </div>
          <div class="copy about-side">
            <div class="m accent">Work with us</div>
            <h3>Problems that are anything but ordinary.</h3>
            <p>
              At the intersection of physics, optics, computation and space
              engineering.
            </p>
            ${link("Explore careers", "careers")}
          </div>
        </div>
      </section>
      ${closing()}
    `;
  }
  function technology() {
    return (
      pagehead(
        "01 / Technology",
        'Precision at every <span class="accent">scale.</span>',
        "Optical communication, precision control and digital systems for interconnected spacecraft.",
      ) +
      product() +
      /* HTML */ `
        <section class="section wrap">
          ${m("Engineering disciplines", "System foundations")}
          <h2>Many disciplines. One optical link.</h2>
        </section>
        ${disciplines()}
        <section class="section wrap">
          ${m("Applications", "The connected spacecraft")}
          <div class="two">
            ${diagram("network")}
            <div class="copy">
              <h2>Infrastructure that communicates.</h2>
              <p>
                Potential applications include satellite constellations, data
                relay and high-speed spacecraft connectivity. Our initial focus
                is optical inter-satellite communication.
              </p>
              <div class="notice">
                Product architecture and performance targets remain subject to
                engineering development and validation.
              </div>
            </div>
          </div>
        </section>
        ${closing()}
      `
    );
  }
  function science() {
    // A page can supply an explainer to open with (index_version2.html). The
    // first experiment then follows on from it instead of introducing the idea.
    const lead = $("science-lead-template");
    return (
      pagehead(
        "02 / Science",
        'A little more <span class="accent">curiosity.</span>',
        "Discover the physics behind light, optical communication and the extraordinary distances of space.",
      ) +
      (lead ? lead.innerHTML : "") +
      /* HTML */ `
        <section class="section wrap">
          ${m("Interactive explorations", "Learn by experimenting")}
          <div class="explore-grid">
            <div class="lead">
              ${lead
                ? /* HTML */ `
                    <h3>01. How far off at other distances?</h3>
                    <p>
                      Move the slider to see where a beam lands when it is one
                      arcsecond off.
                    </p>
                  `
                : /* HTML */ `
                    <h3>01. How small is one arcsecond?</h3>
                    <p>
                      Explore the relationship between angular accuracy and
                      transverse displacement.
                    </p>
                  `}
              ${arcExperiment()}
            </div>
            <div class="lead">
              <h3>02. How fast can information travel?</h3>
              <p>Explore the one-way propagation time of light in vacuum.</p>
              ${lightExperiment()}
            </div>
          </div>
        </section>
        <section class="section wrap">
          ${m("The next explorations", "Future collection")}
          <div class="two">
            <div>
              ${diagram("tracking")}
              <h3>Can you align two satellites?</h3>
              <p>A planned interactive optical pointing experiment.</p>
            </div>
            <div>
              ${diagram("optics")}
              <h3>Why does a beam spread?</h3>
              <p>
                A planned exploration of diffraction and optical propagation.
              </p>
            </div>
          </div>
        </section>
        <section class="section wrap">
          <div class="copy">
            <h2>Keep exploring.</h2>
            ${link("Read our scientific essays", "journal")}
          </div>
        </section>
      `
    );
  }
  let category = "All";
  function journal() {
    const filtered = articles.filter(
      (a) => category === "All" || a.cat === category,
    );
    return (
      pagehead(
        "03 / The Journal",
        'Notes on the <span class="accent">universe.</span>',
        "Exploring the science, engineering and ideas behind a more connected space.",
      ) +
      /* HTML */ `
        <section class="wrap section section-flush">
          <div class="filters">
            ${["All", "Science", "Engineering", "Exploration", "Lab notes"]
              .map(
                (c) => /* HTML */ `
                  <button
                    data-filter="${c}"
                    class="${category === c ? "selected" : ""}"
                    aria-pressed="${category === c}"
                  >
                    ${c === "All" ? "All articles" : c}
                  </button>
                `,
              )
              .join("")}
          </div>
          ${filtered.length
            ? /* HTML */ `
                <div class="featurearticle">
                  ${diagram(filtered[0].type)}
                  <div class="copy">
                    <div class="m accent">Featured / ${filtered[0].cat}</div>
                    <h2>${filtered[0].title}</h2>
                    <p>${filtered[0].summary}</p>
                    ${link("Read article", "article-" + filtered[0].id)}
                  </div>
                </div>
                <div class="articlegrid">
                  ${filtered.slice(1).map(articleTile).join("")}
                </div>
              `
            : /* HTML */ `
                <div class="journal-empty">
                  <h3>From the laboratory.</h3>
                  <p>
                    Future notes on experiments and validated engineering
                    milestones. No lab notes have been added to this concept
                    yet.
                  </p>
                </div>
              `}
          <p class="m muted journal-note">
            Editorial concept / Sample articles
          </p>
        </section>
      `
    );
  }
  function article(id) {
    const a = articles.find((x) => x.id === id);
    if (!a) return journal();
    return /* HTML */ `
      <article class="longread wrap">
        ${link("Back to the Journal", "journal")}
        <div class="m accent">${a.cat} / ${a.time}</div>
        <h1>${a.title}</h1>
        <p>${a.summary}</p>
        ${diagram(a.type)}
        <div class="m muted">Illustration / Conceptual schematic</div>
        ${a.paragraphs.map((p) => `<p>${p}</p>`).join("")}${id === "angle"
          ? /* HTML */ `
              <div class="equation">Δx ≈ Lθ</div>
              ${arcExperiment()}
            `
          : ""}
        <div class="notice">
          Sample editorial text for the website prototype. References and
          scientific editorial review will be added before publication.
        </div>
        ${link("Explore more articles", "journal")}
      </article>
    `;
  }
  function timeline(items, label) {
    return /* HTML */ `
      <div class="timeline">
        ${items
          .map(
            (a, i) => /* HTML */ `
              <div class="timeline-row">
                <span class="m accent">0${i + 1}</span>
                <div>
                  <h3>${a[0]}</h3>
                  <p>${a[1]}</p>
                </div>
                <span class="m muted">${label}</span>
              </div>
            `,
          )
          .join("")}
      </div>
    `;
  }
  function company() {
    return (
      pagehead(
        "04 / Company",
        'Science is where it <span class="accent">begins.</span>',
        "One Arcsecond is being built around the intersection of scientific curiosity and precision engineering.",
      ) +
      /* HTML */ `
        <section class="section wrap">
          ${m("Our approach", "From questions to engineering")}
          <div class="two">
            <div class="copy">
              <h2>
                Understand deeply.
                <br />
                Build precisely.
              </h2>
              <p>
                Our ambition is to develop optical technologies that make space
                more connected. We believe that careful scientific reasoning,
                systematic experimentation and disciplined engineering belong
                together.
              </p>
            </div>
            ${diagram("angle")}
          </div>
        </section>
        <section class="section wrap">
          ${m("People", "Our founding team")}
          <div class="copy">
            <h2>Built by scientists and engineers.</h2>
            <p>
              Our founding story brings together experience in scientific
              research and space engineering.
            </p>
            <div class="notice">
              Founder biographies, portraits and verified professional
              achievements will be added before launch.
            </div>
          </div>
        </section>
        <section class="section wrap">
          ${m("Development", "From concept to orbit")}
          <h2>A journey of engineering.</h2>
          ${timeline(
            [
              [
                "Concept & architecture",
                "System definition and engineering studies",
              ],
              [
                "Laboratory demonstration",
                "Controlled optical communication experiments",
              ],
              ["Ground demonstration", "Long-distance optical communication"],
              [
                "Space qualification",
                "Environmental testing and system validation",
              ],
              ["In-orbit demonstration", "Optical communication in space"],
            ],
            "Planned stage",
          )}
          <p class="timeline-note">
            Illustrative development sequence, not a record of achieved
            milestones or committed dates.
          </p>
        </section>
        <section class="section wrap">
          <div class="two">
            <div class="copy">
              <h2>Help us build what comes next.</h2>
              ${link("Explore careers", "careers")}
            </div>
            <div class="copy">
              <h3>Research & collaboration</h3>
              <p>
                We welcome conversations with research institutions and industry
                partners.
              </p>
              ${link("Connect with us", "contact")}
            </div>
          </div>
        </section>
      `
    );
  }
  function careers() {
    return (
      pagehead(
        "05 / Careers",
        'Problems worth <span class="accent">solving.</span>',
        "Work at the intersection of optics, physics, electronics, computation and space engineering.",
      ) +
      /* HTML */ `
        <section class="section wrap">
          ${m("Engineering at One Arcsecond", "Future opportunities")}
          <div class="two">
            <div class="copy">
              <h2>Build things that have to work in space.</h2>
              <p>
                We envisage a team that values intellectual curiosity,
                precision, experimental evidence and responsibility for
                engineering outcomes.
              </p>
            </div>
            ${diagram("tracking")}
          </div>
          ${timeline(
            [
              [
                "Optical engineering",
                "Optical design and experimental systems",
              ],
              [
                "Pointing & control",
                "Precision mechanisms and control systems",
              ],
              [
                "Electronics & embedded systems",
                "Hardware and real-time computation",
              ],
              ["Scientific computing", "Numerical modelling and simulation"],
            ],
            "Discipline",
          )}
          <div class="notice careers-notice">
            These are areas of interest, not current job advertisements.
            Confirmed openings and an application process will appear when
            recruitment begins.
          </div>
        </section>
      `
    );
  }
  function contact() {
    return (
      pagehead(
        "06 / Connect",
        'Good things begin with a <span class="accent">conversation.</span>',
        "For technical discussions, scientific collaboration, industry partnerships and general enquiries.",
      ) +
      /* HTML */ `
        <section class="section wrap">
          <div class="two">
            <div class="copy">
              <h3>Industry partnerships</h3>
              <p>
                Optical communication systems and future mission requirements.
              </p>
              <h3>Research collaborations</h3>
              <p>
                Scientific research, experimentation and engineering
                development.
              </p>
              <h3>General enquiries</h3>
              <p>Company information and other conversations.</p>
              <div class="notice">
                Official contact information and enquiry submission will be
                connected before launch.
              </div>
            </div>
            ${diagram("network")}
          </div>
        </section>
      `
    );
  }
  const pages = {
    home,
    technology,
    science,
    journal,
    company,
    careers,
    contact,
  };
  let current = "home";
  function render(page, scroll = true) {
    if (
      !Object.hasOwn(pages, page) &&
      !articles.some((a) => "article-" + a.id === page)
    )
      page = "home";
    current = page;
    main.innerHTML = page.startsWith("article-")
      ? article(page.slice(8))
      : pages[page]();
    document.title =
      (page === "home"
        ? "Connecting space through light"
        : page.startsWith("article-")
          ? articles.find((a) => "article-" + a.id === page).title
          : page[0].toUpperCase() + page.slice(1)) + " | One Arcsecond";
    navigationLinks.forEach((link) => {
      if (link.dataset.page === page) {
        link.setAttribute("aria-current", "page");
      } else if (
        page.startsWith("article-") &&
        link.dataset.page === "journal"
      ) {
        link.setAttribute("aria-current", "location");
      } else if (
        page === "careers" &&
        link.dataset.page === "company" &&
        link.closest(".nav")
      ) {
        // The desktop header has no Careers link, so mark its parent section.
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    setMenuOpen(false);
    setSearchOpen(false);
    drawHardware();
    if (scroll) {
      if (main.hasAttribute("tabindex")) main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function route(page) {
    if (page === "journal") category = "All";
    if (location.hash.slice(1) === page) {
      render(page);
    } else {
      location.hash = page;
    }
  }
  window.addEventListener("hashchange", () =>
    render(location.hash.slice(1) || "home"),
  );
  root.addEventListener("click", (e) => {
    const b = e.target.closest(
      "a[data-page], button[data-page], button[data-filter]",
    );
    if (!b) return;
    if (b.matches("a")) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      e.preventDefault();
    }
    if (b.dataset.filter) {
      category = b.dataset.filter;
      const y = window.scrollY;
      render("journal", false);
      window.scrollTo(0, y);
    } else route(b.dataset.page);
  });
  root.addEventListener("input", (e) => {
    const type = e.target.dataset.experiment;
    if (!type) return;
    const d = Number(e.target.value),
      parent = e.target.closest(".experiment"),
      formatted = d.toLocaleString("en-US") + " km";
    if (type === "angle") {
      parent
        .querySelectorAll("[data-distance]")
        .forEach((n) => (n.textContent = formatted));
      parent
        .querySelectorAll("[data-offset]")
        .forEach(
          (n) =>
            (n.textContent =
              (d * 1000 * Math.tan(Math.PI / 648000)).toFixed(2) + " m"),
        );
    }
    if (type === "light") {
      parent.querySelector("[data-lightdist]").textContent = formatted;
      parent.querySelector("[data-lighttime]").textContent =
        (d / 299792.458).toFixed(3) + " s";
    }
  });
  const searchItems = [
    [
      "Technology",
      "technology",
      "optics terminal ISL laser pointing communications",
    ],
    [
      "Science & interactive explorations",
      "science",
      "physics light angle time experiments",
    ],
    ["Journal", "journal", "articles blog"],
    ["Company", "company", "founders team development milestones"],
    ["Careers", "careers", "jobs engineer research hiring"],
    ["Contact & collaboration", "contact", "partnership enquiry"],
    ...articles.map((a) => [
      a.title,
      "article-" + a.id,
      a.cat + " " + a.summary,
    ]),
  ];
  function searchResults() {
    const q = query.value.trim().toLowerCase();
    if (!q && search.hasAttribute("data-search-after-input")) {
      results.replaceChildren();
      return;
    }
    const found = searchItems.filter((a) =>
      (a[0] + " " + a[2]).toLowerCase().includes(q),
    );
    results.innerHTML = found.length
      ? found
          .map(
            (a) => /* HTML */ `
              <button data-page="${a[1]}">${a[0]} ↗</button>
            `,
          )
          .join("")
      : '<span class="muted">No matching pages.</span>';
  }
  query.addEventListener("input", searchResults);
  function drawHardware() {
    const terminal = $("terminal");
    if (!terminal) return;
    const p = createHardwareScene([196, 163], 71, 30);
    p.box(-1.05, -0.83, -0.69, 2.1, 1.66, 0.15, ["side", "side", "top"]);
    p.box(-0.65, -0.55, -0.54, 1.3, 1.1, 0.7);
    p.box(-0.43, -0.44, 0.16, 0.86, 0.88, 0.16);
    p.cylinder(-0.55, 0.65, 0, 0.7, 0.42);
    p.cylinder(0.59, 0.83, 0, 0.7, 0.47, "side");
    p.cylinder(-0.81, -0.55, 0, 0.7, 0.48, "side");
    p.disk(-0.813, 0, 0.7, 0.397, -1, "solar");
    p.disk(-0.818, 0, 0.7, 0.338, -1, "lens");
    p.disk(-0.823, 0, 0.7, 0.208, -1, "top");
    p.line([-1.9, 0, 0.7], [-0.824, 0, 0.7], v("accent"), 0.8, "4 4");
    p.render();
    p.leader([-0.823, 0, 0.7], 18, 52, "OPTICAL APERTURE");
    p.leader([0.05, -0.55, -0.15], 360, 102, "POINTING ASSEMBLY", "end");
    p.leader([-0.9, -0.7, -0.54], 18, 263, "MOUNTING INTERFACE");
    terminal.innerHTML = p.markup();
  }
  render(location.hash.slice(1) || "home", false);
})();
