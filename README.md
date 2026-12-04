<div align="center">

# The Answer Workshop

**An interactive AI workbench: follow a question through models, sources and tools with a physical Three.js machine, five experiments and 32 bilingual concepts.**

English | [Türkçe](README.tr.md)

[![Deploy](https://github.com/ayberkaarda/TheAnswerWorkshop/actions/workflows/pages.yml/badge.svg)](https://github.com/ayberkaarda/TheAnswerWorkshop/actions/workflows/pages.yml)
[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2754bf)](https://ayberkaarda.github.io/TheAnswerWorkshop/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Open the workshop](https://ayberkaarda.github.io/TheAnswerWorkshop/)**

<img src="docs/images/workshop-light.png" alt="The Answer Workshop with its Three.js machine and completed RAG experiment in light theme" width="900">

</div>

**Worth a look:**

- **See the system work.** Inspect input, source, model, tool and answer modules. Animated signals follow the selected experiment step.
- **Change the evidence.** Edit museum hours, remove context, simulate a tool failure, or compare sequential and parallel workflows.
- **Learn in layers.** Explore definitions, analogies, examples, technical explanations, misconceptions and primary sources.
- **No model account needed.** Every demonstration runs locally with deterministic rules. No API keys, inference bills or backend.

## Features

- Five experiments: model context, RAG, agents/tools, MCP, and skills/hooks/orchestration.
- 32 searchable concepts in four categories with related-concept links.
- Complete English/Turkish interfaces; switching languages preserves experiment state.
- Persistent light/dark themes and a global animation switch.
- Three.js scene with a canvas fallback, keyboard controls and reduced-motion support.
- Mobile layouts, bundled local fonts, custom favicon and GitHub Pages hosting.

## Architecture

```mermaid
flowchart LR
    Pages[GitHub Pages] --> UI[React interface]
    UI --> Engine[Local simulation engine]
    Engine --> Trace[Execution trace]
    Engine --> Scene[Three.js / canvas fallback]
    Content[Bilingual curriculum] --> UI
    UI --> Preferences[Browser localStorage]
```

Settings enter `simulate()`, which returns localized steps. The trace and machine share the active step. Concept data is separate from rendering and simulation. Hash routes support direct links without server rewrites.

## Screenshots

Captured from the live GitHub Pages site with Playwright and headless Chrome. Desktop views use English; mobile views use Turkish. Animations are paused for reproducible captures.

### Workshop

| Light | Dark |
| --- | --- |
| ![Workshop, light theme](docs/images/workshop-light.png) | ![Workshop, dark theme](docs/images/workshop-dark.png) |

### Concept index and detailed explanations

| Searchable index | RAG explained |
| --- | --- |
| ![All 32 concepts](docs/images/concept-index.png) | ![RAG definition, working principles and practical usage](docs/images/concept-rag.png) |

### Mobile

| Light | Dark |
| --- | --- |
| <img src="docs/images/mobile-light.png" alt="Turkish mobile workshop in light theme" width="300"> | <img src="docs/images/mobile-dark.png" alt="Turkish mobile workshop in dark theme" width="300"> |

To refresh the images, run `node scripts/capture-screenshots.mjs`. It uses installed Chrome on Windows, or Playwright Chromium elsewhere (`npx playwright install chromium`). Set `SCREENSHOT_URL` to capture a different deployment. The script also checks theme and animation persistence, concept count, expanded content and horizontal overflow.

## Tech stack

| Layer | Technology |
| --- | --- |
| Interface | React 19, TypeScript, Motion, Lucide |
| 3D | Three.js, React Three Fiber, Drei |
| Build and tests | Vite, Vitest |
| Hosting | GitHub Pages and GitHub Actions |
| Fonts | Barlow Condensed, Atkinson Hyperlegible Next |

## Quick start

Requires Node.js 22+ and npm.

```sh
git clone https://github.com/ayberkaarda/TheAnswerWorkshop.git
cd TheAnswerWorkshop
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Testing and quality gates

```sh
npm test
npm run build
npm run preview
```

Tests cover source edits, missing context, tool failures, optional hooks, parallel execution, invalid time input, bilingual step consistency and curriculum integrity. Production builds include TypeScript checks. The Pages workflow tests and builds before deployment.

## Project status

Museum data is fictional. These educational simulations do not run a real model or MCP server. Execution traces show application events, not hidden model reasoning. Retrieval and model behavior are simplified for teaching.

## Project structure

```text
src/App.tsx               Interface, navigation and preferences
src/WorkshopScene.tsx     Three.js machine and canvas fallback
src/content.ts            Bilingual concepts and sources
src/deepDives.ts          Extended working principles and practical guidance
src/simulation.ts         Local experiment engine
src/simulation.test.ts    Behavior and curriculum checks
src/style.css             Responsive light/dark design
public/favicon.svg        Workshop mark
docs/images/              Live-site screenshots
scripts/                  Repeatable screenshot capture
.github/workflows/        Pages deployment
```

## Deployment

Live site: **https://ayberkaarda.github.io/TheAnswerWorkshop/**

Pages uses GitHub Actions. Push to `main` or manually run the workflow to deploy `dist`. Relative asset URLs support the repository subpath. The app requires no environment variables or secrets.

## Content and sources

Entries link to primary documentation from Hugging Face, Anthropic, MCP, Agent Skills and Google. Update both languages when revising a term. Product-specific terminology can evolve.

## Contributing

Issues and suggestions are welcome. Describe changes, update both languages where relevant, and run tests and the build before opening a pull request.

## License

Released under the [MIT License](LICENSE). Dependencies and fonts retain their own licenses.
