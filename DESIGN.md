---
name: ryrydev
description: Six projects, each shown by its own live animation on its own color
colors:
  wall: "#22382d"
  ink: "#10150f"
  black: "#000000"
  white: "#ffffff"
  indigo: "#14163a"
---
# Design

The home page opens on Ryan's flash photo, then shows six projects. Each project's own animation, running live, carries the page.

- **Color:** the wall green comes from the photo and opens and closes the page. In between, the page takes each project's own color: black, white, green, black, navy, indigo.
- **Type:** Libre Franklin only, self-hosted in `src/fonts`. Project names are the biggest thing on the page after the photo.
- **Screens:** real captures in `src/home/`. Phones get captures taken at phone width, not a crop of the desktop one.
- **Motion:** the animations are the projects' own, copied from their sites into `public/home/` (MorningBird's globe, PulseClass's live board, ReelCap's 3D feed, Nightdesk's message rush, Night Noises' bed film). Each file says where it came from. When the original changes, copy it again; don't design a different one here. Claude for small businesses has no site or animation of its own, so it stays a still image.
- **Speed:** `public/home/scenes.js` loads each animation when it is nearly on screen and draws it only while it is on screen. The three 3D scenes lower their own sharpness on a slow device. Without 3D the page shows a picture, and with reduced motion each scene holds one still moment.
- **Avoid:** candy colors, wavy dividers, pill buttons, fake app mock-ups, cute copy, a running clock for the whole page (tried, and visitors asked what it was for).
- **Honesty:** people and numbers in the screens are samples and the footer says so. Apps that cannot be downloaded say so. The Claude demo is private: show the still image only and never link it.
