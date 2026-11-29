# Trezex: a Framer concept landing page

**Live page (Framer code animations): https://trezex-concept.framer.website**

**Blender video version, MP4 embedded: https://trezex-concept.framer.website/blender**

> Design concept. Trezex is a fictional brand. This is not a real offer, there is no product, and the page has no forms.

A one-page promotional site for an invented card issuer arriving in Hungary. The page copy is in Hungarian. It was built in Framer through the Framer MCP connector, driven by natural-language prompts.

## Who did what

- **Me:** the idea, design direction, review feedback and approvals.
- **Claude (AI assistant):** helped draft the brief, built the layout in Framer, wrote the code components, rebuilt the animations in Blender and ran the technical checks.

## What is on the page

| Section | Motion |
|---|---|
| Hero | Word-by-word headline, pulsing download buttons, a card that rises into place (2.65 s), then tilts with the mouse or, on touch screens, with scrolling. Click to replay. |
| Film | A 20.9 s, 9:16 canvas animation with pause and replay controls. It starts when it scrolls into view. |
| Hungarian edition | A tricolor card spins, opens into three tilted cards, which move together and apart, turn once each and close back into one (about 9.3 s). |
| Collection | Three cards flip in sequence to read "Welcome", "to", "Hungary". |

The animation code checks `prefers-reduced-motion`. That path has not been tested in a browser with the setting turned on.

Layout breakpoints: 1200, 810 and 390 px.

## Blender video version

The second link is a copy of the same page where all six animations are replaced by videos rendered in Blender (Eevee) and embedded as MP4.

- **Same motion:** every frame recomputes the original code's transforms (the same timing functions and CSS transform order, same perspective), so paths, angles and timing match the Framer version. Compared side by side with the original component at selected time points.
- **Different materials:** metallic cards under a clear lacquer coat, a sharp cyan rim, real 3D extruded type in the film and a chrome closing title. That is the quality difference this page is meant to show.
- **Embedding:** [`code/TrezexVideo.tsx`](code/TrezexVideo.tsx) plays each MP4 when it scrolls into view, once, with click to replay. The video frame is larger than the card box and blends into the black page. Videos only load near the viewport.
- **Trade-off:** the hero card no longer follows the mouse or scroll, because a video cannot react to input. The six videos add about 16 MB, the film alone 11 MB.
- **Known issue:** inside the Framer editor preview the third flip card may not appear. On the published page all six play (checked in Chrome).

| Clip | Length | Frame rate |
|---|---|---|
| Hero card arrival | 2.65 s | 60 fps |
| Hungarian edition (spin and split) | 9.3 s | 60 fps |
| Three flip cards | 6.2 s each | 60 fps |
| Film | 20.9 s, 1080 x 1920 | 30 fps |

## Screenshots

Taken from the published page.

| Hero | Film | Film title |
|---|---|---|
| ![Hero](screenshots/desktop-01-hero.png) | ![Film panel](screenshots/desktop-02-film-panel.png) | ![Film title](screenshots/desktop-03-film-title.png) |

| Card opening | Cards turning | Collection |
|---|---|---|
| ![Split](screenshots/desktop-04-edition-split.png) | ![Spin](screenshots/desktop-05-edition-spin.png) | ![Welcome to Hungary](screenshots/desktop-06-welcome-cards.png) |

Phone, 390 px:

<p>
  <img src="screenshots/phone-01-hero.png" width="200" alt="Phone hero">
  <img src="screenshots/phone-03-film-title.png" width="200" alt="Phone film title">
  <img src="screenshots/phone-04-edition-split.png" width="200" alt="Phone card opening">
  <img src="screenshots/phone-06-welcome-cards.png" width="200" alt="Phone collection">
</p>

## Prompt, result, fix

Prompts were written in Hungarian and are paraphrased here.

| Request | Problem found in testing or review | Fix |
|---|---|---|
| Open the tricolor card into three tilted cards, move them, turn them, reassemble | Turning cards swung into the text above: 2D `scale()` does not scale depth | `scale3d()`, smaller cards during the turn, more spacing |
| Shorten the first spin | It took 4 s before anything else happened | Cut to 2.5 s |
| A 3D motion for the hero card | Mouse tilt was barely visible, about 5 degrees | Rescaled the pointer range, up to 10 degrees |
| Smaller floating disclaimer | The existing small text style was 16 px | New 12 px text style |
| Publish | On phones the "Made in Framer" badge covered part of the disclaimer | Narrower, two-line label on the phone breakpoint |

## Code

| File | What it is |
|---|---|
| [`code/TrezexCard.tsx`](code/TrezexCard.tsx) | React and Framer Motion card component with arrival, split, spin and flip variants |
| [`code/TrezexFilm.tsx`](code/TrezexFilm.tsx) | The film, drawn on a 2D canvas, with no image or video assets |
| [`code/TrezexVideo.tsx`](code/TrezexVideo.tsx) | Plays the Blender-rendered MP4s on the second page, with the same start-on-scroll behaviour |

These are Framer code components: they import from `framer`, so they run inside a Framer project and need a stand-in for that module anywhere else. The page layout and styles live in Framer, which this repository does not export.

## Known limitations

- Checked in desktop and emulated phone browsers, not yet on a physical phone.
- At 320 px width the Framer badge still overlaps the disclaimer.
- On short phone screens (for example 360 x 740) the disclaimer covers the bottom of the hero card on first view.
- The lower half of the film's closing frame is empty black.

Published 29 November 2026.
