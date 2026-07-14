import React from 'react';
import { InterviewReport } from '../hooks/useInterviewState';
import {
  X, Star, TrendingUp, AlertTriangle, MessageSquare,
  Award, Loader2, RefreshCw, ChevronDown, ChevronUp,
} from 'lucide-react';
import styles from './ReportModal.module.css';

interface ReportModalProps {
  report: InterviewReport | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

function ScoreRing({ score }: { score: number }) {
  const pct = (score / 10) * 100;
  const radius = 40;
  const circ = 2 * Math.PI * radius;
  const dash = (pct / 100) * circ;
  const color = score >= 8 ? '#34d399' : score >= 6 ? '#818cf8' : score >= 4 ? '#fbbf24' : '#f87171';

  return (
    <div className={styles.scoreRing}>
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeDashoffset={circ / 4}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s cubic-bezier(0.16,1,0.3,1)', filter: `drop-shadow(0 0 6px ${color}88)` }}
        />
      </svg>
      <div className={styles.scoreLabel}>
        <span className={styles.scoreNumber} style={{ color }}>{score}</span>
        <span className={styles.scoreDenom}>/10</span>
      </div>
    </div>
  );
}

function QuestionCard({ q, index }: { q: InterviewReport['questions'][0]; index: number }) {
  const [open, setOpen] = React.useState(index === 0);
  const color = q.score >= 8 ? '#34d399' : q.score >= 6 ? '#818cf8' : q.score >= 4 ? '#fbbf24' : '#f87171';

  return (
    <div className={styles.questionCard}>
      <button className={styles.questionHeader} onClick={() => setOpen((v) => !v)}>
        <div className={styles.questionMeta}>
          <span className={styles.questionIndex}>Q{index + 1}</span>
          <span className={styles.questionText}>{q.question}</span>
        </div>
        <div className={styles.questionRight}>
          <span className={styles.questionScore} style={{ color }}>{q.score}/10</span>
          {open ? <ChevronUp size={14} color="#6b7280" /> : <ChevronDown size={14} color="#6b7280" />}
        </div>
      </button>

      {open && (
        <div className={styles.questionBody}>
          <p className={styles.answerText}><em>"{q.answer}"</em></p>
          <div className={styles.evalRow}>
            {q.strengths.length > 0 && (
              <div className={styles.evalSection}>
                <h5 className={styles.evalHeading} style={{ color: '#34d399' }}>
                  <TrendingUp size={11} /> Good
                </h5>
                <ul>
                  {q.strengths.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
            {q.weaknesses.length > 0 && (
              <div className={styles.evalSection}>
                <h5 className={styles.evalHeading} style={{ color: '#f87171' }}>
                  <AlertTriangle size={11} /> Improve
                </h5>
                <ul>
                  {q.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            )}
          </div>
          <p className={styles.questionFeedback}>{q.feedback}</p>
        </div>
      )}
    </div>
  );
}

export function ReportModal({ report, loading, error, onClose, onRetry }: ReportModalProps) {
  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>
            <Award size={18} color="#818cf8" />
            <span>Interview Report</span>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className={styles.modalBody}>
          {/* Loading */}
          {loading && (
            <div className={styles.centerState}>
              <div className={styles.spinnerWrapper}>
                <Loader2 size={36} className={styles.spinner} color="#818cf8" />
              </div>
              <p className={styles.loadingText}>Analysing your interview…</p>
              <p className={styles.loadingSubtext}>This may take a few seconds</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className={styles.centerState}>
              <AlertTriangle size={36} color="#f87171" />
              <p className={styles.errorText}>{error}</p>
              <button className="btn-primary" onClick={onRetry} style={{ marginTop: '1rem' }}>
                <RefreshCw size={14} /> Try Again
              </button>
            </div>
          )}

          {/* Report */}
          {!loading && !error && report && (
            <>
              {/* Overall summary */}
              <div className={styles.summaryRow}>
                <ScoreRing score={report.overallScore} />
                <div className={styles.summaryText}>
                  <h3 className={styles.summaryTitle}>Overall Performance</h3>
                  <p className={styles.summaryFeedback}>{report.overallFeedback}</p>
                  {report.fallback && (
                    <span className={styles.fallbackBadge}>
                      ⚡ Auto-evaluated (AI quota reached)
                    </span>
                  )}
                </div>
              </div>

              {/* Strengths & Improvements */}
              <div className={styles.overallGrid}>
                <div className={styles.overallSection}>
                  <h4 className={styles.overallHeading} style={{ color: '#34d399' }}>
                    <TrendingUp size={13} /> Key Strengths
                  </h4>
                  <ul className={styles.overallList}>
                    {report.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className={styles.overallSection}>
                  <h4 className={styles.overallHeading} style={{ color: '#fbbf24' }}>
                    <AlertTriangle size={13} /> Areas to Improve
                  </h4>
                  <ul className={styles.overallList}>
                    {report.improvements.map((imp, i) => <li key={i}>{imp}</li>)}
                  </ul>
                </div>
              </div>

              {/* Per-question breakdown */}
              {report.questions.length > 0 && (
                <div className={styles.breakdownSection}>
                  <h4 className={styles.breakdownTitle}>
                    <MessageSquare size={13} color="#6b7280" />
                    Question Breakdown ({report.questions.length})
                  </h4>
                  <div className={styles.questionList}>
                    {report.questions.map((q, i) => (
                      <QuestionCard key={i} q={q} index={i} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
