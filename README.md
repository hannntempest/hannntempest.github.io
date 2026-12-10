# Hanandiya Putra — Personal Portfolio

A modern, fast, static-ready personal portfolio website for **Hanandiya Putra** (Fullstack & Backend Developer — Python, PostgreSQL, Flask, Playwright, Linux/Nginx).

Built with **Flask** + **Frozen-Flask** so content is easy to maintain in Python (`portfolio_data.py`) and compiles cleanly into pure static HTML/CSS/JS inside `dist/` for zero-cost static hosting.

---

## Features

- **Dark & Light Theme Support**:
  - **Dark Mode (Default)**: Frosted glass cards over a web-optimized looping cityscape live wallpaper (`1280×720`, `24fps`, `2.62 MB`, no audio, `-movflags +faststart`) with instant `background-landscape.jpg` poster fallback, `⏸ / ▶` motion toggle, automatic pause on inactive tabs (`visibilitychange`), and automatic static fallback for `prefers-reduced-motion` / `saveData`.
  - **Light Mode**: Clean daylight architectural grid (`#f8fafc`) with automatic video pause for zero GPU overhead.
- **Interactive Project Showcase**:
  - Category filter tabs (`All`, `Aviation`, `Backend & QA`, `Field & Ops`).
  - Clickable project detail modal showing scope, role, timeline, deliverables, and tech stack.
  - Strictly confidentiality-safe — enterprise client names are omitted.
- **Smooth Lightweight Animations**:
  - Rotating typewriter role subtitle, scroll-triggered reveal (`IntersectionObserver`), count-up impact metrics, smooth reading progress bar, and hover-pausable tech stack marquee.
- **1-Click Resume Download**:
  - Direct download button linked to the updated 1-page ATS-friendly CV (`static/CV_Hanandiya_Putra.pdf`).
- **Fully Responsive**: Clean layout across desktop, tablet, and mobile screens.

---

## Project Structure

```text
Portfolio/
├── app.py                     # Flask local development server
├── build.py                   # Frozen-Flask static site generator -> dist/
├── portfolio_data.py          # Single source of truth for profile, projects, experience & skills
├── requirements.txt           # Python dependencies (Flask, Frozen-Flask)
├── templates/
│   ├── base.html              # Base layout, meta tags, live-wallpaper stage
│   └── index.html             # Main single-page portfolio template & project modal
├── static/
│   ├── CV_Hanandiya_Putra.pdf # 1-page ATS-friendly CV
│   ├── css/style.css          # Theme variables, responsive grid, glass UI & animations
│   ├── js/main.js             # Theme toggle, live-wallpaper controller, filter, modal & reveal
│   ├── images/                # Optimized portrait, project screenshots & field photos
│   └── video/                 # Web-optimized live-wallpaper.mp4 (2.62 MB)
└── dist/                      # Generated static site (ready to deploy)
```

---

## Local Development & Build

```bash
# 1. Install dependencies (recommended inside a virtual environment)
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt

# 2. Run local preview at http://127.0.0.1:5000
python app.py

# 3. Export static production files to dist/
python build.py
```

---

## Free Hosting & Deployment

The `dist/` directory contains 100% static files (~4.8 MB total) with no backend required.

### Option 1: GitHub Pages (Recommended)
1. Create a public GitHub repository named `<your-username>.github.io` (e.g. `hanandiyaputra.github.io`).
2. Push or upload the **contents of `dist/`** (`index.html` and `static/`) to the root of the `main` branch.
3. Go to **Repository Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / `/root`)**.
4. Your site will be live at `https://<your-username>.github.io`.

### Option 2: Cloudflare Pages or Netlify Drop (No Git Required)
- **Cloudflare Pages**: Open *Workers & Pages → Create → Pages → Direct Upload* and drag-and-drop the `dist/` folder.
- **Netlify Drop**: Open `https://app.netlify.com/drop` and drag-and-drop the `dist/` folder.

### Adding to LinkedIn
Once deployed, link your portfolio in two places on LinkedIn:
1. **Profile → Contact Info → Website**
2. **Profile → Featured → Add a link**

---

## Contact

- **Email**: [hanandiyaputra@gmail.com](mailto:hanandiyaputra@gmail.com)
- **LinkedIn**: [linkedin.com/in/hanandiyaputra](https://www.linkedin.com/in/hanandiyaputra/)
