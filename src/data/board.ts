/*
  The /painel board: its columns, the five stages a card goes through (each maps to a
  status in D1, see server/board.ts) and the problem types of /reportar, shared by the
  form, the public board and the admin. Concluídos holds both outcomes: Publicado and
  Recusado.
*/
export const BOARD_COLUMNS = [
  { key: 'fila', label: 'Na fila', color: 'var(--color-text-muted)' },
  { key: 'revisao', label: 'Em revisão', color: 'var(--color-arkanya-lilac)' },
  { key: 'transcricao', label: 'Em transcrição', color: 'var(--color-collection-documents)' },
  { key: 'concluido', label: 'Concluídos', color: 'var(--color-xp)' },
] as const;

export type BoardColumn = (typeof BOARD_COLUMNS)[number]['key'];

export const BOARD_STAGES = [
  { key: 'fila', label: 'Na fila', color: 'var(--color-text-muted)' },
  { key: 'revisao', label: 'Em revisão', color: 'var(--color-arkanya-lilac)' },
  { key: 'transcricao', label: 'Em transcrição', color: 'var(--color-collection-documents)' },
  { key: 'publicado', label: 'Publicado', color: 'var(--color-xp)' },
  { key: 'recusado', label: 'Recusado', color: 'var(--color-arkanis-red-text)' },
] as const;

export type BoardStage = (typeof BOARD_STAGES)[number]['key'];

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

/** Review checklist of a new book in the admin drawer. Keys are stored; keep them stable. */
export const REVIEW_CHECKLIST = [
  { key: 'link', label: 'Conferir o link enviado' },
  { key: 'momento', label: 'Validar se o livro aparece no momento informado' },
  { key: 'completo', label: 'Validar se o livro está completo' },
  {
    key: 'informacoes',
    label: 'Verificar as informações gerais do livro (título, autor, conteúdo, etc.)',
  },
  { key: 'repetido', label: 'Conferir se o livro não existe na biblioteca' },
] as const;

export type ReviewCheck = (typeof REVIEW_CHECKLIST)[number]['key'];
