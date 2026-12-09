#!/usr/bin/env node
/*
  Migrates the books from the `v1` branch (Next.js + Contentlayer, .mdx files in
  content/books/**) into the Astro content collection in src/content/books.

  - Reads every file straight from git (`git show v1:<path>`); the working tree is untouched.
  - Flattens the v1 folders (series) into one folder; the collection (type of book)
    comes from scripts/v1-collections.json, which maps each v1 path to a collection key.
  - Converts the frontmatter to the v2 schema (see src/content.config.ts).
  - Converts MDX-only syntax to plain Markdown + HTML (className -> class, Tailwind
    text colors -> .ink-* classes, blank lines around HTML blocks).
  - Sets `added` to the date each file first appeared in v1.
  - Writes public/_redirects so the old /books/... URLs keep working.

  Usage: node scripts/migrate-v1.mjs [--ref v1] [--dry-run]
*/
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const ref = args.includes('--ref') ? args[args.indexOf('--ref') + 1] : 'v1';
const dryRun = args.includes('--dry-run');

const OUT_DIR = join(root, 'src/content/books');
const REDIRECTS = join(root, 'public/_redirects');
const collections = JSON.parse(readFileSync(join(root, 'scripts/v1-collections.json'), 'utf8'));

// Two v1 files share a file name with a book in another folder.
const SLUG_OVERRIDES = {
  'preludio/para-malena': 'para-malena-preludio',
  'preludio/para-pac': 'para-pac-preludio',
};

// Tailwind text colors used inside v1 books -> reader ink classes (src/styles/book.css).
const INK_CLASSES = {
  'text-pink-500': 'ink-pink',
  'text-red-500': 'ink-red',
  'text-red-600 dark:text-red-700': 'ink-red',
  'text-purple-500': 'ink-purple',
  'text-purple-700': 'ink-purple',
  'text-green-500': 'ink-green',
  'text-yellow-300': 'ink-yellow',
  'text-amber-400': 'ink-amber',
  'text-amber-500': 'ink-amber',
  'text-blue-400': 'ink-blue',
  'text-blue-800': 'ink-blue',
};

const git = (...cmd) =>
  execFileSync('git', cmd, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });

// Date the file first appeared in v1 (follows renames), used for "Adicionados recentemente".
const addedDate = (path) =>
  git('log', ref, '--follow', '--diff-filter=A', '--format=%as', '--', path)
    .trim()
    .split('\n')
    .pop() || undefined;

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('missing frontmatter');
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const index = line.indexOf(':');
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    data[key] = value;
  }
  return { data, body: match[2] };
}

function convertBody(body, file) {
  let text = body.replace(/\r\n/g, '\n');

  text = text.replace(/className="([^"]*)"/g, (_, classes) => {
    const ink = INK_CLASSES[classes.trim()];
    if (!ink) throw new Error(`${file}: unknown class "${classes}"`);
    return `class="${ink}"`;
  });

  // MDX and Markdown differ around raw HTML: in Markdown an HTML block runs until the
  // next blank line, swallowing any headings or lists right after it.
  text = text
    // Lines holding only <br /> were spacers in MDX; paragraph spacing does that now.
    .replace(/^[ \t]*<br\s*\/?>[ \t]*$/gim, '')
    // A line holding only a tag (<div class="quote">, <small>, </small>, <hr />) gets
    // blank lines around it, so the Markdown inside and after it is still parsed.
    .replace(/^[ \t]*(<\/?[a-z][^>]*>)[ \t]*$/gim, '\n$1\n')
    // A hard break (\) at the end of a paragraph has nothing to break and shows as "\".
    .replace(/\\[ \t]*(?=\n[ \t]*\n|\s*$)/g, '')
    .replace(/\n{3,}/g, '\n\n');

  return text.trim() + '\n';
}

const yamlString = (value) => JSON.stringify(value);

function toFrontmatter(entry) {
  const lines = ['---', `title: ${yamlString(entry.title)}`];
  if (entry.subtitle) lines.push(`subtitle: ${yamlString(entry.subtitle)}`);
  if (entry.author) lines.push(`author: ${yamlString(entry.author)}`);
  lines.push(`collection: ${entry.collection}`);
  if (entry.date) lines.push(`date: ${yamlString(entry.date)}`);
  if (entry.added) lines.push(`added: ${entry.added}`);
  lines.push(`available: ${entry.available}`);
  lines.push(`legacyPath: ${yamlString(entry.legacyPath)}`);
  lines.push('---');
  return lines.join('\n');
}

const files = git('ls-tree', '-r', '--name-only', ref, 'content/books')
  .split('\n')
  .filter((path) => path.endsWith('.mdx'));

const seen = new Map();
const books = files.map((path) => {
  const legacyPath = path.replace(/^content\/books\//, '').replace(/\.mdx$/, '');
  const collection = collections[legacyPath];
  if (!collection) throw new Error(`${legacyPath}: no collection in scripts/v1-collections.json`);

  const slug = SLUG_OVERRIDES[legacyPath] ?? legacyPath.split('/').pop();
  if (seen.has(slug))
    throw new Error(`duplicate slug "${slug}": ${seen.get(slug)} and ${legacyPath}`);
  seen.set(slug, legacyPath);

  const { data, body } = parseFrontmatter(git('show', `${ref}:${path}`));
  return {
    slug,
    legacyPath,
    title: data.title,
    subtitle: data.description || undefined,
    author: data.author || undefined,
    collection,
    date: data.date || undefined,
    available: data.available !== 'false',
    added: addedDate(path),
    body: convertBody(body, path),
  };
});

const unmapped = Object.keys(collections).filter((key) => !books.some((b) => b.legacyPath === key));
if (unmapped.length) throw new Error(`mapped but missing in ${ref}: ${unmapped.join(', ')}`);

if (!dryRun) {
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  for (const book of books) {
    writeFileSync(join(OUT_DIR, `${book.slug}.md`), `${toFrontmatter(book)}\n\n${book.body}`);
  }

  const redirects = books
    .map((book) => `/books/${book.legacyPath} /livros/${book.slug} 301`)
    .sort()
    .join('\n');
  writeFileSync(
    REDIRECTS,
    `# Old v1 book URLs -> v2 (generated by scripts/migrate-v1.mjs)\n${redirects}\n`,
  );
}

const byCollection = books.reduce(
  (acc, b) => ({ ...acc, [b.collection]: (acc[b.collection] ?? 0) + 1 }),
  {},
);
console.log(`${dryRun ? '[dry run] ' : ''}${books.length} books from ${ref}`);
console.log(
  `available: ${books.filter((b) => b.available).length}, hidden: ${books.filter((b) => !b.available).length}`,
);
console.log(byCollection);
