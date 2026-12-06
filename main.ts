// Warung Senja — entry program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory
// and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Paths resolve relative to this file, never the working directory.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  mkdirSync(OUT, { recursive: true });
  for (const name of ['game', 'screenshots']) {
    const dest = join(OUT, name);
    rmSync(dest, { recursive: true, force: true });
    cpSync(join(ROOT, name), dest, { recursive: true, dereference: false });
  }
  try {
    const dossier = buildDossier(OUT, CAPS);
    writeFileSync(join(OUT, 'dossier.json'), dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier error (${err.limit ?? 'unknown'}): ${err.message}`);
      process.exit(1);
    }
    throw err;
  }
  console.log(`Warung Senja dossier written to ${join(OUT, 'dossier.json')}`);
}

main();
