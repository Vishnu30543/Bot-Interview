import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Unlock, Sun, Moon } from 'lucide-react';
import { ApiKeys, Theme } from '../hooks/useSettings';
import styles from './SettingsModal.module.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialKeys: ApiKeys;
  onSave: (keys: ApiKeys) => void;
  freeCallsRemaining?: number;
  theme: Theme;
  onToggleTheme: () => void;
}

export function SettingsModal({ isOpen, onClose, initialKeys, onSave, freeCallsRemaining, theme, onToggleTheme }: Props) {
  const [keys, setKeys] = useState<ApiKeys>(initialKeys);

  useEffect(() => {
    setKeys(initialKeys);
  }, [initialKeys, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(keys);
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.banner}>
          <div className={styles.header}>
            <h2><Unlock size={20} /> Unlock Unlimited Access</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className={styles.themeToggleBtn} onClick={onToggleTheme} title="Toggle Theme">
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button type="button" className={styles.closeBtn} onClick={onClose}>
                <X size={18} />
              </button>
            </div>
          </div>
          <p className={styles.description}>
            {freeCallsRemaining !== undefined && freeCallsRemaining <= 0 
              ? "You've used all your free interviews! Connect your API keys to continue."
              : `You have ${freeCallsRemaining} free interviews remaining. Add your API keys to bypass quotas completely.`}
          </p>
        </div>

        <div className={styles.body}>
          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Vapi */}
            <div className={styles.inputGroup}>
              <div className={styles.labelRow}>
                <label className={styles.label}>Vapi Public Key</label>
                <a href="https://dashboard.vapi.ai/keys" target="_blank" rel="noopener noreferrer" className={styles.link}>
                  Get Key <ExternalLink size={12} />
                </a>
              </div>
              <input
                type="password"
                className={styles.input}
                value={keys.vapiKey}
                onChange={(e) => setKeys({ ...keys, vapiKey: e.target.value })}
                placeholder="Leave blank to use default trial key"
              />
            </div>

            {/* Groq */}
            <div className={styles.inputGroup}>
              <div className={styles.labelRow}>
                <label className={styles.label}>Groq API Key</label>
                <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className={styles.link}>
                  Get Key <ExternalLink size={12} />
                </a>
              </div>
              <input
                type="password"
                className={styles.input}
                value={keys.groqKey}
                onChange={(e) => setKeys({ ...keys, groqKey: e.target.value })}
                placeholder="Leave blank to use default trial key"
              />
            </div>

            {/* Gemini */}
            <div className={styles.inputGroup}>
              <div className={styles.labelRow}>
                <label className={styles.label}>Gemini API Key</label>
                <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className={styles.link}>
                  Get Key <ExternalLink size={12} />
                </a>
              </div>
              <input
                type="password"
                className={styles.input}
                value={keys.geminiKey}
                onChange={(e) => setKeys({ ...keys, geminiKey: e.target.value })}
                placeholder="Leave blank to use default trial key"
              />
            </div>

            <div className={styles.footer}>
              <button type="button" className={styles.cancelBtn} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn}>
                Save Keys
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
