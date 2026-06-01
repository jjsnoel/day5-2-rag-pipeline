import type { SampleDocumentManifest } from '../types/rag';

export const sampleDocuments: SampleDocumentManifest[] = [
  {
    id: 'patent-act',
    title: '특허법 (2025.11.11 시행)',
    description:
      '발명의 정의, 특허 요건, 출원·심사 절차 등을 담은 법률 문서입니다. RAG 검색 데모에 적합합니다.',
    sourceFile: 'REF/특허법(법률)(제21134호)(20251111).pdf',
    jsonPath: '/data/patent-act.json',
  },
];

export function getSampleDocument(id: string): SampleDocumentManifest | undefined {
  return sampleDocuments.find((doc) => doc.id === id);
}
