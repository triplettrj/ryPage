---
name: ryrydev
description: Six projects, each shown as its own real screen on its own color
colors:
  wall: "#22382d"
  ink: "#10150f"
  black: "#000000"
  white: "#ffffff"
  lilac: "#f2f1f7"
  indigo: "#14163a"
---
# Design

The home page opens on Ryan's flash photo, then shows six projects. The real screens and recordings carry the page.

- **Color:** the wall green comes from the photo and opens and closes the page. In between, the page takes each project's own color: black, white, green, lilac, black, indigo.
- **Type:** Libre Franklin only, self-hosted in `src/fonts`. Project names are the biggest thing on the page after the photo.
- **Screens:** real captures in `src/home/`. Phones get captures taken at phone width, not a crop of the desktop one.
- **Motion:** each project moves in its own way, driven by scrolling, in `src/components/scenes.js`. Reduced motion turns it all off.
- **Avoid:** candy colors, wavy dividers, pill buttons, fake app mock-ups, cute copy, a running clock (tried, and visitors asked what it was for).
- **Honesty:** people and numbers in the screens are samples and the footer says so. Apps that cannot be downloaded say so. The Claude demo is private: show the still image only and never link it.
