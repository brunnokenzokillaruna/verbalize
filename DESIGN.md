---
name: Verbalize
description: Interactive and tactile language learning platform powered by high-fidelity audio and rich 3D feedback
colors:
  primary: "#008533"
  primary-light: "#e8f7ee"
  primary-dark: "#006b2a"
  vocab: "#a67c00"
  vocab-bg: "#fffbe0"
  verb: "#0f3990"
  verb-bg: "#eaf0fb"
  bridge: "#66728a"
  bridge-bg: "#eef2f7"
  success: "#008533"
  success-bg: "#e8f7ee"
  error: "#c9302c"
  error-bg: "#fdecec"
  warning: "#7a5b00"
  warning-bg: "#fffbe0"
  info: "#1a47a8"
  highlight: "#ffdf00"
  gold: "#d1a200"
  text-primary: "#030e2b"
  text-secondary: "#4a5569"
  text-muted: "#66728a"
  bg: "#f7f9fc"
  surface: "#ffffff"
  surface-raised: "#eef2f7"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2.25rem, 5vw, 4rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-dark}"
  card-interactive:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Verbalize

## 1. Overview

**Creative North Star: "The Tactile Dialog Workshop"**

Verbalize is a premium, interactive language-learning sanctuary. It rejects the cold, flat, gray aesthetics of generic software tools in favor of a warm, rich, physical workspace. Every interactive element possesses visual weight and dimensional presence, rewarding actions with immediate physical feedback, micro-animations, and high-fidelity sonic reinforcement. 

The system transitions seamlessly between light and dark modes, utilizing a cool white baseline in light mode (`#f7f9fc`) and a deep navy baseline in dark mode (`#0a1020`). Spacing and padding are generous, ensuring focus and visual breathability.

**Key Characteristics:**
- **Tactile Dimensions**: Buttons and chips feel physical, using subtle bottom borders (3D press effects) and scale transitions.
- **Dynamic Physics**: Orchestrated springs and micro-shakes bring correct and incorrect answers to life.
- **Editorial Contrast**: Sophisticated serif display headers paired with clean, accessible sans-serif body typography.

## 2. Colors

The palette follows the Brazilian flag: **verde** (#009C3B), **amarelo** (#FFDF00), **azul** (#002776) and **branco**, with tints and shades of each, cool blue-grey neutrals, and a red kept only for error feedback.

**Tokens only.** Every colour lives in `app/globals.css`. Components never hold raw hex, `rgb()` or Tailwind palette classes (the default Tailwind palette is switched off). To restyle the app, change the tokens there.

- **Raw palette** (`@theme static`): `verde-50…950`, `amarelo-50…950`, `azul-50…950`, `neutro-50…950`, `vermelho-*`, `papel-*`, `branco`, `preto`.
- **Semantic tokens** (`:root` and `.dark`), which is what components use: `bg`, `surface`, `surface-raised`, `primary` (green), `primary-light`, `primary-dark`, `vocab` (gold), `verb` (blue), `bridge`, `success`, `error`, `warning`, `info` (blue), `highlight` (flag yellow), `gold`, `text-*`, `border*`, `light`, `shadow`, `scrim`, and the passport set (`paper`, `paper-2`, `cover`, `on-cover`).
- Use them as Tailwind classes (`bg-primary`, `text-error`, `border-success/40`) or as `var(--color-…)` in styles. For transparency in styles, use `color-mix(in srgb, var(--color-…) 20%, transparent)`.
- Passport covers: green for French, blue for English (`components/dashboard/passportCovers.ts`).
- The only raw values outside `globals.css` are the Google logo colours and `lib/brandPalette.ts`, used by the Open Graph image, which cannot read CSS variables.

### Named Rules
**The Accent Rarity Rule.** Accents (gold and blue) must never dominate more than 15% of a given screen. They are reserved for isolating vocabulary and verb types to optimize visual scanning during active exercises.

## 3. Typography

**Display Font:** Fraunces (serif fallback Georgia)
**Body Font:** DM Sans (sans-serif fallback system-ui)

The pairing bridges classical literature and editorial excellence with modern, pixel-perfect screen performance.

### Hierarchy
- **Display** (Bold 700, clamp(2.25rem, 5vw, 4rem), 1.1): Used for main page titles, lesson headlines, and milestone announcements.
- **Headline** (Semi-Bold 600, 1.75rem, 1.2): Section level indicators and dashboard progress groups.
- **Body** (Regular 400, 18px, 1.7): Optimized for reading full sentences inside exercises (`.lesson-text`). Max line length capped at 70ch.
- **Label** (Medium 500, 14px, 1.0): Button texts, chips, tags, and small meta information.

### Named Rules
**The Sentence Rhythm Rule.** Exercise texts must use a line-height of exactly `1.7` (`.lesson-text`) to allow pronunciation markers and translate hints to sit cleanly between lines without clipping.

## 4. Elevation

Verbalize avoids heavy drop shadows as mere decorations. Instead, depth is conveyed through tonal borders, 3D vertical offsets (3D presses), and physical state reactions.

### Named Rules
**The Tactile Spring Rule.** Surfaces are flat or shallow at rest with a 1px border. Shadows appear only on hover or focus to signify lift. Active clicks must shift elements downwards by 2px to 4px to simulate physical buttons.

## 5. Components

### Buttons

- **Shape:** Softly curved corners (`rounded.md` / 12px)
- **Primary (3D Press):** Styled with `.duo-cta`, utilizing a 4px bottom border representing dimensional depth.
- **Hover / Active:** Clicks trigger a down-shift (`translateY(2px)`) and compress the bottom border to simulate physical travel.

### Level / Exercise Chips
- **Style:** Light background tinted to its pedagogical role (e.g. Amber background for vocabulary chips), soft rounded borders.
- **State:** Active click triggers `.duo-level-chip:active`, producing a tactile 2px bounce.

### Cards / Containers
- **Corner Style:** Medium-high radius (`rounded.lg` / 16px).
- **Interactive Lift:** Cards on the dashboard apply `.card-lift`, elevating `3px` upward on hover with a soft ambient shadow.

### The painted passport (dashboard)

The dashboard follows the painted look of the mascot. It is an open passport on a blue painted table.

- **Paints:** `oliva`, `jeans`, `ocre`, `tinta` and `creme` in `app/globals.css`. Olive is the French cover, navy denim the English one. Ochre belongs to the main action and to the chosen stamp.
- **Scenes:** each theme opens with a painting from `public/dashboard/cenas`, chosen in `lib/passportScenes.ts`. Keep the left third of a new scene empty: that is where Tuca stands.
- **Stamps:** a lesson is a postage stamp (`PostageStamp`), with one painted object and one ground colour per lesson type. The ground (`--paint-*`) keeps the hue of the type's ink (`--stamp-ink-*`). Finished lessons get a postmark. The optional stops use the same stamp without a number: a record on jade (music), headphones on rose (podcast), a clapperboard on wine (video). One that is not made yet is a pale print without the lock.
- **Passport cues:** guilloche rosette, punched number, data fields, machine-readable lines, sewn spine and page edges. They are decoration, so they are the first to go on short screens.
- **One screen:** scene and stamps scale with the window height, so that the page fits a phone without scrolling.

### The lesson page

A lesson is one page of the same passport (`LessonDesk`, also used by the music lesson). On phones the paper fills the screen; from 1100px it lies on the painted table.

- **Tokens:** `LessonDesk` swaps the shared tokens for paints, so lesson components keep using `bg-surface`, `text-primary` and so on. Lesson type colours (`--type-cover-*`, `--stamp-ink-*`) become the gouache of the stamps.
- **Header:** a leather strip in the cover colour. Finished steps are gold, the current one is cream.
- **Main button:** ochre (`LESSON_CTA_PAINT`), as on the dashboard. After an answer it takes the colour of the result.
- **Opening:** the painting of the theme, Tuca, and the stamp the lesson earns. The same stamp gets its postmark on the final screen. Songs and episodes open and end the same way.
- **Confetti:** `components/ui/Confetti.tsx` throws painted paper, feathers, tiny stamps and ribbons in the passport paints. On the final screen it bursts from the stamp when the postmark hits it, with the lesson type's paint in the mix. A perfect score (`grand`) adds golden stars and a second handful from the sides.

### The conversation page (roleplay)

- One spread of the passport (`.rp-*` in `features/roleplay-chat/roleplayCss.ts`) with the height of the window. The page never scrolls: the painting gives up space first, and in a live talk only the transcript scrolls.
- Left page: the place of the chosen scene (`sceneArt.ts`), Tuca, the mission and the ochre button. Right page: every scene of the level at once, then the two practice settings. On phones the level and the settings sit in the strip above the painting.
- Each scene is a painted object (`public/roleplay/<id>.webp`) on a cream card, in the dark theme too. A new preset needs an object and a place.
- `PaintedDesk` is the blue tabletop, `paintedThemeCss` gives the painted colour tokens to a page, and `LevelMenu` is the wax-seal level button.

### The phone's menu

- The dock has at most four tabs, so icons and words stay big: Início, Conversar, Palavras and Gramática. The profile opens from the small photo at the top of the passport, on Início.
- On phones nothing sits over Tuca or his speech: the level and the profile have their own strip above the painting.

### The Palavras page (words, verbs and expressions)

- One spread of the passport (`.vb-*` in `components/ui/passportBookCss.ts`) with the height of the window, at `/vocabulary`. Left page, "Praticar": the library painting, Tuca, today's review of the whole collection and the one-minute verb drill. With nothing to review, the drill is the ochre button. Right page, "Minha coleção": Palavras, Verbos or Expressões (`LibraryHead`), and only the list scrolls. Phones show one page at a time, behind two tabs.
- One search serves the three lists. While searching, the count of each list shows where the matches are, and an empty list points to the one that has them.
- Links: `?ver=verbos` (or `palavras`, `expressoes`) opens a list, `?verbo=aller` opens one verb. `/verbs` redirects here.
- A word is a card with its photo. Words with no photo show the painted luggage tag (`public/vocabulary/etiqueta.webp`), which always sits on cream. Verbs without one show the boot.
- An open verb (`.is-verb`) keeps the spread: photo, meaning and tenses on the left; forms and examples on the right, with the next tense pinned at the bottom. Phones stack them, and only the forms scroll. How and when to use each tense in depth belongs to the grammar page.
- Photos come from Pexels. Only fixed pieces are painted.
- Reviews and the drill open in `ReviewDesk`: one page on the painted table, with the leather strip on top and one ochre button at the bottom. Answers never sit on top of the card. The drill shows the time as the bar on the strap, and its options never move when the answer appears.
- In "Em frases", the word is hidden until the learner answers when the word itself is the answer.

### The grammar guide

- Same spread (`PassportBook`, plus `components/grammar/grammarCss.ts`). Index: the study, Tuca and the newest subject on the left; every subject by chapter on the right, as rows, with the lesson that opens each one.
- An open subject (`.is-topic`): title, summary and parts on the left; one part at a time on the right, with the next one pinned at the bottom. Phones drop the painting, and only the text scrolls.
- Every French sentence has its sound button. The highlight marks only the word being taught. Compared pairs use denim and ochre grounds, always in that order.

### The profile page

- Same spread (`PassportBook`, plus `components/profile/profileCss.ts`). Left page: the stamping desk, Tuca, the holder of the passport, two numbers and "Continuar o curso". Right page: Progresso, Gostos or Conta. Phones show the four as tabs.
- Rows separated by lines, not cards inside cards. Answers are chips, ochre when chosen. Changes save on their own, and a pill at the bottom of the page says so.
- Dialogs use `ProfileDialog`. The safe choice is the ochre button.

### The public page and the sign-in sheets
- **One painting, one screen.** `LandingHero` fills the viewport with a gouache view of Paris and London joined by a bridge (`public/landing/`, one landscape and one portrait file). It never scrolls. The logo is centered, and the headline and both buttons (ochre for a new account, paper for signing in, always side by side) stand in the empty sky; on phones the buttons sit at the thumb; Tuca stands on the terrace.
- **Night:** the same painting under a denim `multiply` wash, never a second file.
- **Tuca proves the headline.** `LandingTuca` shows words that are nearly the same in Portuguese, French and English. A new word must be spelled identically in French and English.
- **Sheets (`AuthSheet`, `authCss.ts`):** cream paper with Tuca's head over the top edge, from the bottom on phones, centered from 640px. He droops when the form fails and cheers while it loads. The Google button stays paper with the official icon; the only ochre button is the submit.

### Waiting screens

Outside lessons, a whole-page wait is `PassportLoader`: the closed passport with Tuca behind it, on the painted table (`desk`) or inside a page (`page`). The title says what is being prepared. Waits inside a button or a card keep the small spinner.

## 6. Do's and Don'ts

### Do:
- **Do** use strict WCAG AA contrast (≥4.5:1) for all translation text. Ensure muted bridge text remains highly legible.
- **Do** pair `.animate-correct` with positive auditory feedback and `.animate-shake` with incorrect answers to give multisensory reassurance.
- **Do** limit display serif typography strictly to headings (`h1` through `h3`) and keep DM Sans for all instructions.

### Don't:
- **Don't** use generic, cold gray borders. Always use warm clay borders (`#e7e5e0`).
- **Don't** use flat, non-animated state changes on exercise choices. Active buttons must bounce or translate to reward interaction.
- **Don't** use side-stripe borders or neon text gradients. Design accents must rely purely on clean background shapes and text sizing.
