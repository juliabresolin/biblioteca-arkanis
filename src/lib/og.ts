/**
 * Share images (Open Graph, 1200×630) drawn at build time with Satori (layout → SVG)
 * and resvg (SVG → PNG). Served from /og/site.jpg and /og/livros/<slug>.png. The site image
 * holds a photo, so it is saved as JPEG to stay small (WhatsApp skips heavy previews).
 * Fonts and pictures are read from disk, so this only runs in the build.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { collectionByKey } from '@/data/collections';
import { pixelWord, PIXEL_WORD_HEIGHT } from '@/lib/pixel-word';
import type { Book } from '@/lib/books';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const COLORS = {
  page: '#0e0b14',
  surface: '#1c1726',
  strong: '#ffffff',
  secondary: '#cfc7dd',
  muted: '#a79fb8',
  red: '#f03c50',
  lilac: '#e07bff',
};

type Style = Record<string, string | number>;
interface OgNode {
  type: string;
  props: {
    style?: Style;
    children?: OgNode | string | (OgNode | string)[];
    [key: string]: unknown;
  };
}

const el = (
  type: string,
  style: Style,
  children?: OgNode['props']['children'],
  attrs: Record<string, unknown> = {},
): OgNode => ({ type, props: { style, children, ...attrs } });

const fromRoot = (...parts: string[]) => readFile(join(process.cwd(), ...parts));
const font = (pkg: string, file: string) =>
  fromRoot('node_modules/@fontsource', pkg, 'files', file);
const dataUri = (mime: string, data: Buffer) => `data:${mime};base64,${data.toString('base64')}`;

async function loadAssets() {
  const [pixelify, crimson, crimsonItalic, atkinson, logo, hero] = await Promise.all([
    font('pixelify-sans', 'pixelify-sans-latin-600-normal.woff'),
    font('crimson-pro', 'crimson-pro-latin-600-normal.woff'),
    font('crimson-pro', 'crimson-pro-latin-400-italic.woff'),
    font('atkinson-hyperlegible', 'atkinson-hyperlegible-latin-400-normal.woff'),
    fromRoot('src/assets/logo-arkanis.svg'),
    fromRoot('src/assets/images/hero-masks.png').then(tintHero),
  ]);

  const { letters, width } = pixelWord('BIBLIOTECA');
  const word = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${PIXEL_WORD_HEIGHT}" shape-rendering="crispEdges"><path d="${letters.join('')}" fill="${COLORS.red}"/></svg>`;

  return {
    fonts: [
      { name: 'Pixelify Sans', data: pixelify, weight: 600 as const, style: 'normal' as const },
      { name: 'Crimson Pro', data: crimson, weight: 600 as const, style: 'normal' as const },
      { name: 'Crimson Pro', data: crimsonItalic, weight: 400 as const, style: 'italic' as const },
      { name: 'Atkinson', data: atkinson, weight: 400 as const, style: 'normal' as const },
    ],
    logo: dataUri('image/svg+xml', logo),
    hero: dataUri('image/png', hero),
    word: { src: dataUri('image/svg+xml', Buffer.from(word)), width },
  };
}

/*
  The home hero recolors the masks image with CSS (Hero.astro): a grayscale + contrast
  filter, a purple-to-blue gradient in "color" blend mode, a lilac glow in "screen" mode
  and faint scanlines. Satori can't blend, so the same steps run here on the pixels.
*/
const TINT_STOPS: [number, [number, number, number]][] = [
  [0, [0xb0, 0x4b, 0xe0]],
  [0.5, [0x6a, 0x3f, 0xd9]],
  [1, [0x2f, 0x4f, 0xb0]],
];

function tintAt(t: number): [number, number, number] {
  const clamped = Math.min(1, Math.max(0, t));
  for (let i = 1; i < TINT_STOPS.length; i++) {
    const [p1, c1] = TINT_STOPS[i];
    const [p0, c0] = TINT_STOPS[i - 1];
    if (clamped <= p1) {
      const k = (clamped - p0) / (p1 - p0);
      return [0, 1, 2].map((j) => (c0[j] + (c1[j] - c0[j]) * k) / 255) as [number, number, number];
    }
  }
  return TINT_STOPS[TINT_STOPS.length - 1][1].map((v) => v / 255) as [number, number, number];
}

// "color" blend mode from the CSS compositing spec: the tint's hue and saturation
// with the image's luminosity.
const lum = (c: number[]) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];

function setLum(c: [number, number, number], l: number): [number, number, number] {
  const d = l - lum(c);
  const out = c.map((v) => v + d);
  const ol = lum(out);
  const n = Math.min(...out);
  const x = Math.max(...out);
  return out.map((v) => {
    if (n < 0) v = ol + ((v - ol) * ol) / (ol - n);
    if (x > 1) v = ol + ((v - ol) * (1 - ol)) / (x - ol);
    return v;
  }) as [number, number, number];
}

async function tintHero(file: Buffer): Promise<Buffer> {
  const { data, info } = await sharp(file)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const out = Buffer.alloc(w * h * 3);

  // linear-gradient(135deg, …): position along the diagonal.
  const s = Math.SQRT1_2;
  const gradientLength = (w + h) * s;
  // radial-gradient(ellipse at 40% 45%, rgb(224 123 255 / 0.25), transparent 60%)
  const gx = w * 0.4;
  const gy = h * 0.45;
  const rx = Math.max(gx, w - gx) * Math.SQRT2;
  const ry = Math.max(gy, h - gy) * Math.SQRT2;
  const glow = [224 / 255, 123 / 255, 1];

  for (let y = 0; y < h; y++) {
    // repeating-linear-gradient(0deg, rgb(0 0 0 / 0.08) 0 2px, transparent 2px 5px)
    const scan = (h - 1 - y) % 5 < 2 ? 0.92 : 1;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      // filter: grayscale(1) contrast(1.15) brightness(0.9)
      const gray = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      const l = Math.min(1, Math.max(0, ((gray - 0.5) * 1.15 + 0.5) * 0.9));

      const t = ((x - w / 2) * s + (y - h / 2) * s) / gradientLength + 0.5;
      const color = setLum(tintAt(t), l);

      const d = Math.hypot((x - gx) / rx, (y - gy) / ry);
      const a = d < 0.6 ? 0.25 * (1 - d / 0.6) : 0;

      for (let j = 0; j < 3; j++) {
        const screened = 1 - (1 - color[j]) * (1 - glow[j]);
        const v = (color[j] * (1 - a) + screened * a) * scan;
        out[i + j] = Math.round(Math.min(1, Math.max(0, v)) * 255);
      }
    }
  }

  return sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .png()
    .toBuffer();
}

type Assets = Awaited<ReturnType<typeof loadAssets>>;
let assetsPromise: Promise<Assets> | undefined;
const assets = () => (assetsPromise ??= loadAssets());

/** Logo + "BIBLIOTECA" lettering, as in the header. */
function brand(a: Assets, logoHeight = 56): OgNode {
  const pixel = Math.round(logoHeight / 11);
  return el('div', { display: 'flex', alignItems: 'center', gap: 22 }, [
    el('img', {}, undefined, {
      src: a.logo,
      width: Math.round((logoHeight * 305) / 98),
      height: logoHeight,
    }),
    el('img', {}, undefined, {
      src: a.word.src,
      width: a.word.width * pixel,
      height: PIXEL_WORD_HEIGHT * pixel,
    }),
  ]);
}

const domain = el(
  'div',
  { fontFamily: 'Pixelify Sans', fontSize: 26, color: COLORS.muted, letterSpacing: 1 },
  'bibliotecaarkanis.com.br',
);

async function render(node: OgNode): Promise<Uint8Array<ArrayBuffer>> {
  const a = await assets();
  const svg = await satori(node as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: a.fonts,
  });
  return new Uint8Array(new Resvg(svg).render().asPng());
}

function titleSize(title: string): number {
  if (title.length <= 22) return 96;
  if (title.length <= 36) return 80;
  return 68;
}

/** Share image of one book: collection, title, subtitle and author. */
export async function bookImage(book: Book): Promise<Uint8Array<ArrayBuffer>> {
  const a = await assets();
  const { title, subtitle, author, collection } = book.data;
  const info = collectionByKey[collection];

  return render(
    el(
      'div',
      {
        width: OG_WIDTH,
        height: OG_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        padding: '60px 72px 56px 96px',
        backgroundColor: COLORS.page,
        backgroundImage: `linear-gradient(160deg, ${COLORS.surface} 0%, ${COLORS.page} 65%)`,
        fontFamily: 'Atkinson',
        position: 'relative',
      },
      [
        el('div', {
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 18,
          backgroundColor: info.hex,
        }),
        el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
          brand(a),
          el('div', { display: 'flex', alignItems: 'center', gap: 14 }, [
            el('div', { width: 20, height: 20, backgroundColor: info.hex }),
            el(
              'div',
              {
                fontFamily: 'Pixelify Sans',
                fontSize: 30,
                color: info.hex,
                letterSpacing: 2,
                textTransform: 'uppercase',
              },
              info.label,
            ),
          ]),
        ]),
        el(
          'div',
          { display: 'flex', flexDirection: 'column', justifyContent: 'center', flexGrow: 1 },
          [
            el(
              'div',
              {
                fontFamily: 'Crimson Pro',
                fontWeight: 600,
                fontSize: titleSize(title),
                lineHeight: 1.05,
                color: COLORS.strong,
                maxWidth: 1000,
              },
              title,
            ),
            ...(subtitle
              ? [
                  el(
                    'div',
                    {
                      fontFamily: 'Crimson Pro',
                      fontStyle: 'italic',
                      fontSize: 42,
                      color: COLORS.secondary,
                      marginTop: 14,
                    },
                    subtitle,
                  ),
                ]
              : []),
          ],
        ),
        el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }, [
          el(
            'div',
            { fontSize: 32, color: COLORS.secondary, maxWidth: 680 },
            author ? `Por: ${author}` : 'Por: autor desconhecido',
          ),
          domain,
        ]),
      ],
    ),
  );
}

/** Default share image for the site (home and inner pages), as JPEG. */
export async function siteImage(bookCount: number): Promise<Uint8Array<ArrayBuffer>> {
  const a = await assets();

  const png = await render(
    el(
      'div',
      {
        width: OG_WIDTH,
        height: OG_HEIGHT,
        display: 'flex',
        position: 'relative',
        backgroundColor: COLORS.page,
        fontFamily: 'Atkinson',
      },
      [
        el('img', { position: 'absolute', top: -22, left: 120 }, undefined, {
          src: a.hero,
          width: 1200,
          height: 675,
        }),
        el('div', {
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(90deg, rgba(14,11,20,1) 0%, rgba(14,11,20,0.94) 38%, rgba(14,11,20,0.45) 72%, rgba(14,11,20,0.15) 100%)',
        }),
        // The soft magenta halo that ties the image to the page, as in the hero.
        el('div', {
          position: 'absolute',
          right: 0,
          top: 80,
          width: 700,
          height: 480,
          backgroundImage:
            'radial-gradient(ellipse at center, rgba(193,59,217,0.2), rgba(193,59,217,0) 70%)',
        }),
        el(
          'div',
          {
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
            width: '100%',
            height: '100%',
            padding: '60px 72px 56px',
          },
          [
            brand(a, 64),
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                flexGrow: 1,
                maxWidth: 700,
              },
              [
                el(
                  'div',
                  {
                    fontFamily: 'Pixelify Sans',
                    fontSize: 26,
                    color: COLORS.lilac,
                    letterSpacing: 2,
                    textTransform: 'uppercase',
                    marginBottom: 18,
                  },
                  'Acervo fanmade da série',
                ),
                el(
                  'div',
                  {
                    fontFamily: 'Crimson Pro',
                    fontWeight: 600,
                    fontSize: 68,
                    lineHeight: 1.05,
                    color: COLORS.strong,
                  },
                  'Há histórias que não nascem de mãos humanas…',
                ),
                el(
                  'div',
                  {
                    fontFamily: 'Crimson Pro',
                    fontStyle: 'italic',
                    fontSize: 38,
                    color: COLORS.secondary,
                    marginTop: 16,
                  },
                  'E há segredos que nem Arkanya quer revelar.',
                ),
              ],
            ),
            el(
              'div',
              { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' },
              [
                el(
                  'div',
                  { fontSize: 32, color: COLORS.secondary },
                  `${bookCount} livros de Arkanis`,
                ),
                domain,
              ],
            ),
          ],
        ),
      ],
    ),
  );
  return new Uint8Array(await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer());
}
