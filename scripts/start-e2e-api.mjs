import { spawn } from "node:child_process";
import {
  copyFileSync,
  mkdtempSync,
  rmdirSync,
  unlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tempDir = mkdtempSync(join(tmpdir(), "mediatheque-e2e-"));
const dbPath = join(tempDir, "db.json");
copyFileSync("db.seed.json", dbPath);

const api = spawn(
  process.execPath,
  ["server.mjs", "--file", dbPath],
  { stdio: "inherit" },
);

let cleaned = false;
function cleanup() {
  if (cleaned) return;
  cleaned = true;
  unlinkSync(dbPath);
  rmdirSync(tempDir);
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    api.kill(signal);
  });
}

api.on("error", (error) => {
  cleanup();
  console.error(error);
  process.exitCode = 1;
});

api.on("exit", (code, signal) => {
  cleanup();
  process.exitCode = code ?? (signal ? 1 : 0);
});
