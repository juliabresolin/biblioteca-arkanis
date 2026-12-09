/* POST /api/reportar: a problem reported through the "Reportar um problema" form. */
import { handleForm, methodNotAllowed, type FormSpec } from '../../server/forms';
import type { Env } from '../../server/env';

const TYPES = ['digitacao', 'texto', 'repetido', 'link', 'site', 'outro'] as const;

const spec: FormSpec = {
  kind: 'reportar',
  table: 'reports',
  fields: {
    tipo: { required: true, max: 20, oneOf: TYPES },
    livro: { required: true, max: 200 },
    livro_slug: { max: 200 },
    descricao: { required: true, max: 20000 },
    contato: { max: 200 },
  },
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

export const onRequestPost: PagesFunction<Env> = (context) => handleForm(spec, context);
export const onRequest: PagesFunction<Env> = () => methodNotAllowed();
