'use strict';

importScripts('/vendor/ocr/tesseract.min.js');

self.addEventListener('message', async ({ data }) => {
  let worker;
  try {
    worker = await Tesseract.createWorker(['eng', 'kan'], Tesseract.OEM.LSTM_ONLY, {
      workerPath: new URL('/vendor/ocr/worker.min.js', self.location.href).href,
      corePath: new URL('/vendor/ocr/core', self.location.href).href,
      langPath: new URL('/vendor/ocr/lang', self.location.href).href,
      workerBlobURL: false,
      cacheMethod: 'none',
      logger: message => {
        if (message.status === 'recognizing text') {
          self.postMessage({ type: 'progress', progress: message.progress });
        }
      },
      errorHandler: () => self.postMessage({ type: 'error' })
    });
    await worker.setParameters({ tessedit_pageseg_mode: Tesseract.PSM.SPARSE_TEXT });
    const { data: recognized } = await worker.recognize(data.file);
    const text = recognized.text.replace(/\s+/gu, ' ').trim();
    self.postMessage({ type: 'result', value: text });
  } catch {
    self.postMessage({ type: 'error' });
  } finally {
    if (worker) await worker.terminate();
  }
}, { once: true });
