/**
 * Currículo Match IA — Motor ATS Local (Client-Side)
 * Analisador determinístico de aderência entre Descrição de Vaga e Currículo.
 * Compatível com Browser (window.CurriculoAnalyzer) e Node.js (module.exports).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CurriculoAnalyzer = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CATEGORY_META = {
    dev: { id: 'dev', label: 'Desenvolvimento & Código', short: 'Dev' },
    data: { id: 'data', label: 'Dados, BI & Analytics', short: 'Dados & BI' },
    support: { id: 'support', label: 'Suporte de TI & Infraestrutura', short: 'Suporte & Infra' },
    tools: { id: 'tools', label: 'Ferramentas & Gestão', short: 'Ferramentas' },
    soft: { id: 'soft', label: 'Competências Comportamentais', short: 'Soft Skills' }
  };

  /**
   * Dicionário curado com 96 competências técnicas, de BI, suporte, ferramentas e soft skills
   * com normalização de sinônimos e perguntas de entrevista contextualizadas.
   */
  const SKILLS_DICTIONARY = [
    // ==================== DESENVOLVIMENTO & CÓDIGO (28) ====================
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'dev',
      weight: 3,
      aliases: ['javascript', 'js', 'es6', 'es6+', 'ecmascript', 'vanilla js', 'js moderno'],
      qMatched: 'Como você lida com assincronicidade em JavaScript (Promises, async/await) e manipulação do DOM em projetos práticos?',
      qMissing: 'A vaga pede JavaScript. Qual é a sua familiaridade com lógica de programação no front-end e como você estruturaria seu plano de estudo nos primeiros 30 dias?'
    },
    {
      id: 'typescript',
      name: 'TypeScript',
      category: 'dev',
      weight: 2.5,
      aliases: ['typescript', 'ts'],
      qMatched: 'Quais vantagens práticas você já percebeu ao usar tipagem estática com TypeScript em comparação ao JavaScript puro?',
      qMissing: 'A vaga cita TypeScript. Como você explica o papel da tipagem estática para reduzir bugs em aplicações web que crescem em equipe?'
    },
    {
      id: 'html',
      name: 'HTML5',
      category: 'dev',
      weight: 2.5,
      aliases: ['html', 'html5', 'html semantico', 'marcacao html'],
      qMatched: 'Por que o uso de HTML5 semântico é importante para acessibilidade (a11y) e SEO em páginas web?',
      qMissing: 'Como você estruturaria a semântica básica de uma página web (header, main, section, footer) pensando em acessibilidade?'
    },
    {
      id: 'css',
      name: 'CSS3',
      category: 'dev',
      weight: 2.5,
      aliases: ['css', 'css3', 'flexbox', 'css grid', 'grid layout', 'design responsivo', 'responsividade', 'media queries'],
      qMatched: 'Quando você escolhe Flexbox versus CSS Grid para construir layouts responsivos para mobile e desktop?',
      qMissing: 'Quais técnicas você usaria para garantir que uma interface funcione bem tanto em celulares quanto em telas grandes?'
    },
    {
      id: 'react',
      name: 'React',
      category: 'dev',
      weight: 3,
      aliases: ['react', 'reactjs', 'react.js', 'hooks', 'jsx'],
      qMatched: 'Em React, como você organiza o estado de componentes (useState, useEffect) e evita renderizações desnecessárias?',
      qMissing: 'A vaga menciona React. Mesmo sem experiência direta, como você entende o conceito de componentização em interfaces modernas?'
    },
    {
      id: 'nextjs',
      name: 'Next.js',
      category: 'dev',
      weight: 2.5,
      aliases: ['next.js', 'nextjs'],
      qMatched: 'Qual a diferença entre renderização no cliente (CSR) e no servidor (SSR) no Next.js e quando usar cada uma?',
      qMissing: 'Você já teve contato com frameworks full-stack baseados em React como Next.js? Como aprenderia a estrutura de rotas rapidamente?'
    },
    {
      id: 'vue',
      name: 'Vue.js',
      category: 'dev',
      weight: 2.5,
      aliases: ['vue', 'vuejs', 'vue.js', 'nuxt'],
      qMatched: 'Como funciona a reatividade e a comunicação entre componentes pai e filho no Vue.js?',
      qMissing: 'A vaga cita Vue.js. Se você já conhece HTML/CSS/JS, quais passos seguiria para entregar seu primeiro componente em Vue?'
    },
    {
      id: 'angular',
      name: 'Angular',
      category: 'dev',
      weight: 2.5,
      aliases: ['angular', 'angularjs', 'rxjs'],
      qMatched: 'Como você organiza serviços, injeção de dependência e módulos ou standalone components no Angular?',
      qMissing: 'Angular possui uma arquitetura bem opinativa com TypeScript. Como você aborda o aprendizado de frameworks estruturados?'
    },
    {
      id: 'nodejs',
      name: 'Node.js',
      category: 'dev',
      weight: 3,
      aliases: ['node.js', 'nodejs', 'node', 'npm'],
      qMatched: 'Como você estrutura rotas, tratamento de erros e variáveis de ambiente em uma aplicação back-end com Node.js?',
      qMissing: 'A vaga inclui Node.js no back-end. Como você entende o fluxo entre uma requisição do navegador e a resposta de um servidor?'
    },
    {
      id: 'express',
      name: 'Express.js',
      category: 'dev',
      weight: 2,
      aliases: ['express', 'express.js', 'expressjs'],
      qMatched: 'O que são middlewares no Express.js e em quais situações você já os utilizou (ex: autenticação, logs, validação)?',
      qMissing: 'Como você estruturaria endpoints básicos (GET, POST, PUT, DELETE) em um framework web como Express.js?'
    },
    {
      id: 'python',
      name: 'Python',
      category: 'dev',
      weight: 3,
      aliases: ['python', 'py', 'python3', 'python 3', 'flask', 'django', 'fastapi'],
      qMatched: 'Conte sobre um script, automação ou aplicação que você desenvolveu em Python. Como você estruturou os dados e tratou exceções?',
      qMissing: 'A vaga pede Python. Você já automatizou tarefas ou estudou lógica de programação em alguma linguagem que facilite a transição para Python?'
    },
    {
      id: 'java',
      name: 'Java',
      category: 'dev',
      weight: 3,
      aliases: ['java', 'spring', 'spring boot', 'jvm'],
      qMatched: 'Como você aplica os pilares da Programação Orientada a Objetos (encapsulamento, herança, polimorfismo) em Java?',
      qMissing: 'A vaga pede Java. Qual sua experiência com orientação a objetos e tipagem forte em projetos acadêmicos ou pessoais?'
    },
    {
      id: 'csharp',
      name: 'C# / .NET',
      category: 'dev',
      weight: 3,
      aliases: ['c#', 'csharp', '.net', 'dotnet', 'asp.net'],
      qMatched: 'Como você utiliza LINQ, orientação a objetos ou APIs Web no ecossistema C# / .NET?',
      qMissing: 'A vaga envolve C# / .NET. Qual é a sua base em linguagens orientadas a objetos para acelerar a adaptação?'
    },
    {
      id: 'php',
      name: 'PHP',
      category: 'dev',
      weight: 2.5,
      aliases: ['php', 'laravel', 'composer'],
      qMatched: 'Como você protege consultas a banco de dados e formulários contra SQL Injection e XSS em PHP?',
      qMissing: 'Qual seu nível de familiaridade com desenvolvimento server-side e integração com bancos relacionais como PHP + MySQL?'
    },
    {
      id: 'sql',
      name: 'SQL',
      category: 'dev',
      weight: 3,
      aliases: ['sql', 'consultas sql', 'queries sql', 'tsql', 't-sql', 'pl/sql', 'banco de dados relacional', 'bancos de dados relacionais', 'bancos relacionais'],
      qMatched: 'Explique a diferença prática entre INNER JOIN e LEFT JOIN, e quando você usaria GROUP BY com HAVING em uma consulta SQL.',
      qMissing: 'SQL é um requisito importante desta vaga. Como você explicaria o conceito de chave primária, chave estrangeira e relacionamento entre tabelas?'
    },
    {
      id: 'postgresql',
      name: 'PostgreSQL',
      category: 'dev',
      weight: 2.5,
      aliases: ['postgresql', 'postgres', 'psql'],
      qMatched: 'Quais cuidados você toma ao modelar tabelas, índices e consultas no PostgreSQL para manter boa performance?',
      qMissing: 'Você já trabalhou com algum SGBD relacional semelhante ao PostgreSQL em projetos da faculdade ou pessoais?'
    },
    {
      id: 'mysql',
      name: 'MySQL',
      category: 'dev',
      weight: 2.5,
      aliases: ['mysql', 'mariadb'],
      qMatched: 'Como você realiza modelagem normalizada e consultas agregadas no MySQL?',
      qMissing: 'Qual sua experiência prática com bancos relacionais (MySQL, SQLite ou Postgres) para armazenar e consultar dados?'
    },
    {
      id: 'mongodb',
      name: 'MongoDB / NoSQL',
      category: 'dev',
      weight: 2,
      aliases: ['mongodb', 'mongo', 'nosql', 'firebase', 'firestore'],
      qMatched: 'Em que cenário você escolheria um banco orientado a documentos (MongoDB/NoSQL) em vez de um banco relacional?',
      qMissing: 'Como você entende a diferença entre armazenar dados em tabelas relacionais versus documentos JSON (NoSQL)?'
    },
    {
      id: 'git',
      name: 'Git',
      category: 'dev',
      weight: 2.5,
      aliases: ['git', 'versionamento', 'controle de versao', 'controle de versoes'],
      qMatched: 'Descreva seu fluxo de trabalho com Git (branches, commits, merge/rebase) e como você resolve conflitos sem perder código.',
      qMissing: 'A vaga pede Git. Como você controla versões dos seus projetos hoje e quais comandos básicos de Git você conhece?'
    },
    {
      id: 'github',
      name: 'GitHub / GitLab',
      category: 'dev',
      weight: 2,
      aliases: ['github', 'gitlab', 'bitbucket', 'pull request', 'pull requests', 'code review'],
      qMatched: 'Como você utiliza Pull Requests, Issues ou GitHub Pages para organizar seus projetos e colaborar com outras pessoas?',
      qMissing: 'Você mantém seus projetos publicados em um repositório como GitHub? O que você incluiria em um bom README?'
    },
    {
      id: 'rest-api',
      name: 'APIs REST',
      category: 'dev',
      weight: 3,
      aliases: ['api rest', 'apis rest', 'restful', 'rest', 'consumo de apis', 'integracao de apis', 'integracao com apis', 'fetch', 'axios', 'json', 'http'],
      qMatched: 'Como você consome ou constrói APIs REST? Cite exemplos de métodos HTTP e códigos de status (200, 201, 400, 401, 404, 500) que você já tratou.',
      qMissing: 'A vaga exige trabalho com APIs REST. Como você explicaria o que é um endpoint, um payload JSON e o tratamento de erros HTTP?'
    },
    {
      id: 'graphql',
      name: 'GraphQL',
      category: 'dev',
      weight: 2,
      aliases: ['graphql', 'apollo'],
      qMatched: 'Qual problema o GraphQL resolve em relação a APIs REST tradicionais?',
      qMissing: 'Você conhece a diferença entre buscar dados por múltiplos endpoints REST versus consultas tipadas em GraphQL?'
    },
    {
      id: 'docker',
      name: 'Docker',
      category: 'dev',
      weight: 2.5,
      aliases: ['docker', 'containers', 'conteineres', 'docker-compose', 'dockerfile'],
      qMatched: 'Como o uso de Docker e containers ajuda a evitar o problema de "funciona na minha máquina"?',
      qMissing: 'A vaga cita Docker. Mesmo sem experiência prévia, como você entende o papel de containers no desenvolvimento e deploy?'
    },
    {
      id: 'tailwind',
      name: 'Tailwind CSS',
      category: 'dev',
      weight: 2,
      aliases: ['tailwind', 'tailwindcss', 'tailwind css'],
      qMatched: 'Quais benefícios e cuidados você observa ao estilizar interfaces com classes utilitárias do Tailwind CSS?',
      qMissing: 'Você já utilizou frameworks CSS utilitários ou baseados em componentes para acelerar a criação de interfaces?'
    },
    {
      id: 'bootstrap',
      name: 'Bootstrap',
      category: 'dev',
      weight: 1.5,
      aliases: ['bootstrap'],
      qMatched: 'Como você utiliza o sistema de grid e componentes do Bootstrap sem perder identidade visual própria?',
      qMissing: 'Como você costuma estruturar componentes visuais reutilizáveis (botões, cards, modais) em projetos front-end?'
    },
    {
      id: 'testing',
      name: 'Testes Automatizados',
      category: 'dev',
      weight: 2.5,
      aliases: ['testes automatizados', 'testes unitarios', 'teste unitario', 'jest', 'vitest', 'cypress', 'playwright', 'pytest', 'tdd', 'qa'],
      qMatched: 'Como você decide o que priorizar em testes automatizados (unitários ou de integração) para dar segurança a uma entrega?',
      qMissing: 'A vaga valoriza testes automatizados. Como você valida hoje se uma mudança no código não quebrou funcionalidades existentes?'
    },
    {
      id: 'clean-code',
      name: 'Clean Code / Boas Práticas',
      category: 'dev',
      weight: 2,
      aliases: ['clean code', 'codigo limpo', 'boas praticas', 'solid', 'arquitetura limpa', 'refatoracao'],
      qMatched: 'Dê um exemplo de refatoração que você fez para deixar um código mais legível, modular e fácil de manter.',
      qMissing: 'Quais critérios você usa para julgar se um código está claro e bem organizado para outro desenvolvedor manter?'
    },
    {
      id: 'agile',
      name: 'Metodologias Ágeis / Scrum',
      category: 'dev',
      weight: 2,
      aliases: ['metodologias ageis', 'metodologia agil', 'scrum', 'agil', 'agile', 'daily', 'sprint', 'sprints'],
      qMatched: 'Como você participa ou lidaria com ritos ágeis (Daily, Planning, Review) para dar visibilidade sobre bloqueios no seu trabalho?',
      qMissing: 'A vaga menciona metodologias ágeis (Scrum). Como você entende o objetivo de trabalhar em sprints curtas com entregas incrementais?'
    },

    // ==================== DADOS, BI & ANALYTICS (20) ====================
    {
      id: 'powerbi',
      name: 'Power BI',
      category: 'data',
      weight: 3,
      aliases: ['power bi', 'powerbi', 'pbi', 'power bi desktop'],
      qMatched: 'Conte sobre um dashboard que você construiu no Power BI: quais fontes de dados conectou, quais visuais escolheu e que decisão ele apoiou?',
      qMissing: 'Power BI é central nesta vaga. Você já montou relatórios ou painéis em alguma ferramenta (Excel, Looker, Qlik) e como estruturaria um dashboard executivo?'
    },
    {
      id: 'qlik',
      name: 'Qlik Sense / QlikView',
      category: 'data',
      weight: 3,
      aliases: ['qlik', 'qlik sense', 'qliksense', 'qlikview', 'qlik view'],
      qMatched: 'Como você trabalha com scripts de carga, modelagem associativa ou Set Analysis no Qlik Sense?',
      qMissing: 'A vaga cita Qlik Sense. Tendo base em BI/planilhas, como você abordaria a aprendizagem de uma nova ferramenta de visualização de dados?'
    },
    {
      id: 'tableau',
      name: 'Tableau',
      category: 'data',
      weight: 2.5,
      aliases: ['tableau', 'tableau desktop', 'tableau public'],
      qMatched: 'Como você organiza dimensões, medidas e filtros interativos no Tableau para facilitar a leitura pela área de negócios?',
      qMissing: 'Você já explorou ferramentas de visualização de dados semelhantes ao Tableau para transformar tabelas em gráficos acionáveis?'
    },
    {
      id: 'excel',
      name: 'Excel Avançado',
      category: 'data',
      weight: 3,
      aliases: ['excel', 'excel avancado', 'excel intermediario', 'procv', 'procx', 'tabela dinamica', 'tabelas dinamicas', 'macros', 'planilhas'],
      qMatched: 'Quais recursos avançados do Excel você mais usa no dia a dia (PROCX/PROCV, Tabelas Dinâmicas, fórmulas condicionais) para limpar e cruzar bases?',
      qMissing: 'Excel é essencial na rotina de dados. Quais funções ou recursos de planilhas você já domina e o que gostaria de aprofundar?'
    },
    {
      id: 'google-sheets',
      name: 'Google Sheets',
      category: 'data',
      weight: 2,
      aliases: ['google sheets', 'planilhas google', 'sheets', 'apps script'],
      qMatched: 'Como você utiliza fórmulas como QUERY, IMPORTRANGE ou automações no Google Sheets para relatórios compartilhados?',
      qMissing: 'Você tem prática com planilhas colaborativas na nuvem (Google Sheets) para consolidar informações de diferentes áreas?'
    },
    {
      id: 'dax',
      name: 'DAX',
      category: 'data',
      weight: 3,
      aliases: ['dax', 'medidas dax', 'funcoes dax', 'calculate'],
      qMatched: 'Qual a diferença entre coluna calculada e medida em DAX, e como a função CALCULATE altera o contexto de filtro?',
      qMissing: 'A vaga exige DAX. Como você explica a diferença entre criar um cálculo linha a linha versus uma agregação dinâmica por filtro?'
    },
    {
      id: 'power-query',
      name: 'Power Query (M)',
      category: 'data',
      weight: 2.5,
      aliases: ['power query', 'powerquery', 'linguagem m', 'tratamento de dados'],
      qMatched: 'Dê um exemplo de transformação ou limpeza de base bagunçada que você automatizou com Power Query.',
      qMissing: 'Como você costuma tratar dados duplicados, nulos ou com formatos inconsistentes antes de gerar um relatório?'
    },
    {
      id: 'etl',
      name: 'ETL / Pipelines de Dados',
      category: 'data',
      weight: 3,
      aliases: ['etl', 'elt', 'pipeline de dados', 'pipelines de dados', 'extracao e transformacao', 'integracao de dados'],
      qMatched: 'Explique um fluxo de ETL que você já montou ou estudou: como garantiu consistência entre extração, transformação e carga?',
      qMissing: 'A vaga envolve processos de ETL. Como você descreveria as três etapas (Extrair, Transformar e Carregar) na prática de um time de BI?'
    },
    {
      id: 'data-modeling',
      name: 'Modelagem de Dados',
      category: 'data',
      weight: 2.5,
      aliases: ['modelagem de dados', 'star schema', 'esquema estrela', 'fato e dimensao', 'tabela fato', 'tabelas fato', 'dimensoes', 'mer', 'der'],
      qMatched: 'Por que o modelo Star Schema (tabela fato e tabelas dimensão) é recomendado em projetos de BI?',
      qMissing: 'A vaga pede modelagem de dados. Como você diferenciaria uma tabela de eventos/vendas (fato) de uma tabela de cadastro de clientes (dimensão)?'
    },
    {
      id: 'pandas',
      name: 'Pandas',
      category: 'data',
      weight: 2.5,
      aliases: ['pandas', 'dataframe', 'dataframes'],
      qMatched: 'Como você usa Pandas para tratar valores ausentes, agrupar métricas (groupby) e cruzar tabelas (merge)?',
      qMissing: 'Você já usou Python/Pandas ou SQL para manipular grandes volumes de dados que travam em planilhas comuns?'
    },
    {
      id: 'numpy',
      name: 'NumPy',
      category: 'data',
      weight: 2,
      aliases: ['numpy'],
      qMatched: 'Em quais situações de análise numérica você combina NumPy com Pandas?',
      qMissing: 'Qual sua familiaridade com bibliotecas científicas de Python para manipulação numérica?'
    },
    {
      id: 'jupyter',
      name: 'Jupyter Notebook',
      category: 'data',
      weight: 1.5,
      aliases: ['jupyter', 'jupyter notebook', 'jupyterlab', 'jupyter lab', 'google colab', 'colab'],
      qMatched: 'Como você organiza uma análise exploratória em Jupyter Notebook ou Google Colab para que outro analista consiga reproduzi-la?',
      qMissing: 'Você já utilizou notebooks interativos (Jupyter ou Google Colab) para documentar análises de dados passo a passo?'
    },
    {
      id: 'statistics',
      name: 'Estatística Aplicada',
      category: 'data',
      weight: 2.5,
      aliases: ['estatistica', 'estatistica basica', 'estatistica aplicada', 'media e mediana', 'desvio padrao', 'correlacao', 'probabilidade'],
      qMatched: 'Quando a mediana é uma métrica mais confiável do que a média ao apresentar um indicador de negócio?',
      qMissing: 'Como você identificaria outliers (valores extremos) em uma base de vendas ou tempo de atendimento?'
    },
    {
      id: 'storytelling',
      name: 'Storytelling com Dados',
      category: 'data',
      weight: 2.5,
      aliases: ['storytelling', 'storytelling com dados', 'data storytelling', 'visualizacao de dados', 'data viz', 'dashboards', 'dashboard'],
      qMatched: 'Como você escolhe o tipo de gráfico certo e estrutura a narrativa de um dashboard para gestores que não são técnicos?',
      qMissing: 'A vaga valoriza storytelling com dados. Que erros comuns em gráficos podem confundir quem toma decisões?'
    },
    {
      id: 'kpis',
      name: 'KPIs & Métricas de Negócio',
      category: 'data',
      weight: 2.5,
      aliases: ['kpi', 'kpis', 'indicadores', 'indicadores de desempenho', 'metricas', 'okr', 'okrs'],
      qMatched: 'Cite um KPI que você já acompanhou ou construiu. Como você garantiu que a regra de cálculo refletisse a realidade do negócio?',
      qMissing: 'Como você definiria 3 indicadores principais para acompanhar a performance de uma operação de vendas ou atendimento?'
    },
    {
      id: 'looker',
      name: 'Looker Studio',
      category: 'data',
      weight: 2,
      aliases: ['looker', 'looker studio', 'data studio', 'google data studio'],
      qMatched: 'Como você conecta fontes de dados e gerencia performance de relatórios no Looker Studio?',
      qMissing: 'Você já criou painéis online compartilháveis como no Looker Studio ou Power BI Service?'
    },
    {
      id: 'bigquery',
      name: 'BigQuery / Cloud Data',
      category: 'data',
      weight: 2.5,
      aliases: ['bigquery', 'gcp', 'aws', 'azure', 'cloud', 'nuvem'],
      qMatched: 'Como você pensa em custo e performance ao rodar consultas SQL em ambientes de dados em nuvem como BigQuery?',
      qMissing: 'Qual sua noção sobre armazenar e consultar dados na nuvem versus bancos locais?'
    },
    {
      id: 'data-warehouse',
      name: 'Data Warehouse / BI',
      category: 'data',
      weight: 2,
      aliases: ['data warehouse', 'dw', 'data lake', 'business intelligence', 'bi'],
      qMatched: 'Qual o papel de um Data Warehouse dentro de uma arquitetura de Business Intelligence?',
      qMissing: 'Como você entende a diferença entre um banco operacional (do sistema de vendas) e um ambiente analítico de BI?'
    },
    {
      id: 'vba',
      name: 'VBA / Macros',
      category: 'data',
      weight: 2,
      aliases: ['vba', 'macro', 'macros excel'],
      qMatched: 'Que tipo de rotina repetitiva em planilhas você já automatizou com VBA ou macros?',
      qMissing: 'Se você recebesse uma planilha semanal com 15 passos manuais repetitivos, como abordaria a automação dela?'
    },
    {
      id: 'data-analysis',
      name: 'Análise de Dados',
      category: 'data',
      weight: 2.5,
      aliases: ['analise de dados', 'analises de dados', 'data analytics', 'analytics', 'relatorios gerenciais', 'relatorios'],
      qMatched: 'Descreva uma análise de dados que você fez do zero: qual era a pergunta de negócio e qual insight principal surgiu?',
      qMissing: 'Quando recebe uma base nova sem muita documentação, quais são os primeiros passos que você faz para entendê-la?'
    },

    // ==================== SUPORTE DE TI & INFRAESTRUTURA (20) ====================
    {
      id: 'suporte-n1-n2',
      name: 'Suporte N1/N2',
      category: 'support',
      weight: 3,
      aliases: ['suporte n1', 'suporte n2', 'n1/n2', 'n1', 'n2', 'nivel 1', 'nivel 2', 'suporte tecnico', 'suporte de ti', 'suporte ao usuario', 'field service', 'suporte presencial', 'suporte remoto'],
      qMatched: 'Qual é o critério que você usa para resolver um incidente no Nível 1 versus escalar com contexto completo para o Nível 2?',
      qMissing: 'A vaga pede atuação em Suporte N1/N2. Como você conduziria a triagem inicial quando um colaborador relata que "o sistema não abre"?'
    },
    {
      id: 'helpdesk',
      name: 'Help Desk / Service Desk',
      category: 'support',
      weight: 3,
      aliases: ['help desk', 'helpdesk', 'service desk', 'servicedesk', 'central de servicos', 'atendimento tecnico'],
      qMatched: 'Como você prioriza múltiplos chamados chegando ao mesmo tempo em um ambiente de Service Desk?',
      qMissing: 'Como você organizaria sua fila de atendimentos se 3 usuários reportassem problemas urgentes simultaneamente?'
    },
    {
      id: 'sla',
      name: 'SLA (Acordo de Nível de Serviço)',
      category: 'support',
      weight: 3,
      aliases: ['sla', 'slas', 'acordo de nivel de servico', 'tempo medio de atendimento', 'tma', 'tme', 'prazo de atendimento'],
      qMatched: 'Como você monitora e evita estouro de SLA em chamados mais complexos que dependem de terceiros ou de retorno do usuário?',
      qMissing: 'A vaga menciona cumprimento de SLA. O que significa SLA na rotina de suporte e por que a comunicação proativa com o usuário é essencial?'
    },
    {
      id: 'itil',
      name: 'ITIL',
      category: 'support',
      weight: 2.5,
      aliases: ['itil', 'itil v4', 'itil 4', 'gestao de incidentes', 'gerenciamento de incidentes', 'gestao de mudancas'],
      qMatched: 'Dentro das boas práticas ITIL, qual é a diferença entre Incidente, Problema e Requisição de Serviço?',
      qMissing: 'A vaga cita ITIL. Como você diferenciaria restaurar rapidamente o acesso de um usuário (incidente) versus investigar a causa raiz recorrente (problema)?'
    },
    {
      id: 'redes',
      name: 'Redes TCP/IP',
      category: 'support',
      weight: 3,
      aliases: ['redes', 'rede', 'tcp/ip', 'dns', 'dhcp', 'vpn', 'wi-fi', 'wifi', 'roteador', 'switch', 'ping', 'tracert', 'ipconfig', 'lan', 'wan'],
      qMatched: 'Se um usuário relata que está "sem internet", qual passo a passo de diagnóstico de rede você executa (cabo/Wi-Fi, IP/DHCP, gateway, DNS)?',
      qMissing: 'Redes TCP/IP é um requisito da vaga. Quais comandos ou verificações básicas você usaria para diagnosticar uma falha de conexão em um computador?'
    },
    {
      id: 'windows',
      name: 'Windows / Windows Server',
      category: 'support',
      weight: 2.5,
      aliases: ['windows', 'windows 10', 'windows 11', 'windows server', 'formatacao', 'powershell', 'cmd', 'prompt de comando'],
      qMatched: 'Quais ferramentas nativas do Windows (Visualizador de Eventos, Gerenciador de Tarefas, PowerShell/CMD) você usa para diagnosticar lentidão ou travamentos?',
      qMissing: 'Como você abordaria a solução de um computador Windows apresentando lentidão extrema logo após uma atualização?'
    },
    {
      id: 'active-directory',
      name: 'Active Directory (AD)',
      category: 'support',
      weight: 3,
      aliases: ['active directory', 'ad', 'gpo', 'gpos', 'dominio windows', 'gestao de acessos', 'controle de acessos', 'reset de senha', 'desbloqueio de conta'],
      qMatched: 'Quais rotinas você já executou ou estudou no Active Directory (criação de usuários, grupos de segurança, reset de senha, GPOs)?',
      qMissing: 'A vaga pede Active Directory. Como você entende o papel de um diretório centralizado para gerenciar contas, permissões e computadores em uma empresa?'
    },
    {
      id: 'linux',
      name: 'Linux',
      category: 'support',
      weight: 2.5,
      aliases: ['linux', 'ubuntu', 'debian', 'centos', 'bash', 'shell', 'shell script', 'terminal linux', 'ssh'],
      qMatched: 'Quais comandos Linux você costuma usar no terminal para navegar em diretórios, inspecionar logs, verificar permissões ou processos?',
      qMissing: 'A vaga inclui Linux. Qual seu nível de conforto com linha de comando e como você buscaria documentação para resolver um erro em servidor Linux?'
    },
    {
      id: 'hardware',
      name: 'Hardware & Manutenção',
      category: 'support',
      weight: 2.5,
      aliases: ['hardware', 'manutencao de computadores', 'manutencao preventiva', 'manutencao corretiva', 'montagem e manutencao', 'notebooks', 'desktops', 'ssd', 'memoria ram'],
      qMatched: 'Como você diagnostica se uma falha em um desktop ou notebook é de hardware (memória, SSD, fonte) ou de sistema operacional?',
      qMissing: 'Qual sua experiência prática com montagem, diagnóstico de componentes ou preparação de estações de trabalho?'
    },
    {
      id: 'office365',
      name: 'Microsoft 365 / Office 365',
      category: 'support',
      weight: 2.5,
      aliases: ['office 365', 'microsoft 365', 'm365', 'o365', 'outlook', 'sharepoint', 'onedrive', 'exchange'],
      qMatched: 'Quais problemas mais comuns você já resolveu no Microsoft 365 (Outlook, sincronização do OneDrive, permissões no SharePoint/Teams)?',
      qMissing: 'A vaga utiliza Microsoft 365. Como você ajudaria um colaborador que não está recebendo e-mails no Outlook?'
    },
    {
      id: 'google-workspace',
      name: 'Google Workspace',
      category: 'support',
      weight: 2,
      aliases: ['google workspace', 'gsuite', 'g suite', 'google admin', 'google drive'],
      qMatched: 'Como você apoia usuários com permissões de compartilhamento, contas e organização no Google Workspace?',
      qMissing: 'Você já administrou ou apoiou colegas com ferramentas colaborativas do Google Workspace?'
    },
    {
      id: 'ticketing',
      name: 'Gestão de Chamados (GLPI / Zendesk / Jira SM)',
      category: 'support',
      weight: 2.5,
      aliases: ['glpi', 'zendesk', 'freshdesk', 'movidesk', 'servicenow', 'jira service management', 'chamados', 'abertura de chamados', 'sistema de chamados', 'tickets', 'milvus', 'otrs'],
      qMatched: 'Quais informações são indispensáveis ao registrar ou encerrar um chamado em sistemas como GLPI/Zendesk para manter um bom histórico?',
      qMissing: 'Por que registrar cada atendimento em um sistema de chamados (como GLPI ou ServiceNow) é crucial mesmo quando o usuário pede ajuda pessoalmente?'
    },
    {
      id: 'remote-access',
      name: 'Acesso Remoto',
      category: 'support',
      weight: 2,
      aliases: ['acesso remoto', 'anydesk', 'teamviewer', 'rdp', 'rustdesk', 'vnc', 'suporte remoto'],
      qMatched: 'Quais boas práticas de segurança e etiqueta você segue durante uma sessão de acesso remoto no computador de um colaborador?',
      qMissing: 'Como você conduz um atendimento remoto quando o usuário tem pouca familiaridade com tecnologia?'
    },
    {
      id: 'backup',
      name: 'Backup & Recuperação',
      category: 'support',
      weight: 2,
      aliases: ['backup', 'backups', 'rotinas de backup', 'recuperacao de dados', 'restore'],
      qMatched: 'Por que testar a restauração (restore) é tão importante quanto agendar a rotina de backup?',
      qMissing: 'Que cuidados você tomaria antes de formatar a máquina de um colaborador para garantir que nenhum dado importante seja perdido?'
    },
    {
      id: 'security',
      name: 'Segurança da Informação / LGPD',
      category: 'support',
      weight: 2.5,
      aliases: ['seguranca da informacao', 'ciberseguranca', 'antivirus', 'firewall', 'phishing', 'lgpd', 'mfa', 'autenticacao de dois fatores'],
      qMatched: 'Como você orientaria um colaborador que suspeita ter clicado em um e-mail de phishing? Quais ações imediatas tomaria?',
      qMissing: 'Quais boas práticas básicas de Segurança da Informação e LGPD todo profissional de TI precisa seguir no suporte diário?'
    },
    {
      id: 'virtualization',
      name: 'Virtualização (VMware / Hyper-V)',
      category: 'support',
      weight: 2,
      aliases: ['virtualizacao', 'vmware', 'virtualbox', 'hyper-v', 'maquinas virtuais', 'vm', 'vms'],
      qMatched: 'Em quais cenários você já utilizou máquinas virtuais (VirtualBox, VMware ou Hyper-V) para testes ou ambiente corporativo?',
      qMissing: 'Como você entende o uso de máquinas virtuais para testar softwares ou isolar servidores?'
    },
    {
      id: 'printers',
      name: 'Impressoras & Periféricos',
      category: 'support',
      weight: 1.5,
      aliases: ['impressoras', 'impressora', 'perifericos', 'spooler', 'drivers'],
      qMatched: 'Qual seu checklist rápido para resolver uma impressora de rede que parou de imprimir para um setor inteiro?',
      qMissing: 'Como você diagnostica problemas de drivers ou periféricos em estações de trabalho?'
    },
    {
      id: 'inventory',
      name: 'Inventário de Ativos de TI',
      category: 'support',
      weight: 2,
      aliases: ['inventario', 'inventario de ti', 'ativos de ti', 'gestao de ativos', 'patrimonio', 'onboarding de equipamentos'],
      qMatched: 'Como você mantém atualizado o inventário de equipamentos, licenças e termos de responsabilidade no onboarding/offboarding?',
      qMissing: 'Por que o controle de inventário de ativos de TI evita custos desnecessários e gargalos no suporte?'
    },
    {
      id: 'tech-docs',
      name: 'Documentação Técnica / Base de Conhecimento',
      category: 'support',
      weight: 2,
      aliases: ['documentacao tecnica', 'documentacao', 'base de conhecimento', 'kb', 'manuais', 'pop', 'procedimentos operacionais'],
      qMatched: 'Conte como você escreve um procedimento ou artigo de base de conhecimento para que outros técnicos resolvam o problema mais rápido.',
      qMissing: 'Como documentar soluções recorrentes ajuda a reduzir o volume de chamados repetitivos de uma equipe?'
    },
    {
      id: 'cabling',
      name: 'Infraestrutura & Cabeamento',
      category: 'support',
      weight: 1.5,
      aliases: ['cabeamento', 'cabeamento estruturado', 'infraestrutura', 'infraestrutura de ti', 'rack', 'patch panel'],
      qMatched: 'Que cuidados físicos e de identificação você considera importantes em racks e cabeamento estruturado?',
      qMissing: 'Qual sua familiaridade com componentes básicos de infraestrutura local (switches, roteadores, pontos de rede)?'
    },

    // ==================== FERRAMENTAS & GESTÃO (11) ====================
    {
      id: 'jira',
      name: 'Jira',
      category: 'tools',
      weight: 2,
      aliases: ['jira'],
      qMatched: 'Como você organiza tarefas, subtarefas e status no Jira para manter o time alinhado sobre o progresso?',
      qMissing: 'Você já utilizou ferramentas de gestão de tarefas e backlog (como Jira, Trello ou Notion) em projetos?'
    },
    {
      id: 'trello',
      name: 'Trello',
      category: 'tools',
      weight: 1.5,
      aliases: ['trello'],
      qMatched: 'Como você estrutura quadros e prazos no Trello para acompanhar entregas em grupo?',
      qMissing: 'Quais ferramentas visuais você utiliza para organizar suas entregas semanais e prazos?'
    },
    {
      id: 'kanban',
      name: 'Kanban',
      category: 'tools',
      weight: 1.5,
      aliases: ['kanban', 'quadro kanban'],
      qMatched: 'Como o uso de colunas Kanban (A Fazer, Em Progresso, Em Revisão, Concluído) ajuda a identificar gargalos?',
      qMissing: 'Como você costuma visualizar e priorizar suas tarefas quando tem várias entregas paralelas?'
    },
    {
      id: 'notion',
      name: 'Notion',
      category: 'tools',
      weight: 1.5,
      aliases: ['notion', 'confluence'],
      qMatched: 'Como você usa Notion ou Confluence para centralizar documentação e notas técnicas?',
      qMissing: 'Como você costuma registrar aprendizados e procedimentos para consultar depois?'
    },
    {
      id: 'figma',
      name: 'Figma / UI Design',
      category: 'tools',
      weight: 2,
      aliases: ['figma', 'ui/ux', 'ux/ui', 'prototipagem', 'wireframe', 'wireframes'],
      qMatched: 'Como você extrai espaçamentos, cores e estados de componentes de um protótipo no Figma para o código?',
      qMissing: 'Como você garante fidelidade visual ao implementar uma tela a partir de um layout pronto?'
    },
    {
      id: 'vscode',
      name: 'VS Code',
      category: 'tools',
      weight: 1.5,
      aliases: ['vs code', 'vscode', 'visual studio code'],
      qMatched: 'Quais extensões, atalhos ou recursos de debug do VS Code aumentam sua produtividade no desenvolvimento?',
      qMissing: 'Qual editor ou IDE você utiliza no dia a dia e como faz debug dos seus códigos?'
    },
    {
      id: 'postman',
      name: 'Postman / Insomnia',
      category: 'tools',
      weight: 2,
      aliases: ['postman', 'insomnia', 'swagger', 'openapi'],
      qMatched: 'Como você utiliza Postman ou Insomnia para testar endpoints, cabeçalhos de autenticação e payloads JSON?',
      qMissing: 'Como você testaria uma API externa antes de integrá-la à sua aplicação?'
    },
    {
      id: 'teams-slack',
      name: 'Microsoft Teams / Slack',
      category: 'tools',
      weight: 1.5,
      aliases: ['microsoft teams', 'teams', 'slack'],
      qMatched: 'Como você mantém comunicação assíncrona clara em ferramentas corporativas como Teams ou Slack?',
      qMissing: 'Como você organiza sua comunicação com colegas em trabalho híbrido ou remoto?'
    },
    {
      id: 'pacote-office',
      name: 'Pacote Office',
      category: 'tools',
      weight: 1.5,
      aliases: ['pacote office', 'microsoft office', 'word', 'powerpoint'],
      qMatched: 'Como você utiliza o Pacote Office para criar relatórios técnicos ou apresentações objetivas?',
      qMissing: 'Qual sua experiência com documentação e apresentações executivas no Pacote Office?'
    },
    {
      id: 'automation',
      name: 'Automação de Processos',
      category: 'tools',
      weight: 2.5,
      aliases: ['automacao', 'automacoes', 'automacao de processos', 'power automate', 'n8n', 'zapier', 'scripts'],
      qMatched: 'Dê um exemplo de tarefa manual que você automatizou (com script, Power Automate ou planilhas) e quanto tempo isso economizou.',
      qMissing: 'Como você identifica se uma rotina repetitiva vale a pena ser automatizada?'
    },
    {
      id: 'english',
      name: 'Inglês Técnico',
      category: 'tools',
      weight: 2,
      aliases: ['ingles', 'ingles tecnico', 'ingles intermediario', 'ingles avancado', 'ingles fluente', 'leitura tecnica em ingles'],
      qMatched: 'Como você utiliza o inglês no dia a dia para ler documentações técnicas, erros de console ou fóruns como Stack Overflow?',
      qMissing: 'A vaga menciona inglês. Qual é o seu nível atual de leitura de documentação técnica em inglês?'
    },

    // ==================== SOFT SKILLS & COMPETÊNCIAS (17) ====================
    {
      id: 'comunicacao',
      name: 'Comunicação Clara',
      category: 'soft',
      weight: 2,
      aliases: ['comunicacao', 'boa comunicacao', 'comunicacao clara', 'comunicacao assertiva', 'comunicacao interpessoal', 'oratoria'],
      qMatched: 'Conte uma situação em que você precisou explicar um problema técnico complexo para alguém de outra área sem usar jargões.',
      qMissing: 'Como você adapta sua comunicação ao conversar com um colega técnico versus um usuário final ou gestor de negócios?'
    },
    {
      id: 'trabalho-equipe',
      name: 'Trabalho em Equipe',
      category: 'soft',
      weight: 2,
      aliases: ['trabalho em equipe', 'colaboracao', 'equipe multidisciplinar', 'espirito de equipe', 'colaborativo'],
      qMatched: 'Fale sobre um projeto em grupo (faculdade ou trabalho) em que houve opiniões diferentes. Como vocês chegaram a um consenso?',
      qMissing: 'Conte um exemplo de colaboração em equipe que gerou um resultado melhor do que trabalhar sozinho.'
    },
    {
      id: 'resolucao-problemas',
      name: 'Resolução de Problemas',
      category: 'soft',
      weight: 2,
      aliases: ['resolucao de problemas', 'solucao de problemas', 'troubleshooting', 'diagnostico', 'raciocinio logico', 'logica de programacao'],
      qMatched: 'Descreva um problema técnico difícil que você enfrentou recentemente: como você investigou a causa raiz passo a passo até resolver?',
      qMissing: 'Quando você se depara com um erro que nunca viu antes, qual é o seu método para investigar e encontrar a solução?'
    },
    {
      id: 'proatividade',
      name: 'Proatividade',
      category: 'soft',
      weight: 1.5,
      aliases: ['proatividade', 'proativo', 'proativa', 'iniciativa', 'senso de dono', 'ownership'],
      qMatched: 'Conte uma situação em que você identificou uma melhoria ou risco antes de alguém pedir e agiu para resolver.',
      qMissing: 'Como você demonstra proatividade em um ambiente de estágio sem ultrapassar os processos definidos pelo time?'
    },
    {
      id: 'organizacao',
      name: 'Organização',
      category: 'soft',
      weight: 1.5,
      aliases: ['organizacao', 'organizado', 'organizada', 'planejamento', 'priorizacao'],
      qMatched: 'Como você organiza suas entregas entre faculdade, estudos e demandas de trabalho para cumprir todos os prazos?',
      qMissing: 'Qual método você usa para não deixar tarefas pequenas ou acompanhamentos caírem no esquecimento?'
    },
    {
      id: 'pensamento-analitico',
      name: 'Pensamento Analítico',
      category: 'soft',
      weight: 2,
      aliases: ['pensamento analitico', 'perfil analitico', 'visao analitica', 'capacidade analitica', 'analitico'],
      qMatched: 'Conte um caso em que analisar dados ou evidências fez você mudar sua hipótese inicial sobre um problema.',
      qMissing: 'Como você estrutura sua análise quando recebe uma demanda aberta com várias informações soltas?'
    },
    {
      id: 'aprendizado-rapido',
      name: 'Aprendizado Contínuo',
      category: 'soft',
      weight: 1.5,
      aliases: ['aprendizado rapido', 'aprendizado continuo', 'vontade de aprender', 'facilidade de aprendizado', 'autodidata', 'curiosidade'],
      qMatched: 'Qual tecnologia ou habilidade você aprendeu recentemente por conta própria e como aplicou esse conhecimento na prática?',
      qMissing: 'Como você costuma estruturar seus estudos quando precisa dominar uma ferramenta nova em poucos dias?'
    },
    {
      id: 'atendimento-cliente',
      name: 'Atendimento ao Cliente / Empatia',
      category: 'soft',
      weight: 2,
      aliases: ['atendimento ao cliente', 'atendimento ao usuario', 'foco no cliente', 'empatia', 'paciencia', 'relacionamento interpessoal', 'customer experience'],
      qMatched: 'Relate uma situação em que lidou com uma pessoa impaciente ou frustrada com um problema. Como você conduziu a conversa?',
      qMissing: 'Como você mantém calma e empatia quando um usuário está pressionado por um prazo e o sistema dele parou de funcionar?'
    },
    {
      id: 'gestao-tempo',
      name: 'Gestão do Tempo',
      category: 'soft',
      weight: 1.5,
      aliases: ['gestao do tempo', 'cumprimento de prazos', 'prazos', 'pontualidade'],
      qMatched: 'Quando percebe que uma tarefa vai demorar mais do que o estimado, em que momento e como você comunica isso ao seu gestor?',
      qMissing: 'Como você lida com interrupções urgentes durante uma tarefa que exige concentração?'
    },
    {
      id: 'adaptabilidade',
      name: 'Adaptabilidade',
      category: 'soft',
      weight: 1.5,
      aliases: ['adaptabilidade', 'flexibilidade', 'resiliencia', 'ambiente dinamico'],
      qMatched: 'Conte sobre uma mudança inesperada de prioridade ou ferramenta em um projeto e como você se adaptou.',
      qMissing: 'Como você reage quando os requisitos de uma tarefa mudam no meio da execução?'
    },
    {
      id: 'atencao-detalhes',
      name: 'Atenção aos Detalhes',
      category: 'soft',
      weight: 1.5,
      aliases: ['atencao aos detalhes', 'detalhista', 'qualidade', 'precisao', 'revisao'],
      qMatched: 'Como você revisa seu próprio trabalho (código, relatório ou chamado) antes de entregá-lo para evitar retrabalho?',
      qMissing: 'Que tipo de checklist pessoal você usa para garantir qualidade antes de concluir uma entrega?'
    },
    {
      id: 'autonomia',
      name: 'Autonomia & Responsabilidade',
      category: 'soft',
      weight: 1.5,
      aliases: ['autonomia', 'responsabilidade', 'comprometimento', 'etica'],
      qMatched: 'Como você equilibra tentar resolver um bloqueio com autonomia versus pedir ajuda ao time na hora certa?',
      qMissing: 'Qual é o seu limite de tempo investigando um erro sozinho antes de acionar um colega mais experiente?'
    },
    {
      id: 'pensamento-critico',
      name: 'Pensamento Crítico',
      category: 'soft',
      weight: 1.5,
      aliases: ['pensamento critico', 'senso critico', 'visao de negocio'],
      qMatched: 'Você já questionou uma premissa ou processo que parecia ineficiente e propôs uma alternativa mais simples?',
      qMissing: 'Como você avalia se uma solução técnica realmente resolve a dor da área de negócio?'
    },
    {
      id: 'lideranca',
      name: 'Liderança / Influência',
      category: 'soft',
      weight: 1.5,
      aliases: ['lideranca', 'coordenacao', 'mentoria', 'facilitacao'],
      qMatched: 'Você já assumiu a organização de um trabalho acadêmico ou projeto voluntário? Como dividiu as entregas?',
      qMissing: 'Como você ajuda a destravar um grupo quando ninguém tomou a frente de uma tarefa?'
    },
    {
      id: 'criatividade',
      name: 'Criatividade & Inovação',
      category: 'soft',
      weight: 1.5,
      aliases: ['criatividade', 'inovacao', 'solucoes criativas'],
      qMatched: 'Cite uma ideia criativa que você aplicou em um projeto pessoal ou acadêmico para resolver um limite técnico.',
      qMissing: 'Como você busca referências e novas ideias para melhorar processos existentes?'
    },
    {
      id: 'inteligencia-emocional',
      name: 'Inteligência Emocional',
      category: 'soft',
      weight: 1.5,
      aliases: ['inteligencia emocional', 'equilibrio emocional', 'gestao de conflitos', 'feedback'],
      qMatched: 'Conte sobre um feedback construtivo difícil que você recebeu e o que mudou na sua prática depois dele.',
      qMissing: 'Como você costuma receber e aplicar feedbacks técnicos durante revisões de trabalho?'
    },
    {
      id: 'curiosidade-tecnologica',
      name: 'IA Generativa & Inovação',
      category: 'tools',
      weight: 2,
      aliases: ['ia generativa', 'inteligencia artificial', 'gemini', 'chatgpt', 'copilot', 'prompt engineering', 'llm', 'llms'],
      qMatched: 'Como você usa ferramentas de IA generativa para acelerar estudos ou código garantindo que realmente entende e valida o resultado?',
      qMissing: 'Como você vê o uso responsável de ferramentas de IA no dia a dia de trabalho sem comprometer privacidade ou qualidade?'
    }
  ];

  const STOPWORDS_PT = new Set([
    'a', 'o', 'os', 'as', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas',
    'para', 'por', 'com', 'sem', 'sob', 'sobre', 'entre', 'ate', 'apos', 'desde', 'que',
    'e', 'ou', 'mas', 'se', 'como', 'mais', 'menos', 'muito', 'muita', 'muitos', 'muitas',
    'um', 'uma', 'uns', 'umas', 'ao', 'aos', 'pela', 'pelo', 'pelas', 'pelos', 'seu', 'sua',
    'seus', 'suas', 'meu', 'minha', 'meus', 'minhas', 'nosso', 'nossa', 'este', 'esta',
    'esse', 'essa', 'isso', 'isto', 'aquele', 'aquela', 'voce', 'voces', 'ele', 'ela',
    'eles', 'elas', 'ser', 'estar', 'ter', 'haver', 'fazer', 'ir', 'vir', 'poder', 'dever',
    'foi', 'sao', 'sera', 'como', 'tambem', 'ja', 'ainda', 'bem', 'mal', 'nao', 'sim',
    'todo', 'toda', 'todos', 'todas', 'outro', 'outra', 'outros', 'outras', 'cada',
    'qual', 'quais', 'quando', 'onde', 'quem', 'porque', 'pois', 'assim', 'entao',
    'vaga', 'estagio', 'estagiario', 'empresa', 'curriculo', 'candidato', 'requisitos',
    'diferenciais', 'atividades', 'beneficios', 'bolsa', 'auxilio', 'horario', 'modelo',
    'hibrido', 'presencial', 'remoto', 'busca', 'buscamos', 'procuramos', 'oportunidade',
    'atuar', 'auxiliar', 'apoiar', 'desenvolver', 'participar', 'conhecimento', 'conhecimentos',
    'experiencia', 'curso', 'cursando', 'ensino', 'superior', 'area', 'areas', 'dia', 'tempo',
    'trabalho', 'equipe', 'time', 'processos', 'projetos', 'projeto', 'perfil', 'formacao',
    'sistemas', 'tecnologia', 'informacao', 'computacao', 'engenharia', 'semestre', 'ano', 'anos',
    'basico', 'intermediario', 'avancado', 'desejavel', 'obrigatorio', 'diferencial', 'vale'
  ]);

  function normalizeText(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Pré-compila os padrões regex para cada skill (performance instantânea)
  const COMPILED_SKILLS = SKILLS_DICTIONARY.map(function (skill) {
    const patterns = skill.aliases.map(function (alias) {
      const normalizedAlias = normalizeText(alias).trim();
      const escaped = escapeRegex(normalizedAlias);
      return new RegExp('(?:^|[^a-z0-9_#+.])(' + escaped + ')(?=$|[^a-z0-9_#+])', 'i');
    });
    return Object.assign({}, skill, { _patterns: patterns });
  });

  function extractSkills(rawText) {
    const normalized = normalizeText(rawText);
    const found = [];
    for (let i = 0; i < COMPILED_SKILLS.length; i++) {
      const skill = COMPILED_SKILLS[i];
      for (let j = 0; j < skill._patterns.length; j++) {
        const match = normalized.match(skill._patterns[j]);
        if (match) {
          found.push({
            id: skill.id,
            name: skill.name,
            category: skill.category,
            weight: skill.weight,
            matchedAlias: match[1],
            qMatched: skill.qMatched,
            qMissing: skill.qMissing
          });
          break;
        }
      }
    }
    return found;
  }

  function tokenizeKeywords(rawText) {
    const normalized = normalizeText(rawText);
    const tokens = normalized.match(/[a-z0-9#+]{3,}/g) || [];
    const counts = {};
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (!STOPWORDS_PT.has(token) && !/^\d+$/.test(token)) {
        counts[token] = (counts[token] || 0) + 1;
      }
    }
    return counts;
  }

  function computeKeywordOverlap(jobText, resumeText) {
    const jobTokens = tokenizeKeywords(jobText);
    const resumeTokens = tokenizeKeywords(resumeText);
    const jobKeys = Object.keys(jobTokens);
    if (jobKeys.length === 0) {
      return { score: 0, matchedTerms: [], totalTerms: 0 };
    }
    // Prioriza os termos mais frequentes da vaga (até 40 termos)
    const topJobKeys = jobKeys
      .sort(function (a, b) { return jobTokens[b] - jobTokens[a]; })
      .slice(0, 40);

    const matchedTerms = [];
    for (let i = 0; i < topJobKeys.length; i++) {
      if (resumeTokens[topJobKeys[i]]) {
        matchedTerms.push(topJobKeys[i]);
      }
    }
    const ratio = matchedTerms.length / topJobKeys.length;
    return {
      score: Math.round(Math.min(100, ratio * 125)),
      matchedTerms: matchedTerms,
      totalTerms: topJobKeys.length
    };
  }

  function auditResumeATS(resumeText) {
    const raw = String(resumeText || '');
    const normalized = normalizeText(raw);
    const words = (raw.trim().match(/\S+/g) || []).length;

    const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(raw);
    const hasPhone = /(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9?\d{4}[-.\s]?\d{4})/.test(raw);
    const hasLinks = /(linkedin\.com|github\.com|gitlab\.com|portfolio|portifolio|https?:\/\/)/i.test(normalized);
    const hasEducation = /(formacao|graduacao|bacharelado|tecnologo|cursando|universidade|faculdade|instituto|ensino superior|ads|ciencia da computacao|sistemas de informacao|engenharia de software|previsao de formatura)/i.test(normalized);
    const hasProjectsOrExp = /(projetos|projeto|portfolio|experiencia|experiencias|estagio|atuacao|voluntario|freelance|desenvolvi|criei|implementei|construi)/i.test(normalized);
    const hasMetrics = /(\d+\s*%|\b\d+\+?\s*(projetos|dashboards|chamados|usuarios|clientes|horas|dias|minutos|relatorios|tabelas|apis|telas|alunos|pessoas|maquinas|endpoints)|r\$\s*\d+|reduz\w*\s+(em\s+)?\d+|aument\w*\s+(em\s+)?\d+|sla\s*(de\s*)?\d+)/i.test(normalized);
    const hasActionVerbs = /(desenvolvi|implementei|criei|automatizei|otimizei|reduzi|construi|estruturei|gerenciei|solucionei|configurei|analisei|elaborei|realizei|integrei)/i.test(normalized);
    const hasBulletStructure = /(^|\n)\s*([-•*▪▸]|\d+\.)\s+/m.test(raw);

    let score = 0;
    if (hasEmail) score += 15;
    if (hasPhone) score += 10;
    if (hasLinks) score += 15;
    if (hasEducation) score += 15;
    if (hasProjectsOrExp) score += 15;
    if (hasMetrics) score += 15;
    if (hasActionVerbs) score += 8;
    if (words >= 80 && words <= 950) score += 7;
    else if (words >= 45) score += 3;

    return {
      score: Math.min(100, score),
      wordCount: words,
      checks: {
        hasEmail: hasEmail,
        hasPhone: hasPhone,
        hasLinks: hasLinks,
        hasEducation: hasEducation,
        hasProjectsOrExp: hasProjectsOrExp,
        hasMetrics: hasMetrics,
        hasActionVerbs: hasActionVerbs,
        hasBulletStructure: hasBulletStructure
      }
    };
  }

  function buildRecommendations(matched, missing, atsAudit, jobSkillsCount) {
    const recs = [];

    if (missing.length > 0) {
      const highPriority = missing.filter(function (s) { return s.weight >= 2.5; }).slice(0, 5);
      const targetList = (highPriority.length > 0 ? highPriority : missing.slice(0, 4))
        .map(function (s) { return s.name; })
        .join(', ');
      recs.push({
        severity: missing.length >= 4 ? 'critical' : 'warning',
        title: 'Incorpore palavras-chave estratégicas da vaga',
        description: 'Sistemas ATS filtram currículos pelos termos exatos da descrição. Se você já possui base prática ou acadêmica em ' + targetList + ', inclua esses termos explicitamente na seção de Habilidades e descreva onde aplicou cada um.'
      });
    } else if (jobSkillsCount > 0) {
      recs.push({
        severity: 'success',
        title: 'Excelente cobertura de palavras-chave técnicas',
        description: 'Seu currículo contempla todas as principais competências mapeadas na descrição da vaga — ótimo sinal para passar na triagem automática (ATS).'
      });
    }

    if (!atsAudit.checks.hasMetrics) {
      recs.push({
        severity: 'warning',
        title: 'Quantifique seus resultados com números e métricas',
        description: 'Recrutadores priorizam impacto mensurável. Troque frases genéricas por resultados concretos, como "Automatizei relatórios reduzindo em 40% o tempo semanal", "Desenvolvi 3 projetos web responsivos" ou "Atendi 25+ chamados/dia com 95% de SLA".'
      });
    }

    if (!atsAudit.checks.hasLinks) {
      recs.push({
        severity: 'warning',
        title: 'Adicione links clicáveis de LinkedIn, GitHub ou Portfólio',
        description: 'Não encontramos links de portfólio ou LinkedIn no currículo. Em vagas de tecnologia e dados, incluir um GitHub organizado ou painel público aumenta muito a taxa de convite para entrevista.'
      });
    }

    if (!atsAudit.checks.hasEmail || !atsAudit.checks.hasPhone) {
      const missingContact = [];
      if (!atsAudit.checks.hasEmail) missingContact.push('e-mail profissional');
      if (!atsAudit.checks.hasPhone) missingContact.push('telefone/WhatsApp com DDD');
      recs.push({
        severity: 'critical',
        title: 'Complete os dados de contato no cabeçalho',
        description: 'Faltou detectar ' + missingContact.join(' e ') + '. Mantenha essas informações em texto simples no topo (evite colocá-las dentro de imagens ou caixas de texto complexas).'
      });
    }

    if (!atsAudit.checks.hasProjectsOrExp) {
      recs.push({
        severity: 'critical',
        title: 'Crie uma seção dedicada a Projetos Práticos ou Experiências',
        description: 'Mesmo para o primeiro estágio, inclua 2 a 3 projetos acadêmicos ou pessoais explicando: problema resolvido, tecnologias usadas e link do código ou demonstração.'
      });
    }

    if (!atsAudit.checks.hasEducation) {
      recs.push({
        severity: 'tip',
        title: 'Destaque Formação Acadêmica e previsão de formatura',
        description: 'Para vagas de estágio no Brasil, informar claramente o curso, instituição, semestre atual e mês/ano previsto de formatura é um critério obrigatório de triagem.'
      });
    }

    if (atsAudit.wordCount < 90) {
      recs.push({
        severity: 'warning',
        title: 'Currículo muito curto (' + atsAudit.wordCount + ' palavras)',
        description: 'Um texto excessivamente resumido perde relevância nos filtros ATS. Detalhe suas entregas, projetos e ferramentas utilizadas em tópicos objetivos (ideal entre 200 e 550 palavras para 1 página).'
      });
    } else if (atsAudit.wordCount > 900) {
      recs.push({
        severity: 'tip',
        title: 'Considere sintetizar o currículo (' + atsAudit.wordCount + ' palavras)',
        description: 'Para perfis de estágio e júnior, recrutadores preferem currículos objetivos de 1 página focados nas experiências mais relevantes para a vaga.'
      });
    }

    if (!atsAudit.checks.hasActionVerbs && atsAudit.wordCount >= 50) {
      recs.push({
        severity: 'tip',
        title: 'Inicie seus tópicos com verbos de ação',
        description: 'Use verbos fortes no início de cada bullet (ex: "Desenvolvi", "Automatizei", "Estruturei", "Diagnostiquei", "Otimizei") para evidenciar protagonismo.'
      });
    }

    return recs.slice(0, 6);
  }

  function generateInterviewQuestions(matched, missing, extra, primaryCategory) {
    const questions = [];
    const usedIds = new Set();

    const matchedTech = matched.filter(function (s) { return s.category !== 'soft'; });
    const missingTech = missing.filter(function (s) { return s.category !== 'soft'; });
    const matchedSoft = matched.filter(function (s) { return s.category === 'soft'; });
    const missingSoft = missing.filter(function (s) { return s.category === 'soft'; });

    function pushQuestion(skill, type, text, tip) {
      if (usedIds.has(skill.id)) return false;
      usedIds.add(skill.id);
      questions.push({
        type: type,
        skillName: skill.name,
        category: skill.category,
        question: text,
        tip: tip
      });
      return true;
    }

    // 1 & 2: Até 2 perguntas técnicas de aprofundamento sobre skills compatíveis
    for (let i = 0; i < matchedTech.length && questions.length < 2; i++) {
      const s = matchedTech[i];
      pushQuestion(
        s,
        'Técnica (Validação)',
        s.qMatched,
        'Cite um exemplo concreto de projeto ou tarefa em que aplicou ' + s.name + ', explicando o contexto, sua decisão técnica e o resultado final.'
      );
    }

    // 3 & 4: Até 2 perguntas sobre lacunas prioritárias (gap / cenário prático)
    for (let i = 0; i < missingTech.length && questions.length < 4; i++) {
      const s = missingTech[i];
      pushQuestion(
        s,
        'Lacuna / Cenário Prático',
        s.qMissing,
        'Seja transparente sobre seu nível atual em ' + s.name + ', conecte com tecnologias parecidas que você já domina e mostre como aprenderia rapidamente.'
      );
    }

    // Se ainda faltarem perguntas técnicas (ex: 100% match ou poucos gaps), completa com mais matchedTech ou extra
    const fallbackPool = matchedTech.concat(extra.filter(function (s) { return s.category !== 'soft'; }));
    for (let i = 0; i < fallbackPool.length && questions.length < 4; i++) {
      const s = fallbackPool[i];
      pushQuestion(
        s,
        'Técnica (Aprofundamento)',
        s.qMatched,
        'Destaque os desafios enfrentados e como você validou a qualidade da sua entrega usando ' + s.name + '.'
      );
    }

    // 5: Pergunta comportamental (STAR) baseada em soft skill da vaga ou domínio principal
    const softCandidate = matchedSoft[0] || missingSoft[0];
    if (softCandidate && questions.length < 5) {
      pushQuestion(
        softCandidate,
        'Comportamental (STAR)',
        softCandidate.qMatched,
        'Estruture sua resposta no método STAR: Situação (contexto), Tarefa (objetivo), Ação (o que você fez) e Resultado (impacto alcançado).'
      );
    }

    // Fallback final garantindo sempre exatamente 5 perguntas relevantes
    const genericFallbacks = [
      {
        id: '_fallback_star_1',
        name: 'Resolução de Problemas',
        category: 'soft',
        type: 'Comportamental (STAR)',
        question: 'Conte sobre um projeto acadêmico ou pessoal que não saiu como planejado na primeira tentativa. Como você diagnosticou o problema e entregou a solução?',
        tip: 'Use o método STAR focando nas ações práticas que você tomou e no aprendizado que levou para os projetos seguintes.'
      },
      {
        id: '_fallback_domain_2',
        name: CATEGORY_META[primaryCategory] ? CATEGORY_META[primaryCategory].short : 'Tecnologia',
        category: primaryCategory || 'dev',
        type: 'Técnica (Cenário)',
        question: 'Se você entrasse hoje nesta vaga, qual seria sua prioridade na primeira semana para entender o ambiente, as ferramentas e gerar valor rápido para o time?',
        tip: 'Mostre curiosidade estruturada: ouvir o time, mapear processos/documentação existente, entender métricas da área e fazer entregas incrementais.'
      },
      {
        id: '_fallback_star_3',
        name: 'Aprendizado Contínuo',
        category: 'soft',
        type: 'Comportamental (STAR)',
        question: 'Qual foi o conceito ou ferramenta técnica mais desafiadora que você aprendeu recentemente e qual método de estudo funcionou melhor para você?',
        tip: 'Recrutadores de estágio avaliam muito a velocidade de aprendizado. Cite um exemplo prático de estudo convertido em projeto real.'
      },
      {
        id: '_fallback_star_4',
        name: 'Comunicação Clara',
        category: 'soft',
        type: 'Comportamental (STAR)',
        question: 'Como você comunica para sua liderança quando identifica um impedimento técnico que pode afetar o prazo de uma entrega?',
        tip: 'Demonstre maturidade: avise cedo, leve o diagnóstico do problema e já proponha pelo menos uma alternativa de solução.'
      },
      {
        id: '_fallback_star_5',
        name: 'Fit com a Vaga',
        category: 'soft',
        type: 'Motivacional',
        question: 'O que mais chamou sua atenção nos desafios desta vaga e como ela se conecta com os projetos que você vem construindo?',
        tip: 'Conecte 2 requisitos reais da vaga com experiências ou projetos do seu currículo para mostrar preparo genuíno.'
      }
    ];

    for (let i = 0; i < genericFallbacks.length && questions.length < 5; i++) {
      const fb = genericFallbacks[i];
      if (!usedIds.has(fb.id)) {
        usedIds.add(fb.id);
        questions.push({
          type: fb.type,
          skillName: fb.name,
          category: fb.category,
          question: fb.question,
          tip: fb.tip
        });
      }
    }

    return questions.slice(0, 5);
  }

  function classifyScore(score) {
    if (score >= 80) {
      return {
        level: 'high',
        label: 'Alta Aderência',
        colorToken: 'emerald',
        summaryPrefix: 'Seu currículo está muito bem alinhado aos requisitos da vaga e tem forte potencial para avançar na triagem ATS.'
      };
    }
    if (score >= 60) {
      return {
        level: 'good',
        label: 'Boa Aderência',
        colorToken: 'cyan',
        summaryPrefix: 'Você já atende à maioria das competências buscadas. Pequenos ajustes estratégicos de palavras-chave e métricas podem elevar ainda mais sua competitividade.'
      };
    }
    if (score >= 40) {
      return {
        level: 'moderate',
        label: 'Aderência Moderada',
        colorToken: 'amber',
        summaryPrefix: 'Há uma base relevante em comum, mas faltam competências-chave citadas na vaga. Vale destacar projetos correlatos e adaptar o vocabulário do currículo.'
      };
    }
    return {
      level: 'low',
      label: 'Baixa Aderência',
      colorToken: 'rose',
      summaryPrefix: 'Poucas competências da vaga foram detectadas no texto atual do currículo. Revise se habilidades que você possui ficaram implícitas ou se vale direcionar melhor o perfil.'
    };
  }

  /**
   * Executa a análise completa Currículo vs. Vaga.
   */
  function analyze(jobDescription, resumeText) {
    const jobRaw = String(jobDescription || '').trim();
    const resumeRaw = String(resumeText || '').trim();

    if (!jobRaw || !resumeRaw) {
      throw new Error('Preencha tanto a Descrição da Vaga quanto o Seu Currículo para iniciar a análise.');
    }

    const jobSkills = extractSkills(jobRaw);
    const resumeSkills = extractSkills(resumeRaw);

    const resumeSkillMap = {};
    for (let i = 0; i < resumeSkills.length; i++) {
      resumeSkillMap[resumeSkills[i].id] = resumeSkills[i];
    }

    const jobSkillMap = {};
    for (let i = 0; i < jobSkills.length; i++) {
      jobSkillMap[jobSkills[i].id] = jobSkills[i];
    }

    const matchedSkills = [];
    const missingSkills = [];
    let totalJobWeight = 0;
    let matchedWeight = 0;

    for (let i = 0; i < jobSkills.length; i++) {
      const skill = jobSkills[i];
      totalJobWeight += skill.weight;
      if (resumeSkillMap[skill.id]) {
        matchedWeight += skill.weight;
        matchedSkills.push(skill);
      } else {
        missingSkills.push(Object.assign({}, skill, {
          priority: skill.weight >= 2.5 ? 'Alta prioridade' : 'Recomendada'
        }));
      }
    }

    // Identifica categoria dominante da vaga
    const categoryTotals = {};
    const categoryMatched = {};
    for (let i = 0; i < jobSkills.length; i++) {
      const s = jobSkills[i];
      categoryTotals[s.category] = (categoryTotals[s.category] || 0) + s.weight;
      if (resumeSkillMap[s.id]) {
        categoryMatched[s.category] = (categoryMatched[s.category] || 0) + s.weight;
      }
    }

    let primaryCategory = 'dev';
    let maxCatWeight = -1;
    Object.keys(categoryTotals).forEach(function (cat) {
      if (cat !== 'soft' && categoryTotals[cat] > maxCatWeight) {
        maxCatWeight = categoryTotals[cat];
        primaryCategory = cat;
      }
    });

    // Diferenciais extras (no currículo mas não exigidos explicitamente na vaga)
    const extraSkills = resumeSkills
      .filter(function (s) { return !jobSkillMap[s.id]; })
      .sort(function (a, b) {
        const aSameCat = a.category === primaryCategory ? 1 : 0;
        const bSameCat = b.category === primaryCategory ? 1 : 0;
        if (bSameCat !== aSameCat) return bSameCat - aSameCat;
        return b.weight - a.weight;
      });

    matchedSkills.sort(function (a, b) { return b.weight - a.weight; });
    missingSkills.sort(function (a, b) { return b.weight - a.weight; });

    const keywordOverlap = computeKeywordOverlap(jobRaw, resumeRaw);
    const atsAudit = auditResumeATS(resumeRaw);

    let skillScore = 0;
    let overallScore = 0;

    if (totalJobWeight > 0) {
      const baseSkillRatio = (matchedWeight / totalJobWeight) * 100;
      const relevantExtras = extraSkills.filter(function (s) {
        return s.category === primaryCategory || s.category === 'tools';
      }).length;
      const extraBonus = Math.min(4, relevantExtras * 1.2);
      skillScore = Math.round(Math.min(100, baseSkillRatio));
      overallScore = Math.round(
        Math.min(100, skillScore * 0.70 + keywordOverlap.score * 0.15 + atsAudit.score * 0.15 + extraBonus)
      );
    } else {
      skillScore = keywordOverlap.score;
      overallScore = Math.round(keywordOverlap.score * 0.65 + atsAudit.score * 0.35);
    }

    // Breakdown por categoria presente na vaga
    const categoryBreakdown = Object.keys(categoryTotals)
      .map(function (catKey) {
        const totalW = categoryTotals[catKey];
        const matchW = categoryMatched[catKey] || 0;
        const pct = totalW > 0 ? Math.round((matchW / totalW) * 100) : 0;
        const matchedCount = matchedSkills.filter(function (s) { return s.category === catKey; }).length;
        const totalCount = jobSkills.filter(function (s) { return s.category === catKey; }).length;
        return {
          id: catKey,
          label: CATEGORY_META[catKey] ? CATEGORY_META[catKey].label : catKey,
          percentage: pct,
          matchedCount: matchedCount,
          totalCount: totalCount
        };
      })
      .sort(function (a, b) { return b.totalCount - a.totalCount; });

    const classification = classifyScore(overallScore);
    const recommendations = buildRecommendations(matchedSkills, missingSkills, atsAudit, jobSkills.length);
    const interviewQuestions = generateInterviewQuestions(matchedSkills, missingSkills, extraSkills, primaryCategory);

    const summary = classification.summaryPrefix +
      (jobSkills.length > 0
        ? ' Foram identificadas ' + matchedSkills.length + ' de ' + jobSkills.length + ' competências pedidas na vaga e ' + extraSkills.length + ' diferenciais extras no seu perfil.'
        : ' A pontuação foi calculada com base na sobreposição semântica de termos-chave e na qualidade estrutural ATS do currículo.');

    return {
      timestamp: new Date().toISOString(),
      overallScore: overallScore,
      classification: classification,
      summary: summary,
      subscores: {
        skills: skillScore,
        keywords: keywordOverlap.score,
        atsStructure: atsAudit.score
      },
      counts: {
        jobSkills: jobSkills.length,
        matched: matchedSkills.length,
        missing: missingSkills.length,
        extra: extraSkills.length,
        resumeWords: atsAudit.wordCount
      },
      matchedSkills: matchedSkills,
      missingSkills: missingSkills,
      extraSkills: extraSkills,
      categoryBreakdown: categoryBreakdown,
      atsAudit: atsAudit,
      recommendations: recommendations,
      interviewQuestions: interviewQuestions
    };
  }

  /**
   * Formata o resultado completo em texto limpo para download (.txt) ou cópia.
   */
  function formatReportText(result, geminiInsights) {
    const lines = [];
    const dateStr = new Date(result.timestamp).toLocaleString('pt-BR');

    lines.push('====================================================================');
    lines.push('  CURRÍCULO MATCH IA — RELATÓRIO DE ADERÊNCIA (ATS + ENTREVISTA)');
    lines.push('====================================================================');
    lines.push('Data da análise: ' + dateStr);
    lines.push('Score Geral de Aderência: ' + result.overallScore + '% (' + result.classification.label + ')');
    lines.push('  - Competências da Vaga: ' + result.subscores.skills + '% (' + result.counts.matched + '/' + result.counts.jobSkills + ')');
    lines.push('  - Sobreposição de Termos-Chave: ' + result.subscores.keywords + '%');
    lines.push('  - Estrutura ATS do Currículo: ' + result.subscores.atsStructure + '% (' + result.counts.resumeWords + ' palavras)');
    lines.push('');
    lines.push('RESUMO EXECUTIVO');
    lines.push('--------------------------------------------------------------------');
    lines.push(result.summary);
    lines.push('');

    lines.push('COMPETÊNCIAS COMPATÍVEIS (' + result.matchedSkills.length + ')');
    lines.push('--------------------------------------------------------------------');
    lines.push(result.matchedSkills.length > 0
      ? result.matchedSkills.map(function (s) { return '[OK] ' + s.name; }).join(' | ')
      : 'Nenhuma competência da vaga encontrada diretamente.');
    lines.push('');

    lines.push('LACUNAS IDENTIFICADAS / FALTANTES (' + result.missingSkills.length + ')');
    lines.push('--------------------------------------------------------------------');
    lines.push(result.missingSkills.length > 0
      ? result.missingSkills.map(function (s) { return '[FALTA] ' + s.name + ' (' + s.priority + ')'; }).join('\n')
      : 'Nenhuma lacuna crítica detectada.');
    lines.push('');

    lines.push('DIFERENCIAIS EXTRAS NO CURRÍCULO (' + result.extraSkills.length + ')');
    lines.push('--------------------------------------------------------------------');
    lines.push(result.extraSkills.length > 0
      ? result.extraSkills.map(function (s) { return '[+] ' + s.name; }).join(' | ')
      : 'Nenhum diferencial extra mapeado além dos requisitos da vaga.');
    lines.push('');

    lines.push('RECOMENDAÇÕES DE OTIMIZAÇÃO ATS');
    lines.push('--------------------------------------------------------------------');
    result.recommendations.forEach(function (rec, idx) {
      lines.push((idx + 1) + '. [' + rec.severity.toUpperCase() + '] ' + rec.title);
      lines.push('   ' + rec.description);
    });
    lines.push('');

    lines.push('SIMULADOR DE ENTREVISTA — 5 PERGUNTAS PERSONALIZADAS');
    lines.push('--------------------------------------------------------------------');
    result.interviewQuestions.forEach(function (q, idx) {
      lines.push((idx + 1) + '. [' + q.type + ' • ' + q.skillName + ']');
      lines.push('   Pergunta: ' + q.question);
      lines.push('   Dica: ' + q.tip);
      lines.push('');
    });

    if (geminiInsights) {
      lines.push('PARECER GENERATIVO — GOOGLE GEMINI IA');
      lines.push('--------------------------------------------------------------------');
      if (geminiInsights.resumo) {
        lines.push('Avaliação Geral: ' + geminiInsights.resumo);
        lines.push('');
      }
      if (Array.isArray(geminiInsights.pontosFortes) && geminiInsights.pontosFortes.length) {
        lines.push('Pontos Fortes:');
        geminiInsights.pontosFortes.forEach(function (item) { lines.push('  - ' + item); });
        lines.push('');
      }
      if (Array.isArray(geminiInsights.sugestoesReescrita) && geminiInsights.sugestoesReescrita.length) {
        lines.push('Sugestões de Reescrita para o Currículo:');
        geminiInsights.sugestoesReescrita.forEach(function (item) { lines.push('  - ' + item); });
        lines.push('');
      }
      if (geminiInsights.estrategiaEntrevista) {
        lines.push('Estratégia para Entrevista: ' + geminiInsights.estrategiaEntrevista);
        lines.push('');
      }
    }

    lines.push('Gerado por Currículo Match IA — https://rafel057.github.io/curriculo-match-ia/');
    return lines.join('\n');
  }

  /**
   * 3 Presets realistas de estágio no mercado brasileiro para teste em 1 clique.
   */
  const PRESETS = {
    'dev-web': {
      id: 'dev-web',
      label: 'Estágio em Desenvolvimento Web',
      shortLabel: 'Dev Web',
      job: [
        'Vaga: Estágio em Desenvolvimento Web (Front-end / Full-Stack)',
        'Modelo: Híbrido — São Paulo/SP | 6h/dia | Bolsa-auxílio + VR + VT',
        '',
        'Sobre a oportunidade:',
        'Buscamos estudante de Ciência da Computação, Sistemas de Informação ou Análise e Desenvolvimento de Sistemas (ADS) para atuar junto ao squad de produto digital na evolução das nossas aplicações web.',
        '',
        'Atividades:',
        '- Desenvolver e manter interfaces responsivas utilizando HTML5, CSS3, JavaScript (ES6+) e React.',
        '- Consumir APIs REST e integrar dados em tempo real no front-end.',
        '- Versionar código com Git e colaborar em revisões de código (Pull Requests) no GitHub.',
        '- Participar das cerimônias de Metodologias Ágeis (Scrum / Kanban) utilizando Jira.',
        '- Apoiar consultas básicas em banco de dados SQL (PostgreSQL).',
        '',
        'Requisitos obrigatórios:',
        '- Estar cursando ensino superior em tecnologia (previsão de formatura a partir de 2027).',
        '- Conhecimentos práticos em HTML5, CSS3, JavaScript, React e Git/GitHub.',
        '- Noções de consumo de APIs REST e banco de dados SQL.',
        '- Boa comunicação, trabalho em equipe e vontade de aprender.',
        '',
        'Diferenciais:',
        '- Conhecimento em TypeScript, Tailwind CSS, Node.js ou Testes Automatizados (Jest).',
        '- Familiaridade com Figma e Docker.'
      ].join('\n'),
      resume: [
        'LUCAS MENDES FERREIRA',
        'São Paulo - SP | (11) 98765-4321 | lucas.mendes.dev@email.com',
        'LinkedIn: linkedin.com/in/lucasmendes-dev | GitHub: github.com/lucasmendes-dev',
        '',
        'OBJETIVO',
        'Estágio em Desenvolvimento Web Front-end / Full-Stack',
        '',
        'FORMAÇÃO ACADÊMICA',
        'Tecnólogo em Análise e Desenvolvimento de Sistemas (ADS) — FATEC São Paulo',
        '3º semestre | Previsão de formatura: Dez/2027',
        '',
        'RESUMO PROFISSIONAL',
        'Estudante de tecnologia apaixonado por criar interfaces modernas, acessíveis e responsivas. Experiência em projetos acadêmicos e pessoais com JavaScript, React, HTML5, CSS3 e integração de APIs REST, com foco em código limpo, resolução de problemas e trabalho em equipe.',
        '',
        'PROJETOS PRÁTICOS',
        '- FinTrack Dashboard (React, JavaScript ES6+, CSS3, APIs REST):',
        '  Desenvolvi uma aplicação web responsiva de controle financeiro pessoal consumindo API REST de cotações em tempo real. Implementei filtros dinâmicos e persistência local, utilizada por mais de 40 colegas da faculdade.',
        '- Portal de Eventos Acadêmicos (HTML5, CSS3, Bootstrap, Git/GitHub):',
        '  Construí o front-end responsivo para inscrição em palestras da semana de tecnologia, reduzindo em 35% o tempo de cadastro manual da comissão organizadora.',
        '- API de Tarefas Universitárias (Node.js, Express, MySQL):',
        '  Estruturei 8 endpoints REST para gerenciamento de prazos de disciplinas com documentação no Postman.',
        '',
        'HABILIDADES TÉCNICAS',
        '- Front-end: HTML5, CSS3 (Flexbox, Grid, Design Responsivo), JavaScript, React, Bootstrap, Figma.',
        '- Back-end & Dados: Node.js, Express, APIs REST, SQL, MySQL, JSON.',
        '- Ferramentas: Git, GitHub, VS Code, Postman, Trello, Kanban, Inglês Técnico intermediário.',
        '- Comportamentais: Comunicação clara, trabalho em equipe, proatividade, organização e aprendizado rápido.'
      ].join('\n')
    },

    'dados-bi': {
      id: 'dados-bi',
      label: 'Estágio em Dados & BI',
      shortLabel: 'Dados & BI',
      job: [
        'Vaga: Estágio em Dados & Business Intelligence (BI)',
        'Modelo: Híbrido — Campinas/SP | 30h semanais',
        '',
        'Descrição da vaga:',
        'Você integrará o time de Analytics e BI apoiando áreas de negócio (Comercial, Operações e Financeiro) na construção de indicadores estratégicos, automação de relatórios e análises exploratórias.',
        '',
        'Responsabilidades:',
        '- Criar e manter dashboards executivos em Power BI e Qlik Sense.',
        '- Desenvolver medidas em DAX e rotinas de tratamento de dados com Power Query.',
        '- Escrever consultas SQL para extração e cruzamento de grandes volumes de dados.',
        '- Apoiar processos de ETL e modelagem de dados (Star Schema / tabelas fato e dimensão).',
        '- Automatizar planilhas e relatórios gerenciais em Excel Avançado e Python (Pandas).',
        '- Apresentar insights com Storytelling com Dados e acompanhamento de KPIs.',
        '',
        'Requisitos:',
        '- Graduação em andamento em Estatística, Engenharia, Ciência da Computação, ADS ou Administração.',
        '- Domínio de Excel Avançado (PROCV/PROCX, Tabelas Dinâmicas) e SQL.',
        '- Experiência acadêmica ou projetos pessoais em Power BI.',
        '- Perfil analítico, boa comunicação, atenção aos detalhes e organização.',
        '',
        'Desejável:',
        '- Conhecimentos em Python (Pandas), DAX, Qlik Sense, ETL e Estatística Aplicada.'
      ].join('\n'),
      resume: [
        'MARIANA COSTA OLIVEIRA',
        'Campinas - SP | (19) 99123-7788 | mariana.oliveira.dados@email.com',
        'LinkedIn: linkedin.com/in/marianacosta-bi | GitHub: github.com/marianacosta-bi',
        '',
        'FORMAÇÃO ACADÊMICA',
        'Bacharelado em Engenharia de Produção — UNICAMP',
        '6º semestre | Previsão de formatura: Dez/2027',
        '',
        'EXPERIÊNCIA & PROJETOS EM DADOS',
        '- Iniciação Científica / Empresa Júnior — Analista de Dados Voluntária (2025 - Atual):',
        '  * Desenvolvi 4 dashboards interativos no Power BI acompanhando KPIs de vendas, churn e margem operacional.',
        '  * Realizei tratamento e limpeza de bases mensais no Power Query e Excel Avançado (PROCX, Tabelas Dinâmicas), reduzindo em 50% o tempo de fechamento de relatórios gerenciais.',
        '  * Criei consultas SQL (PostgreSQL) com JOINs e agregações para consolidar histórico de 120 mil pedidos.',
        '- Projeto de Análise Exploratória de E-commerce (Python, Pandas, Jupyter Notebook):',
        '  * Analisei sazonalidade e ticket médio de 85 mil transações usando estatística aplicada e visualização de dados, gerando 3 recomendações de estoque.',
        '',
        'COMPETÊNCIAS TÉCNICAS',
        '- BI & Planilhas: Power BI, Power Query, Excel Avançado, Google Sheets, Looker Studio, KPIs, Storytelling com Dados.',
        '- Programação & Banco de Dados: SQL, PostgreSQL, Python, Pandas, NumPy, Jupyter Notebook.',
        '- Soft Skills: Pensamento analítico, comunicação assertiva, atenção aos detalhes, organização, trabalho em equipe e aprendizado contínuo.',
        '- Idiomas: Inglês técnico intermediário.'
      ].join('\n')
    },

    'suporte-ti': {
      id: 'suporte-ti',
      label: 'Estágio em Suporte de TI',
      shortLabel: 'Suporte de TI',
      job: [
        'Vaga: Estágio em Suporte de TI / Service Desk (N1/N2)',
        'Modelo: Presencial — Curitiba/PR | 6h/dia',
        '',
        'Sobre a área:',
        'Nosso time de Infraestrutura e Suporte Técnico garante a continuidade operacional de mais de 300 colaboradores, com foco em agilidade, cumprimento de SLA e atendimento humanizado.',
        '',
        'Principais atividades:',
        '- Realizar atendimento de Suporte N1/N2 presencial e via Acesso Remoto (AnyDesk / TeamViewer).',
        '- Registrar, acompanhar e priorizar tickets no sistema de chamados (GLPI) respeitando metas de SLA e boas práticas ITIL.',
        '- Executar manutenção preventiva e corretiva de Hardware (notebooks, desktops, impressoras e periféricos).',
        '- Apoiar configuração de Redes TCP/IP (DHCP, DNS, Wi-Fi, VPN) e troubleshooting de conectividade.',
        '- Administrar contas, permissões e resets de senha no Active Directory (AD) e Microsoft 365 (Outlook, Teams, OneDrive).',
        '- Manter atualizado o inventário de ativos de TI e elaborar documentação técnica na base de conhecimento.',
        '- Apoiar rotinas básicas em servidores Windows Server e Linux.',
        '',
        'Requisitos:',
        '- Cursando Redes de Computadores, Sistemas de Informação, ADS ou áreas correlatas.',
        '- Conhecimentos em Windows, Hardware, Redes TCP/IP e Microsoft 365.',
        '- Empatia no atendimento ao cliente, boa comunicação, proatividade e resolução de problemas.',
        '- Diferencial: vivência com GLPI, Active Directory, ITIL, Linux e Segurança da Informação.'
      ].join('\n'),
      resume: [
        'GABRIEL SANTOS ROCHA',
        'Curitiba - PR | (41) 99654-1122 | gabriel.rocha.ti@email.com',
        'LinkedIn: linkedin.com/in/gabrielsantos-ti',
        '',
        'OBJETIVO',
        'Estágio em Suporte Técnico de TI / Help Desk / Infraestrutura',
        '',
        'FORMAÇÃO ACADÊMICA',
        'Tecnólogo em Redes de Computadores — UTFPR',
        '4º semestre | Previsão de formatura: Jul/2027',
        '',
        'EXPERIÊNCIA PRÁTICA & MONITORIA',
        '- Monitor de Laboratórios de Informática — UTFPR (2025 - Atual):',
        '  * Realizei suporte N1 presencial e remoto para mais de 80 alunos e professores por semana, diagnosticando falhas de Windows 11, rede local e softwares acadêmicos.',
        '  * Executei montagem, manutenção preventiva de hardware (troca de SSD e memória RAM) e formatação padronizada de 35 computadores.',
        '  * Configurei impressoras de rede, roteadores Wi-Fi e diagnósticos TCP/IP (ping, ipconfig, DNS e DHCP), mantendo 96% de disponibilidade dos laboratórios.',
        '  * Elaborei 12 guias na documentação técnica interna para agilizar a solução de erros recorrentes.',
        '',
        'CONHECIMENTOS TÉCNICOS',
        '- Suporte & Atendimento: Suporte N1/N2, Help Desk, Acesso Remoto (AnyDesk, TeamViewer), Inventário de TI, Documentação Técnica.',
        '- Sistemas & Ferramentas: Windows 10/11, Microsoft 365 (Outlook, Teams, OneDrive), Google Workspace, GLPI (estudo prático), Backup.',
        '- Infraestrutura: Redes TCP/IP (DNS, DHCP, VPN, Wi-Fi), Hardware e Manutenção, Impressoras e Periféricos, Segurança da Informação (boas práticas contra phishing e LGPD).',
        '- Comportamentais: Atendimento ao cliente com empatia, comunicação clara, resolução de problemas, organização e proatividade.'
      ].join('\n')
    }
  };

  return {
    CATEGORY_META: CATEGORY_META,
    SKILLS_DICTIONARY: SKILLS_DICTIONARY,
    PRESETS: PRESETS,
    normalizeText: normalizeText,
    extractSkills: extractSkills,
    analyze: analyze,
    formatReportText: formatReportText
  };
}));
