// Fonte única da verdade sobre o currículo do repositório.
// Usada pelos scripts de validação e pela geração do relatório.
// Ao adicionar uma aula nova, registre-a aqui.

export const modules = [
  {
    id: '01',
    dir: '01-fundamentos',
    title: 'Fundamentos',
    lessons: ['01-introducao-nodejs', '02-instalacao-configuracao', '03-primeiros-passos'],
  },
  {
    id: '02',
    dir: '02-arquitetura-assincrona-event-driven',
    title: 'Arquitetura Assíncrona e Event-Driven',
    lessons: [
      '01-callbacks',
      '02-promises',
      '03-async-await',
      '04-event-emitter',
      '05-modulo-http',
      '06-event-loop-concorrencia',
    ],
  },
  {
    id: '03',
    dir: '03-modulos-principais-nodejs',
    title: 'Módulos Principais do Node.js',
    lessons: [
      '06-modulo-http',
      '07-modulo-https',
      '08-modulo-path',
      '09-modulo-events',
      '10-modulo-util',
      'complementares/fs-e-fs-promises',
      'complementares/os-e-process',
      'complementares/crypto',
      'complementares/buffer-e-stream',
      'complementares/url-e-timers',
      'complementares/child-process-e-worker-threads',
    ],
  },
  {
    id: '04',
    dir: '04-npm',
    title: 'NPM',
    lessons: [
      '11-inicializando-projeto',
      '12-instalando-dependencias',
      '13-gerenciando-dependencias',
      '14-scripts-npm',
      '15-publicando-pacotes',
    ],
  },
  {
    id: '05',
    dir: '05-expressjs',
    title: 'Express.js',
    lessons: ['16-servidor-express', '17-roteamento', '18-middlewares', '19-templates'],
  },
];

export const projects = [
  '06-projetos-praticos/01-servidor-http',
  '06-projetos-praticos/02-api-rest',
  '06-projetos-praticos/03-api-com-express',
  '06-projetos-praticos/04-api-com-persistencia',
];

export const exerciseAreas = ['fundamentos', 'assincronismo', 'modulos', 'npm', 'express'];

/** Títulos de seção (h2) obrigatórios em todo README de aula. */
export const requiredLessonSections = [
  'Objetivos de aprendizagem',
  'Pré-requisitos',
  'Introdução conceitual',
  'Como funciona',
  'Sintaxe e principais características',
  'Exemplos de código',
  'Explicação linha por linha',
  'Casos de uso reais',
  'Boas práticas',
  'Erros comuns e como evitá-los',
  'Vantagens e limitações',
  'Comparação com alternativas',
  'Resumo',
  'Checklist de aprendizagem',
  'Referências oficiais',
];

/** Campos obrigatórios em todo enunciado de exercício. */
export const requiredExerciseFields = [
  'Enunciado',
  'Objetivo',
  'Requisitos',
  'Restrições',
  'Resultado esperado',
  'Critérios de avaliação',
];

export function lessonPaths() {
  return modules.flatMap((m) => m.lessons.map((l) => `${m.dir}/${l}`));
}
