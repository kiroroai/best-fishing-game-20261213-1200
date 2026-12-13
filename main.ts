// Lowtide Ledger hand-in (Node 22, standard library only). Copies the
// static game and its screenshots beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with
// the kit's vendored buildDossier, byte for byte as the scorer rebuilds
// it. Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The bounty's caps: four screenshots of at most 256 KiB, a game tree
// under 993 entries and 48 MiB, dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log("Lowtide Ledger handed in: dossier.json", dossier.length, "bytes");
} catch (err) {
  if (err instanceof DossierError) {
    console.error("buildDossier refused this entry:", err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
