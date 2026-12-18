(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const input = $('input');
  const fileInput = $('screenshot');
  const resultContent = $('result-content');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modeValues = { message: '', link: '', screenshot: '' };
  const sampleIcons = ['₹', '⌁', '★', '▧', '!', 'ϟ', '↗', '☏', '✓'];
  let language = 'en';
  let mode = 'message';
  let result = null;
  let selectedClue = 0;
  let helpChoice = 'unacted';
  let quizChoice = null;
  let inputError = null;
  let imageError = false;
  let imageUrl = null;
  let pendingImageUrl = null;
  let imageGeneration = 0;
  let ocrController = null;
  let ocrState = 'idle';
  let ocrProgress = null;
  let speechController = null;
  let speechState = 'idle';

  const t = () => window.ScamContent[language];
  const make = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  const button = (text, className) => {
    const node = make('button', className, text);
    node.type = 'button';
    return node;
  };
  const actionTexts = () => result ? t().actions[result.refund ? 'refund' : result.category] : [t().generalHelp, t().actions.general[0]];

  function updateInput() {
    const translations = t();
    $('input-label').textContent = translations[`${mode}Label`];
    input.placeholder = translations[`${mode}Placeholder`];
    input.inputMode = mode === 'link' ? 'url' : 'text';
    input.rows = mode === 'link' ? 3 : 4;
    $('image-area').hidden = mode !== 'screenshot';
    document.querySelectorAll('[data-mode]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.mode === mode)));
    showErrors();
    renderOCR();
  }

  function showErrors() {
    $('input-error').textContent = inputError ? t()[inputError] : '';
    $('input-error').hidden = !inputError;
    input.setAttribute('aria-invalid', String(Boolean(inputError)));
    $('image-error').textContent = imageError ? t().imageError : '';
    $('image-error').hidden = !imageError;
    $('preview-image').alt = t().preview;
  }

  function setMode(next) {
    if (next === mode) return;
    modeValues[mode] = input.value;
    mode = next;
    input.value = modeValues[mode];
    inputError = null;
    clearResult();
    updateInput();
  }

  function clearResult() {
    if (!result) return;
    result = null;
    selectedClue = 0;
    stopSpeech();
    $('announcement').textContent = '';
    renderResult();
    renderHelp();
  }

  function submitCheck() {
    if (mode === 'screenshot' && ocrState === 'reading') return;
    stopSpeech();
    const checked = window.ScamChecker.analyze(input.value, mode);
    if (checked.error) {
      inputError = checked.error;
      clearResult();
      showErrors();
      input.focus();
      return;
    }
    inputError = null;
    showErrors();
    result = checked;
    selectedClue = 0;
    renderResult();
    renderHelp();
    $('announcement').textContent = `${t()[result.level]}. ${t()[`${result.level}Description`]} ${actionTexts()[0]}`;
  }

  function list(items, ordered = false) {
    const node = make(ordered ? 'ol' : 'ul', 'action-list');
    items.forEach(text => node.append(make('li', '', text)));
    return node;
  }

  function clueCopy(clue) {
    return t().clues[clue.variant] || t().clues[clue.id];
  }

  function safeSummary() {
    const text = t();
    const warnings = result.clues.length ? result.clues.map(clue => `• ${clueCopy(clue)[0]}`).join('\n') : text.noClues;
    return `${text.summaryTitle}\n${text[result.level]} — ${text[`${result.level}Description`]}\n\n${text.noticed}\n${warnings}\n\n${text.next}\n${actionTexts().map(action => `• ${action}`).join('\n')}`;
  }

  function spokenSummary() {
    const text = t();
    const warnings = result.clues.length ? result.clues.map(clue => clueCopy(clue)[0]).join('. ') : text.noClues;
    const summary = [text[result.level], text[`${result.level}Description`], text.noticed, warnings, text.next, ...actionTexts()].join('. ');
    if (language !== 'kn') return summary;
    const acronyms = { UPI: 'ಯುಪಿಐ', OTP: 'ಒಟಿಪಿ', PIN: 'ಪಿನ್', KYC: 'ಕೆವೈಸಿ', CVV: 'ಸಿವಿವಿ' };
    return summary.replace(/\b(?:UPI|OTP|PIN|KYC|CVV)\b/g, acronym => acronyms[acronym]);
  }

  function renderClueDetail(container) {
    const clue = result.clues[selectedClue];
    const { before, highlight, after } = window.ScamChecker.excerpt(result, clue);
    const quote = make('p', 'excerpt');
    quote.append(document.createTextNode(before), make('mark', '', highlight), document.createTextNode(after));
    const label = clue.variant === 'upiLink' ? t().paymentLinkLabel : clue.host ? t().hostnameLabel : t().excerptLabel;
    container.replaceChildren(make('p', 'eyebrow', label), quote, make('p', 'explanation', clueCopy(clue)[1]));
  }

  function renderResult() {
    const text = t();
    $('result-panel').classList.toggle('has-result', Boolean(result));
    resultContent.replaceChildren();
    if (!result) {
      resultContent.className = 'initial-state';
      const art = make('div', 'empty-art');
      art.setAttribute('aria-hidden', 'true');
      art.append(make('span', 'art-halo'), make('span', 'art-shield', '✓'), make('span', 'art-dot'));
      const title = make('h2', '', text.initialTitle);
      title.id = 'result-heading';
      const tip = make('div', 'result-tip');
      const tipIcon = make('span', '', '!');
      tipIcon.setAttribute('aria-hidden', 'true');
      tip.append(tipIcon, make('p', '', text.initialTip));
      resultContent.append(make('p', 'eyebrow', text.resultLabel), art, title, make('p', '', text.initialDescription), tip);
      return;
    }

    resultContent.className = 'result-detail';
    const verdict = make('div', `verdict ${result.level}`);
    const heading = make('h2');
    heading.id = 'result-heading';
    const icon = make('span', 'verdict-icon', result.level === 'safe' ? '✓' : '!');
    icon.setAttribute('aria-hidden', 'true');
    heading.append(icon, document.createTextNode(text[result.level]));
    verdict.append(heading, make('p', '', text[`${result.level}Description`]));
    resultContent.append(make('p', 'eyebrow', text.resultLabel), verdict);

    const noticed = make('section', 'result-section');
    noticed.append(make('h3', '', text.noticed));
    if (!result.clues.length) {
      noticed.append(make('p', '', text.noClues));
    } else {
      noticed.append(make('p', 'clue-heading', text.signs));
      const group = make('div', 'clue-list');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', text.signs);
      const detail = make('div', 'clue-detail');
      detail.setAttribute('aria-live', 'polite');
      result.clues.forEach((clue, index) => {
        const choice = button(clueCopy(clue)[0], 'clue-button');
        choice.setAttribute('aria-pressed', String(index === selectedClue));
        choice.addEventListener('click', () => {
          selectedClue = index;
          group.querySelectorAll('button').forEach((item, position) => item.setAttribute('aria-pressed', String(position === index)));
          renderClueDetail(detail);
        });
        group.append(choice);
      });
      renderClueDetail(detail);
      noticed.append(group, detail);
    }
    const next = make('section', 'result-section');
    next.append(make('h3', '', text.next), list(actionTexts()));
    const trust = make('section', 'trust-section');
    const copy = button(text.copy, 'secondary-button');
    const feedback = make('p', 'copy-feedback');
    feedback.setAttribute('role', 'status');
    feedback.hidden = true;
    copy.addEventListener('click', async () => {
      const summary = safeSummary();
      const clipboard = navigator.clipboard;
      trust.querySelector('.summary-fallback')?.remove();
      feedback.hidden = false;
      try {
        if (!clipboard?.writeText) throw new Error('Clipboard unavailable');
        await clipboard.writeText(summary);
        feedback.textContent = t().copied;
      } catch {
        feedback.textContent = t().copyFallback;
        const fallback = make('textarea', 'summary-fallback');
        fallback.readOnly = true;
        fallback.value = summary;
        fallback.setAttribute('aria-label', t().summaryTitle);
        trust.append(fallback);
        fallback.focus();
        fallback.select();
      }
    });
    trust.append(make('h3', '', text.ask), copy);
    const read = button(text.read, 'secondary-button read-button');
    read.addEventListener('click', toggleSpeech);
    const speechFeedback = make('p', 'copy-feedback speech-feedback');
    speechFeedback.setAttribute('role', 'status');
    speechFeedback.hidden = true;
    trust.append(read, feedback, speechFeedback);
    resultContent.append(noticed, next, trust);
    renderSpeech();
  }

  function renderSpeech() {
    const read = resultContent.querySelector('.read-button');
    const feedback = resultContent.querySelector('.speech-feedback');
    if (!read || !feedback) return;
    const active = speechState === 'preparing' || speechState === 'playing';
    read.textContent = active ? t().stopReading : t().read;
    read.setAttribute('aria-pressed', String(active));
    feedback.hidden = speechState === 'idle';
    feedback.textContent = t()[{ preparing: 'speechPreparing', playing: 'speechPlaying', failed: 'speechFailed' }[speechState]] || '';
  }

  function stopSpeech() {
    speechController?.abort();
    speechController = null;
    speechState = 'idle';
    renderSpeech();
  }

  async function toggleSpeech() {
    if (speechController) {
      stopSpeech();
      return;
    }
    const controller = new AbortController();
    speechController = controller;
    speechState = 'preparing';
    renderSpeech();
    try {
      await window.ScamMedia.speak(spokenSummary(), language, {
        signal: controller.signal,
        onPlaying: () => {
          if (speechController !== controller) return;
          speechState = 'playing';
          renderSpeech();
        }
      });
      if (speechController === controller) speechState = 'idle';
    } catch {
      if (speechController === controller) speechState = 'failed';
    } finally {
      if (speechController === controller) {
        speechController = null;
        renderSpeech();
      }
    }
  }

  function renderOCR() {
    const reading = ocrState === 'reading';
    const status = $('ocr-status');
    const progress = $('ocr-progress');
    status.hidden = ocrState === 'idle';
    status.classList.toggle('ocr-read-failed', ocrState === 'failed' || ocrState === 'empty');
    $('ocr-message').textContent = t()[{ reading: 'ocrReading', ready: 'ocrReady', empty: 'ocrEmpty', failed: 'ocrFailed' }[ocrState]] || '';
    progress.hidden = !reading;
    progress.setAttribute('aria-label', t().ocrReading);
    if (ocrProgress === null) progress.removeAttribute('value');
    else progress.value = Math.round(ocrProgress * 100);
    input.disabled = reading && mode === 'screenshot';
    $('check-form').querySelector('[type="submit"]').disabled = input.disabled;
  }

  function releaseImage() {
    imageGeneration++;
    ocrController?.abort();
    ocrController = null;
    ocrState = 'idle';
    ocrProgress = null;
    if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    pendingImageUrl = null;
    imageUrl = null;
    $('preview-image').removeAttribute('src');
    $('preview-box').hidden = true;
    fileInput.value = '';
    imageError = false;
    modeValues.screenshot = '';
    if (mode === 'screenshot') {
      input.value = '';
      inputError = null;
    }
    showErrors();
    renderOCR();
  }

  async function loadImage(file) {
    releaseImage();
    clearResult();
    if (!file) return;
    if (!/\.(png|jpe?g)$/i.test(file.name) || file.type && !['image/png', 'image/jpeg'].includes(file.type)) {
      imageError = true;
      showErrors();
      return;
    }
    const generation = imageGeneration;
    const objectUrl = URL.createObjectURL(file);
    pendingImageUrl = objectUrl;
    ocrState = 'reading';
    renderOCR();
    const testImage = new Image();
    testImage.src = objectUrl;
    try {
      await testImage.decode();
      if (generation !== imageGeneration) return;
      pendingImageUrl = null;
      imageUrl = objectUrl;
      $('preview-image').src = imageUrl;
      $('preview-box').hidden = false;
    } catch {
      if (generation !== imageGeneration) return;
      URL.revokeObjectURL(objectUrl);
      pendingImageUrl = null;
      imageError = true;
      ocrState = 'idle';
      showErrors();
      renderOCR();
      return;
    }

    const controller = new AbortController();
    ocrController = controller;
    try {
      const recognized = await window.ScamMedia.recognize(file, {
        signal: controller.signal,
        onProgress: progress => {
          if (generation !== imageGeneration) return;
          ocrProgress = progress;
          renderOCR();
        }
      });
      if (generation !== imageGeneration) return;
      modeValues.screenshot = recognized;
      if (mode === 'screenshot') input.value = recognized;
      ocrState = recognized ? 'ready' : 'empty';
    } catch {
      if (generation !== imageGeneration) return;
      ocrState = 'failed';
    } finally {
      if (generation === imageGeneration) {
        ocrController = null;
        ocrProgress = null;
        renderOCR();
      }
    }
  }

  function reset() {
    Object.keys(modeValues).forEach(key => { modeValues[key] = ''; });
    input.value = '';
    inputError = null;
    releaseImage();
    clearResult();
    stopSpeech();
    showErrors();
    input.focus();
  }

  function makeSamples() {
    t().samples.forEach((sample, i) => {
      const card = button('', `sample-card reveal ${sample[0] === 'ordinary' ? 'ordinary' : ''}`);
      card.style.setProperty('--reveal-delay', `${(i % 3) * 50}ms`);
      const icon = make('span', 'sample-icon', sampleIcons[i]);
      icon.setAttribute('aria-hidden', 'true');
      const content = make('span', 'sample-text');
      content.append(make('span', 'sample-title'), make('span', 'sample-description'));
      const arrow = make('span', 'sample-arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      card.append(icon, content, arrow);
      card.addEventListener('click', () => {
        setMode('message');
        input.value = t().samples[i][3];
        modeValues.message = input.value;
        submitCheck();
        input.focus({ preventScroll: true });
        $('check').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
      });
      $('sample-grid').append(card);
    });
    t().tips.forEach((tip, index) => {
      const card = make('article', 'tip-card reveal');
      card.style.setProperty('--reveal-delay', `${index * 50}ms`);
      const icon = make('span', 'tip-icon', ['⏸', '✓', '☎'][index]);
      icon.setAttribute('aria-hidden', 'true');
      card.append(icon, make('h3'), make('p'));
      $('tips-grid').append(card);
    });
  }

  function updateSamples() {
    [...$('sample-grid').children].forEach((card, index) => {
      const sample = t().samples[index];
      card.querySelector('.sample-title').textContent = sample[1];
      card.querySelector('.sample-description').textContent = sample[2];
      card.setAttribute('aria-label', `${t().trySample} — ${sample[1]}, ${sample[2]}`);
    });
    [...$('tips-grid').children].forEach((card, index) => {
      card.querySelector('h3').textContent = t().tips[index][1];
      card.querySelector('p').textContent = t().tips[index][2];
    });
  }

  function renderHelp() {
    const text = t();
    const content = $('help-content');
    document.querySelectorAll('[data-help]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.help === helpChoice)));
    content.replaceChildren();
    if (helpChoice === 'acted') {
      content.append(make('h3', '', text.helpActedTitle), list(text.helpActedSteps, true));
    } else {
      content.append(make('h3', '', text.helpUnactedTitle), list(actionTexts()));
    }
  }

  function renderQuiz() {
    document.querySelectorAll('[data-quiz]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.quiz === quizChoice)));
    $('quiz-feedback').hidden = !quizChoice;
    $('quiz-feedback').textContent = quizChoice ? t()[quizChoice === 'good' ? 'quizCorrect' : 'quizIncorrect'] : '';
  }

  function updateLanguage(next) {
    language = next;
    stopSpeech();
    document.documentElement.lang = language;
    document.title = language === 'en' ? 'ScamSaathi — Check before you click' : 'ScamSaathi — ಕ್ಲಿಕ್ ಮಾಡುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ';
    document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t()[node.dataset.i18n]; });
    $('lang-en').setAttribute('aria-pressed', String(language === 'en'));
    $('lang-kn').setAttribute('aria-pressed', String(language === 'kn'));
    $('large-text').querySelector('[data-i18n]').textContent = t()[document.documentElement.classList.contains('large-text') ? 'small' : 'larger'];
    document.querySelector('nav').setAttribute('aria-label', language === 'kn' ? 'ಮುಖ್ಯ ನ್ಯಾವಿಗೇಶನ್' : 'Main navigation');
    document.querySelector('.language-switch').setAttribute('aria-label', language === 'kn' ? 'ಭಾಷೆ' : 'Language');
    document.querySelector('.mode-switch').setAttribute('aria-label', t().checkerDescription);
    document.querySelector('.help-choices').setAttribute('aria-label', t().helpTitle);
    updateInput();
    renderResult();
    updateSamples();
    renderHelp();
    renderQuiz();
    if (result) $('announcement').textContent = `${t()[result.level]}. ${t()[`${result.level}Description`]}`;
  }

  function setupReveals() {
    if (!('IntersectionObserver' in window) || reducedMotion.matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add('reveal-pending');
      observer.observe(element);
      element.addEventListener('focusin', () => {
        element.classList.add('reveal-visible');
        observer.unobserve(element);
      }, { once: true });
    });
    reducedMotion.addEventListener('change', event => {
      if (!event.matches) return;
      observer.disconnect();
      document.querySelectorAll('.reveal-pending').forEach(element => element.classList.add('reveal-visible'));
    });
  }

  document.querySelectorAll('[data-mode]').forEach(node => node.addEventListener('click', () => setMode(node.dataset.mode)));
  input.addEventListener('input', () => {
    modeValues[mode] = input.value;
    inputError = null;
    clearResult();
    showErrors();
  });
  $('check-form').addEventListener('submit', event => { event.preventDefault(); submitCheck(); });
  fileInput.addEventListener('change', () => loadImage(fileInput.files[0]));
  $('remove-image').addEventListener('click', () => { releaseImage(); clearResult(); fileInput.focus(); });
  $('reset').addEventListener('click', reset);
  $('lang-en').addEventListener('click', () => updateLanguage('en'));
  $('lang-kn').addEventListener('click', () => updateLanguage('kn'));
  $('large-text').addEventListener('click', () => {
    const active = document.documentElement.classList.toggle('large-text');
    $('large-text').setAttribute('aria-pressed', String(active));
    $('large-text').querySelector('[data-i18n]').textContent = t()[active ? 'small' : 'larger'];
  });
  document.querySelectorAll('[data-help]').forEach(node => node.addEventListener('click', () => { helpChoice = node.dataset.help; renderHelp(); }));
  document.querySelectorAll('[data-quiz]').forEach(node => node.addEventListener('click', () => { quizChoice = node.dataset.quiz; renderQuiz(); }));
  makeSamples();
  updateLanguage('en');
  setupReveals();
})();
