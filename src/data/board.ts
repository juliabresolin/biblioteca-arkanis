/*
  The /painel board: its columns (each maps to a status in D1, see server/board.ts) and the
  problem types of /reportar, shared by the form, the public board and the admin.
*/
export const BOARD_COLUMNS = [
  { key: 'fila', label: 'Na fila', color: 'var(--color-text-muted)' },
  { key: 'andamento', label: 'Em andamento', color: 'var(--color-arkanya-lilac)' },
  { key: 'concluido', label: 'Concluído', color: 'var(--color-xp)' },
  { key: 'recusado', label: 'Recusado', color: 'var(--color-arkanis-red-text)' },
] as const;

export type BoardColumn = (typeof BOARD_COLUMNS)[number]['key'];

export const REPORT_TYPES = [
  { value: 'digitacao', label: 'Erro de digitação', color: '#F2D04B' },
  { value: 'texto', label: 'Texto errado ou incompleto', color: '#E37A3B' },
  { value: 'repetido', label: 'Livro repetido', color: '#4FA3E0' },
  { value: 'link', label: 'Link quebrado', color: '#B04BE0' },
  { value: 'site', label: 'Problema no site', color: '#E8263C' },
  { value: 'outro', label: 'Outro', color: '#B7BCC8' },
] as const;

/** Label of a new book on the board ("Livro novo"), in the Arkanya lavender. */
export const NEW_BOOK = { label: 'Livro novo', color: 'var(--color-arkanya-lavender)' };
