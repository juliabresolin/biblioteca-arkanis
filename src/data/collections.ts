/**
 * Book collections (types of book). The key is used in the frontmatter (`collection`)
 * and in URLs; the label is what readers see; the color is the collection token.
 * `hex` repeats the token's value for places without CSS (the share images); keep both in sync.
 */
export const COLLECTIONS = [
  { key: 'cartas', label: 'Cartas', color: 'var(--color-collection-letters)', hex: '#e8263c' },
  { key: 'diarios', label: 'Diários', color: 'var(--color-collection-diaries)', hex: '#d9a441' },
  { key: 'contos', label: 'Contos', color: 'var(--color-collection-tales)', hex: '#b04be0' },
  {
    key: 'farol',
    label: 'O meu farol',
    color: 'var(--color-collection-lighthouse)',
    hex: '#f2d04b',
  },
  {
    key: 'documentos',
    label: 'Documentos',
    color: 'var(--color-collection-documents)',
    hex: '#4fa3e0',
  },
  { key: 'poemas', label: 'Poemas', color: 'var(--color-collection-poems)', hex: '#3fd6a8' },
  { key: 'ensaios', label: 'Ensaios', color: 'var(--color-collection-essays)', hex: '#b7bcc8' },
  {
    key: 'registros',
    label: 'Registros',
    color: 'var(--color-collection-records)',
    hex: '#e37a3b',
  },
] as const;

export type CollectionKey = (typeof COLLECTIONS)[number]['key'];

export const COLLECTION_KEYS = COLLECTIONS.map((c) => c.key) as [CollectionKey, ...CollectionKey[]];

export const collectionByKey = Object.fromEntries(COLLECTIONS.map((c) => [c.key, c])) as Record<
  CollectionKey,
  (typeof COLLECTIONS)[number]
>;
