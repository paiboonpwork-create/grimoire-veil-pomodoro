import type { Flashcard, FlashcardDeck } from '../types/game';

export const FLASHCARD_STORAGE_KEY = 'grimoire_flashcards_v1';

const DAY_MS = 24 * 60 * 60 * 1000;
const LEITNER_INTERVAL_DAYS: Record<0 | 1 | 2 | 3, number> = {
  0: 1,
  1: 3,
  2: 7,
  3: 14,
};

export interface FlashcardStoreData {
  decks: FlashcardDeck[];
  cards: Flashcard[];
}

export interface ParsedBulkResult {
  cards: Omit<Flashcard, 'id' | 'deckId' | 'box' | 'nextReviewAt' | 'streak'>[];
  mcqCount: number;
  flashcardCount: number;
  skippedLines: { lineNumber: number; text: string; reason: string }[];
}

function makeUid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createStarterSeed(): FlashcardStoreData {
  const now = Date.now();
  const deckId = 'deck_starter_grimoire';
  const starterDeck: FlashcardDeck = {
    id: deckId,
    name: 'คัมภีร์พื้นฐาน · Starter Arcane Recall',
    createdAt: now,
  };

  const starterCards: Flashcard[] = [
    {
      id: 'card_seed_mcq_1',
      deckId,
      front: 'เทคนิค Active Recall ช่วยเพิ่มประสิทธิภาพการจำได้อย่างไร? (How does Active Recall strengthen memory?)',
      back: 'บังคับสมองให้ดึงข้อมูลออกมาใช้จริง ทำให้เส้นประสาทความจำแข็งแรงขึ้น',
      choices: [
        'อ่านซ้ำหลายๆ รอบแบบผ่านตาโดยไม่ต้องคิด',
        'บังคับสมองให้ดึงข้อมูลออกมาใช้จริง ทำให้เส้นประสาทความจำแข็งแรงขึ้น',
        'ขีดเส้นใต้ข้อความด้วยปากกาไฮไลต์หลายสี',
        'ฟังเสียงอ่านอย่างเดียวขณะทำกิจกรรมอื่น',
      ],
      correctIndex: 1,
      explanation: 'การฝึกดึงคำตอบจากความทรงจำ (Retrieval Practice) สร้างรอยความจำระยะยาวได้ดีกว่าการอ่านซ้ำแบบ Passive หลายเท่า',
      box: 0,
      nextReviewAt: now,
      streak: 0,
    },
    {
      id: 'card_seed_mcq_2',
      deckId,
      front: 'ระบบ 4-Box Leitner Spaced Repetition จะทำอย่างไรเมื่อตอบผิด? (What happens on a wrong answer in Leitner SRS?)',
      back: 'รีเซ็ตกลับกล่อง 0 และนำกลับมาทวนซ้ำเร็วขึ้น',
      choices: [
        'เลื่อนขึ้นกล่องถัดไปทันที',
        'ลบการ์ดออกจากสำรับอัตโนมัติ',
        'รีเซ็ตกลับกล่อง 0 และนำกลับมาทวนซ้ำเร็วขึ้น',
        'พักการ์ดไว้ 14 วันแล้วค่อยทวนใหม่',
      ],
      correctIndex: 2,
      explanation: 'การ์ดที่ตอบผิดจะกลับไปกล่อง 0 และถูกคิวกลับมาทวนซ้ำในรอบเดียวกันจนกว่าจะจำได้แม่น',
      box: 0,
      nextReviewAt: now,
      streak: 0,
    },
    {
      id: 'card_seed_mcq_3',
      deckId,
      front: 'รอบ Pomodoro มาตรฐาน 1 รอบ ประกอบด้วยช่วงโฟกัสและพักสั้นกี่นาที?',
      back: 'โฟกัส 25 นาที / พัก 5 นาที',
      choices: [
        'โฟกัส 25 นาที / พัก 5 นาที',
        'โฟกัส 60 นาที / พัก 1 นาที',
        'โฟกัส 10 นาที / พัก 30 นาที',
        'โฟกัส 90 นาที / พัก 2 นาที',
      ],
      correctIndex: 0,
      explanation: 'รอบ 25/5 นาทีช่วยรักษาสมาธิสูงสุดและป้องกันอาการล้าของสมองก่อนความจำตก',
      box: 0,
      nextReviewAt: now,
      streak: 0,
    },
    {
      id: 'card_seed_fc_1',
      deckId,
      front: 'Spacing Effect (ปรากฏการณ์เว้นระยะทบทวน) คืออะไร?',
      back: 'การแบ่งเวลาทบทวนความรู้เป็นช่วงๆ ห่างกัน (เช่น +1, +3, +7, +14 วัน) ช่วยให้จำได้ยาวนานกว่าการอัดอ่านรวดเดียวคืนก่อนสอบ',
      box: 0,
      nextReviewAt: now,
      streak: 0,
    },
    {
      id: 'card_seed_fc_2',
      deckId,
      front: 'Feynman Technique มีหลักการสำคัญอย่างไร?',
      back: 'อธิบายเรื่องที่เรียนให้เข้าใจง่ายด้วยภาษาของตัวเองราวกับกำลังสอนมือใหม่ เพื่อค้นหาช่องโหว่ที่เรายังไม่เข้าใจจริง',
      box: 0,
      nextReviewAt: now,
      streak: 0,
    },
  ];

  return { decks: [starterDeck], cards: starterCards };
}

export function loadFlashcardStore(): FlashcardStoreData {
  try {
    const raw = localStorage.getItem(FLASHCARD_STORAGE_KEY);
    if (!raw) {
      const seeded = createStarterSeed();
      saveFlashcardStore(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<FlashcardStoreData>;
    const decks = Array.isArray(parsed.decks) ? parsed.decks.filter((d) => d && typeof d.id === 'string') : [];
    const cards = Array.isArray(parsed.cards)
      ? parsed.cards
          .filter((c) => c && typeof c.id === 'string' && typeof c.front === 'string')
          .map((c) => {
            const boxNum = Number(c.box);
            const box = (boxNum === 1 || boxNum === 2 || boxNum === 3 ? boxNum : 0) as 0 | 1 | 2 | 3;
            return {
              ...c,
              box,
              nextReviewAt: Number(c.nextReviewAt) || Date.now(),
              streak: Math.max(0, Math.floor(Number(c.streak) || 0)),
            };
          })
      : [];

    if (decks.length === 0) {
      const seeded = createStarterSeed();
      saveFlashcardStore(seeded);
      return seeded;
    }
    return { decks, cards };
  } catch {
    const seeded = createStarterSeed();
    saveFlashcardStore(seeded);
    return seeded;
  }
}

export function saveFlashcardStore(data: FlashcardStoreData): void {
  try {
    localStorage.setItem(FLASHCARD_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota error
  }
}

/**
 * 4-Box Leitner SRS update:
 * - Correct: box = min(3, box + 1), schedule +1d / +3d / +7d / +14d, streak + 1
 * - Wrong:   box = 0, streak = 0, due immediately
 */
export function applyLeitnerReview(card: Flashcard, isCorrect: boolean, nowMs = Date.now()): Flashcard {
  if (isCorrect) {
    const nextBox = Math.min(3, card.box + 1) as 0 | 1 | 2 | 3;
    const days = LEITNER_INTERVAL_DAYS[nextBox];
    return {
      ...card,
      box: nextBox,
      nextReviewAt: nowMs + days * DAY_MS,
      streak: (card.streak || 0) + 1,
    };
  }
  return {
    ...card,
    box: 0,
    nextReviewAt: nowMs,
    streak: 0,
  };
}

export function getDueCards(cards: Flashcard[], deckId?: string | null, nowMs = Date.now()): Flashcard[] {
  return cards.filter((c) => (!deckId || c.deckId === deckId) && (c.nextReviewAt || 0) <= nowMs);
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Pick up to `limit` cards for a duel using Leitner SRS priority + interleaved shuffle:
 * 1. Due cards first, grouped by lowest Box (0 -> 3), shuffled within each Box so newly imported cards are sampled fairly.
 * 2. Upcoming cards as fallback if fewer than `limit` are due, ordered by soonest review / lowest Box with per-Box shuffle.
 * 3. Final Fisher-Yates shuffle on the selected batch to prevent serial-order cueing during the duel.
 */
export function selectDuelBatch(cards: Flashcard[], limit: number, deckId?: string | null, nowMs = Date.now()): Flashcard[] {
  const pool = deckId ? cards.filter((c) => c.deckId === deckId) : [...cards];
  if (pool.length === 0) return [];

  const targetCount = Math.max(1, limit);
  const dueByBox: Flashcard[][] = [[], [], [], []];
  const upcomingByBox: Flashcard[][] = [[], [], [], []];

  for (const card of pool) {
    const b = card.box === 1 || card.box === 2 || card.box === 3 ? card.box : 0;
    if ((card.nextReviewAt || 0) <= nowMs) {
      dueByBox[b].push(card);
    } else {
      upcomingByBox[b].push(card);
    }
  }

  const prioritized: Flashcard[] = [];
  for (let b = 0; b <= 3; b++) {
    if (dueByBox[b].length > 0) {
      prioritized.push(...shuffleArray(dueByBox[b]));
    }
  }
  if (prioritized.length < targetCount) {
    for (let b = 0; b <= 3; b++) {
      if (upcomingByBox[b].length > 0) {
        prioritized.push(...shuffleArray(upcomingByBox[b]));
      }
    }
  }

  return shuffleArray(prioritized.slice(0, targetCount));
}

/**
 * Smart Bulk Paste Parser (NotebookLM / Notes friendly):
 * - 2 segments (`Question :: Answer` or Tab-separated): Standard Flashcard
 * - 4 segments (`Question :: opt1 | opt2 | opt3 | opt4 :: 1-4 :: explanation`): MCQ card
 *   (also accepts 3 segments without explanation: `Question :: opt1 | opt2 | opt3 | opt4 :: 1-4`)
 */
export function parseBulkFlashcards(rawText: string): ParsedBulkResult {
  const lines = rawText.split(/\r?\n/);
  const cards: ParsedBulkResult['cards'] = [];
  const skippedLines: ParsedBulkResult['skippedLines'] = [];
  let mcqCount = 0;
  let flashcardCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith('#') || raw.startsWith('//')) continue;

    let parts: string[];
    if (raw.includes('::')) {
      parts = raw.split('::').map((p) => p.trim());
    } else if (raw.includes('\t')) {
      parts = raw.split('\t').map((p) => p.trim());
    } else {
      skippedLines.push({ lineNumber: i + 1, text: raw, reason: 'missing_separator' });
      continue;
    }

    if (parts.length === 2) {
      const [front, back] = parts;
      if (!front || !back) {
        skippedLines.push({ lineNumber: i + 1, text: raw, reason: 'empty_field' });
        continue;
      }
      cards.push({ front, back });
      flashcardCount += 1;
    } else if (parts.length >= 3) {
      const front = parts[0];
      const optsRaw = parts[1];
      const ansIdxRaw = parts[2];
      const explanation = parts.slice(3).join(' :: ').trim() || undefined;
      const choices = optsRaw
        .split('|')
        .map((o) => o.trim())
        .filter(Boolean);
      const parsedIdx = Number.parseInt(ansIdxRaw, 10);

      if (!front || choices.length !== 4 || Number.isNaN(parsedIdx) || parsedIdx < 1 || parsedIdx > 4) {
        skippedLines.push({ lineNumber: i + 1, text: raw, reason: 'invalid_mcq' });
        continue;
      }
      const correctIndex = parsedIdx - 1;
      cards.push({
        front,
        back: choices[correctIndex],
        choices,
        correctIndex,
        explanation,
      });
      mcqCount += 1;
    } else {
      skippedLines.push({ lineNumber: i + 1, text: raw, reason: 'malformed' });
    }
  }

  return { cards, mcqCount, flashcardCount, skippedLines };
}

export function exportDeckToText(cards: Flashcard[]): string {
  return cards
    .map((c) => {
      if (c.choices && c.choices.length === 4 && typeof c.correctIndex === 'number') {
        const idx1 = c.correctIndex + 1;
        const expl = c.explanation ? ` :: ${c.explanation}` : ' :: ';
        return `${c.front} :: ${c.choices.join(' | ')} :: ${idx1}${expl}`;
      }
      return `${c.front} :: ${c.back}`;
    })
    .join('\n');
}

export function createDeck(store: FlashcardStoreData, name: string): { store: FlashcardStoreData; deck: FlashcardDeck } {
  const cleanName = name.trim() || 'Untitled Deck';
  const deck: FlashcardDeck = {
    id: makeUid('deck'),
    name: cleanName,
    createdAt: Date.now(),
  };
  const next: FlashcardStoreData = {
    decks: [...store.decks, deck],
    cards: store.cards,
  };
  saveFlashcardStore(next);
  return { store: next, deck };
}

export function deleteDeck(store: FlashcardStoreData, deckId: string): FlashcardStoreData {
  const next: FlashcardStoreData = {
    decks: store.decks.filter((d) => d.id !== deckId),
    cards: store.cards.filter((c) => c.deckId !== deckId),
  };
  saveFlashcardStore(next);
  return next;
}

export function addCardsToDeck(
  store: FlashcardStoreData,
  deckId: string,
  parsedCards: ParsedBulkResult['cards']
): FlashcardStoreData {
  const now = Date.now();
  const created: Flashcard[] = parsedCards.map((pc) => ({
    id: makeUid('card'),
    deckId,
    front: pc.front,
    back: pc.back,
    choices: pc.choices,
    correctIndex: pc.correctIndex,
    explanation: pc.explanation,
    box: 0,
    nextReviewAt: now,
    streak: 0,
  }));
  const next: FlashcardStoreData = {
    decks: store.decks,
    cards: [...store.cards, ...created],
  };
  saveFlashcardStore(next);
  return next;
}

export function updateCardInStore(store: FlashcardStoreData, updated: Flashcard): FlashcardStoreData {
  const next: FlashcardStoreData = {
    decks: store.decks,
    cards: store.cards.map((c) => (c.id === updated.id ? updated : c)),
  };
  saveFlashcardStore(next);
  return next;
}

export function deleteCardFromStore(store: FlashcardStoreData, cardId: string): FlashcardStoreData {
  const next: FlashcardStoreData = {
    decks: store.decks,
    cards: store.cards.filter((c) => c.id !== cardId),
  };
  saveFlashcardStore(next);
  return next;
}
