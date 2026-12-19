import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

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
  const dir = uploadsDir();
  await fs.mkdir(dir, { recursive: true });
  const base = sharp(input).rotate();
  await base.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(dir, `${name}.webp`));
  await base.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(dir, `${name}-640.webp`));
  return `/uploads/${name}.webp`;
}

export async function deleteImage(url: string | null | undefined) {
  if (!url?.startsWith("/uploads/")) return;
  const file = path.basename(url);
  const dir = uploadsDir();
  await fs.rm(path.join(/*turbopackIgnore: true*/ dir, file), { force: true });
  await fs.rm(path.join(/*turbopackIgnore: true*/ dir, file.replace(/\.webp$/, "-640.webp")), { force: true });
}
