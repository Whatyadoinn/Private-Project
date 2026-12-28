// Vercel build for the bridal site branch.
// It builds this site only. The main branch builds both sites together.
import { execFileSync } from "node:child_process";

execFileSync("npm", ["run", "build"], { cwd: process.cwd(), stdio: "inherit" });
