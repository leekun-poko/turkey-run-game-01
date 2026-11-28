// Gobble & Run — The Great Gravy Escape: the hand-in program for
// turkey-run-game-01 (Node 22, standard library only).
// The game itself is this directory's game/ folder: plain static files a
// desktop browser loads offline (game/index.html plus its ES modules, no
// library, no network request). This program copies game/ and
// screenshots/ to /output and writes /output/dossier.json, the summary
// the judge reads, with the vendored make.fun library.
// The game: a stealth-chase escape in three stages — a farmyard at dawn,
// a harvest kitchen with hot ovens and a knife-throwing cook, and a dawn
// forest — with hiding spots, feather decoys, corn to gather, a chasing
// and searching farmer, hearts, a score HUD, and caught / escaped end
// screens with restart.
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps, passed through so a bad entry fails here first:
// at most 4 screenshots of 256 KiB each, at most 993 files and 48 MiB in
// game/, and no game/ path over 1000 bytes.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
