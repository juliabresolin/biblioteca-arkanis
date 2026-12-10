/*
  The two forms handled by the Worker (worker/index.ts): fields, limits, allowed values
  and what goes to Discord. Keep in sync with the form markup in src/pages/.
*/
import type { FormSpec } from './forms';

/* POST /api/contribuir: a book sent through the "Como contribuir" form. */
const COLLECTIONS = [
  'cartas',
  'diarios',
  'contos',
  'farol',
  'documentos',
  'poemas',
  'ensaios',
  'registros',
  'nao-sei',
] as const;

export const contribuir: FormSpec = {
  kind: 'contribuir',
  table: 'submissions',
  fields: {
    titulo: { required: true, max: 200 },
    autor: { max: 200 },
    colecao: { max: 20, oneOf: COLLECTIONS },
    onde: { required: true, max: 200 },
    nome: { max: 200 },
    contato: { max: 200 },
  },
  // Only screenshots: the text is transcribed from them on review. (Older rows may have
  // a `texto` column filled in.)
  prints: { min: 1, max: 10, maxMb: 8 },
  discord: {
    title: 'Novo livro enviado',
    color: 0xb232cb,
    show: [
      ['titulo', 'Título'],
      ['autor', 'Autor'],
      ['colecao', 'Coleção'],
      ['onde', 'Onde aparece'],
      ['nome', 'Créditos'],
    ],
  },
};

/* POST /api/reportar: a problem reported through the "Reportar um problema" form. */
const TYPES = ['digitacao', 'texto', 'repetido', 'link', 'site', 'outro'] as const;

export const reportar: FormSpec = {
  kind: 'reportar',
  table: 'reports',
  fields: {
    tipo: { required: true, max: 20, oneOf: TYPES },
    livro: { required: true, max: 200 },
    livro_slug: { max: 200 },
    descricao: { required: true, max: 20000 },
    contato: { max: 200 },
  },
  prints: { min: 0, max: 5, maxMb: 10 },
  discord: {
    title: 'Novo problema reportado',
    color: 0xe8263c,
    show: [
      ['tipo', 'Tipo'],
      ['livro', 'Livro ou página'],
      ['livro_slug', 'Link'],
      ['descricao', 'O que está errado'],
    ],
  },
};
