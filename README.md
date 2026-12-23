# Sejal Soni — Developer Portfolio

I built this interactive portfolio to showcase my full-stack systems, AI applications, and high-craft web engineering. **Live Site:** [sejalsoni.xyz](https://sejalsoni.xyz/)

[![Live Portfolio](https://img.shields.io/badge/Live-sejalsoni.xyz-ef4444?style=flat-square)](https://sejalsoni.xyz/)
![Stack](https://img.shields.io/badge/Built%20With-HTML%20%C2%B7%20CSS%20%C2%B7%20ES%20Modules-18181b?style=flat-square)
![Hosted on Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel)
[![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6?style=flat-square)](LICENSE)

![Scroll reveal animation demo](assets/images/scroll-demo.gif)

---

## ✨ Features

- **Scroll-Opening Reveals:** Sections below the fold start clipped to a center seam and open outward smoothly with `IntersectionObserver` — with full `prefers-reduced-motion` support and a no-JS visible fallback.
- **Interactive Hero & Boot Preloader:** Cursor-tracking portrait motion paired with a once-per-session terminal boot sequence (append `?loader=1` anytime to replay).
- **Compact Ventures Showcase:** Filterable 3 / 2 / 1 responsive project grid (`900px` max container), a toggleable Canvas `Star Map` constellation view, and interactive preview modals for all 12 projects.
- **4 Persistent Color Themes:** Switch between Dark, Light, Ocean, and Cyberpunk modes, saved automatically in `localStorage`.
- **Multi-Page Static Architecture & Supabase Forms:** Clean-URL routes (`/`, `/about`, `/services`, `/resume`, `/sitemap`) with live Supabase inquiry and feedback submission.

---

## 🚀 Projects Showcased

| Project | What I Built | Links |
| :--- | :--- | :--- |
| **Blinkit Dark Store Analyzer** | 10-minute SLA analytics & ML breach-risk platform | [Demo](https://blinkit-eosin-eight.vercel.app/) · [Code](https://github.com/Sejalsoni30) |
| **ShopSmart AI** | Smart grocery store with Ask AI search & product comparison | [Demo](https://shop-smart-ai-murex.vercel.app/) · [Code](https://github.com/Sejalsoni30/ShopSmart-Ai) |
| **Aetheris Spatial Engine** | 60 FPS WebGL marketing engine with custom 3D shaders | [Demo](https://sejalsoni30.github.io/Aetheris/) · [Code](https://github.com/Sejalsoni30/Aetheris) |
| **DigiKhata** | Multilingual AI ledger with SQLite storage & conversational memory | [Demo](https://digikhata-tan.vercel.app/) · [Code](https://github.com/Sejalsoni30/DigiKhata) |
| **RailPulse AI** | Real-time Delhi Metro crowd monitoring & comfort-scored routing | [Demo](https://railpulse-ai-silk.vercel.app/) · [Code](https://github.com/Sejalsoni30/RailPulse_AI) |
| **United Coffee** | Interactive 3D specialty coffee showcase built with Three.js | [Demo](https://sejalsoni30.github.io/United_Coffee/) · [Code](https://github.com/Sejalsoni30/United_Coffee) |
| **CelebrateAI** | AI event planner for budgets, hourly itineraries & guest RSVPs | [Demo](https://sejalsoni30.github.io/EventPlanner/) · [Code](https://github.com/Sejalsoni30/EventPlanner) |
| **Practo Tracker** | Clinic appointment & follow-up analyzer on Supabase PostgreSQL | [Demo](https://practo-tracker.vercel.app/) · [Code](https://github.com/Sejalsoni30/Practo_Tracker) |
| **ShiftGuard-6G (NetSentry)** | 6G AI reliability benchmark with Conformal UQ & drift detection | [Demo](https://net-sentry-6-g.vercel.app/) · [Code](https://github.com/Sejalsoni30/NetSentry-6G) |
| **SourceFlow AI** | FastAPI Pareto multi-supplier procurement optimizer | [Demo](https://source-flow-53fm.vercel.app/) · [Code](https://github.com/Sejalsoni30/SourceFlow) |
| **VisionAI Video Editor** | In-browser video studio with filter shaders & Google Drive export | [Demo](https://vision-ai-video-editor.vercel.app/) · [Code](https://github.com/Sejalsoni30/VisionAI-Editor) |
| **QuizWar Arena** | Real-time 1v1 quiz duel engine over WebSockets & Redis | [Demo](https://quiz-war-livid.vercel.app/) · [Code](https://github.com/Sejalsoni30/Quiz-War) |

---

## 🛠️ Tech Stack

- **Core:** Semantic HTML5, modular CSS3 (`clip-path`, custom properties, responsive grids), zero-bundler Vanilla ES6+ modules
- **Motion & Graphics:** `IntersectionObserver`, Canvas 2D interactive star map, CSS compositor-driven reveals
- **Backend & Forms:** Supabase (`@supabase/supabase-js` ESM client, PostgreSQL schema in `utils/supabase/supabase_schema.sql`)
- **Hosting & SEO:** Vercel clean URLs (`vercel.json`), XML/HTML sitemaps, `robots.txt`

---

## 💻 Run Locally

No build step or `npm install` is required—just serve the root directory over HTTP so native ES modules load cleanly:

```bash
git clone https://github.com/Sejalsoni30/Sejal-Portfolio.git
cd Sejal-Portfolio
npx serve .
```

Then open the local URL printed in your terminal (you can also use `python -m http.server 3000` or VS Code Live Server). See [`.env.example`](.env.example) and [`utils/supabase/supabase_schema.sql`](utils/supabase/supabase_schema.sql) if wiring your own Supabase instance.

---

## 📬 Contact

Have a role, collaboration, or engineering challenge in mind? Let's connect:

- 🌐 **Portfolio:** [sejalsoni.xyz](https://sejalsoni.xyz/)
- 📧 **Email:** [sejalsoni372@gmail.com](mailto:sejalsoni372@gmail.com)
- 💼 **LinkedIn:** [linkedin.com/in/sejal-soni-361897303](https://www.linkedin.com/in/sejal-soni-361897303)
- 🐙 **GitHub:** [github.com/Sejalsoni30](https://github.com/Sejalsoni30)

<sub>© 2026 Sejal Soni · Released under the [MIT License](LICENSE).</sub>
