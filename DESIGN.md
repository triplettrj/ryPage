---
name: ryrydev
description: A bright numbered photo menu of websites and apps
colors:
  green: "#0b6b43"
  deep: "#074a30"
  ink: "#06281b"
  yellow: "#ffd22e"
  red: "#c9201f"
  white: "#ffffff"
---
# Design

The home page is a laminated restaurant photo menu. Visitors point at a number, and the number goes into an email.

- **Color:** green board, solid yellow and deep green bands. Red means ordering only: the order buttons and picked items.
- **Type:** Lilita One for headings, names and numbers. Figtree for reading text. Both are self-hosted in `src/fonts`.
- **Photos:** real screenshots in `public/menu/`, 800px wide webp at 4:3, printed with a white border. Retake one when its site changes.
- **Numbers:** generated from the order in `src/components/projects.js`. The disc is a button, and the photo is a link.
- **Motion:** one moment, the order ticket printing up from the bottom. Reduced motion turns it off.
- **Avoid:** emoji, gradients, glass, glows, small labels above headings, invented prices or testimonials.
- **Honesty:** concept sites are labeled as concepts. Apps that cannot be downloaded say so.
