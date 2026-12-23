---
name: ryrydev
description: A white gallery of numbered websites and apps
colors:
  paper: "#ffffff"
  grey: "#f3f5f7"
  line: "#dfe3e8"
  ink: "#111418"
  soft: "#565d66"
  blue: "#1f4fe0"
---
# Design

The home page is a white gallery. Visitors point at a number, and the number goes into an email.

- **Color:** white and pale grey bands with near-black text. The screenshots supply the color. Blue means ordering only: the order buttons and picked items.
- **Type:** Bricolage Grotesque for headings, names and numbers. Figtree for reading text. Both are self-hosted in `src/fonts`.
- **Photos:** real screenshots in `public/menu/`, 800px wide webp at 4:3, with a thin grey line around them. Nothing sits on top of a photo.
- **Numbers:** generated from the order in `src/components/projects.js`. The number is a button beside the name. The rest of the card opens the project.
- **Motion:** one moment, the order bar sliding up from the bottom. Reduced motion turns it off.
- **Avoid:** emoji, gradients, glass, glows, extra accent colors, small labels above headings, invented prices or testimonials.
- **Honesty:** concept sites are labeled as concepts. Apps that cannot be downloaded say so.
