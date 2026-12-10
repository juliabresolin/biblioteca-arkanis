/*
  Changelog shown at /changelog, newest first. Each entry is a date with groups of items.
  Groups marked `books` list book titles (two columns on desktop).
  Dates are ISO (YYYY-MM-DD); the page shows them as DD/MM/AAAA.
*/
export interface ChangelogGroup {
  title: string;
  items: string[];
  books?: boolean;
}

export interface ChangelogEntry {
  date: string;
  groups: ChangelogGroup[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: '2026-12-10',
    groups: [
      {
        title: 'Nova versão da biblioteca',
        items: [
          'O site foi refeito do zero, com um visual novo em pixel art inspirado em Minecraft e nas cores de Arkanya.',
          'Os livros agora estão organizados em coleções: Cartas, Diários, Contos, O meu farol, Documentos, Poemas, Ensaios e Registros.',
          'Nova estante na página inicial, com filtros por coleção e por letra inicial, ordenação e o botão “Carregar mais livros”.',
          'Busca por título, autor ou trecho do texto, com o termo destacado nos resultados.',
          'Seção “Continuar lendo”, que leva de volta ao último livro, do ponto onde você parou.',
          'Nova página de leitura: o livro é dividido em páginas, com barra de progresso no estilo da barra de XP e navegação pelas setas do teclado.',
          'Ajustes de leitura: papel Pergaminho, Claro, Noite ou Alto contraste, fonte serifada ou legível e três espaçamentos entre linhas.',
          'Novas páginas “Sobre o projeto”, “Como contribuir” e “Reportar problema”, com formulários para enviar livros e avisar de erros direto pelo site.',
          'Contador de pessoas online no rodapé e aviso de quem está lendo o mesmo livro que você.',
          'Prévia com imagem própria ao compartilhar um livro nas redes sociais.',
          'Os links antigos dos livros continuam funcionando e levam para os endereços novos.',
        ],
      },
      {
        title: 'Melhorias',
        items: [
          'Correções de formatação em livros com subtítulos e quebras de linha que não apareciam direito.',
          'Os fantasminhas ganham gorro de Papai Noel durante o mês de dezembro.',
        ],
      },
      {
        title: 'Livros adicionados',
        books: true,
        items: ['Anotações — Autora: Beatriz', 'Presente Poente — Autor: Mestre'],
      },
    ],
  },
  {
    date: '2025-11-25',
    groups: [
      { title: 'Melhorias', items: ['Correções gerais no site.'] },
      {
        title: 'Livros adicionados',
        books: true,
        items: [
          'Contos de Arkanya — Volume Bagi',
          'Para lembrar — Autor: Bagi',
          'A salvação do irmão',
          'A família atômica',
          'Cântico VI — Autor: Cecília Meireles',
          'Cântico VIII — Autor: Jota Macedo',
          'Conto de fadas — Autora: Carolina Macedo',
        ],
      },
      {
        title: 'A era de Rubranya (spin-off)',
        books: true,
        items: [
          'Arquivo 4-B',
          'Caderno de Partida 01',
          'Caderno Sujo',
          'Diário remanescente',
          'Documento 11-R',
          'Entrada do Contâiner 3',
          'Entrada Final',
          'Folha do Medo',
          'Folhas da Barraca 05',
          'Notas bagunçadas',
          'Página 07',
          'Papel Rasgado do Campo',
          'Rascunho da Primeira Semana',
          'Registro da Cabana 02',
          'Relato Vermelho',
        ],
      },
    ],
  },
  {
    date: '2025-11-12',
    groups: [
      {
        title: 'Melhorias',
        items: [
          'Melhoria nas fontes visando deixar a leitura mais fluida.',
          'Pequena correção no sombreamento da logo.',
          'Alterado o estilo das citações dentro dos livros.',
          'Correções pontuais no livro “As respostas de Quel”.',
          'Correções ortográficas gerais.',
        ],
      },
      {
        title: 'Livros adicionados',
        books: true,
        items: [
          'Contos de Arkanya — Volume Clara Santos',
          'Contos de Arkanya — Volume 136',
          'Contos de Arkanya — Volume Altair',
          'Para Nicklink — Autor: Marília',
          'Renascimento — Autor: Desconhecido',
          'Ecos de Lohikäärme',
          'A história de Anka Kusu',
          'Levaram tudo — Autor: Jota Macedo',
          'Anotações sobre o minério Éssys — Autor: Jota Macedo',
          'Decreto da Cidade de Valigma',
          'A morte de uma soberana — Autor: Desconhecido',
          'A princesa e a inveja — Autor: Desconhecido',
          'Futuro — Autor: Matt',
          'Medo — Autor: Medo',
          'Oi, maninho — Autor: Bagi',
          '... — Autor: ...',
          'Coordenadas — Autor: Hugo',
        ],
      },
    ],
  },
  {
    date: '2025-11-07',
    groups: [
      { title: 'Novidades', items: ['Boas-vindas à Rubranya.'] },
      {
        title: 'Melhorias',
        items: [
          'Otimização no tamanho das fontes e na listagem dos livros para telas maiores que Full HD.',
          'Troca das fontes visando uma melhor leitura e compreensão das palavras.',
          'Troca da logo de Arkanis para uma versão mais otimizada.',
          'Adicionados os links do MultiArkanis e Arkanis.com para facilitar o acesso aos portais.',
          'Adicionado um contador até a data de início do spin-off.',
          'Correções de quebra no layout em tamanhos de tela específicos.',
        ],
      },
      {
        title: 'Livros adicionados',
        books: true,
        items: [
          'Um convite — Autor: MM',
          'À prefeitura — Autor: Marcos Macedo',
          'Carta sobre Valigma',
          'Despedida — Autor: Leonardo Diebmann',
          'Laudo Médico — Autor: Araldo',
          'Marília',
          'Carta de despedida — Autor: Moah',
          'Carta para mainha — Autor: Moah',
          'Diário nunca aberto do Moah',
          'Os perigos de Valigma — Autor: Moah',
          'Para Malena — Autor: Bia Raux',
          'Registros de ruínas',
          'Laudo Médico Legal — Abismo',
          'Diário de Pesquisa — Ruínas do Deserto Negro',
          'Ensaio — Autor: Jota Macedo',
          'O Fim — Autor: Hugo',
          'Diário — Autor: Jota',
          'Hino de Valigma',
          '... — Autor: Desconhecido',
          'Oi mãe — Autor: Jota',
          'Mãe — Autor: Jota (Criança)',
          'Palavras-chave Especialistas — Autor: Araldo',
          'Carta para a prefeitura — Autor: Seu Bira',
        ],
      },
    ],
  },
  {
    date: '2025-11-03',
    groups: [{ title: 'Novidades', items: ['Lançamento do projeto.'] }],
  },
];
