/**
 * Book collections (types of book). The key is used in the frontmatter (`collection`)
 * and in URLs; the label is what readers see; the color is the collection token.
 */
export const COLLECTIONS = [
  { key: 'cartas', label: 'Cartas', color: 'var(--color-collection-letters)' },
  { key: 'diarios', label: 'Diários', color: 'var(--color-collection-diaries)' },
  { key: 'contos', label: 'Contos', color: 'var(--color-collection-tales)' },
  { key: 'farol', label: 'O meu farol', color: 'var(--color-collection-lighthouse)' },
  { key: 'documentos', label: 'Documentos', color: 'var(--color-collection-documents)' },
  { key: 'poemas', label: 'Poemas', color: 'var(--color-collection-poems)' },
  { key: 'ensaios', label: 'Ensaios', color: 'var(--color-collection-essays)' },
  { key: 'registros', label: 'Registros', color: 'var(--color-collection-records)' },
] as const;

export type CollectionKey = (typeof COLLECTIONS)[number]['key'];

export const COLLECTION_KEYS = COLLECTIONS.map((c) => c.key) as [CollectionKey, ...CollectionKey[]];

export const collectionByKey = Object.fromEntries(COLLECTIONS.map((c) => [c.key, c])) as Record<
  CollectionKey,
  (typeof COLLECTIONS)[number]
>;
