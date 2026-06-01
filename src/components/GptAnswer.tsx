import { useEffect, useState } from 'react';
import type { RetrievalResult } from '../types/rag';

interface GptAnswerProps {
  answer: string;
  results: RetrievalResult[];
  isTyping: boolean;
  onTypingComplete: () => void;
}

export function GptAnswer({
  answer,
  results,
  isTyping,
  onTypingComplete,
}: GptAnswerProps) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    if (!isTyping) {
      setDisplayed(answer);
      return;
    }

    setDisplayed('');
    let index = 0;
    const interval = window.setInterval(() => {
      index += 2;
      setDisplayed(answer.slice(0, index));
      if (index >= answer.length) {
        window.clearInterval(interval);
        onTypingComplete();
      }
    }, 20);

    return () => window.clearInterval(interval);
  }, [answer, isTyping, onTypingComplete]);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <p className="text-xs font-semibold uppercase text-amber-700">GPT 컨텍스트</p>
        <div className="mt-2 space-y-2">
          {results.map((result) => (
            <div key={result.chunk.id} className="rounded-md bg-white/80 p-2 text-sm text-slate-700">
              <span className="font-mono text-xs text-indigo-600">[{result.chunk.id}]</span>{' '}
              {result.chunk.text.slice(0, 120)}...
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold uppercase text-slate-500">생성된 답변</p>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
          {displayed}
          {isTyping && <span className="ml-0.5 inline-block animate-pulse">|</span>}
        </p>
      </div>

      {results.length > 0 && (
        <p className="text-xs text-slate-500">
          출처: {results.map((r) => r.chunk.id).join(', ')}
        </p>
      )}
    </div>
  );
}
