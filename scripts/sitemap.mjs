import { writeFileSync } from 'fs'
import { globby } from 'globby'
import prettier from 'prettier'

const pages = await globby(['content/**/*.mdx'])

const urlTags = pages
  .map((file) =>
    file
      .replace('content/books/', '')
      .replace('content/pages/', '')
      .replace('.tsx', '')
      .replace('.mdx', ''),
  )
  .map((path) => (path === '/index' ? '/' : path))
  .map(
    (path) => `
      <url>
          <loc>https://biblioteca-arkanis.vercel.app/${path}</loc>
      </url>
    `,
  )
  .join('')

const sitemap = `
  <?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      ${urlTags}
  </urlset>
`

writeFileSync('public/sitemap.xml', sitemap)
