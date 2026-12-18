const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createWorker, OEM, PSM } = require('tesseract.js');
const { analyze } = require('../src/checker');

test('offline English and Kannada OCR extract messages usable by the checker', { timeout: 45000 }, async () => {
  const modelDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'scamsaathi-ocr-'));
  let worker;
  try {
    for (const language of ['eng', 'kan']) {
      const packageDirectory = path.dirname(require.resolve(`@tesseract.js-data/${language}`));
      const filename = `${language}.traineddata.gz`;
      await fs.copyFile(path.join(packageDirectory, '4.0.0_best_int', filename), path.join(modelDirectory, filename));
    }
    worker = await createWorker(['eng', 'kan'], OEM.LSTM_ONLY, {
      langPath: modelDirectory,
      cacheMethod: 'none'
    });
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    for (const fixture of ['english.png', 'kannada.png']) {
      const { data } = await worker.recognize(path.join(__dirname, 'fixtures', fixture));
      const text = data.text.replace(/\s+/gu, ' ').trim();
      assert.match(text, /OTP/i, fixture);
      assert.equal(analyze(text, 'screenshot').level, 'dangerous', `${fixture}: ${text}`);
    }
  } finally {
    if (worker) await worker.terminate();
    for (const filename of ['eng.traineddata.gz', 'kan.traineddata.gz']) {
      await fs.rm(path.join(modelDirectory, filename), { force: true });
    }
    await fs.rmdir(modelDirectory);
  }
});

test('bundled Kannada speech engine generates a playable WAV', { timeout: 15000 }, async () => {
  const { default: createEspeak } = await import('espeak-ng');
  const engine = await createEspeak({
    arguments: ['-v', 'kn', '-s', '140', '-b', '1', '-w', '/result.wav', 'ಈ ಸಂದೇಶದ ಬಗ್ಗೆ ಎಚ್ಚರಿಕೆಯಿಂದಿರಿ.'],
    print: () => {},
    printErr: () => {}
  });
  const wav = Buffer.from(engine.FS.readFile('/result.wav'));
  assert.equal(wav.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(wav.subarray(8, 12).toString('ascii'), 'WAVE');
  assert.ok(wav.length > 44);
  engine.FS.unlink('/result.wav');
});
