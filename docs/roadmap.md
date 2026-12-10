# Roadmap

## Done

- [x] Design prototype (desktop, tablet, mobile) and design system
- [x] `v1`/`v2` branches; `v2` started from scratch
- [x] Astro scaffold: TypeScript strict, Prettier, sitemap, fonts, tokens, base styles, focus ring, favicons, manifest, base layout
- [x] Project docs (`AGENTS.md`, `docs/`)

## Next

1. [ ] Shared layout: header (with mobile drawer), breadcrumb, footer
2. [x] Content collection + Zod schema; migration script from `v1`
3. [x] Home: hero, "Continuar lendo", shelf with filters, A–Z, sorting, "Carregar mais", contribute block
4. [x] Reader: paper, pagination, progress, sidebar, reading settings (desktop, tablet panel, mobile sheet)
5. [x] Search in the shelf (title, author and text, with excerpts)
6. [x] Inner pages: Sobre, Changelog, 404
7. [x] Forms: `/contribuir`, `/reportar` UI and backend (Worker + D1 + R2 + Turnstile + Discord webhook); setup in `forms-setup.md`
8. [x] SEO and sharing: share images per book and for the site (1200×630, built with Satori), full meta tags, JSON-LD
9. [ ] Cloudflare Worker project (created; bindings in `wrangler.jsonc`), preview deploys, Web Analytics
10. [ ] Launch: move the domain (done: DNS on Cloudflare, domain on the Worker), make `v2` the default branch, pause Vercel

## Later

- [x] Live presence: people online in the footer, "lendo agora" on each book (Durable Object + WebSocket)

- [x] Board of submissions and reports (`/painel`) and its admin behind Cloudflare Access (`/painel/admin`)
- [x] Seasonal Santa hats on the ghosts switched on by date (December)
- [ ] EPUB download generated from the same Markdown
- [ ] A collections page (the "Coleções" menu link was removed for now)
