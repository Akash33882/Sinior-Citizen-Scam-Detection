(function (root) {
  'use strict';

  const rules = [
    { id: 'refundPin', category: 'upi', strong: true, pattern: /(?:enter|type|use|share|provide|confirm)\s+(?:your\s+)?(?:UPI\s*)?PIN[^.!?\n]{0,55}(?:receive|refund|cashback|credit)|(?:refund|receive money|cashback)[^.!?\n]{0,65}(?:enter|type|provide|share)\s+(?:your\s+)?(?:UPI\s*)?PIN|(?:ಮರುಪಾವತಿ|ಹಣ ಸ್ವೀಕರಿ|ಕ್ಯಾಶ್‌?ಬ್ಯಾಕ್)[^.!?\n]{0,60}(?:ಯುಪಿಐ|UPI)?\s*(?:ಪಿನ್|PIN)[^.!?\n]{0,30}(?:ನಮೂದಿಸಿ|ಹಾಕಿ|ನೀಡಿ)|(?:UPI\s*PIN|ಯುಪಿಐ ಪಿನ್|ಪಿನ್)[^.!?\n]{0,50}(?:ನಮೂದಿಸಿ|ಹಾಕಿ)[^.!?\n]{0,45}(?:ಮರುಪಾವತಿ|ಹಣ ಸ್ವೀಕರಿ)/iu },
    { id: 'secret', category: 'upi', strong: true, pattern: /\b(?:send|share|give|tell|provide|reveal|disclose|enter|type|submit|reply(?:\s+with)?|confirm|forward|text|read out)\b[^.!?\n]{0,45}?\b(?:OTP|(?:UPI\s*)?PIN|CVV|password|one[- ]time (?:password|code)|verification code)\b|(?:OTP|ಒಟಿಪಿ|ಓಟಿಪಿ|ಪಿನ್|PIN|ಪಾಸ್‌?ವರ್ಡ್|CVV)[^.!?\n]{0,35}(?:ಕಳುಹಿಸಿ|ಹಂಚಿಕೊಳ್ಳಿ|ಹೇಳಿ|ನೀಡಿ|ನಮೂದಿಸಿ|ಹಾಕಿ)|(?:ಕಳುಹಿಸಿ|ಹಂಚಿಕೊಳ್ಳಿ|ಹೇಳಿ|ನೀಡಿ|ನಮೂದಿಸಿ)[^.!?\n]{0,35}(?:OTP|ಒಟಿಪಿ|ಓಟಿಪಿ|ಪಿನ್|PIN|ಪಾಸ್‌?ವರ್ಡ್|CVV)/iu },
    { id: 'threat', pattern: /\b(?:arrest(?:ed)?|jail|legal action|court case|account\s+(?:(?:is|will be|has been|was)\s+)?(?:temporarily\s+)?(?:blocked|closed|suspended|frozen|locked)|(?:electricity|power) (?:will be |is being )?(?:cut|disconnect(?:ed)?)|disconnect(?:ed)? tonight|police case)\b|ಬಂಧನ|ಬಂಧಿಸಲಾಗುತ್ತದೆ|ಜೈಲು|ಕಾನೂನು ಕ್ರಮ|ಖಾತೆ[^.!?\n]{0,30}(?:ನಿರ್ಬಂಧ|ಮುಚ್ಚ|ಸ್ಥಗಿತ)|ವಿದ್ಯುತ್[^.!?\n]{0,30}(?:ಕಡಿತ|ಬಂದ್|ಸ್ಥಗಿತ)/iu },
    { id: 'payment', pattern: /\b(?:pay(?:ment)?\s+(?:now|immediately|today|a fee|the fee|₹|rs\.?\s*\d|\d)|send\s+(?:me\s+|us\s+)?(?:money|₹|rs\.?\s*\d|\d)|transfer\s+(?:money|funds|₹|rs\.?\s*\d|\d)|(?:processing|registration|delivery|customs|release|verification|joining) fee|UPI collect request|approve\s+(?:a |the )?(?:collect|payment) request|scan\s+(?:the |this |a )?QR(?: code)?)\b|ಹಣ\s*(?:ಕಳುಹಿಸಿ|ಪಾವತಿಸಿ|ನೀಡಿ|ವರ್ಗಾಯಿಸಿ)|(?:ಶುಲ್ಕ|ರೂಪಾಯಿ|ಬಿಲ್)\s*(?:ಪಾವತಿಸಿ|ಕಟ್ಟಿ)|ಪಾವತಿಸಿ|UPI\s*collect/iu },
    { id: 'urgency', pattern: /\b(?:urgent(?:ly)?|immediately|act now|pay now|right now|last chance|final warning|within\s+\d+\s*(?:minutes?|hours?)|today only|expires?\s+(?:today|tonight)|before midnight|tonight)\b|ತಕ್ಷಣ|ಈಗಲೇ|ಕೂಡಲೇ|ಕೊನೆಯ ಅವಕಾಶ|ಇಂದೇ|ಇವತ್ತೇ|ಇಂದು ರಾತ್ರಿ|ತುರ್ತು/iu },
    { id: 'bank', category: 'bank', pattern: /\b(?:KYC\s*(?:update|verification|expired|pending|incomplete)|(?:update|verify|complete|renew)\s+(?:your\s+)?(?:bank\s+)?KYC|bank\b[^.!?\n]{0,45}\baccount[^.!?\n]{0,45}(?:verify|blocked|suspended|frozen|locked))\b|(?:KYC|ಕೆವೈಸಿ)[^.!?\n]{0,30}(?:ಅಪ್‌?ಡೇಟ್|ನವೀಕರಿಸಿ|ಪರಿಶೀಲಿಸಿ|ಮುಕ್ತಾಯ)|ಬ್ಯಾಂಕ್ ಖಾತೆ[^.!?\n]{0,30}(?:ನಿರ್ಬಂಧ|ಸ್ಥಗಿತ|ಮುಚ್ಚ)/iu },
    { id: 'collect', category: 'upi', pattern: /\b(?:UPI collect|collect request|payment request|cashback link|refund link|scan[^.!?\n]{0,30}QR[^.!?\n]{0,30}(?:receive|refund|reward))\b|(?:ಯುಪಿಐ|UPI)[^.!?\n]{0,25}(?:ಕಲೆಕ್ಟ್|ಪಾವತಿ ವಿನಂತಿ)|ಮರುಪಾವತಿ ಲಿಂಕ್/iu },
    { id: 'prize', category: 'prize', pattern: /\b(?:won\s+(?:a\s+|the\s+|₹|rs\.?\s*)?(?:prize|lottery|reward|\d)|lottery winner|claim\s+(?:your\s+|a\s+)?(?:prize|reward|jackpot)|lucky draw|free gift)\b|ಬಹುಮಾನ\s*(?:ಗೆದ್ದ|ಪಡೆ|ಗೆದ್ದಿದ್ದೀರಿ)|ಲಾಟರಿ|ಅದೃಷ್ಟದ ಡ್ರಾ/iu },
    { id: 'courier', category: 'courier', pattern: /\b(?:parcel|courier|package|delivery)[^.!?\n]{0,50}(?:held|stuck|failed|undelivered|fee|customs|redeliver|address|pay)|(?:pay|fee|customs)[^.!?\n]{0,35}(?:parcel|courier|package|delivery)\b|(?:ಪಾರ್ಸೆಲ್|ಕೊರಿಯರ್|ಪ್ಯಾಕೇಜ್)[^.!?\n]{0,45}(?:ಶುಲ್ಕ|ಸಿಕ್ಕಿಹಾಕಿ|ವಿಳಾಸ|ಪಾವತಿಸಿ|ತಡೆ)/iu },
    { id: 'arrest', category: 'arrest', pattern: /\b(?:digital arrest|police officer|CBI officer|customs officer|money laundering case|video call interrogation|arrest warrant)\b|ಡಿಜಿಟಲ್ ಬಂಧನ|ಪೊಲೀಸ್ ಅಧಿಕಾರಿ|ಸಿಬಿಐ ಅಧಿಕಾರಿ|ಬಂಧನ ವಾರಂಟ್/iu },
    { id: 'electricity', category: 'electricity', pattern: /\b(?:electricity|power)\b[^.!?\n]{0,45}(?:cut|disconnect|suspend|overdue|bill due)|\b(?:cut|disconnect)\b[^.!?\n]{0,25}(?:electricity|power)|ವಿದ್ಯುತ್[^.!?\n]{0,35}(?:ಕಡಿತ|ಬಿಲ್|ಸ್ಥಗಿತ|ಬಂದ್)/iu },
    { id: 'investment', category: 'investment', pattern: /\b(?:guaranteed (?:returns?|profits?|income)|double your money|earn\s+(?:₹|rs\.?\s*)?\d+[^.!?\n]{0,25}(?:daily|per day)|work from home[^.!?\n]{0,45}(?:fee|deposit|earn)|job offer[^.!?\n]{0,35}(?:fee|deposit|pay)|investment opportunity|task[- ]based job)\b|ಖಚಿತ ಲಾಭ|ಹಣ ದ್ವಿಗುಣ|ಪ್ರತಿದಿನ[^.!?\n]{0,25}(?:ಗಳಿಸಿ|ಆದಾಯ)|ಉದ್ಯೋಗ[^.!?\n]{0,35}(?:ಶುಲ್ಕ|ಠೇವಣಿ)|ಹೂಡಿಕೆ ಅವಕಾಶ/iu },
    { id: 'relative', category: 'relative', pattern: /\b(?:new (?:phone )?number|lost (?:my|the) phone|phone (?:is |was )?(?:broken|lost)|(?:mum|mom|dad|amma|appa|son|daughter)[,.!\s]+(?:it'?s me|this is me))\b|ಹೊಸ (?:ಫೋನ್ )?ನಂಬರ್|ಹೊಸ ಸಂಖ್ಯೆ|ಫೋನ್ ಕಳೆದುಹೋಗಿದೆ|ಅಮ್ಮ[,.!\s]+ನಾನೇ|ಅಪ್ಪ[,.!\s]+ನಾನೇ/iu }
  ];

  const categoryPriority = ['refundPin', 'bank', 'electricity', 'arrest', 'relative', 'courier', 'prize', 'investment', 'collect', 'secret'];
  const cluePriority = ['refundPin', 'secret', 'threat', 'relative', 'payment', 'urgency', 'link', 'bank', 'collect', 'arrest', 'electricity', 'courier', 'prize', 'investment'];
  const urlPattern = /(?:https?:\/\/|upi:\/\/|www\.)[^\s<>"'“”]+|\b(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)(?::\d+)?(?:\/[^\s<>"'“”]*)?/giu;

  function parseLink(value) {
    const cleaned = value.trim().replace(/[),.;!?\]}]+$/u, '');
    if (!cleaned || /\s/u.test(cleaned) || /^(?!(?:https?|upi):)[a-z][a-z0-9+.-]*:\/\//iu.test(cleaned)) return null;
    try {
      const url = new URL(/^(?:https?|upi):\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`);
      if (url.protocol === 'upi:') return url.hostname === 'pay' && url.searchParams.get('pa') ? url : null;
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.') && !url.hostname.startsWith('[')) return null;
      if (!/^[\da-z.\-:[\]]+$/i.test(url.hostname) || url.hostname.includes('..')) return null;
      return url;
    } catch {
      return null;
    }
  }

  function isSafetyWarning(text, index, phrase) {
    const before = text.slice(Math.max(0, index - 55), index);
    const after = text.slice(index + phrase.length, index + phrase.length + 30);
    return /(?:\bnever|\bdo\s*not|\bdon['’]?t|\bshould\s*not|\bmust\s*not|\bavoid)\s+(?:(?:ever|ask|you|anyone|to|be|asked|request|anybody|please)\s+){0,5}$/iu.test(before) || /(?:ಹಂಚಿಕೊಳ್ಳಬೇಡಿ|ಹೇಳಬೇಡಿ|ನೀಡಬೇಡಿ|ಕಳುಹಿಸಬೇಡಿ|ನಮೂದಿಸಬೇಡಿ|ಹಾಕಬೇಡಿ)/u.test(phrase + after) || /(?:ಎಂದಿಗೂ|ಯಾರಿಗೂ)\s*$/u.test(before) && /ಬೇಡಿ/u.test(phrase + after);
  }

  function matchRule(text, rule) {
    const matches = text.matchAll(new RegExp(rule.pattern.source, `${rule.pattern.flags}g`));
    for (const match of matches) {
      if ((rule.id === 'secret' || rule.id === 'refundPin') && isSafetyWarning(text, match.index, match[0])) continue;
      return { id: rule.id, category: rule.category, strong: rule.strong, start: match.index, end: match.index + match[0].length };
    }
    return null;
  }

  function inspectLink(url, start, end) {
    if (url.protocol === 'upi:') return { id: 'link', category: 'upi', host: 'pay', variant: 'upiLink', start, end };
    const shortened = /^(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|shorturl\.at|goo\.gl)$/i.test(url.hostname);
    const unusual = url.username || url.password || url.protocol === 'http:' || /(?:^xn--|\.xn--)|^\d{1,3}(?:\.\d{1,3}){3}$|\[|(?:-){2,}/i.test(url.hostname);
    return { id: 'link', host: url.hostname, variant: shortened ? 'short' : unusual ? 'unusual' : 'unknown', start, end };
  }

  function linkClue(text) {
    for (const match of text.matchAll(urlPattern)) {
      if (match.index > 0 && text[match.index - 1] === '@') continue;
      const url = parseLink(match[0]);
      if (!url) continue;
      return inspectLink(url, match.index, match.index + match[0].length);
    }
    return null;
  }

  function analyze(text, mode = 'message') {
    const raw = String(text || '').trim();
    if (!raw) return { error: 'empty' };
    const parsed = mode === 'link' ? parseLink(raw) : null;
    if (mode === 'link' && !parsed) return { error: 'invalidLink' };

    const findings = mode === 'link' ? [] : rules.map(rule => matchRule(raw, rule)).filter(Boolean);
    const link = parsed ? inspectLink(parsed, 0, raw.length) : linkClue(raw);
    if (link) findings.push(link);
    const ids = new Set(findings.map(finding => finding.id));
    let category = categoryPriority.map(id => findings.find(finding => finding.id === id)?.category).find(Boolean) || (link ? link.category || 'link' : 'general');
    const scamContext = findings.some(finding => finding.category);
    const danger = findings.some(finding => finding.strong) ||
      ids.has('threat') && (ids.has('payment') || ids.has('link') || ids.has('secret')) ||
      ids.has('payment') && (scamContext || ids.has('urgency')) ||
      ids.has('relative') && ids.has('urgency') && ids.has('link');
    const suspicious = scamContext || ids.has('threat') || ids.has('payment') || ids.has('link');
    if (ids.has('refundPin')) category = 'upi';
    // One credential request is enough. Avoid displaying duplicate explanations for the same phrase.
    const clues = findings.filter(finding => !(ids.has('refundPin') && finding.id === 'secret'))
      .sort((a, b) => cluePriority.indexOf(a.id) - cluePriority.indexOf(b.id)).slice(0, 3);
    return { level: danger ? 'dangerous' : suspicious ? 'suspicious' : 'safe', category, clues: suspicious || danger ? clues : [], raw, refund: ids.has('refundPin') };
  }

  function mask(text) {
    // Keep the same character positions so redaction cannot shift highlight boundaries.
    const redact = value => value.replace(/[^\s]/g, '•');
    return text.replace(/(\b(?:account|a\/c|acct|otp|upi pin|pin|cvv|card|password)\s*(?:number|no\.?|is|code)?\s*[:=#-]?\s*)([\da-z]*\d[\da-z]*\b)/giu, (_, label, value) => label + redact(value))
      .replace(/(?:https?:\/\/|upi:\/\/|www\.)[^\s<>"'“”]+|[\w.+-]+@[\w.-]+|(?:\+?\d[\d\s().-]{2,}\d)|[\u0ce6-\u0cef]{4,}/giu, redact);
  }

  function excerpt(result, clue) {
    if (clue.host) return { before: '', highlight: mask(clue.host), after: '' };
    const text = mask(result.raw);
    const start = Math.max(0, clue.start - 32);
    const end = Math.min(text.length, clue.end + 32);
    return { before: (start ? '…' : '') + text.slice(start, clue.start), highlight: text.slice(clue.start, clue.end), after: text.slice(clue.end, end) + (end < text.length ? '…' : '') };
  }

  const api = { analyze, parseLink, excerpt, mask };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ScamChecker = api;
})(globalThis);
