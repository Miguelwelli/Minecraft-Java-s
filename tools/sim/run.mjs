// Executa os scripts do pack com um mock da API do Minecraft.
// Uso: node tools/sim/run.mjs   (a partir da raiz do repo)
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const scriptsDir = path.join(root, "pack", "BP", "scripts");
const nm = path.join(here, "node_modules");

// prepara node_modules com os mocks (symlink/junction simples)
fs.rmSync(nm, { recursive: true, force: true });
fs.mkdirSync(path.join(nm, "@minecraft"), { recursive: true });
for (const pkg of ["server", "server-ui"]) {
  fs.cpSync(path.join(here, "mocks", "@minecraft", pkg), path.join(nm, "@minecraft", pkg), { recursive: true });
}
// copia os scripts para tools/sim/scripts
const sd = path.join(here, "scripts");
fs.rmSync(sd, { recursive: true, force: true });
fs.mkdirSync(sd, { recursive: true });
for (const f of fs.readdirSync(scriptsDir)) {
  if (f.endsWith(".js")) fs.copyFileSync(path.join(scriptsDir, f), path.join(sd, f));
}

let failed = 0;
for (const test of ["test.mjs", "test2.mjs", "test3.mjs"]) {
  console.log(`\n### ${test}`);
  const r = spawnSync(process.execPath, [path.join(here, test)], { cwd: here, stdio: "inherit" });
  if (r.status !== 0) failed++;
}
process.exit(failed ? 1 : 0);
