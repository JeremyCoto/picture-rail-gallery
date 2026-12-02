# Picture Rail Gallery

A gallery wall you can rearrange, right on the page. A faithful Next.js integration of the
[Picture Rail Gallery](https://21st.dev/?preview=%2F%40dhxwhy%2Fcomponents%2Fpicture-rail-gallery)
component by **dhxwhy** on 21st.dev.

Frames hang from brass hooks on a picture rail. Brush along the rail to light a print, drag one to
slide it along (it pushes its neighbours and swings like a pendulum), click it to lift it into a
detail view and turn it over to read the gallery label on the back.

![Desktop](docs/screenshots/local-1440.png)

## Features

- Physics simulation with springs, inertia, frame-to-frame collisions, rail-end stops and pendulum swing.
- Hover lift with 3D tilt, glass glare, a warm picture light, a gold wash and dimming of the other prints.
- Detail dialog with a flight animation, a front/back flip (buttons, arrow keys or drag) and the return animation.
- Carousel mode with swipe and dots on narrow screens.
- Accessible: roving tabindex, ←/→/Home/End on the rail, `aria-live` caption, focus trapped inside
  the dialog, focus returned on close, and `prefers-reduced-motion` support.
- No runtime dependencies beyond `react` and `react-dom`.

## Stack

| Tool | Version |
| --- | --- |
| Next.js (App Router, Turbopack) | 16.5.0 |
| React / React DOM | 19.3.1 |
| TypeScript (`strict`) | 5.9.3 |
| Tailwind CSS | 4.3.3 |
| shadcn CLI | 4.23.1 |
| ESLint | 10.16.0 |
| Playwright | 1.65.2 |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:e2e` | Playwright end-to-end tests (builds and serves on port 3100) |

Run `npx playwright install chromium` once before the first e2e run.

## Structure

```
app/
├─ layout.tsx                       # html.light + system font, like the official preview
├─ page.tsx                         # renders the demo
└─ globals.css                      # theme tokens copied 1:1 from the preview
components/
├─ ui/picture-rail-gallery.tsx      # the component, copied verbatim
└─ picture-rail-gallery-demo.tsx    # the demo, copied verbatim
e2e/gallery.spec.ts                 # Playwright tests
docs/screenshots/                   # side-by-side captures: official preview vs. this project
```

## Fidelity

The component and demo files are unmodified copies of the originals. The theme (`:root` / `.dark`
tokens), the font stack and the light theme class were taken from the live preview using
[REA](https://github.com/morluto/rea). Screenshot comparisons against the preview show identical pixels for
the rail, the open detail and the back of a print (with motion reduced, so the states are deterministic).

## Credits

Component design and code by [dhxwhy](https://21st.dev/@dhxwhy) on 21st.dev. Artwork images are served from
`cdn.21st.dev`.
