import React, { useEffect, useRef } from 'react';
import { TranscriptMessage } from '../hooks/useInterviewState';
import { User, Bot } from 'lucide-react';
import styles from './TranscriptFeed.module.css';

interface TranscriptFeedProps {
  transcripts: TranscriptMessage[];
  interimTranscript?: string;
}

export function TranscriptFeed({ transcripts, interimTranscript }: TranscriptFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts, interimTranscript]);

  if (transcripts.length === 0 && !interimTranscript) {
    return (
      <div className={styles.emptyState}>
        <Bot size={36} color="#374151" />
        <p>Start an interview and your transcript will appear here in real time.</p>
      </div>
    );
  }

  return (
    <div className={styles.feedContainer}>
      {transcripts.map((msg) => (
        <div
          key={msg.id}
          className={`${styles.messageRow} ${msg.role === 'user' ? styles.messageRowUser : styles.messageRowAssistant}`}
        >
          <div className={`${styles.messageContent} ${msg.role === 'user' ? styles.messageContentUser : ''}`}>
            <div className={`${styles.avatar} ${msg.role === 'user' ? styles.avatarUser : styles.avatarAssistant}`}>
              {msg.role === 'user'
                ? <User size={12} color="white" />
                : <Bot size={12} color="#9ca3af" />}
            </div>
            <div className={`${styles.bubble} ${msg.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant}`}>
              <p>{msg.content}</p>
            </div>
          </div>
        </div>
      ))}

      {/* Interim bubble */}
      {interimTranscript && (
        <div className={`${styles.messageRow} ${styles.messageRowUser} ${styles.interimRow}`}>
          <div className={`${styles.messageContent} ${styles.messageContentUser}`}>
            <div className={`${styles.avatar} ${styles.avatarUser}`}>
              <User size={12} color="white" />
            </div>
            <div className={`${styles.bubble} ${styles.bubbleUser} ${styles.interimBubble}`}>
              <p>{interimTranscript}</p>
              <span className={styles.typingIndicator}>···</span>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
