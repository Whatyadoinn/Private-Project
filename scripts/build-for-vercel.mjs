// Vercel build: builds the main site, then builds the royal blue bridal site
// from the "royal-blue" branch into dist/bridal/.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROYAL_REPO =
  process.env.ROYAL_REPO_URL || "https://github.com/Whatyadoinn/Private-Project.git";
const ROYAL_BRANCH = process.env.ROYAL_BRANCH || "royal-blue";

const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit" });

const root = process.cwd();

// 1. Main site.
run("npm", ["run", "build"], root);

// 2. Royal blue bridal site from the royal-blue branch.
const work = mkdtempSync(join(tmpdir(), "zarmahe-bridal-"));
try {
  run("git", ["clone", "--depth", "1", "--branch", ROYAL_BRANCH, ROYAL_REPO, "src"], work);
  const src = join(work, "src");
  run("npm", ["ci"], src);
  run("npm", ["run", "build"], src);
  const out = join(root, "dist", "bridal");
  if (existsSync(out)) rmSync(out, { recursive: true, force: true });
  cpSync(join(src, "dist"), out, { recursive: true });
} finally {
  rmSync(work, { recursive: true, force: true });
}
