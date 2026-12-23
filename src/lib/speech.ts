import { useSyncExternalStore } from 'react';
import { toSpeech } from '../engine/slovenianTime';

/** Reading aloud with the voices of the browser or the operating system. */
const synth: SpeechSynthesis | undefined = window.speechSynthesis;

const findVoice = (): SpeechSynthesisVoice | undefined => {
  const voices = synth?.getVoices().filter(v => /^sl\b/i.test(v.lang)) ?? [];
  return voices.find(v => v.localService) ?? voices[0]; // a local voice also works offline
};

// Browsers may load the voices a moment after the page.
const subscribe = (onChange: () => void) => {
  synth?.addEventListener?.('voiceschanged', onChange);
  return () => synth?.removeEventListener?.('voiceschanged', onChange);
};

/** Whether this device can speak Slovenian. */
export const useCanSpeak = (): boolean =>
  useSyncExternalStore(subscribe, () => findVoice() !== undefined);

export const stopSpeaking = () => synth?.cancel();

export const speak = (text: string) => {
  const voice = findVoice();
  if (!synth || !voice) return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(toSpeech(text));
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9; // a little slower for children
  synth.speak(utterance);
};
