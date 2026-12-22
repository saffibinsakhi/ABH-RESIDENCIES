// Decodes hero video and poster from base64 text assets into public/ before the Vite build.
// The GitHub connector used for this preview branch only pushes UTF-8 text and has a
// request size limit, so the binary hero video is stored as split .b64.partNN chunks
// and materialised here at build time.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "public"), { recursive: true });

const parts = readdirSync(join(root, "assets/hero"))
  .filter((f) => f.startsWith("hero-loop.mp4.b64.part"))
  .sort();
const videoB64 = parts.map((f) => readFileSync(join(root, "assets/hero", f), "utf8")).join("");
const video = Buffer.from(videoB64, "base64");
writeFileSync(join(root, "public/hero-loop.mp4"), video);
console.log(`decoded ${parts.length} video parts -> public/hero-loop.mp4 (${video.length} bytes)`);

const poster = Buffer.from(readFileSync(join(root, "assets/hero/hero-poster.jpg.b64"), "utf8"), "base64");
writeFileSync(join(root, "public/hero-poster.jpg"), poster);
console.log(`decoded poster -> public/hero-poster.jpg (${poster.length} bytes)`);
