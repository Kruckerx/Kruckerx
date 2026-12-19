import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "./db.ts";
import { verifyPassword } from "./password.ts";

const COOKIE = "ifome_admin";
const MAX_AGE_S = 60 * 60 * 12; // 12 horas

function secret(): string {
  const env = process.env.SESSION_SECRET;
  if (env && env.length >= 32) return env;
  // Sem SESSION_SECRET: segredo local persistido em data/.session-secret (uso na rede local)
  const file = process.env.VERCEL ? "/tmp/ifome/.session-secret" : path.join(process.cwd(), "data", ".session-secret");
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, crypto.randomBytes(48).toString("base64url"), { mode: 0o600 });
  }
  return fs.readFileSync(file, "utf8");
}

function sign(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionValue(adminId: number, now = Date.now()) {
  const payload = `${adminId}.${now + MAX_AGE_S * 1000}`;
  return `${payload}.${sign(payload)}`;
}

export async function readSessionValue(value: string | undefined, now = Date.now()): Promise<number | null> {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [id, exp, sig] = parts;
  const expected = sign(`${id}.${exp}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  if (Number(exp) < now) return null;
  const adminId = Number(id);
  const exists = await (await getDb()).prepare("SELECT id FROM admins WHERE id = ?").get(adminId);
  return exists ? adminId : null;
}

// Limite simples de tentativas por e-mail (memória do processo)
const attempts = new Map<string, { count: number; until: number }>();

export async function login(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const key = email.trim().toLowerCase();
  const a = attempts.get(key);
  if (a && a.count >= 5 && a.until > Date.now()) {
    return { ok: false, error: "Muitas tentativas. Aguarde 10 minutos e tente de novo." };
  }
  const row = (await (await getDb()).prepare("SELECT id, password_hash FROM admins WHERE email = ?").get(key)) as
    | { id: number; password_hash: string }
    | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) {
    const next = { count: (a && a.until > Date.now() ? a.count : 0) + 1, until: Date.now() + 10 * 60 * 1000 };
    attempts.set(key, next);
    return { ok: false, error: "E-mail ou senha incorretos." };
  }
  attempts.delete(key);
  const jar = await cookies();
  jar.set(COOKIE, createSessionValue(row.id), {
    httpOnly: true,
    sameSite: "lax",
    // Na rede local (http://192.168...) o iPhone recusa cookie "secure"; só exige com HTTPS
    secure: (await headers()).get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: MAX_AGE_S,
  });
  return { ok: true };
}

export async function logout() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function currentAdminId(): Promise<number | null> {
  const jar = await cookies();
  return readSessionValue(jar.get(COOKIE)?.value);
}

/** Use no início de toda página e server action do painel. */
export async function requireAdmin(): Promise<number> {
  const id = await currentAdminId();
  if (!id) redirect("/admin/login");
  return id;
}

export async function adminCount(): Promise<number> {
  return ((await (await getDb()).prepare("SELECT COUNT(*) AS n FROM admins").get()) as { n: number }).n;
}
