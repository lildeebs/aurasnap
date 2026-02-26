# AuraSnap: Product Requirements & Technical Blueprint

**Platform: iOS only.** This app is built and shipped exclusively for iOS.

## 1. PRODUCT VISION
AuraSnap is a "Quiet Luxury" digital wellness app. It replaces high-stress social media vibes with a "Modern Ethereal" ritual. It allows users to capture their "energy" via a digital Polaroid with grainy, Gaussian blur aura overlays and discover personalized crystal pairings.

## 2. DESIGN SYSTEM (THE BRAND DNA)
- **Primary Background:** #FDFCF8 (Warm Cream/Off-White).
- **Secondary Accents:** #E5E5E5 (Soft Grey) and Glassmorphic white.
- **Typography:**
    - Headers: Elegant Serif (e.g., Playfair Display or Baskerville).
    - Data/Meta-text: Monospace (e.g., Courier).
    - Body/UI: Clean Sans-Serif (e.g., Inter).
- **Atmospherics:** All aura gradients MUST have a 5% digital noise/grain texture overlay to simulate physical film paper. Use soft shadows (depth) rather than harsh borders.

## 3. CORE FUNCTIONALITY & LOGIC

### Phase A: The Ritual (The Orb)
- **Visual:** A pulsing, grainy gradient orb (soft peach/sky blue) on the Home screen.
- **Interaction:** User must "Hold to Align" for 2 seconds.
- **Feedback:** Trigger `expo-haptics` (light pulses) during the hold.
- **Transition:** Upon completion, a soft "white-out" fade transition to the Camera.

### Phase B: The Capture & Shake
- **Viewfinder:** A minimalist square camera frame.
- **The Polaroid:** Once captured, display the image in a thick white Polaroid-style frame.
- **Initial State:** The photo is hidden by a grey "developing" overlay.
- **Shake to Reveal:** Use the device accelerometer. As the user shakes the phone, the opacity of the grey overlay decreases, revealing the photo and aura.

### Phase C: Aura Generation
- **Logic:** Generate 2-3 overlapping Gaussian blur circles (Blur radius: 60+, Opacity: 0.4) on top of the selfie.
- **Colors:** Cycle through Pink, Orange, Purple, Indigo, or Green based on the time of day.

## 4. CRYSTAL DISCOVERY (DATA)
Match the Aura color to the following database for the "Explore Your Crystal Match" card:

| Aura Color | Crystal | Vibe | Love | Wealth | Career |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Pink | Rose Quartz | Heart-centered | 5 | 1 | 2 |
| Orange | Citrine | Sunny & Magnetic | 2 | 5 | 5 |
| Purple | Amethyst | Calm & Protected | 3 | 2 | 3 |
| Indigo | Black Tourmaline | Grounded | 1 | 3 | 3 |
| Green | Green Aventurine | Fresh & Lucky | 3 | 4 | 5 |

## 5. IG STORY TEMPLATE SPECS
- Ratio: 9:16.
- Design: Polaroid centered, serif branding at top, crystal results in a minimalist badge at the bottom.