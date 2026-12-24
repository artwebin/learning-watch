import { useCallback, useEffect, useState } from 'react';
import { audio } from '../engine/audioEngine';
import type { Chore } from '../engine/chores';
import { ownedGear, type Outfit } from '../engine/outfit';
import type { Progress } from '../engine/progress';
import type { Routine } from '../engine/routine';
import { addProfile, loadStore, removeProfile, saveStore, type Profile, type ProfileStore } from '../lib/profiles';

export function useProfiles() {
  const [store, setStore] = useState<ProfileStore>(loadStore);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const failed = !saveStore(store);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reports the result of the write
    setSaveFailed(failed);
  }, [store]);

  useEffect(() => audio.setEnabled(!store.muted), [store.muted]);

  const updateActive = useCallback((update: (profile: Profile) => Profile) => {
    setStore(prev => ({
      ...prev,
      profiles: prev.profiles.map(p => (p.id === prev.activeId ? update(p) : p)),
    }));
  }, []);

  return {
    store,
    saveFailed,
    active: store.profiles.find(p => p.id === store.activeId) ?? null,
    updateProgress: (update: (progress: Progress) => Progress) =>
      updateActive(p => ({ ...p, progress: update(p.progress) })),
    setReadAloud: (readAloud: boolean) => updateActive(p => ({ ...p, readAloud })),
    setOutfit: (outfit: Outfit) => updateActive(p => ({ ...p, outfit })),
    markGearSeen: () => updateActive(p => ({ ...p, seenGear: ownedGear(p.progress).map(g => g.id) })),
    setChores: (id: string, chores: Chore[] | null) => setStore(prev => ({
      ...prev,
      profiles: prev.profiles.map(p => (p.id === id ? { ...p, chores } : p)),
    })),
    setRoutine: (id: string, routine: Routine) => setStore(prev => ({
      ...prev,
      profiles: prev.profiles.map(p => (p.id === id ? { ...p, routine } : p)),
    })),
    setMuted: (muted: boolean) => setStore(prev => ({ ...prev, muted })),
    replaceStore: setStore,
    create: (name: string, avatar: string) => setStore(prev => addProfile(prev, name, avatar)),
    select: (id: string | null) => setStore(prev => ({ ...prev, activeId: id })),
    remove: (id: string) => setStore(prev => removeProfile(prev, id)),
  };
}
