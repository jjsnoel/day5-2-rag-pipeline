import { useCallback, useEffect, useRef, useState } from 'react';
import { findTopMatches } from '../lib/cosineSimilarity';
import { pseudoEmbed } from '../lib/pseudoEmbed';
import type {
  PipelinePhase,
  PipelineStepId,
  ProcessedDocument,
  RetrievalResult,
  SampleDocumentManifest,
} from '../types/rag';

const STEP_DELAYS: Partial<Record<PipelineStepId, number>> = {
  collecting: 800,
  chunking: 800,
  embedding: 800,
  storing: 500,
  retrieving: 600,
  generating: 800,
};

const INGEST_STEPS: PipelineStepId[] = [
  'collecting',
  'chunking',
  'embedding',
  'storing',
];

function normalizeQuestion(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function findPresetAnswer(
  question: string,
  document: ProcessedDocument,
): string | undefined {
  const normalized = normalizeQuestion(question);
  const match = document.sampleQueries.find(
    (item) => normalizeQuestion(item.question) === normalized,
  );
  if (match) return match.answer;

  const fuzzy = document.sampleQueries.find((item) => {
    const preset = normalizeQuestion(item.question);
    return preset.includes(normalized) || normalized.includes(preset);
  });
  return fuzzy?.answer;
}

function buildTemplateAnswer(results: RetrievalResult[]): string {
  if (results.length === 0) {
    return '관련 문서를 찾지 못했습니다. 다른 질문을 시도해 보세요.';
  }

  const top = results[0]!;
  const snippet = top.chunk.text.slice(0, 220).trim();
  return `검색된 문서(${top.chunk.id}, 유사도 ${(top.score * 100).toFixed(1)}%)에 따르면, "${snippet}..."`;
}

export function useRagPipeline() {
  const [phase, setPhase] = useState<PipelinePhase>('idle');
  const [selectedDoc, setSelectedDoc] = useState<SampleDocumentManifest | null>(null);
  const [document, setDocument] = useState<ProcessedDocument | null>(null);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<PipelineStepId | null>(null);
  const [completedSteps, setCompletedSteps] = useState<PipelineStepId[]>([]);
  const [query, setQuery] = useState('');
  const [retrievalResults, setRetrievalResults] = useState<RetrievalResult[]>([]);
  const [generatedAnswer, setGeneratedAnswer] = useState('');
  const [isTypingAnswer, setIsTypingAnswer] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const resetPipeline = useCallback(() => {
    clearTimer();
    setPhase('idle');
    setActiveStep(null);
    setCompletedSteps([]);
    setQuery('');
    setRetrievalResults([]);
    setGeneratedAnswer('');
    setIsTypingAnswer(false);
  }, [clearTimer]);

  const loadDocument = useCallback(async (manifest: SampleDocumentManifest) => {
    setIsLoadingDoc(true);
    setLoadError(null);
    try {
      const response = await fetch(manifest.jsonPath);
      if (!response.ok) {
        throw new Error('문서 데이터를 불러오지 못했습니다.');
      }
      const data = (await response.json()) as ProcessedDocument;
      setDocument(data);
      return data;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '문서 로드 중 오류가 발생했습니다.';
      setLoadError(message);
      setDocument(null);
      return null;
    } finally {
      setIsLoadingDoc(false);
    }
  }, []);

  const runIngestPipeline = useCallback(() => {
      clearTimer();
      setCompletedSteps([]);
      setRetrievalResults([]);
      setGeneratedAnswer('');
      setQuery('');
      setIsTypingAnswer(false);

      let stepIndex = 0;

      const runStep = () => {
        const step = INGEST_STEPS[stepIndex];
        if (!step) {
          setActiveStep(null);
          setPhase('ready');
          return;
        }

        setPhase(step);
        setActiveStep(step);

        timerRef.current = window.setTimeout(() => {
          setCompletedSteps((prev) => [...prev, step]);
          stepIndex += 1;
          runStep();
        }, STEP_DELAYS[step] ?? 800);
      };

      runStep();
    },
    [clearTimer],
  );

  const selectDocument = useCallback(
    async (manifest: SampleDocumentManifest) => {
      resetPipeline();
      setSelectedDoc(manifest);
      const loaded = await loadDocument(manifest);
      if (loaded) {
        runIngestPipeline();
      }
    },
    [loadDocument, resetPipeline, runIngestPipeline],
  );

  const submitQuery = useCallback(
    (question: string) => {
      if (!document || (phase !== 'ready' && phase !== 'complete')) return;

      const trimmed = question.trim();
      if (!trimmed) return;

      clearTimer();
      setQuery(trimmed);
      setRetrievalResults([]);
      setGeneratedAnswer('');
      setIsTypingAnswer(false);
      setPhase('retrieving');
      setActiveStep('retrieving');
      setCompletedSteps(INGEST_STEPS);

      timerRef.current = window.setTimeout(() => {
        const queryVector = pseudoEmbed(trimmed);
        const matches = findTopMatches(queryVector, document.chunks, 3);
        const results: RetrievalResult[] = matches.map(({ item, score }) => ({
          chunk: item,
          score,
        }));

        setRetrievalResults(results);
        setPhase('generating');
        setActiveStep('generating');

        timerRef.current = window.setTimeout(() => {
          const answer =
            findPresetAnswer(trimmed, document) ?? buildTemplateAnswer(results);
          setGeneratedAnswer(answer);
          setIsTypingAnswer(true);
          setPhase('complete');
          setActiveStep('generating');
          setCompletedSteps([...INGEST_STEPS, 'retrieving', 'generating']);
        }, STEP_DELAYS.generating ?? 800);
      }, STEP_DELAYS.retrieving ?? 600);
    },
    [clearTimer, document, phase],
  );

  const onTypingComplete = useCallback(() => {
    setIsTypingAnswer(false);
  }, []);

  return {
    phase,
    selectedDoc,
    document,
    isLoadingDoc,
    loadError,
    activeStep,
    completedSteps,
    query,
    retrievalResults,
    generatedAnswer,
    isTypingAnswer,
    selectDocument,
    submitQuery,
    resetPipeline,
    onTypingComplete,
  };
}
