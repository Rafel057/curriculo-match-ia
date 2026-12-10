# Currículo Match IA — Analisador de Aderência Currículo vs. Vaga (ATS + Entrevista)

[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-10b981?style=for-the-badge&logo=githubpages&logoColor=white)](https://rafel057.github.io/curriculo-match-ia/)
[![HTML5](https://img.shields.io/badge/HTML5-Sem%C3%A2ntico-e34f26?style=for-the-badge&logo=html5&logoColor=white)](#arquitetura-do-projeto)
[![CSS3](https://img.shields.io/badge/CSS3-Dark%20%26%20Light-1572b6?style=for-the-badge&logo=css&logoColor=white)](#arquitetura-do-projeto)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)](#motor-ats-local-client-side)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-Modo%20Opcional-8e75b2?style=for-the-badge&logo=googlegemini&logoColor=white)](#modo-opcional-com-ia-google-gemini)

Aplicação web interativa que analisa a aderência entre uma **Descrição de Vaga** e um **Currículo**, simulando critérios reais de triagem **ATS (Applicant Tracking System)**, identificando lacunas técnicas e gerando um **simulador de entrevista com 5 perguntas personalizadas**.

Funciona **100% no navegador sem necessidade de chave de API ou back-end** — e conta com um **modo híbrido opcional com Google Gemini** para sugestões generativas de reescrita e estratégia de entrevista.

> **Demo ao vivo:** https://rafel057.github.io/curriculo-match-ia/

---

## Principais Funcionalidades

- **Teste em 1 clique para recrutadores:** 3 exemplos realistas de vagas de estágio no mercado brasileiro (**Estágio em Desenvolvimento Web**, **Estágio em Dados & BI** e **Estágio em Suporte de TI**) que preenchem e executam o diagnóstico imediatamente.
- **Entrada flexível:** painéis lado a lado para *Descrição da Vaga* e *Seu Currículo*, com contagem de palavras em tempo real, atalho `Ctrl+Enter` e importação de arquivo `.txt` / `.md` via `FileReader` (botão ou *drag & drop*).
- **Motor ATS Local (Client-Side):**
  - Dicionário curado com **96+ competências** de Desenvolvimento, Dados/BI, Suporte de TI/Infraestrutura, Ferramentas e Soft Skills.
  - Normalização de acentos e sinônimos (`js` -> `JavaScript`, `py` -> `Python`, `pbi` -> `Power BI`, `n1/n2` -> `Suporte N1/N2`, `ad` -> `Active Directory`, etc.) com casamento seguro de fronteiras para evitar falsos positivos (ex.: `java` não casa com `javascript`, `py` não casa com `copy`).
  - **Score ponderado de 0 a 100%** exibido em um medidor radial SVG animado, combinando:
    - **70%** Cobertura ponderada de competências exigidas pela vaga (+ pequeno bônus por diferenciais extras relevantes);
    - **15%** Sobreposição semântica de termos-chave (com remoção de *stopwords* em português);
    - **15%** Auditoria estrutural ATS (e-mail, telefone, LinkedIn/GitHub, formação acadêmica, projetos/experiências, resultados quantificados, verbos de ação e extensão adequada).
- **Matriz visual de habilidades:** separação clara entre **Competências Compatíveis** (verde), **Lacunas Identificadas** com indicador de prioridade (vermelho/âmbar) e **Diferenciais Extras** (índigo), além de barras de progresso por dimensão da vaga.
- **Recomendações acionáveis de ATS:** checklist dinâmico apontando exatamente quais seções, métricas ou palavras-chave otimizar.
- **Simulador de Entrevista (5 perguntas):** gera dinamicamente perguntas técnicas de validação, perguntas sobre lacunas/cenários práticos e perguntas comportamentais no método **STAR**, todas acompanhadas de uma *Dica do Recrutador*.
- **Exportação do relatório:** copie o diagnóstico estruturado para a área de transferência ou baixe em `.txt` com 1 clique.
- **Interface SaaS responsiva:** alternância entre **Modo Escuro** e **Modo Claro** (com persistência em `localStorage`), tipografia *Plus Jakarta Sans* + *JetBrains Mono* e ícones SVG inline (zero imagens quebradas).

---

## Arquitetura do Projeto

O projeto foi desenhado em **arquitetura modular client-side sem etapa de build**, facilitando auditoria de código, deploy instantâneo no GitHub Pages e execução de testes unitários diretamente com Node.js:

```text
curriculo-match-ia/
├── index.html      # Estrutura semântica, acessibilidade (ARIA), drawer opcional Gemini e dashboard
├── styles.css      # Design system SaaS (Dark/Light via CSS custom properties) e layout responsivo
├── analyzer.js     # Motor ATS determinístico (UMD: roda no navegador e em Node.js) + 3 presets
├── app.js          # Controlador de UI, FileReader, animações SVG, exportação .txt e cliente Gemini
├── .gitignore      # Exclusões padrão de sistema e editor
└── README.md       # Documentação do projeto
```

### Fluxo de Dados

```text
[Descrição da Vaga + Currículo (.txt/.md ou texto)]
                       │
                       ▼
        analyzer.js (Motor ATS Local)
   ├─ Normalização Unicode (NFD) + Sinônimos (96+ skills)
   ├─ Cálculo de Score Ponderado (Skills 70% | Termos 15% | ATS 15%)
   ├─ Auditoria Estrutural ATS + Recomendações
   └─ Gerador de 5 Perguntas de Entrevista (Técnicas + Lacunas + STAR)
                       │
                       ├──► Renderização imediata no Dashboard (app.js)
                       │
                       └──► [Se chave Gemini configurada na sessionStorage]
                                  │
                                  ▼
                     Google Gemini REST API (Opcional)
                     (Fallback gracioso para o Motor Local em caso de erro)
```

---

## Como Executar Localmente

Como o projeto utiliza apenas HTML, CSS e JavaScript puro, não há dependências para instalar:

1. Clone o repositório:
   ```bash
   git clone https://github.com/rafel057/curriculo-match-ia.git
   cd curriculo-match-ia
   ```
2. Abra o arquivo `index.html` diretamente no navegador **ou** suba um servidor estático local:
   ```bash
   # Com Python
   python -m http.server 8080

   # Ou com Node.js (npx)
   npx serve .
   ```
3. Acesse `http://localhost:8080` e clique em qualquer um dos **3 exemplos de estágio** no topo para testar instantaneamente.

### Validação do Motor via Node.js

Como `analyzer.js` expõe uma interface UMD compatível com CommonJS, é possível validar sua sintaxe e lógica diretamente pelo terminal:

```bash
node --check analyzer.js
node --check app.js
node -e "const a = require('./analyzer.js'); console.log(a.analyze(a.PRESETS['dev-web'].job, a.PRESETS['dev-web'].resume).overallScore);"
```

---

## Modo Opcional com IA (Google Gemini)

O **Currículo Match IA** entrega análise completa sem qualquer chave de API. Caso queira complementar o relatório local com um parecer generativo personalizado (pontos fortes, sugestões de reescrita de bullets e estratégia de entrevista):

1. Gere uma chave gratuita no [Google AI Studio](https://aistudio.google.com/apikey).
2. No topo da aplicação, clique em **IA Gemini (Opcional)** para abrir o painel retrátil.
3. Cole sua chave, escolha o modelo desejado (`gemini-2.5-flash` recomendado) e clique em **Salvar na Sessão**.
4. Execute uma análise: o dashboard exibirá o motor ATS local instantaneamente e, logo abaixo, carregará o bloco **Parecer Generativo — Google Gemini IA**.

### Privacidade e Segurança

- A chave da API é armazenada **exclusivamente em `sessionStorage`** (apagada automaticamente ao fechar a aba do navegador).
- As requisições vão diretamente do navegador do usuário para o endpoint oficial `https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent` via cabeçalho `x-goog-api-key`.
- Em caso de chave inválida, limite de cota ou falha de rede, a aplicação aplica **fallback gracioso**, preservando integralmente todos os resultados do Motor ATS Local.

---

## Licença

Projeto desenvolvido para fins de portfólio e apoio à preparação de candidatos para processos seletivos de tecnologia e dados. Sinta-se livre para explorar, testar e adaptar.
