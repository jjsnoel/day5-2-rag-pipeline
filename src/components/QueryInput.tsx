import { useState, type FormEvent } from 'react';
import type { SampleQuery } from '../types/rag';

interface QueryInputProps {
  disabled: boolean;
  sampleQueries: SampleQuery[];
  onSubmit: (question: string) => void;
}

export function QueryInput({ disabled, sampleQueries, onSubmit }: QueryInputProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!input.trim() || disabled) return;
    onSubmit(input);
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <h2 className="text-lg font-semibold text-slate-800">질문하기</h2>
      <p className="mt-1 text-sm text-slate-500">
        파이프라인이 준비되면 질문을 입력해 검색·답변 단계를 확인하세요.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {sampleQueries.slice(0, 5).map((item) => (
          <button
            key={item.question}
            type="button"
            disabled={disabled}
            onClick={() => onSubmit(item.question)}
            className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {item.question}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={disabled}
          placeholder="예: 특허법에서 발명이란?"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none ring-indigo-200 focus:ring-2 disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          검색
        </button>
      </form>
    </section>
  );
}
