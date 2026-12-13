import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '../storage';

type Ctx = [Settings, (patch: Partial<Settings>) => void];
const SettingsContext = createContext<Ctx>([DEFAULT_SETTINGS, () => undefined]);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    loadSettings()
      .then(setSettings, () => undefined)
      .finally(() => setLoaded(true));
  }, []);
  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      void saveSettings(next);
      return next;
    });
  }, []);
  if (!loaded) return null;
  return <SettingsContext.Provider value={[settings, update]}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  return useContext(SettingsContext);
}
