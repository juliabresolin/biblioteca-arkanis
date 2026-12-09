/* POST /api/contribuir: a book sent through the "Como contribuir" form. */
import { handleForm, methodNotAllowed, type FormSpec } from '../../server/forms';
import type { Env } from '../../server/env';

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

const spec: FormSpec = {
  kind: 'contribuir',
  table: 'submissions',
  fields: {
    titulo: { required: true, max: 200 },
    autor: { max: 200 },
    colecao: { max: 20, oneOf: COLLECTIONS },
    onde: { required: true, max: 200 },
    texto: { max: 20000 },
    nome: { max: 200 },
    contato: { max: 200 },
  },
  oneOf: ['texto', 'prints'],
  discord: {
    title: 'Novo livro enviado',
    color: 0xb232cb,
    show: [
      ['titulo', 'Título'],
      ['autor', 'Autor'],
      ['colecao', 'Coleção'],
      ['onde', 'Onde aparece'],
      ['nome', 'Créditos'],
      ['texto', 'Texto'],
    ],
  },
};

export const onRequestPost: PagesFunction<Env> = (context) => handleForm(spec, context);
export const onRequest: PagesFunction<Env> = () => methodNotAllowed();
