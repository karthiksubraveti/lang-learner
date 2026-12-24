# Vākya — Mobile-First Language Learning App

A 100% static, zero-backend React + TypeScript + Vite web app (PWA-ready) for learning languages from script & sounds to speaking full sentences—starting with **Sanskrit (संस्कृतम्)** and architected with pluggable language packs.

## Features

- **5-Unit Sanskrit Curriculum (12 Lessons)**:
  1. **Sounds & Script Basics (`वर्णमाला`)** — Vowels (`अ`–`ओ`), vowel signs (`mātrās`), `halanta` & `visarga`, and greetings
  2. **Identity & Everyday Nouns (`परिचयः`)** — Pronouns, self-introductions, and nouns across all 3 genders
  3. **Action Verbs & First Sentences (`क्रियापदानि`)** — Present-tense `-ति`, `-आमि`, and `-असि` endings
  4. **Objects, Places & Questions (`वाक्यरचना`)** — Subject–Object–Verb sentences and `क`-family questions
  5. **Speaking Real Sentences (`संभाषणम्`)** — Negation (`न`), everyday needs, and a full conversation capstone
- **Interactive Lesson Player & Multi-Format Quiz**: Multiple-choice, fill-in-the-blank, and tap-to-order **Sentence Builder** tiles with instant explanations
- **Free Browser Audio**: Web Speech API (`sa-IN` with `hi-IN` fallback) + slow-audio mode
- **Practice Hub & Phrasebook**: Quick Mixed Quiz, Sentence Builder Drill, Flashcard Review, searchable Phrasebook, and `localStorage` XP/streak tracking

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

## Free Deployment Options ($0/month)

Because Vākya is a pure static Vite build (`dist/`), you can host it completely free with global CDN:

### 1. Cloudflare Pages / Workers (Unlimited bandwidth on free tier)
1. Push to GitHub.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → connect your GitHub repository.
3. **Build command:** `npm run build` · **Build output directory:** `dist`.

### 2. Vercel (Hobby Free Tier)
Import the GitHub repo in [vercel.com](https://vercel.com) (framework preset: **Vite**, output directory: `dist`).

### 3. GitHub Pages
Run `npm run build` and deploy the `dist/` folder via GitHub Actions or `gh-pages`.

## Credits
Sanskrit audio generated with [AI4Bharat Indic Parler-TTS](https://huggingface.co/ai4bharat/indic-parler-tts) (Apache 2.0).
