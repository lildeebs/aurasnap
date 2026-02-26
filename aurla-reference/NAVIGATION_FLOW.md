# Aurla Reference — Navigation Flow Analysis

Reference assets in this folder:
- `aurla-flow-1-set-alignment-snap-see.png` — Flow: Set Your Alignment → Snap Your Pic → See Your Atmosphere
- `aurla-flow-2-see-reading-return.png` — Flow: See Your Atmosphere → Explore Your Reading → Return Tomorrow

---

## 1. Primary user journey (three steps)

| Step | Screen | Purpose |
|------|--------|---------|
| **1** | **Set Your Alignment** | Biofeedback / ritual before capture. User places and holds thumbs on LEFT / RIGHT fingerprint icons. “Built on an AI-driven biofeedback algorithm.” |
| **2** | **Snap Your Pic** | Camera capture. Selfie or photo of a friend. Yellow circular outline for face alignment. Large “SNAP” button in footer. |
| **3** | **See Your Atmosphere** | Result: portrait with aura (e.g. CARNELIAN & QUARTZ, date). Footer: READING + SHARE. |

AuraSnap already mirrors this as: **Home (Ritual Orb) → Camera → Result (Polaroid + aura)**.

---

## 2. Header pattern (consistent across screens)

- **Center:** App name “AURLA” (logo).
- **Top-left:** Context-dependent.
  - **Back arrow (`<`)** on “Set Your Alignment” (return to previous step).
  - **Close (`X`)** on “Snap Your Pic” and “See Your Atmosphere” (cancel / exit flow).
- **Top-right:** Context-dependent.
  - **Camera icon** on “Snap Your Pic” (e.g. flip camera or settings).
  - **Refresh / retake (⟳)** on “See Your Atmosphere” (retake photo / re-run result).

So: **back when there is a previous step, close when in capture/result; secondary action on the right (camera vs retake).**

---

## 3. Footer / primary actions

- **Gradient bar** at bottom (dark blue → dark pink/purple), semi-translucent.
- **Set Your Alignment:** Two circular fingerprint targets (LEFT, RIGHT) inside the gradient.
- **Snap Your Pic:** Single large circular “SNAP” button.
- **See Your Atmosphere:** Two actions:
  - **READING** (triangle icon) — go to detailed reading.
  - **SHARE** (upload icon) — save + share.

Footer is always **contextual**: alignment targets → capture → result actions (reading + share).

---

## 4. Secondary flow: From result to reading and back

| Screen | Trigger | Navigation |
|--------|---------|------------|
| **See Your Atmosphere** | — | Default result view. |
| **Explore Your Reading** | Tap **READING** | Push to reading (back arrow in header). |
| **See Your Atmosphere** | Tap **back (`<`)** from Reading | Pop back to result. |
| **Return Tomorrow** | (implied) New day / new capture | Same layout as “See Your Atmosphere” but new date/content. |

So: **Result** is the hub; **Reading** is a detail screen reached by READING and left via back.

---

## 5. Aurla style summary (for AuraSnap)

| Element | Aurla | AuraSnap application |
|--------|--------|------------------------|
| **Theme** | Dark background, gradient accents, vibrant auras | Keep cream/orb DNA; can add dark variant or gradient bars. |
| **Header** | Logo center; left = back or close; right = camera or retake | Add persistent header: logo center, back/close left, retake/camera right. |
| **Footer** | Single gradient bar; 1–2 primary actions (alignment / SNAP / READING + SHARE) | Add bottom bar on Camera (e.g. one primary = capture) and Result (e.g. Reading + Share). |
| **Flow** | Alignment → Snap → See → (optional) Reading → back | Already: Orb → Camera → Result; add “Reading” (e.g. crystal/aura detail) and back. |
| **Icons** | Minimal: back, close, refresh, triangle (reading), share | Use same roles: back, close, retake, “reading”, share. |

---

## 6. Recommended navigation changes for AuraSnap

1. **Header**
   - Every screen: center “AuraSnap” (or logo).
   - Left: back on Camera/Result when applicable; close (X) to exit to home when appropriate.
   - Right: retake on Result; camera flip or options on Camera if needed.

2. **Footer**
   - **Camera:** One primary button (e.g. “Capture” / “Snap”) in a gradient or styled bar.
   - **Result:** Two actions: **Reading** (crystal/aura detail) and **Share** (save + share), in a gradient bar.

3. **New screen: Reading**
   - From Result, tap “Reading” → push **ReadingScreen** (crystal match, aura breakdown, “Learn more”).
   - Header: back only (return to Result).

4. **Visual**
   - Optional: bottom bar uses a soft gradient (e.g. cream → soft peach/blue) to echo the orb and stay on-brand while matching Aurla’s structure.

---

## 7. Reference file list

- `aurla-flow-1-set-alignment-snap-see.png` — Main 3-step flow.
- `aurla-flow-2-see-reading-return.png` — Result ↔ Reading and daily return.
- `NAVIGATION_FLOW.md` — This analysis.

Use this folder as the single “aurla-reference” root for design and navigation decisions.
