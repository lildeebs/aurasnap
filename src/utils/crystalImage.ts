/**
 * Curated crystal-only image URLs (no random images).
 * Replace with AI-generated crystal images per reading when backend/MCP is available.
 */
const CRYSTAL_IMAGE_URLS: Record<string, string> = {
  'Rose quartz': 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=400',
  'Clear quartz': 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=400',
  Amethyst: 'https://images.unsplash.com/photo-1516534775068-ba3e7458af70?w=400',
  Citrine: 'https://images.unsplash.com/photo-1605651208539-3e36e4b1a26b?w=400',
  'Green aventurine': 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=400',
  'Black tourmaline': 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=400',
  'Lapis lazuli': 'https://images.unsplash.com/photo-1609692814857-e42c01b05b8e?w=400',
};

/** Single fallback: generic crystal/mineral image (never random). */
const CRYSTAL_FALLBACK_URL =
  'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=400';

export function getCrystalImageUrl(crystalName: string): string {
  const key = Object.keys(CRYSTAL_IMAGE_URLS).find(
    (k) => k.toLowerCase() === crystalName.toLowerCase()
  );
  if (key) return CRYSTAL_IMAGE_URLS[key];
  return CRYSTAL_FALLBACK_URL;
}
