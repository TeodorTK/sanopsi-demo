# CLAUDE.md — SanoPsi Demo

Static presentation demo of the SanoPsi platform (psychology clinic management). Anyone can open it and click through the 3 roles. Fictional data only. No backend, no build: plain HTML + CSS + vanilla JS, hostable on any static host (GitHub Pages, Netlify, Vercel).

Run locally: `python3 -m http.server 8790` in this folder (or the "demo" entry in `.claude/launch.json`), open http://localhost:8790.

## Orchestration (token economy)
- The main session is the **orchestrator** on Opus: it plans, writes briefs, reviews results. It does not write large code itself.
- `demo-planner` (Opus, read-only) → splits work into slices with file ownership.
- `demo-coder` (Sonnet) → builds one slice each; run several in parallel when their files don't overlap.
- Flow: plan → foundation slice (shared CSS/JS/data) → page slices in parallel → orchestrator checks in the browser.
- The ECC plugin is disabled for this project (`.claude/settings.json`). Nothing from it is needed here.

## Structure
```
index.html              landing / presentation + "Intră în demo" role picker
manager.html            Manager clinică  (real app: /clinic/)
psiholog.html           Psiholog         (real app: /pacienti/)
asistent.html           Asistent contabil (real app: /admin-patients/)
assets/css/app.css      shared design system (tokens, layout, components)
assets/css/landing.css  landing only
assets/js/data.js       window.DEMO — all fictional data
assets/js/app.js        window.Demo — shared helpers (sections, modal, toast, tables, badges)
assets/js/<role>*.js    page logic per role
```

## Design tokens (Teal theme, from the real app)
petrol `#0f4c5c` (sidebar bg, titles) · accent `#0e7c70` (primary buttons) · accent hover `#0b6b60` · accent dark `#0b5a51` · mint `#5fd4c2` · tint `#d5efea` · soft bg `#eaf6f3` · page bg `#f4f8f7`
text `#1b2b29` · text-2 `#5a6f6b` · sidebar text `#d3e8e4` · sidebar muted `#9cc5bf`
border `#cfe3de` · border-2 `#e3eeeb` · table head `#f3f9f7` · row hover `#f5fbf9`
shadow `0 1px 2px rgba(15,76,92,.06), 0 6px 18px rgba(15,76,92,.06)` · cards radius 16px · inputs 10px · modals 20px
status: ok `#d1f4e0/#0a6b2c` · warn `#ffe7c2/#8a4b00` · danger `#ffd6d6/#a0151c`
Font: system stack (`-apple-system, "Segoe UI", Inter, Roboto, sans-serif`).

## App shell (all 3 role pages)
Left sidebar (petrol, 248px, collapsible on mobile) with grouped nav → topbar (breadcrumb left; icons Alerte, Setări, avatar right) → content sections. A thin "Mod demo · date fictive" banner on top with link back to index.html and a role switcher.

## Domain glossary (keep names in Romanian)
Clinică (firmă) → Cabinete (locații) → Psihologi, Asistenți contabili, Pacienți.
Documents per pacient (dosar): Fișă de evaluare, Scrisoare medicală (valabilitate 1–12 luni), Teste psihologice (Raven, Portage…), Prestări, PIP → FOP → FCD / FIMGP. Alerte = documente expirate / care expiră + zile de naștere. Transfer pacienți între colegi (perioadă).
