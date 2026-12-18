const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.PORT || 4173);
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/src/styles.css', ['src/styles.css', 'text/css; charset=utf-8']],
  ['/src/checker.js', ['src/checker.js', 'text/javascript; charset=utf-8']],
  ['/src/content.js', ['src/content.js', 'text/javascript; charset=utf-8']],
  ['/src/app.js', ['src/app.js', 'text/javascript; charset=utf-8']],
  ['/src/local-media.js', ['src/local-media.js', 'text/javascript; charset=utf-8']],
  ['/src/ocr-worker.js', ['src/ocr-worker.js', 'text/javascript; charset=utf-8']],
  ['/src/speech-worker.mjs', ['src/speech-worker.mjs', 'text/javascript; charset=utf-8']],
  ['/vendor/ocr/tesseract.min.js', ['node_modules/tesseract.js/dist/tesseract.min.js', 'text/javascript; charset=utf-8']],
  ['/vendor/ocr/worker.min.js', ['node_modules/tesseract.js/dist/worker.min.js', 'text/javascript; charset=utf-8']],
  ['/vendor/ocr/lang/eng.traineddata.gz', ['node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'application/gzip']],
  ['/vendor/ocr/lang/kan.traineddata.gz', ['node_modules/@tesseract.js-data/kan/4.0.0_best_int/kan.traineddata.gz', 'application/gzip']],
  ['/vendor/speech/espeak-ng.js', ['node_modules/espeak-ng/dist/espeak-ng.js', 'text/javascript; charset=utf-8']],
  ['/vendor/speech/espeak-ng.wasm', ['node_modules/espeak-ng/dist/espeak-ng.wasm', 'application/wasm']]
]);

for (const variant of ['lstm', 'simd-lstm', 'relaxedsimd-lstm']) {
  const filename = `tesseract-core-${variant}.wasm.js`;
  files.set(`/vendor/ocr/core/${filename}`, [`node_modules/tesseract.js-core/${filename}`, 'text/javascript; charset=utf-8']);
}

http.createServer((request, response) => {
  const pathname = request.url.split('?')[0];
  const entry = files.get(pathname);
  if (!entry || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(entry ? 405 : 404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(entry ? 'Method not allowed' : 'Not found');
    return;
  }
  fs.readFile(path.join(__dirname, entry[0]), (error, contents) => {
    if (error) {
      response.writeHead(500);
      response.end('Unable to read local asset');
      return;
    }
    response.writeHead(200, {
      'Content-Type': entry[1],
      'Content-Length': contents.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"
    });
    response.end(request.method === 'HEAD' ? undefined : contents);
  });
}).listen(port, '127.0.0.1', () => console.log(`ScamSaathi is running at http://127.0.0.1:${port}`));
