# Biblioteca Arkanis

Fan-made archive of the lore books from **Arkanis**, the Minecraft roleplay series. This is the `v2` branch: a rebuild of [bibliotecaarkanis.com.br](https://bibliotecaarkanis.com.br) with [Astro](https://astro.build). The current site lives in the `v1` branch.

## Requirements

- Node.js 22.23.4 or newer (see `.nvmrc`)
- npm

## Commands

| Command           | What it does                                      |
| ----------------- | ------------------------------------------------- |
| `npm install`     | Installs dependencies                             |
| `npm run dev`     | Starts the dev server at `localhost:4321`         |
| `npm run build`   | Type-checks and builds the static site to `dist/` |
| `npm run preview` | Serves the production build locally               |
| `npm run check`   | Runs `astro check` (types and templates)          |
| `npm run format`  | Formats the code with Prettier                    |

## Structure

```text
docs/                Project documentation (product, design system, content, architecture, roadmap)
public/              Favicons, web manifest and robots.txt
src/
  assets/            Logo and images processed by Astro
  components/        Reusable components (Brand, …)
  layouts/           Page layouts (BaseLayout sets fonts, meta tags and favicons)
  pages/             Routes
  styles/
    tokens.css       Design tokens (English names)
    global.css       Base styles, focus ring and reduced motion
```

## Design

- Fonts are self-hosted with Fontsource: **Pixelify Sans** (interface), **Crimson Pro** (reading) and **Atkinson Hyperlegible** (the "Legível" reading option).
- Design tokens live in `src/styles/tokens.css` with English names (`--color-bg-page`, `--shadow-bevel-box`, `--color-focus`, …). Each one maps to a token in the design system.
- No rounded corners, no emoji, no justified text. Keyboard focus is a yellow 3px pixel ring.

## Documentation

- [`AGENTS.md`](AGENTS.md): instructions for AI agents (`CLAUDE.md` points to it).
- [`docs/`](docs/README.md): product, design system, content, architecture and roadmap.

## Conventions

- Commit messages in English, following [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, …).
- Code in English; site content in Brazilian Portuguese.

---

A fan project, not affiliated with the production of Arkanis. Arkanis, its characters, brand and stories belong to their creators.
