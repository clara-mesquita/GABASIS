# GABA Brand Guide

## Brand Identity

**Brand name:** GABA  
**Full name:** Grupo de Apoio ao Bem-Estar Animal  
**English meaning:** Animal Well-Being Support Group  

**Brand personality:** friendly, playful, caring, colorful, welcoming, and community-oriented.

**Visual theme:** animal welfare, care, warmth, support, and youthful energy.

---

## Colors

### Primary Color

| Role | Hex | Usage |
|---|---:|---|
| Primary purple | `#5500a0` | Main titles, buttons, labels, logo, and key brand elements |

### Secondary Colors

| Color | Hex | Usage |
|---|---:|---|
| Vibrant pink | `#ef2da6` | Highlights, icons, playful details |
| Medium pink | `#e852bd` | Secondary accents and graphic elements |
| Dark blue | `#28378d` | Strong contrast and highlighted text |
| Periwinkle blue | `#4f5db6` | Supporting blocks, cards, and illustrations |

### Complementary Colors

| Color | Hex | Usage |
|---|---:|---|
| White | `#fefefe` | Clean backgrounds and contrast |
| Light pink | `#f48ac2` | Soft accents |
| Light lilac | `#c1b8e0` | Background patterns and decorative elements |
| Yellow | `#e8c403` | Small attention highlights only |
| Light blue | `#6d90d8` | Soft supporting contrast |

---

## Typography

| Use | Font |
|---|---|
| Main titles | Intro Rust |
| Subtitles, buttons, badges | Baloo |
| Body text, forms, UI text | Montserrat |

---

## Visual Hierarchy

| Element | Font | Color |
|---|---|---|
| Main title | Intro Rust | `#5500a0` |
| Subtitle | Baloo | `#5500a0` or `#ef2da6` |
| Body text | Montserrat | `#28378d` or `#5500a0` |
| Buttons | Baloo or Montserrat Bold | Background `#5500a0`, text `#fefefe` |
| Highlights | Intro Rust or Baloo | `#ef2da6`, `#f48ac2`, or `#e8c403` |

---

## Graphic Style

Use:
- Rounded shapes
- Soft spacing
- Paw prints
- Bone shapes
- Animal-care motifs
- Light textured backgrounds
- Purple and pink as dominant accents

Avoid:
- Rigid corporate layouts
- Overuse of yellow
- Too many dark elements
- Hard-edged or aggressive visuals

---

## CSS Variables

```css
:root {
  --color-primary: #5500a0;

  --color-pink-vibrant: #ef2da6;
  --color-pink-medium: #e852bd;
  --color-blue-dark: #28378d;
  --color-blue-periwinkle: #4f5db6;

  --color-white: #fefefe;
  --color-pink-light: #f48ac2;
  --color-lilac-light: #c1b8e0;
  --color-yellow-highlight: #e8c403;
  --color-blue-light: #6d90d8;

  --font-title: "Intro Rust", Georgia, serif;
  --font-subtitle: "Baloo", Arial, sans-serif;
  --font-body: "Montserrat", Arial, sans-serif;
}