# SAVOR — Stage 3: Navigation, cinematic hero & restaurant story

**Beyond Dining. Beyond Ordinary.**  
Fictional luxury dining and nightlife concept in Los Angeles, California.

This is the Stage 3 incremental website, not a finished commercial website. It
extends the Stage 2 foundation with the seven-link fixed navigation, responsive
cinematic hero with manual film controls, and fully authored restaurant story.
All earlier sections, menus, forms, and local-only demonstration functionality
are retained. Later-stage content and media integrations remain pending.

## Local preview (no installation or build required)

1. Extract the ZIP and preserve the folder structure.
2. Open a terminal / Command Prompt in the extracted `savor-website` directory.
3. Start a simple local static server (Python 3 must already be available):

   ~~~sh
   python -m http.server 8000
   ~~~

   Windows alternative: `py -m http.server 8000`. macOS/Linux alternative:
   `python3 -m http.server 8000`.

4. Open **http://localhost:8000** in your browser. Stop the server with Ctrl+C.
   A code editor's Live Server extension is also suitable if already installed.

No npm, database, backend, external CDN or third-party script is required.
Opening `index.html` directly may also work, but a local server is recommended.

## Project structure

~~~
savor-website/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── menu.js
│   └── reservations.js
├── assets/
│   ├── images/      # Hero poster, story artwork, remaining asset plan
│   ├── videos/      # savor-experience.mp4 and production notes
│   ├── audio/       # Audio plan (no recording yet)
│   ├── icons/
│   │   └── favicon.svg
│   └── fonts/       # Self-hosted WOFF fonts and original OFL license texts
└── README.md
~~~

## Design system

| Token family | Key decisions |
|---|---|
| Brand | Midnight Black #101010 · Champagne Gold #D4AF77 · Emerald Green #164B38 · Warm Ivory #F5EFE3 |
| Contextual colors | Section surfaces, text, muted text, accents, dividers, focus, errors, confirmations |
| Display type | Bodoni Moda regular and italic; high-contrast period editorial alternative to Poiret One |
| Body type | Jost regular and bold; geometric, readable sans-serif |
| Type scale | clamp() for h1, h2, h3; readable fixed rem body and label sizes |
| Spacing | Named scale, fluid section spacing and gutters |
| Widths | Reading 58rem; standard 76rem; wide 90rem |
| Breakpoints | 36em form/gallery enhancement; 48em tablet; 64em desktop layout; 76em full navigation; 90em wide |
| Shapes | Thin gold rules, sharp rectangles, restrained geometric arches and wordmark diamond |
| Motion | Named timing/easing, gentle hero fade, button transitions, reduced-motion override |
| Layers | Content, floating actions, fixed header, dialogs, skip link |

Bodoni Moda and Jost were supplied under the SIL Open Font License; their license
texts are in `assets/fonts/`. Fonts are locally hosted WOFF, rather than externally
loaded. Type choices are a design decision for this iteration, not final typography
approval. The CSS custom-property breakpoints document the source of truth; native
CSS media queries cannot use var(), so the literal query values are kept synchronized.
The 76em navigation threshold is mirrored in `main.js` so link visibility stays synchronized.

Use contextual tokens such as `--text`, `--surface`, `--accent`, `--line` and
`--focus` inside components, rather than hardcoding the brand colors everywhere.
Light, dark and emerald sections redefine these tokens to preserve contrast.

Reusable classes: `container`, `section`, `editorial`, `section-copy`,
`section-heading`, `eyebrow`, `deco-divider`, `button--primary`,
`button--secondary`, `button--icon`, `menu-card`, `menu-item`, `price`,
`event-card`, `media-slot`, `image-overlay`, `form-panel`, `field`,
`notice--error`, `notice--success`, and `dialog`.

## Architecture / continuity

**HTML:** semantic header, navigation, main, named sections and footer. Each major
section has stable IDs (`home`, `about`, `signature`, `menu`, `cocktails`,
`events`, `vip`, `private-dining`, `gallery`, `testimonials`,
`reservations`, `inquiries`, `contact`, `footer`). Content is based on the
master brief and Stage 1's proposed sample business information. No fabricated
reviews are present. Preserve IDs when replacing section content.

**CSS:** mobile-first base, contextual themes, component styles, section-specific
layouts, then responsive and accessibility enhancements.

**JavaScript:** deferred scripts run in the order main → menu → reservations.
`main.js` exposes a minimal `window.Savor.ready` initialization helper and a reusable
native dialog helper. Features initialize independently, with no package dependencies.

- `main.js`: progressive fixed/mobile disclosure navigation, measured header
  offset and grouped scroll-linked active state, manual hero film play/pause/resume,
  floating reserve/back-to-top links, reusable dialog.
- `menu.js`: accessible category filtering using current HTML item data attributes.
- `reservations.js`: local-only field validation, recurring-event preselection,
  VIP/private inquiry preselection, clearly labeled local confirmation.
- All forms have no network destination and no named fields; disabled fieldsets
  remain inaccessible for submission until submit prevention and validation
  are installed. Enter fictional data when testing. No storage or tracking.
- The reservation form includes all requested fields. Sample opening-day/time
  validation is present. Live availability, booking cutoffs, same-day time checks,
  larger party support, overnight reservation slots and complete messaging
  workflow are deferred.
- Without JavaScript, content, internal anchor links and menu entries remain
  readable. Interactive controls depend on JavaScript; forms remain disabled.

## Media & future work

The hero and story now contain original AI-generated photorealistic concept
artwork. The film is a 24-second silent H.264 MP4 (1280 × 720, 24 fps), edited
from six independently cropped AI-generated still scenes with gentle camera
push-ins. It is not live-action footage. Playback begins only after pressing
Play the film; pause/resume, end-state reset, loading error feedback, and
pause when the hero is left or the tab is hidden are implemented. CSS keeps
the poster visible until playback begins. With JavaScript off, a direct video
link is available. No soundtrack has been added at this stage.

All other image slots are preserved and clearly identified geometric staging
treatments. See the asset-specific READMEs for prompts, filenames and integration
requirements. Keep this structure and replace only the internal placeholder with
the asset. For gallery, replace placeholders with real buttons and use the
accessible dialog utility with previous/next navigation and image descriptions.

Remaining implementation stages include complete culinary photography and menu,
dated events, gallery lightbox, WhatsApp message preview, reservation and inquiry
refinements, phone activation configuration, maps, optional soundtrack and official
social destinations. Real business
details are required for production activation. The initial metadata intentionally
uses noindex/nofollow, no canonical URL or unverified local business structured data,
and no fake social image. The production social image URL remains deferred until a
real deployment URL is available.

## Accessibility and performance targets (not certification)

- Semantic landmarks, skip link, logical heading levels, associated labels.
- Visible keyboard focus, minimum 44px targets for key controls, accessible
  mobile menu state and Escape dismissal, status regions and inline form errors.
- Light-section accent darkens for contrast instead of using gold on ivory text.
- Native controls, responsive Grid/Flexbox, no automatic media or trackers.
- Reduced-motion preference disables smooth scrolling and motion.
- Font assets are compact WOFF files; no external font requests.
- Formal WCAG 2.2 AA audit, assistive-technology checks, browser/device matrix
  and Core Web Vitals benchmarking remain for later QA.

## Stage 2 validation record

Completed in the authoring environment:
- JavaScript syntax checks passed for all three JavaScript modules.
- HTML ID/anchor, section, label and ARIA-reference consistency checks passed.
- Referenced CSS, JavaScript, font and icon files were found; all served successfully
  from a local Python static server (HTTP 200).
- The archive retains the directory structure, including planned empty imagery folders.

The installed browser launcher had no usable Chromium executable, so rendered
mobile/desktop layouts, runtime interactions and automated accessibility checks
could not be tested here. Verify these locally in a browser before treating
the foundation as release-ready.


## Stage 3 navigation and playback acceptance checks

1. At desktop widths of 1216 CSS px or above, use the seven navigation links.
   At smaller widths, open the hamburger, Tab through its links, and press Escape
   to close and restore focus. The persistent Reserve a Table button remains visible.
2. Follow any section link, including Home, VIP & Events and Contact. Check that
   the selected section title is below the fixed header. Scroll manually and
   check that the matching link is highlighted, including Menu's signature/cocktail
   subsections and VIP's private dining/inquiry subsections.
3. Confirm the poster remains static on initial load. Click Play the film; click
   Pause film, then Resume film. After 24 seconds the poster returns. Leaving the
   hero or switching browser tabs pauses the video without automatic restart.
4. Follow Discover Our Menu from the restaurant story. Confirm the menu filter,
   event preselection, reservation preview and inquiry preview still work.
5. Check at 320, 390, 768, 1024, 1280 and 1440 CSS px, with reduced-motion enabled
   and at 200% zoom. These are manual targets rather than certified results.

Stage 3 static checks: JavaScript syntax, section preservation, HTML ID/ARIA/anchor
references, local asset/HTTP responses, and full MP4 stream decoding. The Node
DOM/media-double smoke test checks the actual navigation and film state logic
(no autoplay, mobile open/Escape, anchor focus, active group, play/pause/resume,
end state, playback failure). It does not test real browser rendering or actual
browser media behavior. Chromium was unavailable in the authoring environment,
and the cloud browser could not reach the local server. Perform the manual
checks above before declaring the responsive design and browser behavior verified.

Run the optional deterministic smoke test from the project directory if Node.js is
already available: `node tests/stage3-smoke.cjs`. Node.js is not required to preview
or deploy the website.
