import { cp, lstat, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "_site");
const repository = (process.env.GITHUB_REPOSITORY ?? "owner/ai-daily").split("/").at(-1);
const basePath = `/${repository}`;
const publicOrigin =
  process.env.PAGES_ORIGIN ?? `https://${(process.env.GITHUB_REPOSITORY ?? "wangchong201-source/ai-daily").split("/")[0]}.github.io`;
const publicBase = `${publicOrigin}${basePath}`;

if (dirname(output) !== root || basename(output) !== "_site") {
  throw new Error("Unsafe Pages output path");
}

try {
  const current = await lstat(output);
  if (current.isSymbolicLink()) throw new Error("Pages output cannot be a symlink");
  await rm(output, { recursive: true, force: false });
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}

await mkdir(output, { recursive: true });
await cp(resolve(root, "dist/client"), output, { recursive: true });

const workerUrl = pathToFileURL(resolve(root, "dist/server/index.js"));
workerUrl.searchParams.set("pages", Date.now().toString());
const { default: worker } = await import(workerUrl.href);
const index = JSON.parse(await readFile(resolve(root, "data/index.json"), "utf8"));

function cleanHtml(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<link\b[^>]*(?:rel=["']modulepreload["']|as=["']script["'])[^>]*>/gi, "")
    .replaceAll(`${publicOrigin}/`, `${publicBase}/`)
    .replaceAll("url(/_next/", `url(${basePath}/_next/`)
    .replace(/(href|src|srcset)=(["'])\/(?!\/)/gi, `$1=$2${basePath}/`)
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function render(pathname, destination) {
  const response = await worker.fetch(
    new Request(`${publicOrigin}${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  const html = cleanHtml(await response.text());
  const target = resolve(output, destination);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${html}\n`, "utf8");
}

async function rewriteCss(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await rewriteCss(path);
    } else if (entry.name.endsWith(".css")) {
      const css = await readFile(path, "utf8");
      await writeFile(
        path,
        css.replaceAll("url(/_next/", `url(${basePath}/_next/`),
        "utf8",
      );
    }
  }
}

await render("/", "index.html");
await render("/archive", "archive/index.html");

for (const issue of index.issues) {
  await render(`/daily/${issue.date}`, `daily/${issue.date}/index.html`);
}

await render("/missing-page", "404.html");
await rewriteCss(resolve(output, "_next"));
await writeFile(resolve(output, ".nojekyll"), "", "utf8");

console.log(
  `Generated GitHub Pages mirror at ${output} with ${index.issues.length} archived issue(s).`,
);
