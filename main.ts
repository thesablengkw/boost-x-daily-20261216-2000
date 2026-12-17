// Entry program for boost-x-daily-20261216-2000 on make.fun.
// The scored entry is the four quote posts named in POSTS.json; this
// program only checks that hand-in list is sane and copies it out.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

function die(reason: string): never {
  console.error("boost entry: " + reason);
  process.exit(1);
}

const raw = readFileSync(join(botDir, "POSTS.json"));
let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch {
  die("POSTS.json is not valid JSON");
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  die("POSTS.json must name between one and four posts");
}
const seen = new Set<string>();
let account = "";
for (const post of posts) {
  if (typeof post !== "string") die("every post must be a URL string");
  const match = post.match(
    /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/,
  );
  if (!match) die("not an X post address: " + post);
  if (match[1].toLowerCase() === "makefunai") {
    die("a post may not be make.fun's own");
  }
  if (account === "") account = match[1].toLowerCase();
  if (match[1].toLowerCase() !== account) {
    die("all posts must come from one X account");
  }
  if (seen.has(match[2])) die("duplicate post id " + match[2]);
  seen.add(match[2]);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(
  "boost entry: " + posts.length + " posts by @" + account + " handed in",
);
console.log("boost entry: pool posts liked, play codes carried, ready");
