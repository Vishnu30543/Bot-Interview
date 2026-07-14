import { useState, useEffect, useCallback, useRef } from 'react';
import Vapi from '@vapi-ai/web';

export type MessageRole = 'user' | 'assistant';

export interface TranscriptMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
}

export interface QuestionReport {
  question: string;
  answer: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
  feedback: string;
}

export interface InterviewReport {
  overallScore: number;
  overallFeedback: string;
  strengths: string[];
  improvements: string[];
  questions: QuestionReport[];
  fallback?: boolean;
}
import { ApiKeys } from './useSettings';

export function useInterviewState(apiKeys: ApiKeys) {
  const [status, setStatus] = useState<'inactive' | 'connecting' | 'active'>('inactive');
  const [transcripts, setTranscripts] = useState<TranscriptMessage[]>([]);
  const transcriptsRef = useRef<TranscriptMessage[]>([]);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  // Report state
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  const vapiRef = useRef<any>(null);

  useEffect(() => {
    const publicKey = apiKeys.vapiKey || process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!publicKey) {
      console.warn('Vapi Public Key is missing.');
      return;
    }

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;

    vapi.on('call-start', () => {
      setStatus('active');
      setError(null);
      setTranscripts([]);
      transcriptsRef.current = [];
      setInterimTranscript('');
      setReport(null);
      setReportError(null);
      setShowReport(false);
      setIsPaused(false);
    });

    vapi.on('call-end', () => {
      setStatus('inactive');
    });

    vapi.on('error', (e) => {
      const isEjection =
        e?.error?.error?.type === 'ejected' ||
        e?.error?.errorMsg === 'Meeting has ended' ||
        e?.error?.error?.msg === 'Meeting has ended';

      if (isEjection) {
        setStatus('inactive');
        return;
      }

      console.error('Vapi Error:', e);
      setError(e.message || 'An error occurred with the voice connection.');
      setStatus('inactive');
    });

    vapi.on('message', (message) => {
      if (message.type === 'transcript') {
        if (message.transcriptType === 'interim' && message.role === 'user') {
          setInterimTranscript(message.transcript);
        } else if (message.transcriptType === 'final') {
          if (message.role === 'user') setInterimTranscript('');

          const currentTranscripts = transcriptsRef.current;
          const lastMsg = currentTranscripts[currentTranscripts.length - 1];

          let newTranscript: TranscriptMessage;
          let isAppended = false;

          if (lastMsg && lastMsg.role === message.role) {
            newTranscript = {
              ...lastMsg,
              content: lastMsg.content + ' ' + message.transcript,
              timestamp: Date.now(),
            };
            isAppended = true;
          } else {
            newTranscript = {
              id: message.id || Date.now().toString() + Math.random(),
              role: message.role,
              content: message.transcript,
              timestamp: Date.now(),
            };
          }

          const updatedTranscripts = isAppended
            ? [...currentTranscripts.slice(0, -1), newTranscript]
            : [...currentTranscripts, newTranscript];

          transcriptsRef.current = updatedTranscripts;
          setTranscripts(updatedTranscripts);
        }
      }
    });

    return () => {
      vapi.stop();
      vapi.removeAllListeners();
    };
  }, [apiKeys.vapiKey]);

  const generateReport = useCallback(async (kbText?: string | null) => {
    const currentTranscripts = transcriptsRef.current;
    const userMessages = currentTranscripts.filter((t) => t.role === 'user');

    if (userMessages.length === 0) {
      setReportError('No answers to evaluate. Please complete an interview first.');
      return;
    }

    setReportLoading(true);
    setReportError(null);
    setShowReport(true);

    console.log(
      `[KB] generateReport — kbText=${kbText ? `${kbText.length} chars` : 'null'}`
    );

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation: currentTranscripts,
          kbText: kbText ?? null,
          groqKey: apiKeys.groqKey,
          geminiKey: apiKeys.geminiKey,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'Failed to generate report');
      }

      const data = await res.json();
      setReport({ ...data.report, fallback: data.fallback });
    } catch (err: any) {
      setReportError(err?.message || 'Failed to generate report. Please try again.');
    } finally {
      setReportLoading(false);
    }
  }, [apiKeys.groqKey, apiKeys.geminiKey]);

  const startCallWithConfig = useCallback((topic: string, kbText?: string | null) => {
    if (!vapiRef.current) {
      setError('Vapi is not initialized. Please check your API keys.');
      return;
    }
    setStatus('connecting');
    setError(null);

    const topicGuideSection = kbText
      ? `\n\nCRITICAL INSTRUCTION: You MUST strictly base your interview questions on the KNOWLEDGE BASE provided below. Ask specific questions that test the candidate's understanding of the facts, code, and concepts mentioned in this text. Do not ask generic questions.\n\nKNOWLEDGE BASE:\n${kbText.slice(0, 6000)}`
      : '';

    console.log(
      `[KB] startCall — kbText=${kbText ? `${kbText.length} chars` : 'null'}`,
      topicGuideSection ? '→ injecting into VAPI system prompt' : '→ no KB injection'
    );

    const firstMsg = topic.trim()
      ? `Hello! Let's begin the interview on ${topic.trim()}.`
      : `Hello! Let's begin the interview.`;

    const systemRoleText = topic.trim()
      ? `You are a technical interviewer for ${topic.trim()}.`
      : `You are a technical interviewer.`;

    vapiRef.current.start({
      name: 'Interviewer',
      firstMessage: firstMsg,
      model: {
        provider: 'openai',
        model: 'gpt-3.5-turbo',
        messages: [{
          role: 'system',
          content: `${systemRoleText} Wait patiently for the candidate to finish their thoughts. If they give a very short answer, ask them to elaborate. Be conversational and encouraging.${topicGuideSection}`,
        }],
      },
      voice: {
        provider: '11labs',
        voiceId: 'bIHbv24MWmeRgasZH58o',
      },
      transcriber: {
        provider: 'deepgram',
        language: 'en',
        endpointing: 250,
      },
    });
  }, []);

  const endCall = useCallback(() => {
    if (vapiRef.current) {
      vapiRef.current.stop();
      setStatus('inactive');
    }
  }, []);

  const togglePause = useCallback(() => {
    if (vapiRef.current) {
      const newPausedState = !isPaused;
      vapiRef.current.setMuted(newPausedState);
      setIsPaused(newPausedState);
    }
  }, [isPaused]);

  return {
    status,
    transcripts,
    interimTranscript,
    error,
    startCall: startCallWithConfig,
    endCall,
    isPaused,
    togglePause,
    // Report
    report,
    reportLoading,
    reportError,
    showReport,
    setShowReport,
    generateReport,
  };
}
