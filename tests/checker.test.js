const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { analyze, excerpt, parseLink } = require('../src/checker');

const examples = [
  ['Send me your OTP now', 'dangerous'],
  ['Enter your UPI PIN to receive your refund', 'dangerous'],
  ['Your electricity will be cut tonight. Pay now at https://bills-help.invalid', 'dangerous'],
  ['Can we talk at 5 pm?', 'safe'],
  ['Never share your OTP with anyone', 'safe'],
  ['https://parcel-check.invalid', 'suspicious'],
  ['ನಿಮ್ಮ OTP ಈಗಲೇ ಕಳುಹಿಸಿ', 'dangerous'],
  ['ಯಾರಿಗೂ OTP ಹಂಚಿಕೊಳ್ಳಬೇಡಿ', 'safe'],
  ['Your bank will never ask you to share your OTP.', 'safe'],
  ['Mom, it’s me. I have a new number. Send money urgently.', 'dangerous']
];

for (const [message, level] of examples) {
  test(`${level}: ${message}`, () => assert.equal(analyze(message).level, level));
}

test('validates blank input and malformed links', () => {
  assert.equal(analyze('  ').error, 'empty');
  for (const value of ['not a link', 'https://', 'javascript:alert(1)', 'https://some..invalid', '<a>https://example.invalid</a>']) {
    assert.equal(analyze(value, 'link').error, 'invalidLink', value);
  }
  assert.equal(analyze('https://parcel-check.invalid', 'link').level, 'suspicious');
  assert.equal(parseLink('https://user:pass@bank-check.invalid').hostname, 'bank-check.invalid');
});

test('exposes a hostname only for a URL finding and recognizes shortened links', () => {
  const result = analyze('https://bit.ly/my-secret-path?token=123456', 'link');
  assert.equal(result.clues[0].variant, 'short');
  assert.deepEqual(excerpt(result, result.clues[0]), { before: '', highlight: 'bit.ly', after: '' });
});

test('recognizes inert UPI payment links without exposing the payee address', () => {
  const result = analyze('upi://pay?pa=demo@bank&am=500', 'link');
  assert.equal(result.level, 'suspicious');
  assert.equal(result.category, 'upi');
  assert.equal(result.clues[0].variant, 'upiLink');
  assert.equal(excerpt(result, result.clues[0]).highlight, 'pay');
  assert.equal(analyze('upi://pay', 'link').error, 'invalidLink');
});

test('redacts codes, phone numbers and account numbers in clue excerpts', () => {
  const result = analyze('Call +91 98765 43210. Send me your OTP 123456 for account 9876543210');
  const parts = excerpt(result, result.clues[0]);
  const text = parts.before + parts.highlight + parts.after;
  assert.doesNotMatch(text, /123456|98765|43210|9876543210/);
  assert.match(parts.highlight, /Send me your OTP/i);
});

test('detects specific refund and relative categories', () => {
  assert.equal(analyze('Enter your UPI PIN to receive your refund').refund, true);
  assert.equal(analyze('My new number. Please send money.').category, 'relative');
});

test('recognizes the account-lock warning and link in a scam screenshot', () => {
  const result = analyze('Example Bank: Your account is temporarily locked. Please log in at http://bank-check.invalid to secure your account.');
  assert.equal(result.level, 'dangerous');
  assert.equal(result.category, 'bank');
  assert.ok(result.clues.some(clue => clue.id === 'threat'));
  assert.ok(result.clues.some(clue => clue.id === 'link'));
});

test('all fictional examples run through the same checker in either language', () => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/content.js'), 'utf8'), sandbox);
  for (const [language, content] of Object.entries(sandbox.window.ScamContent)) {
    for (const [category, , , message] of content.samples) {
      const result = analyze(message);
      assert.equal(result.category, category === 'ordinary' ? 'general' : category, `${language}: ${category}`);
      assert.equal(result.level === 'safe', category === 'ordinary', `${language}: ${category}`);
      assert.ok(result.clues.length <= 3);
      if (category !== 'ordinary') assert.ok(result.clues.length > 0);
    }
  }
});
