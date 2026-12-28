# minidu-portfolio

Personal site of Minidu Perera, software engineer: [miniduperera.tech](https://miniduperera.tech).

One near-black page. **All of its colour comes from one gradient**: rings of blue,
cream, orange and red in halftone dots, with waves running outward through them.
It opens the page behind the name and portrait and closes it under the contact
details. The accent, the charts and the drawings take their colours from it.

| Section | What it does |
| --- | --- |
| Opening | The rings, the name and the portrait draw themselves as lines, then clear to show the real hero. Under two seconds, each time the home page is loaded, and any tap, key or scroll ends it |
| Hero | The gradient, the name and a cut-out portrait as three layers that part as you scroll, with the headline, role, email and CV in front |
| What I do | One sentence, three facts from the CV as rolling numbers with a moving picture each, and a small working demo: an AI agent asks to make a payment and plain rules apply it, block it or pass it to a person |
| Selected work | The bank loan module with a before and after drawing, then Life OS: the four steps a change takes, and two charts of clearly labelled sample data |
| Experience | The roles down a line that fills with the gradient as you scroll. The client review brightens word by word, and the team photo comes through as dots that grow until they meet |
| Other projects | A square of halftone dots stays beside the list and redraws itself for the project being read: a watch that catches a fall, two bins that report faster as they fill, a dumbbell, two rings. On phones each project has its own |
| Skills | Every skill as one run of large words, lit group by group |
| Education | The degree as a row of months, taller and coloured where there was work alongside it. Built from the dates in the content |
| Contact | Email and CV, then the outline portrait in front of the gradient, saying hi in a bubble that starts an email |
| `/case-studies/*` | Six case studies |
| `/services` | Freelance work |

With reduced motion the opening is skipped, and everything stays still and shows its end state. The page
reads without JavaScript and prints as dark ink on white paper.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19, TypeScript (strict)
- Tailwind CSS 4, configured in `src/app/globals.css`; Schibsted Grotesk through `next/font`
- [GSAP](https://gsap.com) ScrollTrigger for the parallax layers, loaded after the page
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling, loaded only for a mouse or trackpad and never with reduced motion
- The gradient is one WebGL fragment shader (`src/lib/gradient-shader.ts`), paused off screen, over a CSS version for browsers without WebGL
- The opening is CSS only, switched on before the first paint by a small inline script (`src/components/home/opening.tsx`)
- The numbers and charts are drawn with CSS, SVG and canvas, start when they come on screen and pause when they leave it
- The project pictures are plain functions of position and time (`src/lib/dot-pictures.ts`), drawn by `src/components/ui/dot-picture.tsx`. To add one, add a function there and name it on the project in `profile.ts`
- The timeline, the picture beside the project list and the review were inspired by [Aceternity UI](https://ui.aceternity.com)'s Timeline and Sticky Scroll Reveal and [Magic UI](https://magicui.design)'s Text Reveal, written from scratch here
- The parallax component is adapted from [Osmo](https://www.osmo.supply/), and the day chart and period switch started from [vasnev.art](https://vasnev.art)'s Analytics Bento

## Getting started

Requires Node.js 20.9+ (see `.nvmrc`).

```bash
npm ci
npm run dev        # http://localhost:3000
```

| Script              | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the dev server                           |
| `npm run build`     | Production build (type-checks as part of it)   |
| `npm run start`     | Serve the production build                     |
| `npm run lint`      | ESLint (Next.js core-web-vitals + TypeScript)  |
| `npm run typecheck` | Generate route types and run `tsc`             |
| `npm test`          | Unit tests (Node's built-in test runner)       |
| `npm run check`     | Lint, type-check, test and build: what CI runs |

## Editing content

Copy is in **`src/content/profile.ts`**, so most updates are a change to that
one file. Keep every claim consistent with the current CV.

- **CV**: replace `public/resume.pdf`, keeping the name. It should not include a home address or phone number.
- **Gradient**: its six colours are `--g0` to `--g5` in `src/app/globals.css`.
- **Life OS charts** use the invented numbers in `lifeOsSample`. Never replace them with real records.
- **Portrait**: the hero photo is `src/assets/portrait-cutout.webp`, and `src/components/drawings/portrait-lines.tsx` is an outline traced over it, with no face features on purpose. If the photo changes, trace it again, or remove `<Opening />` and `<OpeningScript />`.
- **Photos** live in `src/assets/` and are imported statically, so Next.js sizes and optimises them. Strip EXIF/GPS metadata first.
- **Writing**: a section that lists Substack posts is built but not shown; `src/app/page.tsx` says how to switch it on.

## Project layout

```
src/
  app/                 pages, layout, 404, sitemap, robots, icons, share image
  components/
    home/              one component per home page section, plus the demo and the Life OS board
    drawings/          the line portrait, the loan drawing and the case-study flow drawings
    ui/                shared pieces: gradient, parallax layers, numbers and charts, section frame, client quote
    site-header.tsx, site-footer.tsx, smooth-scroll.tsx
  content/             all copy
  lib/                 demo rules, gradient shader, chart and orbit helpers, Substack feed (with tests)
```

## Deployment

Deployed on Vercel at **https://miniduperera.tech** (`miniduperera.vercel.app`
redirects there). The canonical URL used for metadata, `sitemap.xml` and
`robots.txt` is `profile.website` in `src/content/profile.ts`; set
`NEXT_PUBLIC_SITE_URL` only to override it.

Old routes from previous versions of the site (`/portfolio`, `/about`,
`/projects`, `/skills`, `/contact`, `/socials`, `/notes/*`, `/writing/*` and
the old résumé filename) redirect to the matching section or to Substack; see
`next.config.ts`.
