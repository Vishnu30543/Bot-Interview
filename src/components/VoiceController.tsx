import React, { useState, useEffect } from 'react';
import { Mic, Square, Play, AlertTriangle, Radio, Pause, PlayCircle, FileText } from 'lucide-react';
import styles from './VoiceController.module.css';

interface VoiceControllerProps {
  status: 'inactive' | 'connecting' | 'active';
  error: string | null;
  isPaused: boolean;
  hasTranscripts: boolean;
  onStart: (topic: string) => void;
  onEnd: () => void;
  onTogglePause: () => void;
  onGetReport: () => void;
}

export function VoiceController({
  status, error, isPaused, hasTranscripts,
  onStart, onEnd, onTogglePause, onGetReport,
}: VoiceControllerProps) {
  const [topic, setTopic] = useState('React and Next.js Architecture');

  useEffect(() => {
    const saved = localStorage.getItem('interviewTopic');
    if (saved) setTopic(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('interviewTopic', topic);
  }, [topic]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && topic.trim() && status === 'inactive') onStart(topic);
  };

  return (
    <div className={`glass-panel ${styles.container}`}>
      {/* Header */}
      <div className={styles.header}>
        <h2 className={styles.title}>
          <Radio size={15} color={status === 'active' ? '#818cf8' : '#4b5563'} />
          Live Interview
        </h2>
        <div className={`status-${status} ${styles.statusBadge}`}>
          <div className="pulse-ring" />
          {status === 'connecting' ? 'Connecting' : status === 'active' ? 'Live' : 'Idle'}
        </div>
      </div>

      <div className={styles.divider} />

      {/* Error */}
      {error && (
        <div className={styles.errorBox}>
          <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <p>{error}</p>
        </div>
      )}

      {/* Inactive: topic input + start / get report */}
      {status === 'inactive' ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1.25rem' }}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Interview Topic</label>
            <input
              type="text"
              className={styles.input}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. System Design, Python, Behavioral…"
            />
          </div>
          <button
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }}
            onClick={() => onStart(topic)}
            disabled={!topic.trim()}
          >
            <Play size={16} />
            Start Interview
          </button>

          {/* Get Report button — only shows after interview has messages */}
          {hasTranscripts && (
            <button
              className={styles.reportBtn}
              onClick={onGetReport}
            >
              <FileText size={15} />
              Get Interview Report
            </button>
          )}
        </div>
      ) : (
        /* Active / Connecting */
        <div className={styles.activeVisualizer}>
          <div className={`${styles.orb} ${isPaused ? styles.orbPaused : ''}`}>
            {isPaused ? <Pause size={36} color="white" /> : <Mic size={36} color="white" />}
          </div>

          <span className={styles.topicBadge} style={{ marginTop: '1.25rem' }}>{topic}</span>

          <p className={styles.statusText}>
            {status === 'connecting'
              ? '⏳ Connecting to assistant…'
              : isPaused
                ? '⏸ Interview paused'
                : '🎙 Listening — speak clearly'}
          </p>

          <div className={styles.actionRow}>
            <button className={styles.btnSecondary} onClick={onTogglePause}>
              {isPaused ? <PlayCircle size={15} /> : <Pause size={15} />}
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button className={styles.btnDanger} onClick={onEnd}>
              <Square size={15} />
              End
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
