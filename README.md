# VR Mania Labs — AI-Powered B2B Digital Creation Platform

An ultra-fast (**60 FPS / 0-lag**), bilingual (**English LTR + Arabic RTL**), multi-currency (**KWD / AED**) B2B digital creation platform engineered for **VR Mania Labs (Kuwait & UAE)**.

## Key Capabilities

- **Prompt-to-Product AI Workspace (`/builder` & `/forge`)**:
  - Split-screen Lovable/Cursor-style AI Software Engineer powered by **Google Gemini 3.5 Flash / Flash-Lite** (with Groq, OpenRouter & OpenAI support).
  - Real-time online design inspiration research, **Live HD Photography Hydration**, **Awwwards-grade Creative Director UI**, and conversational live iteration (`v1 → v2 → v3`) with version history.
  - **Inspect-Only Sandboxed Preview**: Visitors interact with Desktop, Tablet, and Mobile views freely with zero source download or code export.
- **Interactive Figma Conception Board + 1-Click VR Mania Figma Plugin (`figma-plugin/`)**:
  - Generates Desktop (`1440×900`), Mobile (`390×844`), and Owner/POS (`1024×768`) artboards, color tokens, and typography scales.
  - Internal `figma-plugin/` lets the VR Mania design team import any client's Blueprint JSON from `/admin` directly into editable Figma artboards.
- **Brand DNA Importers (\$0)**:
  - Website Brand DNA extractor (`/api/brand/extract`) and cached Figma Token Sync (`/api/figma/extract`).
- **Live Company Showcase & Demos**:
  - Interactive showcase for G Café Menu, G Café POS (strictly View-Only with masked private URL), Q8 Tech Store, VRTech Global, VR Mania Flagship, Wafra App (`/demos/wafra`), and Wafra Shop (`/demos/wafra-shop`).
- **CRM, Personalized Client Previews & Technical Docs**:
  - Dynamic personalized landing pages (`/preview/[slug]`), Admin CRM (`/admin`) with 100-point lead scoring, and complete English & Arabic Technical Architecture PDFs in `docs/`.

## Quick Start

```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY (or GROQ_API_KEY) and optional FIGMA_ACCESS_TOKEN in .env.local
npm run dev
```

## Production Build

```bash
npm run build
npm run start
```
