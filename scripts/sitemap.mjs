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
  .map((path) => {
    return `
      <url>
          <loc>https://biblioteca-arkanis.vercel.app/${path}</loc>
          <lastmod>${new Date().toISOString()}</lastmod>
          <changefreq>monthly</changefreq>
          <priority>1</priority>
      </url>
    `
  })
  .join('')

const sitemap = `
  <?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      ${urlTags}
  </urlset>
`

const prettierConfig = await prettier.resolveConfig('./prettierrc')

prettier
  .format(sitemap, {
    ...prettierConfig,
    parser: 'html',
  })
  .then((response) => {
    writeFileSync('public/sitemap.xml', response)
  })
  .catch((error) => {
    console.error('Error generating sitemap.xml!')
    return error
  })
