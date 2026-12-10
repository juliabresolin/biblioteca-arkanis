// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://bibliotecaarkanis.com.br',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  // The admin board is private (Cloudflare Access): keep it out of the sitemap.
  integrations: [sitemap({ filter: (page) => !page.includes('/painel/admin') })],
});
