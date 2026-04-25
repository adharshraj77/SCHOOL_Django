import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (t: 'dark' | 'light') => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        set({ theme: next });
      },
      setTheme: (t) => {
        document.documentElement.setAttribute('data-theme', t);
        set({ theme: t });
      },
    }),
    { name: 'educore-theme' }
  )
);

// Apply saved theme on init
const saved = localStorage.getItem('educore-theme');
if (saved) {
  try {
    const parsed = JSON.parse(saved);
    document.documentElement.setAttribute('data-theme', parsed.state?.theme || 'dark');
  } catch {}
}
