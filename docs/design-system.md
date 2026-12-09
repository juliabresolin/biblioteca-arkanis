# Design system

The "Biblioteca Arkanis" design system mixes two worlds: the **Minecraft interface** (square blocks, pixel bevels, pixel type, the XP bar) and **a book that is pleasant to read** (comfortable serif, calm paper, left-aligned text). Tokens live in `src/styles/tokens.css`; this file explains how to use them.

## Principles

1. **Pixel outside, book inside.** Pixelify Sans and bevels belong to the interface: headings, buttons, chips, menu, labels. Book text is always serif (Crimson Pro) or the readable option (Atkinson Hyperlegible), never pixel type.
2. **Everything is a block.** No rounded corners (`--radius-pixel` is 0). Boxes and buttons have a 3px black border and an inner bevel, like the game UI.
3. **Arkanya night.** The background is always dark and cool, with Arkanya magenta and lilac highlights and the brand red in small spots.
4. **Color has meaning.** Each collection has a color and each ghost has a color. They are never loose decoration.
5. **Reading first.** High contrast, reading settings (size, paper, font, line spacing) and motion that can always be turned off.

## Voice

Site copy is Brazilian Portuguese, written fan to fan. Use the mysterious tone of the lore where it fits ("Até os fantasmas se perdem em Arkanya") and plain words in the interface ("Carregar mais livros", "Limpar busca e filtros"). Buttons start with a verb. No emoji anywhere.

## Tokens

All values are CSS custom properties on `:root`. Breakpoints are listed for reference only: custom properties don't work inside media queries, so write the pixel value there (`@media (max-width: 600px)`).

### Colors

| Token                            | Value     | Use                                                                                      |
| -------------------------------- | --------- | ---------------------------------------------------------------------------------------- |
| `--color-bg-page`                | `#0E0B14` | Page background.                                                                         |
| `--color-bg-header`              | `#15111D` | Header background.                                                                       |
| `--color-bg-footer`              | `#0A0810` | Footer background.                                                                       |
| `--color-surface`                | `#1C1726` | Boxes, book cards, filter panel, Night paper.                                            |
| `--color-bevel-light`            | `#3B3150` | Light side of the pixel bevel (top/left) and dashed dividers.                            |
| `--color-bevel-dark`             | `#0A0710` | Dark side of the pixel bevel (bottom/right).                                             |
| `--color-border`                 | `#000000` | 3px borders on boxes, buttons and fields.                                                |
| `--color-text-strong`            | `#FFFFFF` | Headings and book titles.                                                                |
| `--color-text`                   | `#E9E4F2` | Body text (15:1 on the page background).                                                 |
| `--color-text-secondary`         | `#CFC7DD` | Authors, descriptions, supporting text.                                                  |
| `--color-text-muted`             | `#A79FB8` | Labels, counters, breadcrumb (7:1).                                                      |
| `--color-arkanya-magenta`        | `#C13BD9` | Glows, particles, current menu item underline. Not for backgrounds behind white text.    |
| `--color-arkanya-magenta-active` | `#B232CB` | Background of selected chip, letter or paper; white text on it is 5:1.                   |
| `--color-arkanya-lilac`          | `#E07BFF` | Selection borders, particles, highlighted phrases.                                       |
| `--color-arkanya-lavender`       | `#C9A6FF` | Group titles and tags on dark backgrounds.                                               |
| `--color-arkanis-red`            | `#E8263C` | Brand red on large surfaces and the Letters collection book.                             |
| `--color-arkanis-red-text`       | `#F03C50` | Small red text, e.g. BIBLIOTECA in the header (4.8:1).                                   |
| `--color-arkanis-red-button`     | `#B81E32` | "Apoie Arkanis!" button background.                                                      |
| `--color-arkanis-red-shadow`     | `#6E0F1C` | Pixel shadow of large headings.                                                          |
| `--color-link`                   | `#F2D04B` | Links and text actions (12:1).                                                           |
| `--color-focus`                  | `#F2D04B` | Keyboard focus ring on dark backgrounds. Inside a reader paper, set it to the paper ink. |
| `--color-xp`                     | `#7EE34B` | Reading progress bar (Minecraft XP bar).                                                 |
| `--color-xp-shadow`              | `#4E9A2A` | Inner shadow of the progress bar.                                                        |
| `--color-button`                 | `#6B6B6B` | Minecraft-style button background (white text with shadow, 5.3:1).                       |
| `--color-button-light`           | `#AAAAAA` | Light bevel of buttons.                                                                  |
| `--color-button-dark`            | `#3A3A3A` | Dark bevel of buttons.                                                                   |
| `--color-field-border`           | `#A0A0A0` | Text field frame (search, form fields).                                                  |
| `--color-collection-letters`     | `#E8263C` | Cartas collection (book cover and tag).                                                  |
| `--color-collection-diaries`     | `#D9A441` | Diários collection (book cover and tag).                                                 |
| `--color-collection-tales`       | `#B04BE0` | Contos collection (book cover and tag).                                                  |
| `--color-collection-lighthouse`  | `#F2D04B` | O meu farol collection (book cover and tag).                                             |
| `--color-collection-documents`   | `#4FA3E0` | Documentos collection (book cover and tag).                                              |
| `--color-collection-poems`       | `#3FD6A8` | Poemas collection (book cover and tag).                                                  |
| `--color-collection-essays`      | `#B7BCC8` | Ensaios collection (book cover and tag).                                                 |
| `--color-collection-records`     | `#E37A3B` | Registros collection (book cover and tag).                                               |
| `--color-ghost-denix`            | `#4CC96A` | Denix ghost (green).                                                                     |
| `--color-ghost-gris`             | `#F28C38` | Gris ghost (orange).                                                                     |
| `--color-ghost-amora`            | `#B04BE0` | Amora ghost (purple).                                                                    |
| `--color-ghost-milo`             | `#7EC8F2` | Milo ghost (light blue).                                                                 |
| `--color-ghost-tucupi`           | `#F2D04B` | Tucupi ghost (yellow).                                                                   |
| `--color-ghost-trevor`           | `#9A9AA6` | Trevor ghost (grey).                                                                     |
| `--color-ghost-gg`               | `#F4F1FA` | GG ghost (white).                                                                        |
| `--color-ghost-zephiro`          | `#E8263C` | Zephiro ghost (red).                                                                     |
| `--color-ghost-eye`              | `#1A1424` | Ghost eyes.                                                                              |
| `--color-paper-parchment`        | `#F3E6C4` | Default reader paper.                                                                    |
| `--color-paper-parchment-ink`    | `#2B2118` | Text on parchment (13:1).                                                                |
| `--color-paper-parchment-muted`  | `#6E5A3E` | Labels and author on parchment (5.6:1).                                                  |
| `--color-paper-light`            | `#FBFAF7` | Light reader paper.                                                                      |
| `--color-paper-light-ink`        | `#1A1A1A` | Text on light paper (17:1).                                                              |
| `--color-paper-contrast`         | `#000000` | High-contrast paper (black).                                                             |
| `--color-paper-contrast-ink`     | `#FFFFFF` | Text on high-contrast paper (21:1).                                                      |
| `--color-paper-contrast-accent`  | `#FFE27A` | Labels and author on high-contrast paper.                                                |

### Spacing

| Token       | Value  | Use                                   |
| ----------- | ------ | ------------------------------------- |
| `--space-1` | `4px`  | Between A–Z letters.                  |
| `--space-2` | `8px`  | Between chips and small buttons.      |
| `--space-3` | `12px` | Inside cards.                         |
| `--space-4` | `16px` | Book grid gap.                        |
| `--space-5` | `24px` | Page side margin, inner section gaps. |
| `--space-6` | `32px` | Large box padding.                    |
| `--space-7` | `48px` | Reader paper and inner page padding.  |
| `--space-8` | `72px` | Between home page sections.           |

### Radius

| Token            | Value | Use                               |
| ---------------- | ----- | --------------------------------- |
| `--radius-pixel` | `0px` | Every corner. Nothing is rounded. |

### Shadows and bevels

| Token                       | Value                                                                   | Use                                                           |
| --------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| `--shadow-bevel-box`        | `inset 3px 3px 0 #3B3150, inset -3px -3px 0 #0A0710`                    | Boxes, cards and panels (always with a 3px black border).     |
| `--shadow-bevel-button`     | `inset 3px 3px 0 #AAAAAA, inset -3px -3px 0 #3A3A3A`                    | Grey Minecraft buttons.                                       |
| `--shadow-bevel-button-red` | `inset 3px 3px 0 #F0596B, inset -3px -3px 0 #6E0F1C`                    | "Apoie Arkanis!" button.                                      |
| `--shadow-bevel-parchment`  | `inset 4px 4px 0 #FFF6DC, inset -4px -4px 0 #C9B07A, 0 0 0 4px #6B4F2E` | Parchment reader paper.                                       |
| `--shadow-pixel`            | `3px 3px 0 #000000`                                                     | Active chip and tilted tags.                                  |
| `--shadow-glow-arkanya`     | `0 24px 60px rgba(193,59,217,0.25)`                                     | Soft magenta glow behind highlights; the only blurred shadow. |

### Borders and focus

| Token                 | Value | Use                                                      |
| --------------------- | ----- | -------------------------------------------------------- |
| `--border-pixel`      | `3px` | Boxes, buttons, fields.                                  |
| `--border-chip`       | `2px` | Chips, A–Z letters, tags.                                |
| `--focus-ring-width`  | `3px` | Focus ring thickness.                                    |
| `--focus-ring-offset` | `3px` | Gap between element and focus ring (2px on text fields). |

### Layout

| Token                 | Value    | Use                                                                                   |
| --------------------- | -------- | ------------------------------------------------------------------------------------- |
| `--width-content`     | `1240px` | Max page width.                                                                       |
| `--width-reading`     | `760px`  | Max reader paper width.                                                               |
| `--breakpoint-mobile` | `600px`  | Below this: drawer menu, one column, short breadcrumb.                                |
| `--breakpoint-tablet` | `1024px` | Below this: reader sidebar moves below the book; reading settings open from a button. |

### Typography

Families: `--font-pixel` (Pixelify Sans), `--font-serif` (Crimson Pro), `--font-readable` (Atkinson Hyperlegible).

| Style              | Family   | Size | Line height | Weight                   |
| ------------------ | -------- | ---- | ----------- | ------------------------ |
| `heading-hero`     | pixel    | 52px | 1.05        | 700                      |
| `heading-page`     | pixel    | 44px | 1.1         | 700                      |
| `heading-section`  | pixel    | 40px | 1.1         | 400                      |
| `heading-box`      | pixel    | 20px | 1.2         | 400                      |
| `heading-card`     | pixel    | 19px | 1.2         | 400                      |
| `ui`               | pixel    | 16px | 1.2         | 400                      |
| `label`            | pixel    | 13px | 1.2         | 400 (letter-spacing 2px) |
| `reading`          | serif    | 21px | 1.75        | 400                      |
| `body`             | serif    | 22px | 1.65        | 400                      |
| `italic-emphasis`  | serif    | 23px | 1.5         | 400                      |
| `author`           | serif    | 17px | 1.4         | 400                      |
| `reading-readable` | readable | 21px | 1.75        | 400                      |

Use the `heading-*`, `ui` and `label` styles with `--font-pixel`; `reading`, `body`, `italic-emphasis` and `author` with `--font-serif`; `reading-readable` with `--font-readable`. Uppercase labels use 13px with 2px letter spacing. Never justify text.

## Components

### Brand (`src/components/Brand.astro`)

The site signature: official Arkanis logo + the **BIBLIOTECA** pixel lettering. Left side of the header, one link to the home page, accessible name "Biblioteca Arkanis, página inicial". Logo 44px tall (30px below 600px) in `#E4E4E7`. BIBLIOTECA is not text in Pixelify (its uppercase B and C are hard to read at small sizes): it is an SVG drawn on a 5×7 pixel grid with a 1-pixel gap between letters, 2px per pixel (14px tall, 96px wide), in `--color-arkanis-red-text`. Gap between logo and lettering: 14px (10px below 600px). Always on a dark background. Don't recolor, outline, bevel or distort the logo or the lettering.

### Button

Minecraft UI button: square block, 3px black border, inner bevel, Pixelify 16–18px text that starts with a verb, minimum height 44px, 15% brightness on hover. `<button>` for actions, `<a>` for navigation.

- **Default:** `--color-button` + `--shadow-bevel-button`, white text with a 2px dark text shadow. General actions (Buscar, Carregar mais livros, Voltar, A−/A+).
- **Brand:** `--color-arkanis-red-button` + `--shadow-bevel-button-red`. Only "Apoie Arkanis!" in the header.
- **Primary (forms):** `--color-arkanya-magenta-active` with `#E07BFF` / `#6A1A7A` bevel. Only the submit button of a form.
- **Text action:** `--color-link` in Pixelify with the pixel chevron (Retomar, Reportar problema, Avisar a biblioteca).

### Box

The basic block: `--color-surface` background, 3px `--color-border` border, `--shadow-bevel-box`. Holds book cards, the filter panel, reader sidebar boxes and inner page content. Title in `heading-box` (Pixelify 20px, `--color-text-strong`). Separate inner parts with a 2px dashed `--color-bevel-light` line. Padding from `--space-5` to `--space-7`.

### Collection chip and A–Z letters

Shelf filter: small pixel book in the collection color + name in Pixelify 15px; chips wrap to new lines (scroll horizontally on mobile).

- **Normal:** `--color-surface` background, 2px `--color-bevel-light` border.
- **Active:** `--color-arkanya-magenta-active` background, `--color-arkanya-lilac` border, `--shadow-pixel`, `aria-selected="true"`.

A–Z letters use the same style without the book; letters with no books are at 35% opacity and not clickable.

### Book card

A standalone 52px pixel book with a pixel shadow and the cover in the collection color; title in Pixelify 19px `--color-text-strong`; author in Crimson italic 17px `--color-text-secondary` ("Por: …"); collection tag in Pixelify 12px, collection-colored text on black. The whole card is a link. On hover it rises 3px and gets a `--color-arkanya-magenta` outline. Grid: columns of at least 280px, `--space-4` gap.

**In search results** the desktop grid switches to two columns and every card shows an excerpt in a dark block with a 3px `--color-arkanya-magenta-active` left rule, no label:

- term found in the book text → ~210 characters around the term, with ellipses, the term highlighted (`--color-link` background, `--color-bg-page` text);
- term only in title or author → the first lines of the book.

The term is also highlighted in the title.

### Search field

Black field inside a 3px `--color-field-border` frame, like a Minecraft text box. The search button sits inside the same frame, separated by a black line, so both always share the same height (56px). Visible label above ("Buscar por título, autor ou personagem"), a real example as placeholder ("Ex.: Moah, Valigma, Éssys…"), Pixelify 18px.

### Form field

Visible label in Pixelify 18px with an `OBRIGATÓRIO` (lavender) or `OPCIONAL` (muted) tag, a hint line in Crimson 17px, a black field with a 3px `--color-field-border` frame (lilac while focused, `#FF6B7A` on error). Long text fields use Crimson 20px. Errors: message under the field with a pixel "!" icon in `#FF6B7A`, `aria-invalid`, `aria-describedby`, plus an error summary at the top of the form with links to each field. Choice fields use chips as `role="radio"`.

### Progress bar

Reading progress styled as the Minecraft XP bar: dark track with a 2px black border, `--color-xp` fill with `--color-xp-shadow` inner shadow. Used in "Continuar lendo" and between the reader arrows. Always paired with text ("Página 2 de 3"). On the high-contrast paper the track border is white.

### Reader paper

The open book: up to `--width-reading` (760px), padding 48px/64px, title in Pixelify 42px, author in italics, text in the chosen reading font, left-aligned. Four papers:

| Paper                | Background                | Ink                           | Muted                           | Bevel                      |
| -------------------- | ------------------------- | ----------------------------- | ------------------------------- | -------------------------- |
| Pergaminho (default) | `--color-paper-parchment` | `--color-paper-parchment-ink` | `--color-paper-parchment-muted` | `--shadow-bevel-parchment` |
| Claro                | `--color-paper-light`     | `--color-paper-light-ink`     | `#55524C`                       | light bevel                |
| Noite                | `--color-surface`         | `#ECE6F5`                     | `--color-text-muted`            | `--shadow-bevel-box`       |
| Alto contraste       | `--color-paper-contrast`  | `--color-paper-contrast-ink`  | `--color-paper-contrast-accent` | 4px white border, no bevel |

Reading settings: size 17–29px (default 21px, steps of 2), font Serifada (Crimson Pro) or Legível (Atkinson Hyperlegible), line spacing Compacto 1.5 / Normal 1.75 / Amplo 2.05.

### Ghosts

The nine Arkanis ghosts in pixel art: body in the ghost color (`--color-ghost-*`), two `--color-ghost-eye` eyes and a soft glow in the same color. Íris is iridescent (vertical red, yellow, green and blue stripes). Order: Denix, Gris, Amora, Milo, Tucupi, Trevor, Íris, GG, Zephiro.

Use sparingly: the row above "A estante" is the main appearance; also the empty search state and the 404 page. Never in the header, footer or inside the book paper. The row is `role="img"` with the nine names; each ghost has a `<title>`. They float 3px (off with reduced motion). In December they wear Santa hats: an inline script in `BaseLayout` sets `data-season="december"` on `<html>` from the visitor's date (no rebuild needed), and `.hat` only shows then. Without JavaScript there are no hats.

## Iconography

Pixel-art icons drawn on a small grid and scaled by whole numbers without smoothing (a 3×5 chevron shows at 6×10 or 9×15). Set: book, ghost, ghost with hat, chevron right/left/down, page arrows, search, menu, close, text size (Aa), sparkle (replaces ✨). Decorative icons get `aria-hidden="true"`; clickable ones have a 44px target and an accessible name.

## Motion

Small and slow: ghosts floating (3px), particles rising, a 6% zoom over 24s on the hero image, the "Carregando…" dots. On every page load, the header plays a short intro (about 700ms): the logo rises in (300ms), BIBLIOTECA appears letter by letter (35ms each), the nav links fade in one after another and "Apoie Arkanis!" fades in last. After that, a pixel shine crosses "Apoie Arkanis!" every 4 seconds. The bar itself never animates. Sections below the hero reveal as they scroll into view: add `data-reveal` (optionally `style="--reveal-delay: 100ms"`) and the element fades and rises 8px in 450ms, the same motion as the hero text; book cards use `data-reveal="stagger"` so cards that appear together come in 60ms apart (`src/scripts/reveal.ts`). Each element reveals once. On the reader, the breadcrumb, paper, sidebar boxes and the links under the paper reveal the same way, and the book text fades in (220ms) on every page turn. Everything stops with `prefers-reduced-motion` (already handled in `global.css`).

## Accessibility

- Minimum text contrast 4.5:1 (ratios are in the token table).
- Keyboard focus ring: 3px solid `--color-focus`, 3px offset, square corners, only on `:focus-visible`. In the reader paper, the ring uses the paper ink. Exception: the search field shows focus by turning its frame `--color-focus` (yellow), so the input itself has no ring (the button keeps it).
- Real buttons and links, 44px touch targets.
- The reader offers size, four papers, a readable font and three line spacings.
