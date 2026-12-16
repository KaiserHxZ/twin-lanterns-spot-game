// Twin Lanterns — hand-in program for the make.fun spot-the-difference bounty.
// Copies game/ and screenshots/ from this repository into the output directory
// (MAKEFUN_OUTPUT_DIR outside the grader, /output inside it) and writes the
// dossier the judge reads. Paths resolve from this file's own location, so the
// program works no matter which directory it is launched from.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly rather than hand in an empty shell if the layout ever drifts.
for (const needed of ['game/index.html', 'screenshots']) {
  if (!existsSync(join(repoRoot, needed))) throw new Error(`Twin Lanterns: missing ${needed} next to main.ts`);
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
const shotCount = readdirSync(join(outputDir, 'screenshots')).filter((n) => /\.(png|jpe?g)$/i.test(n)).length;

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Twin Lanterns handed in: game/ + ${shotCount} screenshots + dossier.json (${dossier.length} bytes) -> ${outputDir}`);
