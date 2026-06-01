import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pdfParse from 'pdf-parse';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REF_DIR = path.join(ROOT, 'REF');
const OUTPUT_DIR = path.join(ROOT, 'public', 'data');

const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 50;
const EMBEDDING_DIM = 256;

const DOCUMENTS = [
  {
    id: 'patent-act',
    slug: 'patent-act',
    title: '특허법 (2025.11.11 시행)',
    description:
      '발명의 정의, 특허 요건, 출원·심사 절차 등을 담은 법률 문서입니다. RAG 검색 데모에 적합합니다.',
    pdfFile: '특허법(법률)(제21134호)(20251111).pdf',
    sampleQueries: [
      {
        question: '특허법에서 발명이란 무엇인가요?',
        keywords: ['발명', '정의', '제2조'],
        answer:
          '제2조에 따르면, "발명"이란 자연법칙을 이용한 기술적 사상의 창작으로서 고도(高度)한 것을 말합니다. 즉, 단순한 아이디어가 아니라 자연법칙을 활용한 구체적이고 기술적인 창작이어야 합니다.',
      },
      {
        question: '특허를 받을 수 없는 발명은 무엇인가요?',
        keywords: ['특허', '받을 수 없', '제29조'],
        answer:
          '제29조에 따르면, 산업상 이용할 수 없는 발명, 공지된 발명, 공연히 실시된 발명 등은 특허를 받을 수 없습니다. 또한 선출원에 의해 거절되는 발명도 해당됩니다.',
      },
      {
        question: '특허권의 존속기간은 얼마인가요?',
        keywords: ['존속기간', '20년', '특허권'],
        answer:
          '특허권의 존속기간은 출원일로부터 20년입니다. 다만, 심사 지연 등 특정 사유가 있는 경우 존속기간 연장등록을 신청할 수 있습니다.',
      },
      {
        question: '특허 출원 절차는 어떻게 되나요?',
        keywords: ['출원', '절차', '심사'],
        answer:
          '특허 출원은 특허청에 서면으로 제출하며, 출원공개·심사청구·심사·등록의 순서로 진행됩니다. 출원일로부터 18개월이 경과하면 출원공개되고, 심사청구 후 심사관이 특허요건을 검토합니다.',
      },
      {
        question: '특허법의 목적은 무엇인가요?',
        keywords: ['목적', '제1조', '발명'],
        answer:
          '제1조(목적)에 따르면, 이 법은 발명을 보호·장려하고 그 이용을 도모함으로써 기술의 발전을 촉진하여 산업발전에 이바지함을 목적으로 합니다.',
      },
    ],
  },
];

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pseudoEmbed(text, dim = EMBEDDING_DIM) {
  const rng = mulberry32(hashString(text));
  const vector = Array.from({ length: dim }, () => rng() * 2 - 1);
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

function chunkText(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const chunks = [];
  let start = 0;

  while (start < normalized.length) {
    const end = Math.min(start + chunkSize, normalized.length);
    const slice = normalized.slice(start, end).trim();
    if (slice) chunks.push(slice);
    if (end >= normalized.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}

function findBestChunkId(chunks, keywords) {
  let bestId = chunks[0]?.id ?? 'c-001';
  let bestScore = -1;

  for (const chunk of chunks) {
    const lowerText = chunk.text.toLowerCase();
    const score = keywords.reduce(
      (sum, keyword) => sum + (lowerText.includes(keyword.toLowerCase()) ? 1 : 0),
      0,
    );
    if (score > bestScore) {
      bestScore = score;
      bestId = chunk.id;
    }
  }

  return bestId;
}

async function processDocument(config) {
  const pdfPath = path.join(REF_DIR, config.pdfFile);
  const buffer = await fs.readFile(pdfPath);
  const parsed = await pdfParse(buffer);
  const text = parsed.text ?? '';
  const textChunks = chunkText(text);

  const chunks = textChunks.map((chunkTextValue, index) => ({
    id: `c-${String(index + 1).padStart(3, '0')}`,
    text: chunkTextValue,
    embedding: pseudoEmbed(chunkTextValue),
  }));

  const sampleQueries = config.sampleQueries.map((query) => ({
    question: query.question,
    matchedChunkIds: [findBestChunkId(chunks, query.keywords)],
    answer: query.answer,
  }));

  return {
    id: config.id,
    title: config.title,
    description: config.description,
    sourceFile: `REF/${config.pdfFile}`,
    stats: {
      charCount: text.length,
      chunkCount: chunks.length,
      pageCount: parsed.numpages ?? undefined,
    },
    rawTextPreview: text.slice(0, 600),
    chunks,
    sampleQueries,
  };
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  for (const config of DOCUMENTS) {
    const result = await processDocument(config);
    const outputPath = path.join(OUTPUT_DIR, `${config.slug}.json`);
    await fs.writeFile(outputPath, JSON.stringify(result, null, 2), 'utf-8');
    console.log(`✓ ${config.title} → ${outputPath} (${result.stats.chunkCount} chunks)`);
  }
}

main().catch((error) => {
  console.error('Preprocess failed:', error);
  process.exit(1);
});
