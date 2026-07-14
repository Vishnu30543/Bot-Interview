import { useState, useEffect } from 'react';

export interface ApiKeys {
  vapiKey: string;
  groqKey: string;
  geminiKey: string;
}

export function useSettings() {
  const [keys, setKeys] = useState<ApiKeys>({
    vapiKey: '',
    groqKey: '',
    geminiKey: '',
  });

  const [freeCallsRemaining, setFreeCallsRemaining] = useState<number>(8);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedVapi = localStorage.getItem('custom_vapiKey') || '';
    const savedGroq = localStorage.getItem('custom_groqKey') || '';
    const savedGemini = localStorage.getItem('custom_geminiKey') || '';
    
    const savedCalls = localStorage.getItem('free_calls_remaining');
    const parsedCalls = savedCalls !== null ? parseInt(savedCalls, 10) : 8;

    setKeys({
      vapiKey: savedVapi,
      groqKey: savedGroq,
      geminiKey: savedGemini,
    });
    setFreeCallsRemaining(isNaN(parsedCalls) ? 8 : parsedCalls);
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

  return { keys, saveKeys, freeCallsRemaining, decrementFreeCalls, isLoaded };
}
