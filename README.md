# Goblin Grocery Dash

Goblin Grocery Dash is a small mobile-first web game where a snack-stealing goblin runs through grocery store lanes, grabs food, dodges hazards, and tries to beat the local high score.

Play it here: https://goblin-grocery-dash.jereross.com/

## About This Project

This project was coded by Codex as an experiment in AI-assisted development workflow. The goal was to see how quickly a simple, polished-enough mobile web game could be planned, built, iterated on, and prepared for sharing.

The project intentionally stays small:

- Phaser 3 game loop
- Vite + TypeScript build setup
- Mobile-first portrait layout
- Tap, swipe, and keyboard lane controls
- Collectibles, hazards, score, high score, restart loop
- PNG sprite assets
- Lightweight synthesized audio

## Development

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Asset Notes

Game sprites live in `public/assets`.

The helper script `scripts/process-generated-assets.mjs` can resize generated sprite images, remove white backgrounds, and compress them into the sizes expected by the game.

Large source images are intentionally ignored from git under `public/assets/source-originals/`.
