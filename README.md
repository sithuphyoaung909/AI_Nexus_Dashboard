# AI Nexus Studio (Plain HTML, CSS, JavaScript & JSON)

This folder contains a completely standalone, zero-build version of **AI Nexus Studio** using only plain web technologies:

- `index.html` — Page structure and Tailwind CSS theme configuration.
- `styles.css` — Custom glassmorphism toggle, scrollbars, and range slider styling.
- `data.json` — All sample content (assets, chat threads, tasks, automations, profile, analytics, settings). Edit this file to customize the demo!
- `app.js` — All 8 interactive views, `localStorage` saving, `⌘K` command palette, asset uploads, task inspector, and live **Wikipedia API** explanations (no API key or tokens needed!).

## How to run it

1. **Best for editing locally**: Open the `html-version` folder in VS Code and click **Go Live** (using the Live Server extension), or run `npx serve html-version`.
2. **Host for free**: Upload the 4 files (`index.html`, `styles.css`, `data.json`, `app.js`) to **GitHub Pages**, **Netlify**, or **Cloudflare Pages** — no build step or server required!
