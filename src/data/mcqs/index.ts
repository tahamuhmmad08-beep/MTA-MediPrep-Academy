import { McqItem, SubjectKey, CompactMcq } from '../../types';
import { getMockById, getUnitsBySubject } from '../syllabus';
import { BIO_PART_1 } from './bioPart1';
import { BIO_PART_2 } from './bioPart2';
import { CHEM_PART_1 } from './chemPart1';
import { CHEM_PART_2 } from './chemPart2';
import { PHY_PART_1 } from './phyPart1';
import { PHY_PART_2 } from './phyPart2';
import { ENG_AND_LR } from './engAndLr';

const RAW_BANK: Record<string, CompactMcq[]> = {
  ...BIO_PART_1,
  ...BIO_PART_2,
  ...CHEM_PART_1,
  ...CHEM_PART_2,
  ...PHY_PART_1,
  ...PHY_PART_2,
  ...ENG_AND_LR,
};

function inferSubject(unitId: string): SubjectKey {
  if (unitId.startsWith('bio-')) return 'biology';
  if (unitId.startsWith('chem-')) return 'chemistry';
  if (unitId.startsWith('phy-')) return 'physics';
  if (unitId.startsWith('eng-')) return 'english';
  return 'logical_reasoning';
}

// Clean up any minor draft phrasing in lr-02 Q19 cleanly at runtime map
function expandList(unitId: string, list: CompactMcq[]): McqItem[] {
  const subject = inferSubject(unitId);
  return list.map((item, idx) => {
    let q = item.q;
    let e = item.e;
    if (unitId === 'lr-02' && idx === 18) {
      q = 'Complete the alternating symbol sequence: ▲, ●, ▲, ●, ▲, ___';
      e = 'Strict alternation of triangle (▲) and circle (●) yields ● next.';
    }
    return {
      id: `${unitId}-q${String(idx + 1).padStart(2, '0')}`,
      subject,
      unitId,
      question: q,
      options: item.o,
      correctIndex: item.a,
      explanation: e,
      difficulty: item.d,
    };
  });
}

export function getUnitMcqs(unitId: string): McqItem[] {
  const list = RAW_BANK[unitId] || [];
  return expandList(unitId, list);
}

export function getAllMcqsBySubject(subject: SubjectKey): McqItem[] {
  const units = getUnitsBySubject(subject);
  return units.flatMap((u) => getUnitMcqs(u.id));
}

export function getTotalBankCount(): number {
  return Object.values(RAW_BANK).reduce((sum, arr) => sum + arr.length, 0);
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates an exact PM&DC blueprint 180-MCQ full-length mock test:
 * 81 Biology (45%) · 45 Chemistry (25%) · 36 Physics (20%) · 9 English (5%) · 9 Logical Reasoning (5%)
 */
export function buildFullMockQuestions(mockId: string): McqItem[] {
  const meta = getMockById(mockId);
  const seed = meta ? meta.seed : 202701;

  const quotas: { subject: SubjectKey; count: number; offset: number }[] = [
    { subject: 'biology', count: 81, offset: 11 },
    { subject: 'chemistry', count: 45, offset: 29 },
    { subject: 'physics', count: 36, offset: 47 },
    { subject: 'english', count: 9, offset: 61 },
    { subject: 'logical_reasoning', count: 9, offset: 83 },
  ];

  const paper: McqItem[] = [];
  for (const q of quotas) {
    const pool = getAllMcqsBySubject(q.subject);
    const shuffled = seededShuffle(pool, seed + q.offset * 13);
    paper.push(...shuffled.slice(0, q.count));
  }
  return paper;
}

/**
 * Deterministic 20-MCQ Daily Quiz keyed by YYYY-MM-DD:
 * 9 Biology · 5 Chemistry · 4 Physics · 1 English · 1 Logical Reasoning
 */
export function buildDailyQuizQuestions(dateKey: string): McqItem[] {
  const numericSeed = dateKey
    .split('')
    .reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 11) * 31, 777);

  const quotas: { subject: SubjectKey; count: number; salt: number }[] = [
    { subject: 'biology', count: 9, salt: 3 },
    { subject: 'chemistry', count: 5, salt: 7 },
    { subject: 'physics', count: 4, salt: 11 },
    { subject: 'english', count: 1, salt: 17 },
    { subject: 'logical_reasoning', count: 1, salt: 23 },
  ];

  const list: McqItem[] = [];
  for (const q of quotas) {
    const pool = getAllMcqsBySubject(q.subject);
    const picked = seededShuffle(pool, numericSeed + q.salt * 97).slice(0, q.count);
    list.push(...picked);
  }
  return list;
}
