# One Arcsecond website

[Visit the live One Arcsecond website](https://galvanixer.github.io/one-arcsecond/)

Version Two is a static HTML, CSS and JavaScript website about One Arcsecond's work on optical communication for spacecraft. The site has no build step or runtime dependencies.

## Included

- Home, Terminals, Our story, Journal, Careers and Connect pages
- Homepage sections on optical links, spacecraft terminals and the Vision 2035 network
- Four sample journal articles and category filters
- Light/dark theme switch, locally remembered preference
- Site search (local sample content)
- An angular displacement calculator in the one-arcsecond essay
- Two Journal scratch drafts that show only on a local copy: the earlier Technology page, and one with a five-object viewer and calculators for angular displacement and light propagation delay
- Responsive layout, SVG illustrations, mobile navigation, hash-based page links

## Project layout

- [`index.html`](index.html) contains the page shell, Version Two homepage and science viewer template.
- [`terminals.html`](terminals.html), [`company.html`](company.html), [`careers.html`](careers.html) and [`connect.html`](connect.html) are the Terminals, Our story, Careers and Connect pages. Each has its own copy of the header and footer in `index.html`, so change all five together. The ISL-H text, targets and drawing are on both the homepage and the Terminals page.
- [`assets/css/site.css`](assets/css/site.css) contains layout, theme and responsive styles.
- [`assets/css/site-review.css`](assets/css/site-review.css) adds styles for the shared page layouts.
- [`assets/css/home-version2.css`](assets/css/home-version2.css) styles the Version Two homepage and object viewer.
- The links to the CSS and JS files end in a version tag, such as `?v=2026-12-25-23`. Change it in all five pages whenever one of those files changes, so that browsers load the new version.
- [`assets/css/pages.css`](assets/css/pages.css) adds the styles that these separate pages share. [`terminals.css`](assets/css/terminals.css), [`company.css`](assets/css/company.css), [`careers.css`](assets/css/careers.css) and [`connect.css`](assets/css/connect.css) hold what only one of them uses.
- Founder photos are in `assets/images/founders/`: black and white, 440 x 550 pixels.
- [`assets/js/site.js`](assets/js/site.js) contains page and article content, navigation, search, calculators and inline SVG illustrations. The illustrations use the page's theme colors.
- [`assets/js/hardware-scene.js`](assets/js/hardware-scene.js) provides projection code for the inline ISL-H figure.
- [`assets/js/home-version2.js`](assets/js/home-version2.js) runs the homepage section navigation, science viewer and contact forms. The email address for all three forms (Home, Careers and Connect) is `contactAddress` in this file.
- [`assets/js/careers.js`](assets/js/careers.js) moves the drawing at the top of the Careers page. It stays still when the visitor asks for reduced motion.
- [`assets/js/connect.js`](assets/js/connect.js) changes the hint for the chosen subject on the Connect page, and restarts the exchange of signals in its drawing once the message is ready.
- [`assets/images/`](assets/images/) holds the brand mark, favicon and illustrations, including variants for light and dark themes.
- [`assets/fonts/`](assets/fonts/) holds the Newsreader font and its license.

## Local preview

Run `python3 -m http.server 8000` in this directory and open [localhost:8000](http://localhost:8000).

## GitHub Pages

GitHub Pages publishes this site from the root of `main`. Keep `index.html` and `assets/` together at the repository root. Relative asset paths work under the repository URL, and links such as `#journal` resolve through the same entry page. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Site limitations

Hardware illustrations and sample journal articles are conceptual. The contact form opens the visitor's email app with a draft. Its recipient is a temporary address. The site has no CMS or server-side search.
