# Aki public websites

This repository is the maintained source for the short public website addresses. Edit these pages directly; the former aki-portfolio-pages mirror workflow has been retired.

- `aki-studio/` — Studio, including support and privacy pages
- `aki-camera/` — Camera
- `aki-gazette/` — Gazette

- `portfolio/` — portfolio
- `shared/` — the design system the three app pages share: `aki-apps.css` (tokens, header, footer, type, sections; one theme per app through `<html data-app="studio|cam|gazette">`), `aki-apps.js` (scroll reveal) and the Inter fonts. Each app keeps only its own parts in `aki-studio/landing.css`, `aki-camera/assets/app.css` and `aki-gazette/landing.css`.

GitHub Pages publishes the `main` branch. Keep canonical URLs on `https://akiaruki.github.io/`, and update `sitemap.xml` when adding or removing a listed public page. Old aki-portfolio-pages HTML addresses redirect here.
