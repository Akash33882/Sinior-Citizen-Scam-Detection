(() => {
  'use strict';

  function runWorker(path, payload, { signal, onProgress, type = 'classic' } = {}) {
    return new Promise((resolve, reject) => {
      signal?.throwIfAborted();
      const worker = new Worker(path, { type });
      const timer = setTimeout(() => finish(reject, new Error('Local processing timed out')), 90000);
      const abort = () => finish(reject, new DOMException('Cancelled', 'AbortError'));
      const finish = (callback, value) => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
        worker.terminate();
        callback(value);
      };
      signal?.addEventListener('abort', abort, { once: true });
      worker.addEventListener('error', () => finish(reject, new Error('Local worker failed')));
      worker.addEventListener('message', ({ data }) => {
        if (data.type === 'progress') onProgress?.(data.progress);
        if (data.type === 'result') finish(resolve, data.value);
        if (data.type === 'error') finish(reject, new Error('Local processing failed'));
      });
      worker.postMessage(payload);
    });
  }

  function recognize(file, { signal, onProgress }) {
    return runWorker('/src/ocr-worker.js', { file }, { signal, onProgress });
  }

  function availableVoice(language) {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return null;
    const voices = speechSynthesis.getVoices().filter(voice => voice.localService && voice.lang.toLowerCase().startsWith(language));
    return voices.find(voice => voice.lang.toLowerCase() === `${language}-in`) || voices[0] || null;
  }

  function speakWithNativeVoice(text, language, voice, signal, onPlaying) {
    return new Promise((resolve, reject) => {
      signal.throwIfAborted();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = `${language}-IN`;
      utterance.voice = voice;
      utterance.rate = 0.9;
      const finish = (callback, value) => {
        signal.removeEventListener('abort', abort);
        callback(value);
      };
      const abort = () => {
        speechSynthesis.cancel();
        finish(reject, new DOMException('Cancelled', 'AbortError'));
      };
      signal.addEventListener('abort', abort, { once: true });
      utterance.onstart = onPlaying;
      utterance.onend = () => finish(resolve);
      utterance.onerror = () => finish(reject, new Error('Local voice failed'));
      speechSynthesis.speak(utterance);
    });
  }

  async function speakWithEngine(text, language, signal, onPlaying) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error('Audio playback unavailable');
    const audio = new AudioContextClass();
    const resumed = audio.resume();
    try {
      const wav = await runWorker('/src/speech-worker.mjs', { text, language }, { signal, type: 'module' });
      await resumed;
      signal.throwIfAborted();
      const buffer = await audio.decodeAudioData(wav);
      signal.throwIfAborted();
      await new Promise((resolve, reject) => {
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(audio.destination);
        const abort = () => {
          source.onended = null;
          source.stop();
          reject(new DOMException('Cancelled', 'AbortError'));
        };
        signal.addEventListener('abort', abort, { once: true });
        source.onended = () => {
          signal.removeEventListener('abort', abort);
          resolve();
        };
        source.start();
        onPlaying();
      });
    } finally {
      await audio.close();
    }
  }

  async function speak(text, language, { signal, onPlaying }) {
    const voice = availableVoice(language);
    if (voice) {
      await speakWithNativeVoice(text, language, voice, signal, onPlaying);
    } else {
      await speakWithEngine(text, language, signal, onPlaying);
    }
  }

  window.ScamMedia = { recognize, speak };
})();
