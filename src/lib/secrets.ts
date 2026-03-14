import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export type ProviderName = "openai" | "gemini";

type SecretRecord = {
  iv: string;
  tag: string;
  value: string;
  updatedAt: string;
};

type SecretStore = Record<string, Partial<Record<ProviderName, SecretRecord>>>;

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "provider-secrets.json");

function getMasterKey(): Buffer {
  const raw = process.env.SECRET_ENCRYPTION_KEY || process.env.CLERK_SECRET_KEY || "dev-only-fallback-key-change-me";
  return crypto.createHash("sha256").update(raw).digest();
}

function encrypt(plainText: string): SecretRecord {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getMasterKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    value: encrypted.toString("base64"),
    updatedAt: new Date().toISOString(),
  };
}

function decrypt(record: SecretRecord): string {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getMasterKey(),
    Buffer.from(record.iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(record.tag, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(record.value, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

async function readStore(): Promise<SecretStore> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as SecretStore;
  } catch {
    return {};
  }
}

async function writeStore(store: SecretStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

export async function upsertProviderKey(userId: string, provider: ProviderName, key: string) {
  const store = await readStore();
  if (!store[userId]) store[userId] = {};
  store[userId][provider] = encrypt(key);
  await writeStore(store);
}

export async function listProviderKeyStatus(userId: string) {
  const store = await readStore();
  const row = store[userId] || {};
  return {
    openai: !!row.openai,
    gemini: !!row.gemini,
    updatedAt: {
      openai: row.openai?.updatedAt ?? null,
      gemini: row.gemini?.updatedAt ?? null,
    },
  };
}

export async function testDecrypt(userId: string, provider: ProviderName): Promise<boolean> {
  const store = await readStore();
  const row = store[userId]?.[provider];
  if (!row) return false;
  try {
    const v = decrypt(row);
    return !!v;
  } catch {
    return false;
  }
}
