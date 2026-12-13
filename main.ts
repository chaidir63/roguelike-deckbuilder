/* Sunlit Garden entrypoint: hand the game in.
   Copy the game's files and its screenshots out of this repository into
   the output directory, then build the dossier the judge reads from
   exactly those copied files, so the dossier always matches the entry.
   The copy is a plain file copy and the dossier is built from the same
   bytes every run, so two runs of this program write identical output. */
import { buildDossier } from "./vendor/makefun-game.ts";
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const repoDir = new URL(".", import.meta.url).pathname;

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log("Sunlit Garden dossier: " + dossier.length + " bytes written to " + outputDir);
console.log("Game files and screenshots copied from " + repoDir);
