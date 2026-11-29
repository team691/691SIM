import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = '691sim-theme';

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncColorSchemeMeta(content: 'light' | 'dark' | 'light dark') {
  let meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'color-scheme');
    document.head.prepend(meta);
  }
  meta.setAttribute('content', content);
}

function readStoredOverride(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* ignore */
  }
  return null;
}

function applyResolvedTheme(theme: Theme, metaContent: 'light' | 'dark' | 'light dark') {
  document.documentElement.dataset.theme = theme;
  syncColorSchemeMeta(metaContent);
}

function persistOverride(theme: Theme | null) {
  try {
    if (theme == null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
}

function readInitialTheme(): { theme: Theme; metaContent: 'light' | 'dark' | 'light dark' } {
  const override = readStoredOverride();
  if (override) return { theme: override, metaContent: override };
  return { theme: systemTheme(), metaContent: 'light dark' };
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    const initial = readInitialTheme();
    applyResolvedTheme(initial.theme, initial.metaContent);
    return initial.theme;
  });

  const applyOverride = useCallback((override: Theme | null) => {
    if (override == null) {
      persistOverride(null);
      const resolved = systemTheme();
      applyResolvedTheme(resolved, 'light dark');
      setThemeState(resolved);
      return;
    }
    persistOverride(override);
    applyResolvedTheme(override, override);
    setThemeState(override);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const target: Theme = current === 'light' ? 'dark' : 'light';
      const system = systemTheme();
      if (target === system) {
        persistOverride(null);
        applyResolvedTheme(system, 'light dark');
        return system;
      }
      persistOverride(target);
      applyResolvedTheme(target, target);
      return target;
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = () => {
      if (readStoredOverride() != null) return;
      const resolved = systemTheme();
      applyResolvedTheme(resolved, 'light dark');
      setThemeState(resolved);
    };
    mq.addEventListener('change', onSchemeChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const override = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
      applyOverride(override);
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mq.removeEventListener('change', onSchemeChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [applyOverride]);

  return { theme, setTheme: applyOverride, toggleTheme };
}
