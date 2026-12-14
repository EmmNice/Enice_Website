import {
  type AudienceContact,
  type AudienceRef,
  type EmailProvider,
  type ListContactsResult,
  type OutboundEmail,
  type SendResult,
  type UpsertContactInput,
  type UpsertContactResult,
  EmailProviderConfigError,
  EmailSendError,
  isTransientStatus,
  sleep,
  toRecipientArray,
} from "./types";

const DEFAULT_BASE_URL = "https://getpulseassist.com";

type Json = Record<string, unknown>;

type ApiResponse<T> = {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
  code: string | null;
};

function config(): { apiKey: string; baseUrl: string; fromDomain: string } {
  const apiKey = process.env.FAGA_API_KEY || process.env.PULSEASSIST_API_KEY;
  if (!apiKey) {
    throw new EmailProviderConfigError(
      "FAGA_API_KEY is not configured (PULSEASSIST_API_KEY is accepted as a legacy fallback).",
    );
  }
  const fromDomain = process.env.EMAIL_FROM_DOMAIN;
  if (!fromDomain) {
    throw new EmailProviderConfigError(
      "EMAIL_FROM_DOMAIN is not configured. It must be a domain verified in Faga.",
    );
  }
  const baseUrl = (
    process.env.FAGA_API_URL ||
    process.env.PULSEASSIST_API_URL ||
    DEFAULT_BASE_URL
  ).replace(/\/+$/, "");
  return { apiKey, baseUrl, fromDomain };
}

async function call<T>(
  path: string,
  init: { method?: string; body?: Json; idempotencyKey?: string } = {},
): Promise<ApiResponse<T>> {
  const { apiKey, baseUrl } = config();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json",
  };
  if (init.body) headers["Content-Type"] = "application/json";
  if (init.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/v1${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: `Could not reach Faga at ${baseUrl}: ${String(err)}`,
      code: null,
    };
  }

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const p = (parsed ?? {}) as Record<string, unknown>;
    const detail =
      (typeof p.detail === "string" && p.detail) ||
      (typeof p.title === "string" && p.title) ||
      (typeof p.error === "string" && p.error) ||
      `Faga returned ${res.status}`;
    const code = typeof p.code === "string" ? p.code : null;
    return { ok: false, status: res.status, data: null, error: detail, code };
  }

  return { ok: true, status: res.status, data: (parsed as T) ?? null, error: null, code: null };
}

async function callWithRetry<T>(
  label: string,
  path: string,
  init: { method?: string; body?: Json; idempotencyKey?: string } = {},
  attempts = 3,
): Promise<ApiResponse<T>> {
  let last: ApiResponse<T> = {
    ok: false,
    status: 0,
    data: null,
    error: "not attempted",
    code: null,
  };
  for (let i = 0; i < attempts; i++) {
    last = await call<T>(path, init);
    if (last.ok) return last;
    const retryable = last.status === 0 || isTransientStatus(last.status);
    if (!retryable) return last;
    if (i < attempts - 1) {
      const backoff = 400 * 2 ** i;
      console.warn(`[faga] ${label} failed (${last.status}); retrying in ${backoff}ms`);
      await sleep(backoff);
    }
  }
  return last;
}

function isConfigRefusal(res: ApiResponse<unknown>): boolean {
  if (res.status === 401) return true;
  if (res.status !== 403) return false;
  const code = res.code ?? "";
  return /CAPABILITY|ENTITLEMENT|PLAN|SUBSCRIPTION|SCOPE/i.test(code);
}

type ApiList = { id: number; name: string };

const listIdCache = new Map<string, number>();

async function resolveListId(audience: AudienceRef): Promise<number> {
  const pinEnvVars = [audience.idEnvVars?.faga, audience.idEnvVars?.pulseassist].filter(
    (name): name is string => Boolean(name),
  );
  const pinned = pinEnvVars.map((name) => process.env[name]).find(Boolean);
  if (pinned && /^\d+$/.test(pinned.trim())) return Number(pinned.trim());

  const cached = listIdCache.get(audience.name);
  if (cached) return cached;

  const existing = await callWithRetry<{ lists: ApiList[] }>("lists.list", "/email/lists");
  if (!existing.ok) {
    if (isConfigRefusal(existing))
      throw new EmailProviderConfigError(existing.error ?? "Faga refused the API key.");
    throw new EmailSendError(
      `Could not list audiences: ${existing.error}`,
      existing.status,
      "faga",
    );
  }
  const found = (existing.data?.lists ?? []).find((l) => l.name === audience.name);
  if (found) {
    listIdCache.set(audience.name, found.id);
    return found.id;
  }

  const created = await callWithRetry<{ list: ApiList }>("lists.create", "/email/lists", {
    method: "POST",
    body: { name: audience.name, description: "Created automatically by the ENICE website." },
  });
  if (!created.ok || !created.data?.list?.id) {
    const reread = await callWithRetry<{ lists: ApiList[] }>("lists.list(retry)", "/email/lists");
    const raced = (reread.data?.lists ?? []).find((l) => l.name === audience.name);
    if (raced) {
      listIdCache.set(audience.name, raced.id);
      return raced.id;
    }
    throw new EmailSendError(
      `Could not create the "${audience.name}" audience: ${created.error}`,
      created.status,
      "faga",
    );
  }
  listIdCache.set(audience.name, created.data.list.id);
  return created.data.list.id;
}

type ApiContact = {
  id: number;
  email: string;
  name: string | null;
  attributes: Record<string, string> | null;
  createdAt: string;
};

function toAudienceContact(c: ApiContact): AudienceContact {
  return {
    id: String(c.id),
    email: c.email,
    name: c.name ?? c.email,
    attributes: c.attributes ?? {},
    createdAt: c.createdAt,
  };
}

async function fetchContact(email: string): Promise<ApiContact | null> {
  const target = email.trim().toLowerCase();
  if (!target) return null;
  const res = await callWithRetry<{ contacts: ApiContact[] }>(
    "contacts.search",
    `/email/contacts?limit=25&search=${encodeURIComponent(target)}`,
  );
  if (!res.ok) {
    if (isConfigRefusal(res))
      throw new EmailProviderConfigError(res.error ?? "Faga refused the API key.");
    throw new EmailSendError(`Could not look up the contact: ${res.error}`, res.status, "faga");
  }
  return (res.data?.contacts ?? []).find((c) => c.email.trim().toLowerCase() === target) ?? null;
}

export async function listProviderDomains(): Promise<{
  domains: Array<{ domain: string; verified: boolean; records: Record<string, unknown> | null }>;
  error?: string;
}> {
  const res = await call<{ domains?: Array<Record<string, unknown>> }>("/domains");
  if (!res.ok) return { domains: [], error: res.error ?? `HTTP ${res.status}` };
  const raw =
    res.data?.domains ??
    (Array.isArray(res.data) ? (res.data as unknown as Array<Record<string, unknown>>) : []);
  return {
    domains: raw.map((d) => ({
      domain: String(d.domain ?? d.name ?? ""),
      verified: Boolean(d.verified ?? d.isVerified ?? d.status === "verified"),
      records: (d.records as Record<string, unknown>) ?? null,
    })),
  };
}

export const fagaProvider: EmailProvider = {
  name: "faga",

  async send(message: OutboundEmail): Promise<SendResult> {
    const { fromDomain } = config();

    if (message.from.domain.toLowerCase() !== fromDomain.toLowerCase()) {
      throw new EmailProviderConfigError(
        `Refusing to send as "${message.from.localPart}@${message.from.domain}": Faga sends from ` +
          `the account's verified domain, which is configured as "${fromDomain}". Verify the domain in ` +
          `Faga and set EMAIL_FROM_DOMAIN to match.`,
      );
    }

    const recipients = toRecipientArray(message.to);
    const res = await callWithRetry<{ id?: string; sendId?: string }>("email.send", "/emails", {
      method: "POST",
      body: {
        from: message.from.localPart,
        ...(message.from.name ? { fromName: message.from.name } : {}),
        ...(message.headers && Object.keys(message.headers).length > 0
          ? { headers: message.headers }
          : {}),
        to: recipients.length === 1 ? recipients[0] : recipients,
        ...(message.replyTo ? { replyTo: message.replyTo } : {}),
        subject: message.subject,
        html: message.html,
        ...(message.text ? { text: message.text } : {}),
      },
      idempotencyKey: message.idempotencyKey,
    });

    if (!res.ok) {
      if (isConfigRefusal(res)) {
        throw new EmailProviderConfigError(res.error ?? "Faga refused the API key.");
      }
      throw new EmailSendError(res.error ?? "Faga refused the message.", res.status, "faga");
    }

    return { id: res.data?.id ?? res.data?.sendId ?? null, provider: "faga" };
  },

  async findContact(email: string): Promise<AudienceContact | null> {
    const contact = await fetchContact(email);
    return contact ? toAudienceContact(contact) : null;
  },

  async upsertContact(input: UpsertContactInput): Promise<UpsertContactResult> {
    const email = input.email.trim().toLowerCase();
    const listId = await resolveListId(input.audience);
    const existing = await fetchContact(email);

    if (existing) {
      const merged = { ...(existing.attributes ?? {}), ...input.attributes };
      const updated = await callWithRetry<{ contact: ApiContact }>(
        "contacts.update",
        `/email/contacts/${existing.id}`,
        { method: "PATCH", body: { name: existing.name ?? input.name, attributes: merged } },
      );
      if (!updated.ok) {
        throw new EmailSendError(
          `Could not update the contact: ${updated.error}`,
          updated.status,
          "faga",
        );
      }
      await addToList(listId, existing.id);
      return { outcome: "updated" };
    }

    const created = await callWithRetry<{ contact: ApiContact }>(
      "contacts.create",
      "/email/contacts",
      {
        method: "POST",
        body: {
          email,
          name: input.name,
          attributes: input.attributes,
          source: "enice_website",
        },
      },
    );
    if (!created.ok || !created.data?.contact?.id) {
      if (isConfigRefusal(created)) {
        throw new EmailProviderConfigError(created.error ?? "Faga refused the API key.");
      }
      throw new EmailSendError(
        `Could not create the contact: ${created.error}`,
        created.status,
        "faga",
      );
    }
    await addToList(listId, created.data.contact.id);
    return { outcome: "created" };
  },

  async updateContactAttributes(
    email: string,
    attributes: Record<string, string>,
  ): Promise<boolean> {
    const existing = await fetchContact(email);
    if (!existing) return false;
    const merged = { ...(existing.attributes ?? {}), ...attributes };
    const res = await callWithRetry<{ contact: ApiContact }>(
      "contacts.update(attributes)",
      `/email/contacts/${existing.id}`,
      { method: "PATCH", body: { attributes: merged } },
    );
    if (!res.ok) {
      throw new EmailSendError(`Could not update the contact: ${res.error}`, res.status, "faga");
    }
    return true;
  },

  async listAudienceContacts(audience: AudienceRef, limit: number): Promise<ListContactsResult> {
    const listId = await resolveListId(audience);
    const capped = Math.min(Math.max(limit, 1), 100);

    const res = await callWithRetry<{ contacts: ApiContact[]; nextAfterId: string | null }>(
      "contacts.list",
      `/email/contacts?limit=${capped}&listId=${listId}`,
    );
    if (!res.ok) {
      if (isConfigRefusal(res))
        throw new EmailProviderConfigError(res.error ?? "Faga refused the API key.");
      throw new EmailSendError(`Could not list the audience: ${res.error}`, res.status, "faga");
    }

    const contacts = (res.data?.contacts ?? []).map(toAudienceContact);
    return { contacts, hasMore: Boolean(res.data?.nextAfterId) };
  },
};

async function addToList(listId: number, contactId: number | string): Promise<void> {
  const res = await callWithRetry<unknown>("lists.addMembers", `/email/lists/${listId}/members`, {
    method: "POST",
    body: { contactIds: [Number(contactId)] },
  });
  if (!res.ok && !/exist|already|duplicate/i.test(res.error ?? "")) {
    throw new EmailSendError(
      `Could not add the contact to the audience: ${res.error}`,
      res.status,
      "faga",
    );
  }
}

export function __resetFagaCaches(): void {
  listIdCache.clear();
}
