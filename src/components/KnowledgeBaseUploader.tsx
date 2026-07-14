'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, X, FileText, BookOpen, CheckCircle2, AlertTriangle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import styles from './KnowledgeBaseUploader.module.css';

interface Props {
  kbFileName: string | null;
  kbLoading: boolean;
  kbError: string | null;
  kbTruncated: boolean;
  onUpload: (file: File) => void;
  onClear: () => void;
}

export function KnowledgeBaseUploader({
  kbFileName, kbLoading, kbError, kbTruncated,
  onUpload, onClear,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-expand when a file is loaded (so user sees confirmation)
  useEffect(() => {
    if (kbFileName) setExpanded(true);
  }, [kbFileName]);

  const handleFile = useCallback((file: File) => {
    onUpload(file);
  }, [onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleRemoveFile = () => {
    onClear();
    setExpanded(false);
  };

  // ── Collapsed toggle button ───────────────────────────
  if (!expanded) {
    return (
      <button
        className={`${styles.toggleBtn} ${kbFileName ? styles.toggleBtnActive : ''}`}
        onClick={() => setExpanded(true)}
        id="kb-toggle-btn"
      >
        <BookOpen size={14} />
        {kbFileName ? (
          <>
            <span className={styles.kbLoadedLabel}>KB: {kbFileName}</span>
            <span className={styles.activeDot} />
          </>
        ) : (
          <>Add Knowledge Base <span className={styles.optionalTag}>Optional</span></>
        )}
        <ChevronDown size={13} style={{ marginLeft: 'auto', flexShrink: 0 }} />
      </button>
    );
  }

  // ── Expanded panel ────────────────────────────────────
  return (
    <div className={styles.panel} id="kb-panel">
      {/* Header */}
      <div className={styles.panelHeader}>
        <div className={styles.panelTitle}>
          <BookOpen size={14} color="#818cf8" />
          Knowledge Base
        </div>
        {/* Collapse only — does NOT clear the KB */}
        <button
          className={styles.closeToggle}
          onClick={() => setExpanded(false)}
          aria-label="Collapse knowledge base panel"
          title="Collapse panel (KB stays active)"
        >
          <ChevronUp size={13} />
        </button>
      </div>

      {/* Upload zone or loaded file chip */}
      {kbFileName ? (
        <div className={styles.fileChip}>
          <FileText size={14} color="#818cf8" />
          <span className={styles.fileName}>{kbFileName}</span>
          {kbTruncated && (
            <span className={styles.truncatedBadge} title="File was truncated to fit context limit">
              Truncated
            </span>
          )}
          {/* This X actually removes the file */}
          <button className={styles.clearBtn} onClick={handleRemoveFile} aria-label="Remove file">
            <X size={12} />
          </button>
        </div>
      ) : kbLoading ? (
        <div className={styles.loadingZone}>
          <Loader2 size={20} className={styles.spinner} color="#818cf8" />
          <span>Parsing file…</span>
        </div>
      ) : (
        <div
          className={`${styles.dropZone} ${dragging ? styles.dropZoneActive : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          id="kb-dropzone"
          onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
        >
          <Upload size={20} color={dragging ? '#818cf8' : '#4b5563'} />
          <span className={styles.dropText}>
            {dragging ? 'Drop file here' : 'Click or drag a file here'}
          </span>
          <span className={styles.dropSubtext}>.pdf or .txt · max 5 MB</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt"
            className={styles.hiddenInput}
            onChange={handleInputChange}
          />
        </div>
      )}

      {/* Error */}
      {kbError && (
        <div className={styles.errorMsg}>
          <AlertTriangle size={13} />
          {kbError}
        </div>
      )}

      {/* Success indicator */}
      {kbFileName && !kbError && (
        <div className={styles.successMsg}>
          <CheckCircle2 size={13} />
          Knowledge base loaded — will be used when you start the interview
        </div>
      )}
    </div>
  );
}
