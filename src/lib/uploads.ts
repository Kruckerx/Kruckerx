import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { put, del } from "@vercel/blob";

/** Fotos vão para o Vercel Blob (permanente) quando o projeto está conectado a um; senão, para o disco local. */
const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export function uploadsDir() {
  return process.env.UPLOADS_DIR || (process.env.VERCEL ? "/tmp/ifome/uploads" : path.join(process.cwd(), "data", "uploads"));
}

const MAX_BYTES = 10 * 1024 * 1024;

/** Valida, otimiza (WebP 1600px + 640px) e salva. Retorna a URL pública. */
export async function saveImage(file: File): Promise<string> {
  if (file.size === 0) throw new Error("Arquivo vazio.");
  if (file.size > MAX_BYTES) throw new Error("A foto precisa ter no máximo 10 MB.");
  const input = Buffer.from(await file.arrayBuffer());
  const meta = await sharp(input).metadata().catch(() => null);
  if (!meta || !["jpeg", "png", "webp", "avif", "heif"].includes(meta.format ?? "")) {
    throw new Error("Envie uma foto em JPG, PNG, WebP ou HEIC.");
  }
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(5).toString("hex")}`;
  const base = sharp(input).rotate();
  const big = await base.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  const small = await base.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
  if (useBlob()) {
    const opts = { access: "public" as const, contentType: "image/webp", addRandomSuffix: false, cacheControlMaxAge: 31536000 };
    const [b] = await Promise.all([put(`fotos/${name}.webp`, big, opts), put(`fotos/${name}-640.webp`, small, opts)]);
    return b.url;
  }
  const dir = uploadsDir();
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${name}.webp`), big);
  await fs.writeFile(path.join(dir, `${name}-640.webp`), small);
  return `/uploads/${name}.webp`;
}

export async function deleteImage(url: string | null | undefined) {
  if (url && /^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(url) && useBlob()) {
    await del([url, url.replace(/\.webp$/, "-640.webp")]).catch(() => {});
    return;
  }
  if (!url?.startsWith("/uploads/")) return;
  const file = path.basename(url);
  const dir = uploadsDir();
  await fs.rm(path.join(/*turbopackIgnore: true*/ dir, file), { force: true });
  await fs.rm(path.join(/*turbopackIgnore: true*/ dir, file.replace(/\.webp$/, "-640.webp")), { force: true });
}
