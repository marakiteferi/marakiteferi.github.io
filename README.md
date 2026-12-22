# Maraki Teferi Kassa · personal website

Plain HTML/CSS/JS, no build step. Works on GitHub Pages as is.
Motion uses GSAP + ScrollTrigger and Lenis, vendored in `vendor/` so nothing loads from a CDN. Without JavaScript, or with reduced motion turned on, every section still shows.

## Files
- `index.html`: all content. Each section is marked with a `<!-- ====== NAME ====== -->` comment.
- `style.css`: design. Colours are the variables at the top (`--bg`, `--ink`, `--hot`).
- `main.js`: preloader, smooth scroll, cursor, hero dot field, scroll animations, horizontal project gallery (desktop only).
- `cv/cv.html` → `cv/Maraki-Teferi-Kassa-CV.pdf`: the CV. Edit the HTML, then print it to PDF (A4, one page) with the same file name.

## Common edits
- **Add a project:** copy one `<article class="panel">` block inside `.htrack` in the Work section.
- **Add a live demo:** inside the panel's `.links`, replace the `<span class="muted">` with `<a href="URL" target="_blank" rel="noopener">Live demo ↗</a>`.
- **Add research / a publication:** see the commented example in the Research section.

## Deploy (GitHub Pages)
1. Create a public repo named `marakiteferi.github.io`.
2. Push these files to the `main` branch root.
3. Settings → Pages → Source: Deploy from branch → `main` / root.
The site goes live at https://marakiteferi.github.io/

## Caching
`index.html` loads `style.css` and `main.js` with a `?v=…` tag. After changing either file, bump that tag (any new value, e.g. the commit hash) so returning visitors don't get an old cached copy alongside the new page.
