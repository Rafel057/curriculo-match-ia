/**
 * Currículo Match IA — Controlador da Interface & Integração Gemini Opcional
 */
(function () {
  'use strict';

  const Analyzer = window.CurriculoAnalyzer;
  if (!Analyzer) {
    console.error('CurriculoAnalyzer não carregado.');
    return;
  }

  const STORAGE_KEYS = {
    theme: 'curriculo_match_theme',
    geminiKey: 'curriculo_match_gemini_key',
    geminiModel: 'curriculo_match_gemini_model'
  };

  const GAUGE_RADIUS = 66;
  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;
  const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

  // Estado da aplicação
  const state = {
    lastResult: null,
    lastGeminiInsights: null,
    activePresetId: null,
    analysisRunId: 0,
    toastTimer: null
  };

  // Referências DOM
  const dom = {
    html: document.documentElement,
    themeMeta: document.querySelector('meta[name="theme-color"]'),
    themeToggle: document.getElementById('theme-toggle'),

    geminiDrawerToggle: document.getElementById('gemini-drawer-toggle'),
    geminiDrawer: document.getElementById('gemini-drawer'),
    geminiStatusDot: document.getElementById('gemini-status-dot'),
    geminiStatusLabel: document.getElementById('gemini-status-label'),
    geminiConfigForm: document.getElementById('gemini-config-form'),
    geminiApiKeyInput: document.getElementById('gemini-api-key'),
    geminiModelSelect: document.getElementById('gemini-model'),
    toggleKeyVisibilityBtn: document.getElementById('toggle-key-visibility'),
    geminiClearKeyBtn: document.getElementById('gemini-clear-key'),

    presetButtons: Array.from(document.querySelectorAll('.preset-chip')),
    jobInput: document.getElementById('job-input'),
    resumeInput: document.getElementById('resume-input'),
    jobWordCount: document.getElementById('job-word-count'),
    resumeWordCount: document.getElementById('resume-word-count'),
    clearJobBtn: document.getElementById('clear-job-btn'),
    clearResumeBtn: document.getElementById('clear-resume-btn'),
    resumeFileInput: document.getElementById('resume-file-input'),
    resumeDropzone: document.getElementById('resume-dropzone'),

    analyzeBtn: document.getElementById('analyze-btn'),
    resetAllBtn: document.getElementById('reset-all-btn'),
    emptyState: document.getElementById('empty-state'),
    resultsSection: document.getElementById('results-section'),

    resultEngineBadge: document.getElementById('result-engine-badge'),
    resultTimestamp: document.getElementById('result-timestamp'),
    copyReportBtn: document.getElementById('copy-report-btn'),
    downloadReportBtn: document.getElementById('download-report-btn'),

    gaugeCircle: document.getElementById('gauge-circle'),
    gaugeValue: document.getElementById('gauge-value'),
    scoreBadge: document.getElementById('score-badge'),
    subscoreSkills: document.getElementById('subscore-skills'),
    subscoreKeywords: document.getElementById('subscore-keywords'),
    subscoreAts: document.getElementById('subscore-ats'),

    skillsRatioBadge: document.getElementById('skills-ratio-badge'),
    executiveSummary: document.getElementById('executive-summary'),
    categoryBreakdownList: document.getElementById('category-breakdown-list'),
    atsSignalsList: document.getElementById('ats-signals-list'),

    matchedCount: document.getElementById('matched-count'),
    missingCount: document.getElementById('missing-count'),
    extraCount: document.getElementById('extra-count'),
    matchedSkillsList: document.getElementById('matched-skills-list'),
    missingSkillsList: document.getElementById('missing-skills-list'),
    extraSkillsList: document.getElementById('extra-skills-list'),

    geminiResultsCard: document.getElementById('gemini-results-card'),
    geminiModelUsed: document.getElementById('gemini-model-used'),
    geminiCallStatus: document.getElementById('gemini-call-status'),
    geminiResultsBody: document.getElementById('gemini-results-body'),

    recommendationsList: document.getElementById('recommendations-list'),
    interviewQuestionsList: document.getElementById('interview-questions-list'),
    toast: document.getElementById('toast')
  };

  /* ========================================================================
     Utilitários
     ======================================================================== */
  function countWords(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function updateWordCounters() {
    const jobWords = countWords(dom.jobInput.value);
    const resumeWords = countWords(dom.resumeInput.value);
    dom.jobWordCount.textContent = jobWords + (jobWords === 1 ? ' palavra' : ' palavras');
    dom.resumeWordCount.textContent = resumeWords + (resumeWords === 1 ? ' palavra' : ' palavras');
  }

  function showToast(message, variant) {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
    }
    dom.toast.textContent = message;
    dom.toast.className = 'toast' + (variant ? ' toast-' + variant : '');
    dom.toast.hidden = false;
    state.toastTimer = setTimeout(function () {
      dom.toast.hidden = true;
    }, 3400);
  }

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined && textContent !== null) {
      el.textContent = String(textContent);
    }
    return el;
  }

  function clearNode(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  /* ========================================================================
     Tema Claro / Escuro
     ======================================================================== */
  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    dom.html.setAttribute('data-theme', resolved);
    if (dom.themeMeta) {
      dom.themeMeta.setAttribute('content', resolved === 'light' ? '#f8fafc' : '#090e1a');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, resolved);
    } catch (_) {
      // Ignora indisponibilidade de storage
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEYS.theme);
    } catch (_) {
      saved = null;
    }
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      applyTheme('light');
    } else {
      applyTheme('dark');
    }
  }

  /* ========================================================================
     Configuração Opcional do Google Gemini (sessionStorage apenas)
     ======================================================================== */
  function getGeminiConfig() {
    try {
      const apiKey = (sessionStorage.getItem(STORAGE_KEYS.geminiKey) || '').trim();
      const model = sessionStorage.getItem(STORAGE_KEYS.geminiModel) || 'gemini-2.5-flash';
      return { apiKey: apiKey, model: model };
    } catch (_) {
      return { apiKey: '', model: 'gemini-2.5-flash' };
    }
  }

  function refreshGeminiStatusUI() {
    const cfg = getGeminiConfig();
    if (cfg.apiKey) {
      dom.geminiStatusDot.className = 'status-dot status-connected';
      dom.geminiStatusLabel.textContent = 'Gemini Conectado';
      dom.geminiApiKeyInput.value = cfg.apiKey;
      dom.geminiModelSelect.value = cfg.model;
    } else {
      dom.geminiStatusDot.className = 'status-dot status-local';
      dom.geminiStatusLabel.textContent = 'IA Gemini (Opcional)';
      dom.geminiApiKeyInput.value = '';
    }
  }

  function toggleGeminiDrawer(forceOpen) {
    const isCurrentlyOpen = !dom.geminiDrawer.hidden;
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !isCurrentlyOpen;
    dom.geminiDrawer.hidden = !nextOpen;
    dom.geminiDrawerToggle.setAttribute('aria-expanded', String(nextOpen));
    if (nextOpen) {
      dom.geminiApiKeyInput.focus();
    }
  }

  /* ========================================================================
     Upload e Drag & Drop (.txt / .md) via FileReader
     ======================================================================== */
  function readResumeFile(file) {
    if (!file) return;
    const validExt = /\.(txt|md|markdown)$/i.test(file.name);
    const validMime = file.type === '' || file.type.startsWith('text/');

    if (!validExt && !validMime) {
      showToast('Envie um arquivo de texto (.txt ou .md).', 'error');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      showToast('Arquivo muito grande. Limite máximo: 2 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = function (event) {
      const content = String(event.target.result || '');
      dom.resumeInput.value = content;
      clearActivePreset();
      updateWordCounters();
      showToast('Currículo "' + file.name + '" carregado com sucesso!', 'success');
    };
    reader.onerror = function () {
      showToast('Não foi possível ler o arquivo selecionado.', 'error');
    };
    reader.readAsText(file, 'UTF-8');
  }

  /* ========================================================================
     Presets (1-clique)
     ======================================================================== */
  function clearActivePreset() {
    state.activePresetId = null;
    dom.presetButtons.forEach(function (btn) {
      btn.classList.remove('active');
    });
  }

  function applyPreset(presetId) {
    const preset = Analyzer.PRESETS[presetId];
    if (!preset) return;

    dom.jobInput.value = preset.job;
    dom.resumeInput.value = preset.resume;
    updateWordCounters();

    state.activePresetId = presetId;
    dom.presetButtons.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-preset') === presetId);
    });

    runAnalysis({ scrollToResults: true });
    showToast('Exemplo "' + preset.label + '" analisado!', 'success');
  }

  /* ========================================================================
     Renderização dos Resultados
     ======================================================================== */
  function animateGauge(targetScore, colorToken) {
    const clamped = Math.max(0, Math.min(100, Number(targetScore) || 0));
    const offset = GAUGE_CIRCUMFERENCE * (1 - clamped / 100);

    dom.gaugeCircle.style.strokeDasharray = String(GAUGE_CIRCUMFERENCE);
    dom.gaugeCircle.className = 'gauge-progress level-' + colorToken;

    // Reinicia para disparar transição suave
    dom.gaugeCircle.style.strokeDashoffset = String(GAUGE_CIRCUMFERENCE);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        dom.gaugeCircle.style.strokeDashoffset = String(offset);
      });
    });

    // Animação numérica (count-up)
    const duration = 700;
    const startTime = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(eased * clamped);
      dom.gaugeValue.textContent = currentVal + '%';
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  function renderSkillPills(container, skills, mode) {
    clearNode(container);

    if (!skills || skills.length === 0) {
      const emptyMessages = {
        matched: 'Nenhuma competência do dicionário foi encontrada simultaneamente na vaga e no currículo.',
        missing: 'Nenhuma lacuna técnica detectada — ótima cobertura!',
        extra: 'Nenhum diferencial extra além dos requisitos pedidos na vaga.'
      };
      container.appendChild(createEl('span', 'empty-pill-msg', emptyMessages[mode] || 'Nenhum item.'));
      return;
    }

    const fragment = document.createDocumentFragment();
    skills.forEach(function (skill) {
      let pillClass = 'skill-pill ';
      if (mode === 'matched') {
        pillClass += 'matched';
      } else if (mode === 'missing') {
        pillClass += skill.weight >= 2.5 ? 'missing-high' : 'missing-normal';
      } else {
        pillClass += 'extra';
      }

      const pill = createEl('span', pillClass);
      const prefix = mode === 'matched' ? '✓ ' : mode === 'missing' ? '! ' : '+ ';
      pill.appendChild(document.createTextNode(prefix + skill.name));

      if (mode === 'missing' && skill.weight >= 2.5) {
        pill.appendChild(createEl('span', 'pill-tag', 'Prioridade'));
      }

      fragment.appendChild(pill);
    });

    container.appendChild(fragment);
  }

  function renderCategoryBreakdown(breakdown) {
    clearNode(dom.categoryBreakdownList);

    if (!breakdown || breakdown.length === 0) {
      dom.categoryBreakdownList.appendChild(
        createEl('span', 'empty-pill-msg', 'Sem categorias técnicas específicas detectadas na descrição da vaga.')
      );
      return;
    }

    const fragment = document.createDocumentFragment();
    breakdown.forEach(function (item) {
      const row = createEl('div', 'breakdown-row');
      row.appendChild(createEl('span', 'breakdown-name', item.label));

      const bar = createEl('div', 'breakdown-bar');
      const fill = createEl('div', 'breakdown-fill');
      fill.style.width = '0%';
      bar.appendChild(fill);
      row.appendChild(bar);

      row.appendChild(
        createEl('span', 'breakdown-meta', item.matchedCount + '/' + item.totalCount + ' (' + item.percentage + '%)')
      );

      fragment.appendChild(row);
      requestAnimationFrame(function () {
        fill.style.width = item.percentage + '%';
      });
    });

    dom.categoryBreakdownList.appendChild(fragment);
  }

  function renderAtsSignals(checks) {
    clearNode(dom.atsSignalsList);
    const items = [
      { key: 'hasEmail', label: 'E-mail' },
      { key: 'hasPhone', label: 'Telefone' },
      { key: 'hasLinks', label: 'LinkedIn / GitHub' },
      { key: 'hasEducation', label: 'Formação' },
      { key: 'hasProjectsOrExp', label: 'Projetos / Exp.' },
      { key: 'hasMetrics', label: 'Resultados Quantificados' }
    ];

    const fragment = document.createDocumentFragment();
    items.forEach(function (item) {
      const ok = Boolean(checks[item.key]);
      const chip = createEl('span', 'signal-chip ' + (ok ? 'ok' : 'miss'), (ok ? '✓ ' : '✕ ') + item.label);
      fragment.appendChild(chip);
    });
    dom.atsSignalsList.appendChild(fragment);
  }

  function renderRecommendations(recommendations) {
    clearNode(dom.recommendationsList);
    const severityLabels = {
      critical: 'Crítico',
      warning: 'Atenção',
      tip: 'Dica',
      success: 'Ótimo'
    };

    const fragment = document.createDocumentFragment();
    recommendations.forEach(function (rec) {
      const card = createEl('div', 'rec-item sev-' + rec.severity);
      const header = createEl('div', 'rec-header');
      header.appendChild(createEl('h4', 'rec-title', rec.title));
      header.appendChild(
        createEl('span', 'sev-badge sev-' + rec.severity, severityLabels[rec.severity] || rec.severity)
      );
      card.appendChild(header);
      card.appendChild(createEl('p', 'rec-desc', rec.description));
      fragment.appendChild(card);
    });

    dom.recommendationsList.appendChild(fragment);
  }

  function renderInterviewQuestions(questions) {
    clearNode(dom.interviewQuestionsList);
    const fragment = document.createDocumentFragment();

    questions.forEach(function (q, idx) {
      const card = createEl('div', 'question-card');

      const meta = createEl('div', 'question-meta');
      meta.appendChild(createEl('span', 'q-number', '0' + (idx + 1)));
      meta.appendChild(createEl('span', 'q-type', q.type));
      meta.appendChild(createEl('span', 'q-skill', q.skillName));

      const qText = createEl('p', 'question-text', q.question);

      const tip = createEl('p', 'question-tip');
      tip.appendChild(createEl('strong', '', 'Dica do recrutador: '));
      tip.appendChild(document.createTextNode(q.tip));

      card.appendChild(meta);
      card.appendChild(qText);
      card.appendChild(tip);
      fragment.appendChild(card);
    });

    dom.interviewQuestionsList.appendChild(fragment);
  }

  function renderLocalResult(result) {
    dom.emptyState.hidden = true;
    dom.resultsSection.hidden = false;

    const cfg = getGeminiConfig();
    dom.resultEngineBadge.textContent = cfg.apiKey ? 'Motor ATS Local + Gemini IA' : 'Motor ATS Local';
    dom.resultEngineBadge.classList.toggle('hybrid', Boolean(cfg.apiKey));
    dom.resultTimestamp.textContent = 'Analisado em ' + new Date(result.timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    animateGauge(result.overallScore, result.classification.colorToken);

    dom.scoreBadge.textContent = result.classification.label;
    dom.scoreBadge.className = 'score-level-badge level-' + result.classification.colorToken;

    dom.subscoreSkills.textContent = result.subscores.skills + '%';
    dom.subscoreKeywords.textContent = result.subscores.keywords + '%';
    dom.subscoreAts.textContent = result.subscores.atsStructure + '%';

    dom.skillsRatioBadge.textContent = result.counts.matched + ' / ' + result.counts.jobSkills + ' skills';
    dom.executiveSummary.textContent = result.summary;

    renderCategoryBreakdown(result.categoryBreakdown);
    renderAtsSignals(result.atsAudit.checks);

    dom.matchedCount.textContent = String(result.matchedSkills.length);
    dom.missingCount.textContent = String(result.missingSkills.length);
    dom.extraCount.textContent = String(result.extraSkills.length);

    renderSkillPills(dom.matchedSkillsList, result.matchedSkills, 'matched');
    renderSkillPills(dom.missingSkillsList, result.missingSkills, 'missing');
    renderSkillPills(dom.extraSkillsList, result.extraSkills, 'extra');

    renderRecommendations(result.recommendations);
    renderInterviewQuestions(result.interviewQuestions);
  }

  /* ========================================================================
     Modo Opcional Google Gemini API (com fallback gracioso)
     ======================================================================== */
  function renderGeminiLoading(model) {
    dom.geminiResultsCard.hidden = false;
    dom.geminiModelUsed.textContent = 'Consultando modelo ' + model + ' via API oficial do Google...';
    dom.geminiCallStatus.textContent = 'Processando...';
    clearNode(dom.geminiResultsBody);

    const loading = createEl('div', 'gemini-loading');
    loading.appendChild(createEl('span', 'spinner'));
    loading.appendChild(createEl('span', '', 'Gerando parecer personalizado e sugestões de reescrita...'));
    dom.geminiResultsBody.appendChild(loading);
  }

  function renderGeminiInsights(insights, model) {
    dom.geminiResultsCard.hidden = false;
    dom.geminiModelUsed.textContent = 'Parecer gerado ao vivo pelo modelo ' + model;
    dom.geminiCallStatus.textContent = 'Conectado';
    clearNode(dom.geminiResultsBody);

    if (insights.resumo) {
      const summaryBox = createEl('div', 'gemini-box');
      summaryBox.appendChild(createEl('h4', '', 'Avaliação do Especialista IA'));
      summaryBox.appendChild(createEl('p', '', insights.resumo));
      dom.geminiResultsBody.appendChild(summaryBox);
    }

    const grid = createEl('div', 'gemini-grid');

    if (Array.isArray(insights.pontosFortes) && insights.pontosFortes.length) {
      const box = createEl('div', 'gemini-box');
      box.appendChild(createEl('h4', '', 'Pontos Fortes em Destaque'));
      const ul = createEl('ul');
      insights.pontosFortes.forEach(function (item) {
        ul.appendChild(createEl('li', '', item));
      });
      box.appendChild(ul);
      grid.appendChild(box);
    }

    if (Array.isArray(insights.sugestoesReescrita) && insights.sugestoesReescrita.length) {
      const box = createEl('div', 'gemini-box');
      box.appendChild(createEl('h4', '', 'Sugestões de Reescrita para o Currículo'));
      const ul = createEl('ul');
      insights.sugestoesReescrita.forEach(function (item) {
        ul.appendChild(createEl('li', '', item));
      });
      box.appendChild(ul);
      grid.appendChild(box);
    }

    if (grid.childNodes.length > 0) {
      dom.geminiResultsBody.appendChild(grid);
    }

    if (insights.estrategiaEntrevista) {
      const stratBox = createEl('div', 'gemini-box');
      stratBox.appendChild(createEl('h4', '', 'Estratégia Recomendada para Entrevista'));
      stratBox.appendChild(createEl('p', '', insights.estrategiaEntrevista));
      dom.geminiResultsBody.appendChild(stratBox);
    }
  }

  function renderGeminiFallback(errorMsg) {
    dom.geminiResultsCard.hidden = false;
    dom.geminiCallStatus.textContent = 'Fallback Local';
    dom.geminiModelUsed.textContent = 'O motor ATS local permanece 100% ativo abaixo.';
    dom.resultEngineBadge.textContent = 'Motor ATS Local (Fallback)';
    dom.resultEngineBadge.classList.remove('hybrid');
    clearNode(dom.geminiResultsBody);

    dom.geminiResultsBody.appendChild(
      createEl(
        'div',
        'gemini-fallback',
        'Não foi possível obter o complemento do Google Gemini (' + errorMsg + '). Todos os resultados do Motor ATS Local continuam disponíveis normalmente.'
      )
    );
  }

  async function fetchGeminiInsights(jobText, resumeText, localResult, cfg, runId) {
    renderGeminiLoading(cfg.model);

    const prompt = [
      'Você é um recrutador técnico sênior brasileiro especialista em triagem ATS e entrevistas para vagas de tecnologia, dados e suporte.',
      'Analise a DESCRIÇÃO DA VAGA e o CURRÍCULO abaixo considerando que o motor local já calculou score de ' + localResult.overallScore + '%.',
      'Retorne EXCLUSIVAMENTE um JSON válido em português do Brasil com exatamente estas chaves:',
      '{',
      '  "resumo": "Parágrafo objetivo (2-3 frases) avaliando a aderência real do candidato à vaga.",',
      '  "pontosFortes": ["3 pontos fortes específicos baseados no currículo"],',
      '  "sugestoesReescrita": ["3 sugestões concretas de como reescrever bullets ou seções do currículo para essa vaga"],',
      '  "estrategiaEntrevista": "Parágrafo prático de como o candidato deve se posicionar na entrevista."',
      '}',
      '',
      '=== DESCRIÇÃO DA VAGA ===',
      jobText.slice(0, 4000),
      '',
      '=== CURRÍCULO ===',
      resumeText.slice(0, 4000)
    ].join('\n');

    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(cfg.model) + ':generateContent';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1024,
            responseMimeType: 'application/json'
          }
        })
      });

      if (runId !== state.analysisRunId) return;

      if (!response.ok) {
        let apiErr = 'HTTP ' + response.status;
        try {
          const errJson = await response.json();
          if (errJson && errJson.error && errJson.error.message) {
            apiErr = errJson.error.message;
          }
        } catch (_) {
          // Mantém código HTTP
        }
        renderGeminiFallback(apiErr);
        return;
      }

      const data = await response.json();
      if (runId !== state.analysisRunId) return;

      const rawText = data &&
        data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts &&
        data.candidates[0].content.parts[0] &&
        data.candidates[0].content.parts[0].text;

      if (!rawText) {
        renderGeminiFallback('Resposta vazia da API');
        return;
      }

      const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      state.lastGeminiInsights = parsed;
      renderGeminiInsights(parsed, cfg.model);
    } catch (err) {
      if (runId !== state.analysisRunId) return;
      renderGeminiFallback(err && err.message ? err.message : 'Erro de conexão');
    }
  }

  /* ========================================================================
     Execução da Análise
     ======================================================================== */
  function runAnalysis(options) {
    const opts = options || {};
    const jobText = dom.jobInput.value.trim();
    const resumeText = dom.resumeInput.value.trim();

    if (!jobText || !resumeText) {
      showToast('Preencha a Descrição da Vaga e o Seu Currículo (ou teste um exemplo acima).', 'error');
      if (!jobText) dom.jobInput.focus();
      else dom.resumeInput.focus();
      return;
    }

    try {
      state.analysisRunId += 1;
      const currentRunId = state.analysisRunId;
      state.lastGeminiInsights = null;

      const result = Analyzer.analyze(jobText, resumeText);
      state.lastResult = result;
      renderLocalResult(result);

      const cfg = getGeminiConfig();
      if (cfg.apiKey) {
        fetchGeminiInsights(jobText, resumeText, result, cfg, currentRunId);
      } else {
        dom.geminiResultsCard.hidden = true;
      }

      if (opts.scrollToResults) {
        dom.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (err) {
      showToast(err.message || 'Erro ao analisar os textos informados.', 'error');
    }
  }

  /* ========================================================================
     Exportação (.txt) e Cópia para Área de Transferência
     ======================================================================== */
  async function copyReport() {
    if (!state.lastResult) return;
    const report = Analyzer.formatReportText(state.lastResult, state.lastGeminiInsights);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(report);
      } else {
        const helper = document.createElement('textarea');
        helper.value = report;
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast('Relatório copiado para a área de transferência!', 'success');
    } catch (_) {
      showToast('Não foi possível copiar automaticamente. Use Exportar .txt.', 'error');
    }
  }

  function downloadReport() {
    if (!state.lastResult) return;
    const report = Analyzer.formatReportText(state.lastResult, state.lastGeminiInsights);
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'relatorio-curriculo-match-' + dateStamp + '.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);

    showToast('Relatório .txt baixado com sucesso!', 'success');
  }

  /* ========================================================================
     Event Listeners
     ======================================================================== */
  function bindEvents() {
    // Tema
    dom.themeToggle.addEventListener('click', function () {
      const current = dom.html.getAttribute('data-theme');
      applyTheme(current === 'light' ? 'dark' : 'light');
    });

    // Drawer Gemini
    dom.geminiDrawerToggle.addEventListener('click', function () {
      toggleGeminiDrawer();
    });

    dom.toggleKeyVisibilityBtn.addEventListener('click', function () {
      const isPassword = dom.geminiApiKeyInput.type === 'password';
      dom.geminiApiKeyInput.type = isPassword ? 'text' : 'password';
      dom.toggleKeyVisibilityBtn.textContent = isPassword ? 'Ocultar' : 'Mostrar';
    });

    dom.geminiConfigForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const key = dom.geminiApiKeyInput.value.trim();
      const model = dom.geminiModelSelect.value;

      if (!key) {
        showToast('Cole uma chave válida da API Google Gemini ou use o modo local.', 'error');
        return;
      }
      try {
        sessionStorage.setItem(STORAGE_KEYS.geminiKey, key);
        sessionStorage.setItem(STORAGE_KEYS.geminiModel, model);
      } catch (_) {
        showToast('Não foi possível salvar na sessionStorage deste navegador.', 'error');
        return;
      }

      refreshGeminiStatusUI();
      toggleGeminiDrawer(false);
      showToast('Chave salva apenas nesta sessão! Próxima análise usará Gemini + Motor Local.', 'success');

      if (state.lastResult) {
        runAnalysis({ scrollToResults: false });
      }
    });

    dom.geminiClearKeyBtn.addEventListener('click', function () {
      try {
        sessionStorage.removeItem(STORAGE_KEYS.geminiKey);
      } catch (_) {
        // Ignora
      }
      state.lastGeminiInsights = null;
      refreshGeminiStatusUI();
      dom.geminiResultsCard.hidden = true;
      if (state.lastResult) {
        dom.resultEngineBadge.textContent = 'Motor ATS Local';
        dom.resultEngineBadge.classList.remove('hybrid');
      }
      toggleGeminiDrawer(false);
      showToast('Chave removida. Operando 100% no Motor ATS Local.', 'success');
    });

    // Presets
    dom.presetButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyPreset(btn.getAttribute('data-preset'));
      });
    });

    // Contadores e edição manual
    dom.jobInput.addEventListener('input', function () {
      clearActivePreset();
      updateWordCounters();
    });

    dom.resumeInput.addEventListener('input', function () {
      clearActivePreset();
      updateWordCounters();
    });

    // Atalho Ctrl+Enter / Cmd+Enter
    function handleShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        runAnalysis({ scrollToResults: true });
      }
    }
    dom.jobInput.addEventListener('keydown', handleShortcut);
    dom.resumeInput.addEventListener('keydown', handleShortcut);

    // Botões limpar individuais
    dom.clearJobBtn.addEventListener('click', function () {
      dom.jobInput.value = '';
      clearActivePreset();
      updateWordCounters();
      dom.jobInput.focus();
    });

    dom.clearResumeBtn.addEventListener('click', function () {
      dom.resumeInput.value = '';
      dom.resumeFileInput.value = '';
      clearActivePreset();
      updateWordCounters();
      dom.resumeInput.focus();
    });

    // Upload de arquivo
    dom.resumeFileInput.addEventListener('change', function (event) {
      const file = event.target.files && event.target.files[0];
      readResumeFile(file);
      event.target.value = '';
    });

    // Drag & drop no painel de currículo
    ['dragenter', 'dragover'].forEach(function (evtName) {
      dom.resumeDropzone.addEventListener(evtName, function (event) {
        event.preventDefault();
        dom.resumeDropzone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(function (evtName) {
      dom.resumeDropzone.addEventListener(evtName, function (event) {
        event.preventDefault();
        dom.resumeDropzone.classList.remove('drag-over');
      });
    });

    dom.resumeDropzone.addEventListener('drop', function (event) {
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      if (file) {
        readResumeFile(file);
      }
    });

    // Ação principal e reset geral
    dom.analyzeBtn.addEventListener('click', function () {
      runAnalysis({ scrollToResults: true });
    });

    dom.resetAllBtn.addEventListener('click', function () {
      dom.jobInput.value = '';
      dom.resumeInput.value = '';
      dom.resumeFileInput.value = '';
      clearActivePreset();
      updateWordCounters();
      state.lastResult = null;
      state.lastGeminiInsights = null;
      dom.resultsSection.hidden = true;
      dom.emptyState.hidden = false;
      dom.geminiResultsCard.hidden = true;
      showToast('Campos limpos.', '');
    });

    // Exportação
    dom.copyReportBtn.addEventListener('click', copyReport);
    dom.downloadReportBtn.addEventListener('click', downloadReport);
  }

  // Inicialização
  initTheme();
  refreshGeminiStatusUI();
  updateWordCounters();
  bindEvents();
})();
