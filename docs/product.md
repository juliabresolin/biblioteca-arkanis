# Product: pages, behaviour and copy

What each page does, in the order people meet them. The design prototype has desktop (1440px), tablet (768px) and mobile (390px) versions of every page. Copy below is the real site copy (pt-BR); keep it unless asked to change it.

## Global

### Header

- Left: the [Brand](design-system.md#brand-srccomponentsbrandastro) signature, linking to `/`.
- Nav: **Estante** (`/#estante`), **Sobre o projeto** (`/sobre`), **Como contribuir** (`/contribuir`), **Painel** (`/painel`). The current page gets `aria-current="page"` and a 3px `--color-arkanya-magenta` underline.
- Right: **Apoie Arkanis!** brand button linking to `https://apoie.arkanis.com.br/`.
- Below 600px: a square menu button (pixel hamburger / close icon, `aria-expanded`) opens a drawer under the header with the same links and a full-width "Apoie Arkanis!". On tablet the "Apoie Arkanis!" button stays visible next to the menu button.

### Breadcrumb (inner pages and reader)

A small grey "‹ Voltar" Minecraft button, a divider, then `Biblioteca › <Coleção> › <Título>`. Below 600px only "‹ Voltar | <Coleção>" (or the page name).

### Footer

- Links: multiarkanis.com, arkanis.com.br, changelog, reportar problema.
- "Criado, desenhado e construído com muito amor por @omgitsxulia" (links to `https://bento.me/xulia`).
- Under a dashed line: "A Biblioteca Arkanis é um projeto de fã, não oficial e sem vínculo com a produção da série. Arkanis, seus personagens, sua marca e suas histórias pertencem aos seus criadores."

### Meta

- Title pattern: `<Página> — Biblioteca Arkanis`; home: `Biblioteca Arkanis`.
- Default description: "Cartas, diários, contos e registros de Arkanis, reunidos para que nenhuma história seja esquecida."

## Home (`/`)

1. **Hero.** Eyebrow "✦ ACERVO FANMADE DA SÉRIE" (use the pixel sparkle icon, not the character), title "Há histórias que não nascem de mãos humanas…" (with the ellipsis), description "E há segredos que nem Arkanya quer revelar.", then the search field. On the right, the official voxel masks image bleeding off the grid: grayscale + contrast, recolored with a magenta→violet→blue gradient (`mix-blend-mode: color`), a lilac screen glow, faint scanlines, masked fades on the left and bottom, slow zoom, rising particles. On mobile the image sits on top with a bottom fade; on tablet it becomes the hero background behind a dark gradient.
2. **Continuar lendo.** Box with the last book read, its progress bar and a "Retomar ›" text action. Only shown when there is reading progress saved in the browser: it shows the most recent book not yet finished and links to it without `#pagina-N`, so the reader resumes at the saved position.
3. **A estante.** A row of the nine ghosts above the heading, then "A estante" and the total count ("190 livros disponíveis").
   - Filter panel (a Box): collection chips (Todos, Cartas, Diários, Contos, O meu farol, Documentos, Poemas, Ensaios, Registros) and an A–Z strip ("LETRA INICIAL"). Filters combine with the search and are kept in the URL (`?q=valigma&colecao=cartas&letra=c&ordem=recentes`). The hero search filters the shelf as you type; pressing Enter also scrolls to the shelf. Without JavaScript the form goes to `/?q=…#estante`. Letters with no books in the chosen collection are disabled. A "Ordenar por" select offers Título (A → Z), Adicionados recentemente (`added`) and Autor.
   - Grid of book cards, alphabetical (pt-BR collation). Desktop: columns of at least 280px; **two columns while a search is active**, with excerpts (see the book card in the design system). Tablet: two columns. Mobile: one column.
   - "Carregar mais livros ⌄" button: 24 books per page on desktop, 16 on tablet, 12 on mobile. Every book is already in the page; a short pause (600ms) shows "Carregando" with three blinking pixel dots and `aria-busy="true"`, then the next books appear and focus moves to the first new one. A line above it reads "Mostrando X de Y livros" (`aria-live="polite"`).
   - Empty state: a tilted sad ghost, "Nenhum livro nesta prateleira", "Nenhum resultado para “<busca>” nesta realidade. Tente outra palavra, outra coleção ou outra letra." and a "Limpar busca e filtros" button (without a search: "Nenhum resultado encontrado nesta realidade. Tente outra coleção ou outra letra." and "Limpar filtros").
4. **Contribute block.** Box with a tilted magenta "CONTRIBUA" tag, "Ainda há espaços vazios na estante", "Viu um livro em alguma live que não está aqui? Mande o print ou o trecho e ajude a completar o acervo.", a grey "Enviar um livro ›" button to `/contribuir`, and a 6×2 sunken slot grid: four slots hold collection-colored books, the rest show "?".

## Reader (`/livros/<slug>`)

- Same header and footer as the home page. Breadcrumb above the book.
- **Paper** (see Reader paper in the design system): top line with the collection label and "Página X de Y"; title; "Por: <autor>"; dashed rule; the page text; bottom row with the pixel page arrows and the XP progress bar between them. On the last page the bar is full and the next arrow is disabled (35% opacity). There is no separate "end of book" screen.
- Under the paper: a dashed row "Encontrou um erro neste livro? Avisar a biblioteca ›" linking to `/reportar?livro=<slug>`; then two boxes "← LIVRO ANTERIOR" / "PRÓXIMO LIVRO →".
- **Sidebar** (below the book under 1024px, as a grid on tablet):
  - **Sobre este livro:** Coleção, Autor, Leitura (minutes), Enviado por (the contributor name; "Enviado pela comunidade" when the book came from a submission without a name; hide the row otherwise).
  - **Mais nesta coleção:** up to four links.
  - **Ajustes de leitura:** A−/A+, the four paper swatches, Serifada/Legível, Compacto/Normal/Amplo.
- Mobile: a sticky square **Aa** button at the bottom right opens the reading settings as a bottom sheet. Tablet: an "Ajustes" button in the breadcrumb row opens the settings panel above the book.
- Reading settings and progress are saved in `localStorage` (see [architecture.md](architecture.md)). Opening a book without `#pagina-N` resumes the saved page unless the book was finished.
- Pages hold **at most 12 lines**, laid out in the browser for the current width, font, size and line spacing (`src/scripts/paginate.ts`), and again when any of those change, keeping the reader on the same text. Long paragraphs continue on the next page; a heading never ends a page. Every page keeps the 12-line height so the arrows stay put. The current page is in the URL (`#pagina-3`); ← and → also turn pages. Without JavaScript the whole book shows on one page.
- "Sobre este livro" also shows **Data** when the book has an in-world `date`.

## Como contribuir (`/contribuir`)

- Intro box: "Como contribuir", a short text, and three steps (1 Você envia: the prints, 2 Revisão: transcribed from the prints and checked, 3 Na estante).
- Form "Enviar um livro":
  - Título do livro (required), Autor (optional), Coleção (chips + "Não sei", optional), Onde ele aparece (required: episode, live or post, with timestamp), Prints das páginas (required, PNG/JPG, up to 10 files of 8 MB: all the pages, in order, edges not cut; the text is transcribed from them on review).
  - "CRÉDITOS E CONTATO": Nome para os créditos (optional, shown as "Enviado por"), Contato (optional: Discord, e-mail or @).
  - Privacy note: the contact is only used to reply about this submission, never shown and deleted when the submission is closed.
  - Submit "Enviar livro" (primary button) with "Protegido contra spam pelo Cloudflare".
- Sidebar: "Antes de enviar" tips with "Procurar na estante ›", and "Achou um erro em um livro?" with "Reportar um problema ›".
- States: validation (error summary + inline errors), sending ("Enviando" dots), sent (happy ghost, "Envio recebido!", "Enviar outro livro", "Voltar para a estante"), failure ("Não foi possível enviar agora", keeps everything typed).

## Reportar um problema (`/reportar`)

- Intro: "Reportar um problema" and a short explanation.
- Form: Tipo de problema (required chips: Erro de digitação, Texto errado ou incompleto, Livro repetido, Link quebrado, Problema no site, Outro), Em qual livro ou página? (required; prefilled from `?livro=` with a note "Você veio de <livro>"), O que está errado? (required), Print (optional), Contato (optional) + privacy note. Submit "Enviar relato".
- Sidebar: "O que acontece depois" (with "Ver o changelog ›") and "Quer enviar um livro novo?" (link to `/contribuir`).
- Same states as the contribute form; the success title is "Valeu por avisar!".

## Painel (`/painel`)

- Breadcrumb, "Painel da biblioteca" and a lead; filter chips Todos / Livros novos / Problemas with counts.
- Note: the screenshots stay with the team; the board only says how many were attached.
- Four columns (Na fila, Em revisão, Em transcrição, Concluídos) with a colored light and a count. Each card: tag ("Livro novo" or the problem type in its color), date, title, collection (or "Problema reportado"), "N prints anexados", "Enviado por" when there is a name. In Concluídos a badge says **Publicado** (green) or **Recusado** (red); rejected cards show "Motivo da recusa" and never "Enviado por"; published ones link "Ler o livro ›" / "Ver a correção ›".
- New submissions show up right away. Success panels of both forms link here.
- Above the filters, a small "Área da equipe ›" link (padlock icon) to `/painel/admin`; Cloudflare Access asks for the login.

## Painel admin (`/painel/admin`)

- Behind Cloudflare Access; `noindex`. Same columns with an ADMIN badge, "Ver painel público" and "Sair".
- Cards drag between columns (touch: press and hold). Dropping a card into Concluídos publishes it; to reject, use the drawer (a reason is required).
- Drawer: tag, title, sent date; Status (five buttons: Na fila, Em revisão, Em transcrição, Publicado, Recusado) and "Ocultar do painel público"; Checklist de revisão (new books only: five checkboxes, each saved as soon as it changes, with an "N de 5" count); Motivo da recusa (only for Recusado, required); Prints (big view with arrows and thumbnails; a click opens it full screen in the same page with zoom: wheel, + and −, double click, pinch; drag to move; arrows for the next print; Esc closes); Dados do envio with the contact marked PRIVADO and "Apagar contato" (two clicks); link of the published book or fix; "Copiar Markdown" (new books) and "Salvar alterações"; Histórico (each move with who made it); "Excluir card" (red, two clicks: deletes the card, its screenshots and history for good).

## Sobre o projeto (`/sobre`)

A single Box with "Sobre o projeto", the project text, the highlighted line "Um presente de fã para fã.", a link to the report page, the thanks to the Arkanis team ("Um agradecimento especial a toda a Equipe Arkanis…") and a signature: "Com carinho," / "@omgitsxulia" (links to `https://bento.me/xulia`) / "CRIADORA DA BIBLIOTECA ARKANIS".

## Changelog (`/changelog`)

"Changelog" + "Tudo o que mudou na biblioteca, do mais recente ao mais antigo." Then one Box per date (newest first, the first one tagged "MAIS RECENTE"), with grouped lists ("Melhorias", "Livros adicionados", …). Book lists use two columns on desktop and one on mobile. Entries live in `src/data/changelog.ts` (migrated from v1; add new ones at the top). Dates use the readable font, since Pixelify digits are hard to tell apart.

## 404

A large floating ghost with question marks, "404", "Essa página se perdeu no fluxo", "A página que você procurou não está nesta estante.", a "Voltar para a estante" button and a "Reportar problema" link.
