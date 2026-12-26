import { useSyncExternalStore } from 'react';

/** Chrome, Edge and Android offer installation through this event; Safari and Firefox don't have it. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches
  || (navigator as { standalone?: boolean }).standalone === true; // iPhone and iPad

let promptEvent: InstallPromptEvent | null = null;
let installed = false;
let offlineReady = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Call once, before rendering: the browser sends the event only once and early. */
export const startInstallSupport = () => {
  installed = isStandalone();
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); // offered from the parents' tools instead of a banner in front of the child
    promptEvent = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    promptEvent = null;
    notify();
  });

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').then(
    // Look for a new release now; the browser alone may put it off. Without the internet this fails harmlessly.
    registration => registration.update().catch(() => undefined),
    e => console.warn('Offline support failed', e),
  );
  void navigator.serviceWorker.ready.then(() => {
    offlineReady = true;
    notify();
  });
  // An installed app may ask the browser not to clear the saved progress when space runs low.
  if (installed) void navigator.storage?.persist?.();
};

export const useInstalled = () => useSyncExternalStore(subscribe, () => installed);
/** True once the browser is willing to show its own installation dialog. */
export const useCanPrompt = () => useSyncExternalStore(subscribe, () => promptEvent !== null);
export const useOfflineReady = () => useSyncExternalStore(subscribe, () => offlineReady);

/** Shows the browser's own dialog. Returns false when the browser doesn't offer one. */
export const promptInstall = (): boolean => {
  if (!promptEvent) return false;
  void promptEvent.prompt();
  promptEvent = null; // each event can be used once; the browser sends a new one if declined
  notify();
  return true;
};
