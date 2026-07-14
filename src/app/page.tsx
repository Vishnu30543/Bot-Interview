"use client";

import React from 'react';
import Image from 'next/image';
import { useInterviewState } from '../hooks/useInterviewState';
import { useKnowledgeBase } from '../hooks/useKnowledgeBase';
import { VoiceController } from '../components/VoiceController';
import { TranscriptFeed } from '../components/TranscriptFeed';
import { ReportModal } from '../components/ReportModal';
import { MessageSquare, Settings } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { SettingsModal } from '../components/SettingsModal';
import styles from './page.module.css';

export default function Home() {
  const [showSettings, setShowSettings] = React.useState(false);
  const { keys, saveKeys, freeCallsRemaining, decrementFreeCalls, isLoaded, theme, toggleTheme } = useSettings();

  const {
    status, transcripts, interimTranscript,
    error, startCall, endCall, isPaused, togglePause,
    report, reportLoading, reportError, showReport, setShowReport, generateReport,
  } = useInterviewState(keys);

  const {
    kbText, kbFileName, kbLoading, kbError, kbTruncated,
    uploadFile, clearKb,
  } = useKnowledgeBase();

  const handleStart = (topic: string) => {
    if (freeCallsRemaining <= 0 && (!keys.vapiKey || !keys.groqKey || !keys.geminiKey)) {
      setShowSettings(true);
      return;
    }
    startCall(topic, kbText);
    decrementFreeCalls();
  };

  const handleGetReport = () => {
    generateReport(kbText);
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', textAlign: 'left' }}>
            <Image 
              src="/logo.png" 
              alt="Logo" 
              width={44} 
              height={44} 
              style={{ borderRadius: '12px', boxShadow: '0 0 20px rgba(124, 109, 240, 0.3)' }} 
            />
            <div>
              <h1 className={styles.title}>AI Interview Assistant</h1>
              <p className={styles.subtitle}>Real-time voice interviews with AI-powered report</p>
            </div>
          </div>
          <button 
            onClick={() => setShowSettings(true)}
            className={styles.settingsBtn}
            title="API Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        {/* Left Column: Controls */}
        <div className={styles.leftColumn}>
          <VoiceController
            freeCallsRemaining={freeCallsRemaining}
            status={status}
            error={error}
            isPaused={isPaused}
            hasTranscripts={transcripts.length > 0}
            onStart={handleStart}
            onEnd={endCall}
            onTogglePause={togglePause}
            onGetReport={handleGetReport}
            kbText={kbText}
            kbFileName={kbFileName}
            kbLoading={kbLoading}
            kbError={kbError}
            kbTruncated={kbTruncated}
            onKbUpload={uploadFile}
            onKbClear={clearKb}
          />

          <div className={styles.instructionsCard}>
            <p className={styles.instructionsTitle}>How it works</p>
            <ul className={styles.instructionsList}>
              <li>Allow microphone access when prompted by your browser.</li>
              <li>Optionally upload a PDF/TXT as a knowledge base before starting.</li>
              <li>Wait for the AI to finish speaking before you reply.</li>
              <li>Answer all questions naturally — the transcript is recorded live.</li>
              <li>When done, click <strong style={{ color: '#a5b4fc' }}>Get Interview Report</strong> for a full AI analysis.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Transcript Feed */}
        <div className={styles.rightColumn}>
          <div className={styles.feedHeader}>
            <MessageSquare size={13} color="#6b7280" />
            <span className={styles.feedHeaderTitle}>Live Transcript</span>
            {transcripts.length > 0 && (
              <span style={{
                marginLeft: 'auto',
                fontSize: '0.7rem',
                color: '#6b7280',
                background: 'rgba(255,255,255,0.05)',
                padding: '0.2rem 0.6rem',
                borderRadius: '99px',
              }}>
                {transcripts.length} message{transcripts.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className={styles.feedWrapper}>
            <TranscriptFeed
              transcripts={transcripts}
              interimTranscript={interimTranscript}
            />
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReport && (
        <ReportModal
          report={report}
          loading={reportLoading}
          error={reportError}
          onClose={() => setShowReport(false)}
          onRetry={handleGetReport}
        />
      )}

      {isLoaded && (
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          initialKeys={keys}
          onSave={saveKeys}
          freeCallsRemaining={freeCallsRemaining}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}
    </main>
  );
}
