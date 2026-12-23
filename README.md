# Aki public websites

This repository is the maintained source for the short public website addresses. Edit these pages directly; the former aki-portfolio-pages mirror workflow has been retired.

- `aki-studio/` — Studio, including support and privacy pages
- `aki-camera/` — Camera
- `aki-gazette/` — Gazette
- `index.html` and `<language>/index.html` — the page at the main address in 34 languages. **Never edit these by hand:** they are written by `python tools/home-languages/build.py` (after changing it, run it last: the Aki Cam build also touches `index.html`). Design: `shared/home.css`, `shared/home.js`, `shared/home/`
- `aki-studio/index.html` and `<language>/aki-studio/` — the Studio page in 34 languages. **Never edit these by hand:** they are written by `python tools/aki-studio-languages/build.py`. Design: `aki-studio/page.css`, `aki-studio/assets/page.js`; finished pictures: `aki-studio/assets/s/`
- `<language>/aki-camera/` — the Camera page in 33 languages. **Never edit these by hand:** they are written by `python tools/aki-camera-languages/build.py` from `aki-camera/index.html` and `tools/aki-camera-languages/text.json`. Run it after changing the English page. Gallery pictures: `pictures.py`.
- `google91eea88ca3781afc.html`, `BingSiteAuth.xml`, `824a9cc7a1180ee8d6e3edfe67c726d9.txt` — search engine proof files; keep them

- `portfolio/` — portfolio
- `shared/` — the design system the three app pages share: `aki-apps.css` (tokens, header, footer, type, sections; one theme per app through `<html data-app="studio|cam|gazette">`), `aki-apps.js` (scroll reveal) and the Inter fonts. Each app keeps only its own parts in `aki-studio/page.css`, `aki-camera/assets/app.css` and `aki-gazette/landing.css`.

GitHub Pages publishes the `main` branch. Keep canonical URLs on `https://akiaruki.github.io/`, and update `sitemap.xml` when adding or removing a listed public page. Old aki-portfolio-pages HTML addresses redirect here.

Two rules for every page: no version numbers, so the pages stay true over time, and nothing that computes color. Demos only switch between finished pictures.
