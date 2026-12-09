# Roadmap

## Done

- [x] Design prototype (desktop, tablet, mobile) and design system
- [x] `v1`/`v2` branches; `v2` started from scratch
- [x] Astro scaffold: TypeScript strict, Prettier, sitemap, fonts, tokens, base styles, focus ring, favicons, manifest, base layout
- [x] Project docs (`AGENTS.md`, `docs/`)

## Next

1. [ ] Shared layout: header (with mobile drawer), breadcrumb, footer
2. [x] Content collection + Zod schema; migration script from `v1`
3. [ ] Home: ~~hero~~, ~~shelf with filters, A–Z, sorting, "Carregar mais"~~, "Continuar lendo", contribute block
4. [x] Reader: paper, pagination, progress, sidebar, reading settings (desktop, tablet panel, mobile sheet)
5. [x] Search in the shelf (title, author and text, with excerpts)
6. [ ] Inner pages: ~~Sobre~~, Changelog, 404
7. [ ] Forms: ~~`/contribuir`, `/reportar` UI~~ (done; they post to `/api/contribuir` and `/api/reportar`), then Pages Functions + D1 + Turnstile + R2 + Discord webhook
8. [ ] Share image per book (1200×630) generated at build time
9. [ ] Cloudflare Pages project, preview deploys, Web Analytics
10. [ ] Launch: move the domain, make `v2` the default branch, pause Vercel

## Later

- [ ] Admin page for submissions behind Cloudflare Access
- [x] Seasonal Santa hats on the ghosts switched on by date (December)
- [ ] EPUB download generated from the same Markdown
- [ ] A collections page (the "Coleções" menu link was removed for now)
