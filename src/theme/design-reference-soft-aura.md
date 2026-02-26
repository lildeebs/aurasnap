# Design Token Reference — Soft Aura Gradient UI

Structured extraction from the soft gradient card design: ethereal, luminous, wellness-oriented. Use this reference to align AuraSnap (or any app) with this aesthetic.

---

## 1. Color palette

### Background
| Token | Hex | Usage |
|-------|-----|--------|
| `--color-background-primary` | `#F8F7F4` | Page / screen background (creamy off-white, pale beige) |

### Gradient tones (dominant)
| Token | Hex | Usage |
|-------|-----|--------|
| `--color-gradient-warm-coral-start` | `#FFAD90` | Warm peach / light orange (gradient start) |
| `--color-gradient-warm-coral-end` | `#FF7350` | Vibrant coral / orange (gradient end) |
| `--color-gradient-lavender-start` | `#D0C0ED` | Soft lavender |
| `--color-gradient-lavender-end` | `#9BA9E6` | Muted periwinkle blue |
| `--color-gradient-rose-pink` | `#E0A8BB` | Muted rose pink |
| `--color-gradient-soft-yellow` | `#FFEC8C` | Pale golden yellow |

### Text
| Token | Hex | Usage |
|-------|-----|--------|
| `--color-text-primary` | `#333333` | Headings, main prompts |
| `--color-text-secondary` | `#888888` | Captions, footnotes |
| `--color-text-inverted` | `#FFFFFF` | Text on dark gradients, numbers in circles |

### Accent (circles / badges)
| Token | Hex | Usage |
|-------|-----|--------|
| `--color-accent-circle-bg` | `#9BA9E6` | Circle background (periwinkle) |
| `--color-accent-circle-text` | `#FFFFFF` | Circle number/label |

---

## 2. Gradient style

- **Construction:** Radial “blobs” — soft, diffused circular/oval shapes that blend into each other and the card background.
- **Direction:** Radial from center or slightly off-center; sometimes from one corner, expanding outward. No strong linear direction.
- **Layering:** Multiple gradient blobs overlap; blended color at intersections; depth without hard edges.
- **Opacity / blur:** High blur (Gaussian-style), varying opacity. Edges are never sharp; “colored light” bleeding into each other.
- **Implementation hint:** Use `radial-gradient()` or layered blurred views with low opacity; avoid sharp stops.

```css
/* Example: single soft blob */
background: radial-gradient(
  ellipse 80% 80% at 50% 50%,
  rgba(255, 173, 144, 0.4),
  rgba(208, 192, 237, 0.2),
  transparent 70%
);
```

---

## 3. Typography

### Font family
- Modern sans-serif (humanist/geometric): e.g. **Inter**, **Lato**, **Montserrat**, **Gotham**. (Not typewriter; typewriter reserved for polaroid caption only.)

### Weights
| Token | Value | Usage |
|-------|--------|--------|
| `--font-weight-heading` | `500`–`600` | Main prompts / questions |
| `--font-weight-body` | `400`–`500` | Body, affirmations |
| `--font-weight-caption` | `400` | Captions, footnotes |

### Size hierarchy
| Token | Approx. | Usage |
|-------|---------|--------|
| `--font-size-heading` | `24px`–`32px` | Prominent questions |
| `--font-size-body` | `16px`–`20px` | Main content |
| `--font-size-caption` | `12px`–`14px` | Footnotes, subtle cues |
| `--font-size-number-circle` | `14px`–`16px` | Numbers in circles |

### Letter spacing
- Tight to normal: `0em`–`0.02em` for clean, compact look.

### Color usage
- **Headings / prompts:** `--color-text-primary` on light gradients; `--color-text-inverted` on darker/saturated areas.
- **Body:** Same logic as headings (contrast-dependent).
- **Captions:** `--color-text-secondary` or white, smaller, often bottom of card.
- **Numbers in circles:** Always `--color-text-inverted`.

---

## 4. Layout & card style

| Token | Value | Notes |
|-------|--------|--------|
| `--layout-background-color` | `#F8F7F4` | Uniform screen background |
| `--layout-grid-gap-x` | `20px`–`30px` | Horizontal gap between cards |
| `--layout-grid-gap-y` | `20px`–`30px` | Vertical gap |
| `--card-border-radius` | `8px`–`12px` | Subtle rounded corners |
| `--card-padding-vertical` | `40px`–`60px` | Generous vertical padding |
| `--card-padding-horizontal` | `30px`–`50px` | Generous horizontal padding |
| `--card-shadow` | `none` or `0 4px 15px rgba(0,0,0,0.03)` | No heavy shadow; very subtle lift if any |

- **Card definition:** Cards are defined by inner gradients + text, not by strong borders or heavy shadows.
- **Grid:** Clean grid; cards are rectangular content areas with optional subtle radius.

---

## 5. Overall mood / design language

- **Name:** **Soft Aura Gradient UI** / **Ethereal Gradient Minimalism**
- **Characteristics:** Calm, introspective, modern, welcoming; wellness/mindfulness-oriented.
- **Traits:** Softness and diffusion; minimalist layout; luminous/ethereal glow; organic, cloud-like gradients.
- **Relation to glassmorphism:** Glassmorphism-adjacent (translucent, layered) but without strong frosted glass or bold borders; more organic blobs than glass panels.

---

## Quick reference: tokens object (JS/TS)

You can merge these into `tokens.ts` or keep as a separate theme variant:

```ts
export const softAuraColors = {
  backgroundPrimary: '#F8F7F4',
  gradientWarmCoralStart: '#FFAD90',
  gradientWarmCoralEnd: '#FF7350',
  gradientLavenderStart: '#D0C0ED',
  gradientLavenderEnd: '#9BA9E6',
  gradientRosePink: '#E0A8BB',
  gradientSoftYellow: '#FFEC8C',
  textPrimary: '#333333',
  textSecondary: '#888888',
  textInverted: '#FFFFFF',
  accentCircleBg: '#9BA9E6',
} as const;

export const softAuraLayout = {
  gridGapX: 24,
  gridGapY: 24,
  cardPaddingVertical: 48,
  cardPaddingHorizontal: 40,
  cardBorderRadius: 10,
  cardShadow: 'none' as const,
} as const;
```
