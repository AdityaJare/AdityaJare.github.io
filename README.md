# Er. Aditya Jare — Personal AI/ML Portfolio

Static portfolio website for **Er. Aditya Jare** (B.E. in AIML), built with semantic HTML5, modular CSS custom properties, and lightweight vanilla JavaScript—hosted on GitHub Pages at [adityajare.github.io](https://adityajare.github.io/).

## Structure

```text
AJportfolio/
├── index.html            # Home: hero, asymmetric about summary, flagship + 4 curated projects, 2x2 skills matrix
├── about.html            # Bio, AI disciplines (NLP, RAG, CV, ML), education, skills, IJIRT publication, interests
├── projects.html         # JURI-AI flagship showcase carousel + filterable grid of all 12 case studies
├── certificates.html     # 18 verified credentials grouped by category with verification links
├── japanese.html         # JLPT N3 preparation, Bunkasai 2026 showcase + lightbox, NAT-TEST 4Q & 5Q reports
├── contact.html          # Direct channels (email + copy button, WhatsApp, LinkedIn, GitHub) & mailto form
├── 404.html              # Fallback error page
├── robots.txt            # Crawler directives
├── sitemap.xml           # Sitemap for public pages
├── css/
│   ├── tokens.css        # Design tokens for dark (#0a0f1e) and light (#f6f8fb) themes, 4/8px spacing scale
│   ├── base.css          # Reset, skip link, focus states, typography scale, scroll reveal
│   ├── layout.css        # Container, sticky header, accessible mobile drawer, footer
│   └── components.css    # Buttons, badges, cards, carousels, modals, forms, grouped certificate list
├── js/
│   ├── main.js           # Theme toggle, mobile nav, scroll tracking, scroll reveal, footer copyright year
│   ├── projects.js       # Loads data/projects.json, renders Home & Projects grids, filters, FYP slider, modal
│   ├── certificates.js   # Loads data/certificates.json, groups by category, handles filters
│   ├── japanese.js       # Loads data/japanese.json, powers Bunkasai slider & photo lightbox
│   └── contact.js        # Form validation, mailto link builder, clipboard copy
├── data/
│   ├── profile.json      # Profile metadata and social links
│   ├── projects.json     # 12 projects with problem, dataset, methodology, metrics, and links
│   ├── certificates.json # 18 verified credentials across DL, AI/ML, Cloud, Linux, Japanese
│   └── japanese.json     # Bunkasai 2026 gallery metadata and JLPT N3 data
└── assets/
    ├── Aditya_Jare_Resume_latest_portfolio.pdf
    ├── Juri-ai/          # Optimized WebP screenshots for JURI-AI
    ├── bunkasai-fest/    # Optimized WebP festival photos
    └── images/           # Cropped WebP profile photo, project screenshots, NAT-TEST reports, SVG badges
```

## Editing Content

- **Projects:** Edit `data/projects.json` to add, update, or tag projects (`Final Year Project`, `ML`, `ANN`, `CNN`, `NLP`, `RAG`). Prefer `.webp` images and set `"hasDemo": false` when only a notebook exists.
- **Certificates:** Edit `data/certificates.json` (`Deep Learning`, `AI/ML`, `Cloud`, `Linux`, `Japanese`).
- **Japanese Gallery:** Update `gallery` entries in `data/japanese.json`.
- **Theme & Colors:** All colors, spacing, shadows, and typography live in `css/tokens.css`.

## Local Preview

Because the site fetches JSON files from `data/`, run a local static server instead of opening HTML via `file://`:

```powershell
python -m http.server 3000
```

Then visit `http://localhost:3000`.
