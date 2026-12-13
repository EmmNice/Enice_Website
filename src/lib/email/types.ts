export type Sender = {
  name?: string;
  localPart: string;
  domain: string;
};

const MAX_DISPLAY_NAME = 120;

function displayName(raw: string): string {
  const clean = raw
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_DISPLAY_NAME)
    .trim();
  if (!clean) return "";
  return /^[A-Za-z0-9 !#$%&'*+\-/=?^_`{|}~.]+$/.test(clean)
    ? clean
    : `"${clean.replace(/([\\"])/g, "\\$1")}"`;
}

export function formatAddress(sender: Sender): string {
  const address = `${sender.localPart}@${sender.domain}`;
  const name = sender.name ? displayName(sender.name) : "";
  return name ? `${name} <${address}>` : address;
}

export type OutboundEmail = {
  from: Sender;
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
  text?: string;
  idempotencyKey?: string;
  headers?: Record<string, string>;
};

export const AUTO_REPLY_HEADERS: Record<string, string> = {
  "Auto-Submitted": "auto-replied",
  "X-Auto-Response-Suppress": "All",
};

export const AUTO_GENERATED_HEADERS: Record<string, string> = {
  "Auto-Submitted": "auto-generated",
  "X-Auto-Response-Suppress": "All",
};

export type SendResult = {
  id: string | null;
  provider: ProviderName;
  error?: string;
};

export type AudienceRef = {
  name: string;
  idEnvVars?: Partial<Record<ProviderName, string>>;
};

export type AudienceContact = {
  id: string;
  email: string;
  name: string;
  attributes: Record<string, string>;
  createdAt: string;
};

export type UpsertContactInput = {
  email: string;
  name: string;
  attributes: Record<string, string>;
  audience: AudienceRef;
};

export type UpsertContactResult = { outcome: "created" | "updated" };

export type ListContactsResult = {
  contacts: AudienceContact[];
  hasMore: boolean;
};

export type ProviderName = "faga" | "pulseassist" | "resend";

export interface EmailProvider {
  readonly name: ProviderName;

  send(message: OutboundEmail): Promise<SendResult>;

  sendBatch?(messages: OutboundEmail[]): Promise<SendResult[]>;

  findContact(email: string): Promise<AudienceContact | null>;

  upsertContact(input: UpsertContactInput): Promise<UpsertContactResult>;

  updateContactAttributes(email: string, attributes: Record<string, string>): Promise<boolean>;

  listAudienceContacts(audience: AudienceRef, limit: number): Promise<ListContactsResult>;
}

export class EmailProviderConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmailProviderConfigError";
  }
}

export class EmailSendError extends Error {
  constructor(
    message: string,
    readonly status: number | null = null,
    readonly provider: ProviderName | null = null,
  ) {
    super(message);
    this.name = "EmailSendError";
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function isTransientStatus(status: number | null): boolean {
  if (status === null) return false;
  return status === 429 || status >= 500;
}

export async function withRetry<T>(
  label: string,
  call: () => Promise<T>,
  shouldRetry: (result: T) => boolean,
  attempts = 3,
): Promise<T> {
  let last!: T;
  for (let i = 0; i < attempts; i++) {
    last = await call();
    if (!shouldRetry(last)) return last;
    if (i < attempts - 1) {
      const backoff = 400 * 2 ** i;
      console.warn(`[email] ${label} hit a transient error; retrying in ${backoff}ms`);
      await sleep(backoff);
    }
  }
  return last;
}

export function splitName(fullName: string): { firstName: string; lastName: string | null } {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.length > 1 ? parts.slice(1).join(" ") : null,
  };
}

export function joinName(firstName: string | null, lastName: string | null): string {
  return [firstName, lastName].filter(Boolean).join(" ").trim();
}

export function toRecipientArray(to: string | string[]): string[] {
  return Array.isArray(to) ? to : [to];
}
