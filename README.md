# One Arcsecond website

[Visit the live One Arcsecond website](https://galvanixer.github.io/one-arcsecond/)

Version Two is a static HTML, CSS and JavaScript website about One Arcsecond's work on optical communication for spacecraft. The site has no build step or runtime dependencies.

## Included

- Home, Technology, Science, Journal, Company, Careers and Connect pages
- Homepage sections on optical links, spacecraft terminals and the Vision 2035 network
- Four sample journal articles and category filters
- Light/dark theme switch, locally remembered preference
- Site search (local sample content)
- A five-object viewer for one arcsecond, plus calculators for angular displacement and light propagation delay
- Responsive layout, SVG illustrations, mobile navigation, hash-based page links

## Project layout

- [`index.html`](index.html) contains the page shell, Version Two homepage and science viewer template.
- [`assets/css/site.css`](assets/css/site.css) contains layout, theme and responsive styles.
- [`assets/css/site-review.css`](assets/css/site-review.css) adds styles for the shared page layouts.
- [`assets/css/home-version2.css`](assets/css/home-version2.css) styles the Version Two homepage and object viewer.
- [`assets/js/site.js`](assets/js/site.js) contains page and article content, navigation, search, calculators and inline SVG illustrations. The illustrations use the page's theme colors.
- [`assets/js/hardware-scene.js`](assets/js/hardware-scene.js) provides projection code for the inline ISL-H figure.
- [`assets/js/home-version2.js`](assets/js/home-version2.js) runs the homepage section navigation, science viewer and contact form.
- [`assets/images/`](assets/images/) holds the brand mark, favicon and illustrations, including variants for light and dark themes.
- [`assets/fonts/`](assets/fonts/) holds the Newsreader font and its license.

## Local preview

Run `python3 -m http.server 8000` in this directory and open [localhost:8000](http://localhost:8000).

## GitHub Pages

GitHub Pages publishes this site from the root of `main`. Keep `index.html` and `assets/` together at the repository root. Relative asset paths work under the repository URL, and links such as `#science` resolve through the same entry page. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Site limitations

Hardware illustrations and sample journal articles are conceptual. The contact form opens the visitor's email app with a draft. Its recipient is currently unset. The site has no CMS or server-side search.
