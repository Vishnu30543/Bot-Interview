"use client";

import React from 'react';
import { useInterviewState } from '../hooks/useInterviewState';
import { useKnowledgeBase } from '../hooks/useKnowledgeBase';
import { VoiceController } from '../components/VoiceController';
import { TranscriptFeed } from '../components/TranscriptFeed';
import { ReportModal } from '../components/ReportModal';
import { MessageSquare } from 'lucide-react';
import styles from './page.module.css';

export default function Home() {
  const {
    status, transcripts, interimTranscript,
    error, startCall, endCall, isPaused, togglePause,
    report, reportLoading, reportError, showReport, setShowReport, generateReport,
  } = useInterviewState();

  const {
    kbText, kbFileName, kbLoading, kbError, kbTruncated,
    uploadFile, clearKb,
  } = useKnowledgeBase();

  const handleStart = (topic: string) => {
    startCall(topic, kbText);
  };

  const handleGetReport = () => {
    generateReport(kbText);
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>AI Interview Assistant</h1>
        <p className={styles.subtitle}>Real-time voice interviews with AI-powered report</p>
      </header>

      <div className={styles.layout}>
        {/* Left Column: Controls */}
        <div className={styles.leftColumn}>
          <VoiceController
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
    </main>
  );
}
