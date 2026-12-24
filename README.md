# One Arcsecond — Website concept III

[Visit the live One Arcsecond website](https://galvanixer.github.io/one-arcsecond/)

A static HTML, CSS and JavaScript prototype. Open `index.html` in a modern browser for an offline preview, keeping the `assets` folder next to it. The site has no build step or runtime dependencies.

## Included

- Home, Technology, Science, Journal, Company, Careers and Connect pages
- Four sample journal articles and category filters
- Light/dark theme switch, locally remembered preference
- Site search (local sample content)
- Two interactive science calculators for angular displacement and light propagation delay
- Responsive layout, SVG illustrations, mobile navigation, hash-based page links

## Project layout

- [`index.html`](index.html) contains the page shell and loads the stylesheets, scripts and favicon.
- [`assets/css/site.css`](assets/css/site.css) contains layout, theme and responsive styles.
- [`assets/css/site-review.css`](assets/css/site-review.css) adds styles for the prototype's page layouts.
- [`assets/js/site.js`](assets/js/site.js) contains page and article content, navigation, search, calculators and inline SVG illustrations. The illustrations use the page's theme colors.
- [`assets/js/hardware-scene.js`](assets/js/hardware-scene.js) provides projection code for the inline ISL-H figure.
- [`assets/images/`](assets/images/) holds the brand mark, favicon, hero satellite illustrations and network diagrams. The homepage selects an illustration to match the active theme.
- [`assets/fonts/`](assets/fonts/) holds the Newsreader font and its license.

## Local preview

Run `python3 -m http.server 8000` in this directory and open [localhost:8000](http://localhost:8000).

## GitHub Pages

GitHub Pages publishes this site from the root of `main`. Keep `index.html` and `assets/` together at the repository root. Relative asset paths work under the repository URL, and links such as `#science` resolve through the same entry page. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Prototype limitations

Hardware illustrations and the wordmark are conceptual. Scientific diagrams and articles require technical and editorial review before publication. Founder information, contact details, job listings and milestones are placeholders. The site has no CMS, server-side search, enquiry submission or production backend.
