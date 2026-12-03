# Portfolio Redesign Spec — Editorial Scrollytelling + Isle Narrator

*(Finalized via `/grill-me`)*

---

## 1. Visual World & Motion Language
- **Aesthetic:** Dark obsidian editorial (`#06070a` base) with subtle per-chapter ambient radial glow shifts, oversized `Space Grotesk` display typography, and `JetBrains Mono` telemetry/metrics.
- **No Gimmicks:** Blueprint grid and Figma cursor swarm are **dropped** in favor of clean editorial pacing, generous whitespace, and one interactive visual artifact per chapter.
- **Narrator Thread (Isle XFCE Notch):**
  - Starts **centered on the landing screen** with its neon purple rim and lightning-bolt sheen.
  - Docks smoothly into the **fixed top header** on scroll (`GSAP ScrollTrigger`).
  - Morphs its **Bot Avatar** (all 8 Isle shapes) + chapter label (`Prologue`, `Ch.01 Origins`, `Ch.02 Local-First`, `Ch.03 Agentic AI`, `Index`, `Epilogue`) as you scroll through each chapter.

---

## 2. Chronological 4-Chapter Story Arc

### Prologue / Hero (`#hero`)
- Centered **Isle Notch** (`Hexagon`, purple) + **Amil Lal** + `Data Scientist & AI Engineer | Production RAG + Agentic AI`.
- Instant recruiter actions: **View Resume** (`?r=` preserved), **GitHub**, **Contact Me**.

### Chapter 01 — Origins: Teaching Machines to Read (`#experience`)
- **Arc:** `Python Mini Apps` & `React Mini Apps` → **Legitt AI** (ML + SDE Internships, 80,000+ CUAD clauses, ~60% faster contract review) → **`CURA`** (`RoBERTa-Large` on 13,000+ contract pages, 78% accuracy).
- **Interactive Artifact (`CuraScanner`):** Clickable legal clause risk scanner highlighting extracted risk spans, clause category, and model confidence.

### Chapter 02 — Local-First Craft: Owning My Machine (`#projects`)
- **Arc:** **`ConBot`** (PyPI offline universal converter) + **`WiZ`** (UDP smart-bulb LAN controller) → **`Isle XFCE`** (`Rust + GTK4 + GJS` Dynamic Island notch for X11).
- **Interactive Artifact (`LocalFirstSandbox`):** Interactive Isle + WiZ + ConBot mini-sandbox (toggle WiZ ambient light mood, preview ConBot offline conversion pipeline, and test live Isle Bot Avatar shapes).

### Chapter 03 — Agentic AI at Scale (`#scale`)
- **Arc:** **`BUTLER`** (local-first voice widget: `Faster-Whisper`, `Edge-TTS`, quad-LLM failover, SQLite) → **MedTourEasy** → **TheDecisionLabs** (Production Healthcare RAG + Agentic AI across Malaysia & UAE, multi-tenant data isolation).
- **Interactive Artifact (`AgentFailoverSim`):** Interactive quad-LLM failover & RAG pipeline visualizer — click any provider (`Ollama`, `Gemini`, `Claude`, `NVIDIA NIM`) to simulate a rate-limit/outage and watch automatic failover.

### Recruiter Index Band (`#skills`)
- Compact **Skills** (6 clean categories, zero qualifiers), **6 Certifications**, **Education** (B.Tech CS, UPES), and a complete **8-Repo Open-Source Index** (`isle-xfce`, `BUTLER`, `al-folio`, `Wiz`, `ConBot`, `CURA`, `react-mini-apps`, `python-mini-apps`) with a keyboard-accessible `<details>` archive drawer.
- *(Private work `Back&Bone` and `patient-experience` remain strictly excluded.)*

### Epilogue (`#contact`) + Footer
- Brief meta note on **`al-folio`** (privacy-first, zero-cookie visitor telemetry).
- Clean **Contact** card: Email (copy + `mailto:`), Phone (`+91 99110 01971`, copy + `tel:`), GitHub (`github.com/BUTDRILL1`), LinkedIn (if env set), and **View Resume**.
- Footer with `/privacy` link.

---

## 3. Mini-Step `flash_lite` Execution Waves (Not Started Yet)

### Wave 1 — Content & 3 Chapter Artifacts (4 parallel `flash_lite` subagents)
- **Step 1A (`src/content/content.ts`):** Add first-person chapter narrative copy + all 8 public open-source repos (`isle-xfce`, `BUTLER`, `al-folio`, `Wiz`, `ConBot`, `CURA`, `react-mini-apps`, `python-mini-apps`), keeping `contact.phone` & `contact.github`.
- **Step 1B (`src/components/story/CuraScanner.tsx`):** Interactive CURA legal clause risk scanner artifact.
- **Step 1C (`src/components/story/LocalFirstSandbox.tsx`):** Interactive Isle + WiZ + ConBot sandbox artifact.
- **Step 1D (`src/components/story/AgentFailoverSim.tsx`):** Interactive BUTLER quad-LLM failover & RAG pipeline artifact.

### Wave 2 — Editorial Theme & Page Assembly (2 parallel `flash_lite` subagents)
- **Step 2A (`src/app/globals.css`):** Dark obsidian `#06070a` tokens, editorial surface styles, chapter glow helpers, reduced-motion fallbacks.
- **Step 2B (`src/app/page.tsx`):** Assemble Prologue + Ch.01–03 + Recruiter Index + Epilogue, Isle Notch hero-to-header GSAP dock, per-chapter `BotAvatar` morphing, zero blueprint grid/cursors, exact keyboard Tab order, and `?r=` forwarding.

### Wave 3 — Verification & Guardrails
- Run `npm run verify` (`lint`, `typecheck`, `vitest run`, `next build`).
- Check `.next/static` for secrets and `git diff --name-only` to confirm `src/proxy.ts`, `src/lib/track/*`, `src/app/resume/*`, `src/app/privacy/page.tsx`, and `docs/Code.gs` remain 100% untouched.
