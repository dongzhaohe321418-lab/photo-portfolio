// Builds the site and publishes it to the gh-pages branch, which GitHub Pages serves.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const run = (cmd, args, env = {}) =>
  execFileSync(cmd, args, { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "inherit"] }).toString().trim();

const remote = run("git", ["remote", "get-url", "origin"]);
const [, owner, repo] = remote.match(/([^/:]+)\/([^/]+?)(?:\.git)?$/);
const site = `https://${owner.toLowerCase()}.github.io/${repo}`;

console.log(run("npm", ["run", "build"], { NEXT_PUBLIC_BASE_PATH: `/${repo}`, NEXT_PUBLIC_SITE_URL: site }));
writeFileSync("out/.nojekyll", "");

// Commit out/ through a temporary index, so the working tree is left alone.
const tmp = mkdtempSync(path.join(tmpdir(), "deploy-"));
const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
try {
  run("git", ["--work-tree=out", "add", "--all", "--force", "."], env);
  const tree = run("git", ["write-tree"], env);
  let parent = [];
  if (run("git", ["ls-remote", "--heads", "origin", "gh-pages"])) {
    run("git", ["fetch", "--quiet", "--depth=1", "origin", "gh-pages"]);
    parent = ["-p", run("git", ["rev-parse", "FETCH_HEAD"])];
  }
  const commit = run("git", ["commit-tree", tree, ...parent, "-m", `Deploy ${run("git", ["rev-parse", "--short", "HEAD"])}`]);
  run("git", ["push", "origin", `${commit}:refs/heads/gh-pages`]);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`已推送。几分钟后更新：${site}/`);
