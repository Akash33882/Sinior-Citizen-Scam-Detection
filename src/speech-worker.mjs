import createEspeak from '/vendor/speech/espeak-ng.js';

self.addEventListener('message', async ({ data }) => {
  try {
    const engine = await createEspeak({
      arguments: ['-v', data.language === 'kn' ? 'kn' : 'en-in', '-s', '140', '-b', '1', '-w', '/result.wav', data.text],
      print: () => {},
      printErr: () => {}
    });
    const wav = engine.FS.readFile('/result.wav').slice().buffer;
    engine.FS.unlink('/result.wav');
    self.postMessage({ type: 'result', value: wav }, [wav]);
  } catch {
    self.postMessage({ type: 'error' });
  }
}, { once: true });
