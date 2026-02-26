/**
 * Data model types per specs/001-digital-aura-polaroid/data-model.md
 */

export type AuraColorName = 'Pink' | 'Orange' | 'Purple' | 'Indigo' | 'Green' | 'Yellow' | 'Blue' | 'White';

export interface CrystalRecommendation {
  name: string;
  shortDescription: string;
  auraColor?: AuraColorName;
  love: number;
  wealth: number;
  career: number;
  protection: number;
  intuitionSpirit: number;
  clarityFocus: number;
}

export interface Reading {
  id: string;
  userId: string;
  sourceImageRef: string;
  haloColours: AuraColorName[];
  auraDescription: string;
  /** Longer AI-generated explanation shown in the expanded "Read more" card */
  fullExplanation?: string;
  crystals: CrystalRecommendation[];
  createdAt: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
}
