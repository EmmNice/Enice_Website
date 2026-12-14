import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  createHash,
  hkdfSync,
  randomBytes,
  randomInt,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import type { ScryptOptions } from "node:crypto";
import { promisify } from "node:util";

type ScryptFn = (
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
) => Promise<Buffer>;

const scrypt = promisify(scryptCallback) as ScryptFn;

export class SecretNotConfiguredError extends Error {
  constructor() {
    super(
      "CMS_SECRET is not configured. Generate one with `openssl rand -base64 48` and set it " +
        "as an environment variable. It encrypts two-factor secrets and signs CSRF tokens.",
    );
    this.name = "SecretNotConfiguredError";
  }
}

const MIN_SECRET_LENGTH = 32;

export function isSecretConfigured(): boolean {
  const secret = process.env.CMS_SECRET;
  return typeof secret === "string" && secret.length >= MIN_SECRET_LENGTH;
}

function appSecret(): string {
  const secret = process.env.CMS_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) throw new SecretNotConfiguredError();
  return secret;
}

function derivedKey(purpose: string, length = 32): Buffer {
  return Buffer.from(hkdfSync("sha256", appSecret(), "enice-cms-v1", purpose, length));
}

export function safeEqual(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a, "utf8").digest();
  const digestB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(digestA, digestB);
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

const SCRYPT_N = 32_768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
const SCRYPT_MAXMEM = 96 * 1024 * 1024;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password.normalize("NFKC"), salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM,
  });

  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString("base64"),
    derived.toString("base64"),
  ].join("$");
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;

  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p)) return false;

  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(parts[4], "base64");
    expected = Buffer.from(parts[5], "base64");
  } catch {
    return false;
  }
  if (salt.length === 0 || expected.length === 0) return false;

  try {
    const derived = await scrypt(password.normalize("NFKC"), salt, expected.length, {
      N,
      r,
      p,
      maxmem: SCRYPT_MAXMEM,
    });
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  checkPassword as validatePassword,
} from "../../src/lib/cms/password-policy";

const ENCRYPTION_PREFIX = "v1";

export function encryptSecret(plaintext: string): string {
  const key = derivedKey("totp-encryption");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [
    ENCRYPTION_PREFIX,
    iv.toString("base64"),
    tag.toString("base64"),
    ciphertext.toString("base64"),
  ].join(".");
}

export function decryptSecret(payload: string | null): string | null {
  if (!payload) return null;
  const parts = payload.split(".");
  if (parts.length !== 4 || parts[0] !== ENCRYPTION_PREFIX) return null;

  try {
    const key = derivedKey("totp-encryption");
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(parts[1], "base64"));
    decipher.setAuthTag(Buffer.from(parts[2], "base64"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(parts[3], "base64")),
      decipher.final(),
    ]);
    return plaintext.toString("utf8");
  } catch {
    return null;
  }
}

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];

  return output;
}

export function base32Decode(input: string): Buffer {
  const normalized = input.toUpperCase().replace(/=+$/g, "").replace(/\s+/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) continue;
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

const TOTP_STEP_SECONDS = 30;
const TOTP_DIGITS = 6;

const TOTP_WINDOW = 1;

export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20));
}

function totpAt(secret: Buffer, counter: number): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));

  const digest = createHmac("sha1", secret).update(message).digest();

  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);

  return (binary % 10 ** TOTP_DIGITS).toString().padStart(TOTP_DIGITS, "0");
}

export function totpNow(base32Secret: string, atMs = Date.now()): string {
  const counter = Math.floor(atMs / 1000 / TOTP_STEP_SECONDS);
  return totpAt(base32Decode(base32Secret), counter);
}

export function verifyTotp(base32Secret: string, code: unknown, atMs = Date.now()): boolean {
  if (typeof code !== "string") return false;
  const cleaned = code.replace(/[\s-]/g, "");
  if (!new RegExp(`^\\d{${TOTP_DIGITS}}$`).test(cleaned)) return false;

  const secret = base32Decode(base32Secret);
  if (secret.length === 0) return false;

  const counter = Math.floor(atMs / 1000 / TOTP_STEP_SECONDS);
  const submitted = Buffer.from(cleaned, "utf8");
  let matched = false;

  for (let offset = -TOTP_WINDOW; offset <= TOTP_WINDOW; offset++) {
    const candidate = Buffer.from(totpAt(secret, counter + offset), "utf8");
    if (candidate.length === submitted.length && timingSafeEqual(candidate, submitted)) {
      matched = true;
    }
  }

  return matched;
}

export function totpUri(email: string, base32Secret: string, issuer = "ENICE Website Manager") {
  const label = encodeURIComponent(`${issuer}:${email}`);
  const params = new URLSearchParams({
    secret: base32Secret,
    issuer,
    algorithm: "SHA1",
    digits: String(TOTP_DIGITS),
    period: String(TOTP_STEP_SECONDS),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

const RECOVERY_ALPHABET = "ABCDEFGHJKMNPQRSTVWXYZ23456789";
const RECOVERY_CODE_COUNT = 10;
const RECOVERY_CODE_CHARS = 16;

export function generateRecoveryCodes(): { codes: string[]; hashes: string[] } {
  const codes: string[] = [];

  for (let index = 0; index < RECOVERY_CODE_COUNT; index++) {
    let raw = "";
    for (let position = 0; position < RECOVERY_CODE_CHARS; position++) {
      raw += RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)];
    }
    codes.push(raw.replace(/(.{4})(?=.)/g, "$1-"));
  }

  return { codes, hashes: codes.map((code) => sha256(normalizeRecoveryCode(code))) };
}

export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export interface StoredRecoveryCode {
  hash: string;
  usedAt: string | null;
}

export function consumeRecoveryCode(
  stored: StoredRecoveryCode[],
  submitted: string,
): { matched: boolean; updated: StoredRecoveryCode[] } {
  const digest = sha256(normalizeRecoveryCode(submitted));
  let matched = false;

  const updated = stored.map((entry) => {
    if (entry.usedAt === null && safeEqual(entry.hash, digest) && !matched) {
      matched = true;
      return { hash: entry.hash, usedAt: new Date().toISOString() };
    }
    return entry;
  });

  return { matched, updated };
}

export function issueCsrfToken(sessionId: string): string {
  const nonce = randomToken(16);
  const signature = createHmac("sha256", derivedKey("csrf-signing"))
    .update(`${sessionId}.${nonce}`)
    .digest("base64url");
  return `${nonce}.${signature}`;
}

export function verifyCsrfToken(sessionId: string, token: unknown): boolean {
  if (typeof token !== "string") return false;
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return false;

  const nonce = token.slice(0, separator);
  const provided = token.slice(separator + 1);
  const expected = createHmac("sha256", derivedKey("csrf-signing"))
    .update(`${sessionId}.${nonce}`)
    .digest("base64url");

  return safeEqual(provided, expected);
}
