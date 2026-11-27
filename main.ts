// NOT ON THE MENU — A Turkey's Great Escape (turkey-run-game-01 entry, Node 22, stdlib only).
// Pip the turkey flees Farmer Hank through four zones — kitchen, barnyard, cornfield,
// forest edge — dodging ovens and carving knives to the 2,000 m finish. The game is this
// directory's game/ folder: plain static files a desktop browser loads offline, classic
// <script> tags under one NOTM namespace (no ES modules, no fetch, so it also opens
// straight from file://), no library and no network request. This program hands it in:
// it copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored make.fun library.
// Before writing anything it sanity-checks the hand-in the way the gate will: the game
// entrypoint exists, the screenshots are 3 or 4 real PNG/JPEG files inside the size cap,
// and no game file references the network. A bad hand-in fails here, loudly, instead of
// silently shipping a dossier the scorer would refuse.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- Build-time dossier sanity check: fail loudly instead of shipping a refused entry.
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
const indexHtml = join(gameDir, 'index.html');
if (!existsSync(indexHtml)) throw new Error('NOT ON THE MENU: game/index.html is missing');
const shotFiles = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f) && !f.startsWith('.'))
  : [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(`NOT ON THE MENU: expected 3 or 4 screenshots, found ${shotFiles.length}`);
}
for (const f of shotFiles) {
  const st = statSync(join(shotsDir, f));
  if (st.size > 262144) throw new Error(`NOT ON THE MENU: screenshot ${f} is ${st.size} bytes, over the 256 KiB cap`);
}
// No network references anywhere in the game sources: the gate refuses them.
const HTTP_RE = /https?:\/\/[^\s"'`]+/g;
function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html|js|mjs|css|json)$/.test(e.name)) {
      const text = readFileSync(p, 'utf8');
      const hit = text.match(HTTP_RE);
      if (hit) throw new Error(`NOT ON THE MENU: network reference ${hit[0]} in ${p}`);
    }
  }
}
walk(gameDir);

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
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
