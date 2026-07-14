import { useState, useCallback } from 'react';

export interface KnowledgeBaseState {
  kbText: string | null;
  kbFileName: string | null;
  kbLoading: boolean;
  kbError: string | null;
  kbTruncated: boolean;
}

export function useKnowledgeBase() {
  const [kbText, setKbText] = useState<string | null>(null);

  const [kbFileName, setKbFileName] = useState<string | null>(null);
  const [kbLoading, setKbLoading] = useState(false);
  const [kbError, setKbError] = useState<string | null>(null);
  const [kbTruncated, setKbTruncated] = useState(false);

  const uploadFile = useCallback(async (file: File) => {
    setKbLoading(true);
    setKbError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/parse-kb', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to parse file.');
      }

      setKbText(data.text);
      setKbFileName(data.fileName);
      setKbTruncated(data.truncated ?? false);

    } catch (err: any) {
      setKbError(err?.message || 'Upload failed.');
    } finally {
      setKbLoading(false);
    }
  }, []);

  const clearKb = useCallback(() => {
    setKbText(null);
    setKbFileName(null);
    setKbError(null);
    setKbTruncated(false);
  }, []);

  return {
    kbText,

    kbFileName,
    kbLoading,
    kbError,
    kbTruncated,
    uploadFile,
    clearKb,
  };
}
