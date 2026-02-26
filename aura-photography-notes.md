# Aura photography – research & implementation notes

## How aura photography works (research)

- **Traditional (Kirlian):** Object on a plate connected to high voltage; the electric field ionizes air and creates a corona discharge captured on film.
- **Modern aura cameras:** Use biofeedback (e.g. hand sensors measuring skin conductivity and temperature). An algorithm maps these signals to colours, which are then overlaid on a live photo to produce the aura portrait.
- **Colour meaning:** Colours and patterns are interpreted as reflecting emotional and energetic state. Clear, vibrant colours are associated with balanced energy; quality and vibrancy matter for interpretation.
- **Uniqueness:** Auras are understood to change with internal and external conditions, and no two readings are the same.

References: Kirlian photography (Wikipedia), aura camera / AuraCam history, aura colour interpretation guides (e.g. aura.net, auraphoto.com).

---

## How we generate polaroid aura colours (in-app)

1. **Unique per reading**  
   Each reading gets a unique id (`reading-{timestamp}-{random}`). We seed a deterministic RNG with `hash(readingId + userId)` so:
   - The same user can get different aura colours for different readings.
   - Different users get different colour combinations.
   - No duplicate polaroid aura colour combinations; every reading is unique.

2. **Algorithm (simulates “AI-generated” colours)**  
   - We use a palette of **eight** aura colour names: Pink, Orange, Purple, Indigo, Green, Yellow, Blue, White (aligned with aura-colour.md).
   - For each new reading we **shuffle** that list with the seeded RNG and take the **first three** as the halo colours for the overlay.
   - Each of those three colours is then mapped to a **variant** (2–3 hue variants per colour) via a seed derived from `readingId + userId + slot index`, so the same colour name can render as a slightly different shade per reading. That yields many more distinct looks (e.g. 8×7×6 × 3×3×3 ≈ 27 216 combinations).
   - Description and full explanation indices are also derived from the same seed so they stay consistent and varied per reading.
   - This can be replaced later by an external AI/API that returns halo colour names (and optionally custom hex values) per reading.

3. **Vibrant overlay**  
   Aura colours are defined in design tokens and in a **variant palette** (AURA_VARIANTS) as saturated rgba values at high opacity (~0.92). The polaroid overlay uses radial gradients so the subject stays clear in the centre with a strong, visible “aura ring” around them, matching reference imagery of vibrant, obvious colours.

---

## Ensuring no duplicate readings

- **Colour combination:** Seeded shuffle of 8 names → 3 chosen = 8×7×6 = 336 ordered triples. The seed is unique per `(readingId, userId)` (readingId includes timestamp + random), so no two readings share the same ordered halo set.
- **Variants:** For each of the 3 slots we pick a variant index from the same seed (per slot), so the same triple of names can still render as different shades (e.g. “Pink” as hot pink vs rose vs magenta). That further reduces visual duplicates.
- **Crystal and copy:** Primary crystal is chosen from the first halo colour (Yellow→Citrine, Blue→Lapis lazuli, White→Clear quartz, etc.); description indices are seeded, so each reading has a distinct combination of colours, crystal, and copy.
