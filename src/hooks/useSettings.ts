import { useState, useEffect } from 'react';

export interface ApiKeys {
  vapiKey: string;
  groqKey: string;
  geminiKey: string;
}

export type Theme = 'dark' | 'light';

export function useSettings() {
  const [keys, setKeys] = useState<ApiKeys>({
    vapiKey: '',
    groqKey: '',
    geminiKey: '',
  });

  const [freeCallsRemaining, setFreeCallsRemaining] = useState<number>(8);
  const [theme, setTheme] = useState<Theme>('dark');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedVapi = localStorage.getItem('custom_vapiKey') || '';
    const savedGroq = localStorage.getItem('custom_groqKey') || '';
    const savedGemini = localStorage.getItem('custom_geminiKey') || '';
    
    const savedCalls = localStorage.getItem('free_calls_remaining');
    const parsedCalls = savedCalls !== null ? parseInt(savedCalls, 10) : 8;

    const savedTheme = (localStorage.getItem('app_theme') as Theme) || 'dark';

    setKeys({
      vapiKey: savedVapi,
      groqKey: savedGroq,
      geminiKey: savedGemini,
    });
    setFreeCallsRemaining(isNaN(parsedCalls) ? 8 : parsedCalls);
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
    setIsLoaded(true);
  }, []);

  const saveKeys = (newKeys: ApiKeys) => {
    localStorage.setItem('custom_vapiKey', newKeys.vapiKey);
    localStorage.setItem('custom_groqKey', newKeys.groqKey);
    localStorage.setItem('custom_geminiKey', newKeys.geminiKey);
    setKeys(newKeys);
  };

  const decrementFreeCalls = () => {
    setFreeCallsRemaining((prev) => {
      const newCount = Math.max(0, prev - 1);
      localStorage.setItem('free_calls_remaining', newCount.toString());
      return newCount;
    });
  };

  const toggleTheme = () => {
    setTheme(prev => {
      const nextTheme = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('app_theme', nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      return nextTheme;
    });
  };

  return { keys, saveKeys, freeCallsRemaining, decrementFreeCalls, theme, toggleTheme, isLoaded };
}
