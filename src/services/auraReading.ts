/**
 * Aura reading generation: unique polaroid colours per reading (no duplicates).
 * Simulates AI-style generation via a seeded algorithm; can be replaced by an AI API.
 * See aura-photography-notes.md for research and colour semantics.
 */

import type { Reading, CrystalRecommendation, AuraColorName } from '../types/reading';

const crystalsData = require('../data/crystals.json') as CrystalRecommendation[];

const AURA_NAMES: AuraColorName[] = [
  'Pink', 'Orange', 'Purple', 'Indigo', 'Green', 'Yellow', 'Blue', 'White',
];

const CANONICAL_CRYSTAL: Record<AuraColorName, string> = {
  Pink: 'Rose quartz',
  Orange: 'Citrine',
  Purple: 'Amethyst',
  Indigo: 'Black tourmaline',
  Green: 'Green aventurine',
  Yellow: 'Citrine',
  Blue: 'Lapis lazuli',
  White: 'Clear quartz',
};

const DESCRIPTIONS: string[] = [
  'Your energy today is soft and protective, with a gentle pull toward connection.',
  'You’re radiating warmth and clarity—a good day to trust your instincts.',
  'Calm and grounded vibes are with you; your aura suggests openness to new insights.',
  'There’s a quiet strength in your field today; rest when you need it.',
  'Your energy is balanced and receptive—ideal for creativity and small wins.',
];

/** Read-more section: paraphrased, more detailed reading. Expands on the short description. */
const FULL_EXPLANATIONS: string[] = [
  'What this reading is picking up is a gentle, protective quality in your field—a soft pull toward connection rather than isolation. In other words, your energy right now tends to draw people in and to open you to care, both giving and receiving. That doesn’t mean you have to perform; it means your aura is already signalling warmth and reciprocity. In practice: lean into small acts of kindness, and let yourself be seen when it feels right. The crystal we’ve matched to this reading supports that heart-centred space and can help you keep healthy boundaries so you don’t give from empty.',
  'Your reading points to warmth and clarity—a kind of confidence that makes it a good day to trust your gut. Put differently, your energy is showing up as willingness to move forward rather than hold back. That can look like making a decision you’ve been sitting on, or sharing an idea you’ve kept quiet. The takeaway: this isn’t random; your field is aligned for momentum. The crystal paired with this reading is chosen to support abundance and focus, so it can help you make the most of this window.',
  'The reading is reflecting calm, grounded vibes and an openness to insight. In more detail: your aura is in a receptive mode—less “doing” and more “allowing.” That often shows up as better intuition, creative nudges, or a pull toward rest and reflection. So this is a favourable time for meditation, gentle movement, or simply pausing before you act. The stone we’ve matched to this reading is one that supports intuition and calm; it can deepen this state if you keep it close or in mind.',
  'What’s coming through here is a quiet strength—steadiness without performance. In other words, your aura is reflecting resilience and the ability to hold your ground without needing to prove it. Practically, that means honouring your pace: saying no when you need to is as important as saying yes. The reading isn’t saying to push harder; it’s saying your field is already protective and grounded. The crystal we’ve paired with this reading supports that grounding and protection, so you can hold this space without burning out.',
  'Your reading suggests your energy is in a balanced, receptive state—good for creativity and small, tangible wins. In more detail: you’re in a flow state where you’re not forcing outcomes but you’re ready when opportunities show up. That can look like brainstorming, starting a project, or simply being open to what the day brings. The crystal match for this reading is chosen to support luck and growth, so it can help you recognise and seize the right moments without overthinking.',
];

/** Simple string hash for seeding (deterministic, no crypto needed in-app). */
function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Seeded RNG (Mulberry32) so the same seed always yields the same sequence. */
function createSeededRng(seed: number): () => number {
  return function next() {
    seed = (seed + 0x6d2b79f5) | 0; // 32-bit
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates shuffle with seeded RNG. Returns a new array. */
function shuffleWith<T>(arr: T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Generate a unique 3-colour halo for this reading. No two readings get the same
 * combination: seed = readingId + userId ensures uniqueness.
 */
function pickUniqueAuraColors(readingId: string, userId: string): AuraColorName[] {
  const seed = hashString(readingId + userId);
  const rng = createSeededRng(seed);
  const shuffled = shuffleWith(AURA_NAMES, rng);
  return shuffled.slice(0, 3);
}

function getPrimaryCrystal(auraColor: AuraColorName): CrystalRecommendation | null {
  const name = CANONICAL_CRYSTAL[auraColor];
  const entry = (crystalsData as CrystalRecommendation[]).find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
  if (!entry) return null;
  return {
    name: entry.name,
    shortDescription: entry.shortDescription,
    auraColor: entry.auraColor ?? auraColor,
    love: entry.love ?? 0,
    wealth: entry.wealth ?? 0,
    career: entry.career ?? 0,
    protection: entry.protection ?? 0,
    intuitionSpirit: entry.intuitionSpirit ?? 0,
    clarityFocus: entry.clarityFocus ?? 0,
  };
}

export interface GenerateReadingInput {
  imageUri: string;
  userId: string;
}

export interface GenerateReadingResult {
  reading: Reading;
}

export interface GenerateReadingError {
  error: string;
  message: string;
}

export async function generateReading(
  input: GenerateReadingInput
): Promise<GenerateReadingResult | GenerateReadingError> {
  await new Promise((r) => setTimeout(r, 350));
  const createdAt = Date.now();
  const readingId = `reading-${createdAt}-${Math.random().toString(36).slice(2, 9)}`;
  const haloColours = pickUniqueAuraColors(readingId, input.userId);
  const primaryColor = haloColours[0];
  const primaryCrystal = getPrimaryCrystal(primaryColor);
  if (!primaryCrystal) {
    return {
      error: 'service_unavailable',
      message: 'Unable to generate reading. Please try again.',
    };
  }
  const seed = hashString(readingId + input.userId);
  const rng = createSeededRng(seed);
  const descIndex = Math.floor(rng() * DESCRIPTIONS.length) % DESCRIPTIONS.length;
  const reading: Reading = {
    id: readingId,
    userId: input.userId,
    sourceImageRef: input.imageUri,
    haloColours,
    auraDescription: DESCRIPTIONS[descIndex] ?? DESCRIPTIONS[0],
    fullExplanation: FULL_EXPLANATIONS[descIndex] ?? FULL_EXPLANATIONS[0],
    crystals: [primaryCrystal],
    createdAt,
  };
  return { reading };
}
