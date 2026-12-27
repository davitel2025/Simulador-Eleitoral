import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");
const outFile = path.join(root, ".tmp-election-tests.mjs");

try {
  await build({
    entryPoints: [path.join(root, "tests", "electionData.test.ts")],
    bundle: true,
    platform: "node",
    format: "esm",
    outfile: outFile,
    logLevel: "error",
  });

  const result = spawnSync(process.execPath, ["--test", outFile], {
    stdio: "inherit",
    cwd: root,
  });

  process.exitCode = result.status ?? 1;
} finally {
  rmSync(outFile, { force: true });
}
