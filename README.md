# Currículo Match

Ferramenta web estática para comparar os requisitos de uma vaga com o texto de um currículo. Calcula um índice de aderência localmente no navegador, aponta competências atendidas e lacunas, verifica itens básicos de leitura ATS e monta 5 perguntas de treino para entrevista.

Demo publicada: https://rafel057.github.io/curriculo-match-ia/

## O que a ferramenta faz

- **Comparação local sem servidor:** todo o cálculo roda no próprio navegador em JavaScript puro, sem exigir cadastro nem chave de API.
- **Exemplos prontos:** inclui três pares de vaga e currículo (`Dev Web`, `Dados e BI` e `Suporte TI`) para testar a análise imediatamente.
- **Importação de currículo:** permite colar o texto diretamente ou carregar arquivos `.txt` e `.md` por botão ou arrastando para o campo.
- **Mapeamento de 96 competências:** cobre desenvolvimento, dados/BI, suporte/infraestrutura, ferramentas e soft skills, com normalização de acentos e sinônimos (`js` -> `JavaScript`, `py` -> `Python`, `pbi` -> `Power BI`, `ad` -> `Active Directory`, etc.) e verificação de fronteiras de palavra para evitar falsos positivos.
- **Pontuação ponderada (0 a 100%):**
  - 70% de cobertura ponderada das competências pedidas na vaga (com pequeno ajuste por competências adicionais relevantes);
  - 15% de sobreposição de termos-chave após remoção de stopwords em português;
  - 15% de checagem estrutural ATS (e-mail, telefone, links de LinkedIn/GitHub, formação, projetos/experiência, métricas numéricas, verbos de ação e extensão do texto).
- **Recomendações e entrevista:** lista ajustes práticos com base nas lacunas encontradas e gera 5 perguntas contextualizadas (técnicas, lacunas e comportamentais no formato STAR) com orientações de resposta.
- **Exportação:** copia o relatório formatado para a área de transferência ou baixa o resultado em `.txt`.
- **Tema claro e escuro:** interface clara por padrão com alternância para modo escuro salva em `localStorage`.

## Modo opcional com API Google Gemini

A análise principal funciona inteiramente offline. Caso queira complementar o resultado com sugestões de reescrita e comentários sobre o texto completo:

1. Gere uma chave de API no [Google AI Studio](https://aistudio.google.com/apikey).
2. Clique em **Modo API Gemini** no cabeçalho para abrir o painel de configuração.
3. Cole a chave, selecione o modelo (`gemini-2.5-flash` por padrão) e salve para a sessão.

A chave fica guardada apenas na `sessionStorage` da aba aberta e é enviada diretamente do navegador ao endpoint `https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent` pelo cabeçalho `x-goog-api-key`. Se ocorrer erro de rede, cota ou chave inválida, a interface exibe o aviso e mantém normalmente o relatório local.

## Estrutura dos arquivos

```text
curriculo-match-ia/
├── index.html   # Marcação semântica, painel opcional Gemini e área de resultados
├── styles.css   # Folha de estilos (tema claro padrão + tema escuro) e layout responsivo
├── analyzer.js  # Dicionário de competências, cálculo de aderência, presets e exportação (UMD)
├── app.js       # Controle de interface, FileReader, gráfico SVG, exportação e cliente Gemini
└── README.md
```

## Como rodar localmente

O projeto não usa dependências nem etapa de build.

```bash
git clone https://github.com/rafel057/curriculo-match-ia.git
cd curriculo-match-ia
```

Depois, abra `index.html` no navegador ou inicie um servidor estático local:

```bash
python -m http.server 8080
# ou
npx serve .
```

### Verificação via Node.js

Como `analyzer.js` exporta um módulo UMD compatível com CommonJS, dá para validar a sintaxe e rodar uma checagem rápida pelo terminal:

```bash
node --check analyzer.js
node --check app.js
node -e "const a = require('./analyzer.js'); console.log(a.analyze(a.PRESETS['dev-web'].job, a.PRESETS['dev-web'].resume).overallScore);"
```
