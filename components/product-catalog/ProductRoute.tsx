import "server-only";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { Suspense } from "react";
import Catalog from "./Catalog";

// Read only named media files, never user-provided paths. Replacing a file changes its URL.
async function assets() {
  const dir = join(process.cwd(), "public", "product-assets");
  const files = (await readdir(dir, { withFileTypes: true })).filter(
    (item) =>
      item.isFile() &&
      /^[A-Z]{3}-[A-Za-z0-9-]+\.(webp|jpe?g|png|avif|mp4|webm)$/i.test(item.name) &&
      /-V01\./.test(item.name) === /\.(mp4|webm)$/i.test(item.name),
  );
  const entries = await Promise.all(
    files.map(async ({ name }) => {
      const { mtimeMs } = await stat(join(dir, name));
      return { key: name.split(".")[0], name, mtimeMs };
    }),
  );
  return Object.fromEntries(
    entries
      .sort((a, b) => a.mtimeMs - b.mtimeMs)
      .map(({ key, name, mtimeMs }) => [key, "/product-assets/" + name + "?v=" + Math.round(mtimeMs)]),
  );
}

export default async function ProductRoute({ page, locale }: { page: string; locale: string }) {
  const lang = locale === "zh-hant" ? "zh" : locale === "ja" ? "ja" : "en";
  const source = page === "friends" ? "overview" : page;
  const [copy, media] = await Promise.all([import(`./copy/${source}.${lang}.json`), assets()]);
  return (
    <Suspense>
      <Catalog key={page + lang} page={page} lang={lang} blocks={copy.default} files={media} />
    </Suspense>
  );
}
