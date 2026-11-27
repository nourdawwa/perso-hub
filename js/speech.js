// Audio pronunciation via the browser's built-in German speech synthesis.
// Fully client-side — no audio files, no network.

let cachedVoice = null;

function pickGermanVoice() {
  if (!('speechSynthesis' in window)) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  cachedVoice =
    voices.find((v) => v.lang === 'de-DE' && /google|deutsch|german/i.test(v.name)) ??
    voices.find((v) => v.lang === 'de-DE') ??
    voices.find((v) => v.lang?.startsWith('de')) ??
    null;
  return cachedVoice;
}

if ('speechSynthesis' in window) {
  // voices load asynchronously in most browsers
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    cachedVoice = null;
    pickGermanVoice();
  });
}

export function speechAvailable() {
  return 'speechSynthesis' in window;
}

/** Speak a German phrase. Cancels anything still playing. */
export function speak(text) {
  if (!('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.rate = 0.95;
    u.pitch = 1;
    const v = pickGermanVoice();
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch {
    /* speech not available: silent no-op */
  }
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch { /* ignore */ }
  }
}
