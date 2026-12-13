import type {
  ContentItem,
  ContentKind,
  ContentStatus,
  ContentSummary,
  DashboardSnapshot,
  KnowledgeEntry,
  KnowledgeStatus,
  SearchHit,
} from "./types";
import type { AdminRole, Permission } from "./permissions";
import type { WaitlistEntry, WaitlistStats } from "../waitlist";

const BASE = "/api/cms";
const CSRF_COOKIE = "enice_admin_csrf";
const CSRF_HEADER = "x-enice-csrf";

export class CmsError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "CmsError";
  }

  get isUnauthenticated(): boolean {
    return this.status === 401 && this.code !== "mfa_required";
  }

  get needsSecondFactor(): boolean {
    return this.code === "mfa_required";
  }

  get isPermissionDenied(): boolean {
    return this.status === 403 && this.code.startsWith("missing_permission");
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isNotConfigured(): boolean {
    return this.status === 503 || this.code === "not_configured";
  }
}

function csrfToken(): string {
  if (typeof document === "undefined") return "";
  for (const part of document.cookie.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() === CSRF_COOKIE) {
      return decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return "";
}

const TIMEOUT_MS = 30_000;

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options: { timeoutMs?: number } = {},
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? TIMEOUT_MS);

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (method !== "GET" && method !== "HEAD") {
    const token = csrfToken();
    if (token) headers[CSRF_HEADER] = token;
  }

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      credentials: "same-origin",
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timer);
    const aborted = error instanceof DOMException && error.name === "AbortError";
    throw new CmsError(
      0,
      aborted
        ? "That took too long and was cancelled. Check your connection and try again."
        : "Could not reach the server. Check your connection and try again.",
      aborted ? "timeout" : "network_error",
    );
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let payload: Record<string, unknown> = {};
  try {
    payload = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    throw new CmsError(
      response.status,
      "The server returned an unexpected response. Please try again.",
      "bad_response",
    );
  }

  if (!response.ok || payload.ok !== true) {
    throw new CmsError(
      response.status,
      typeof payload.error === "string" ? payload.error : "Something went wrong.",
      typeof payload.code === "string" ? payload.code : "error",
      payload.details,
    );
  }

  return payload as T;
}

const get = <T>(path: string) => request<T>("GET", path);
const post = <T>(path: string, body?: unknown) => request<T>("POST", path, body ?? {});
const patch = <T>(path: string, body: unknown) => request<T>("PATCH", path, body);
const remove = <T>(path: string) => request<T>("DELETE", path);

function query(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const encoded = search.toString();
  return encoded ? `?${encoded}` : "";
}

export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  title: string;
  avatarUrl: string | null;
  role: AdminRole;
  twoFactorEnabled: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
}

export interface ConfigFlags {
  databaseConfigured: boolean;
  secretConfigured: boolean;
}

export interface SessionState {
  authenticated: boolean;
  mfaRequired?: boolean;
  identity?: AdminProfile;
  permissions?: Permission[];
  csrfToken?: string;
  config: ConfigFlags;
}

export const auth = {
  session: () => get<SessionState>("/auth/session"),

  login: (email: string, password: string) =>
    post<{ mfaRequired?: boolean; identity?: AdminProfile; csrfToken?: string }>("/auth/login", {
      email,
      password,
    }),

  verifyCode: (code: string) =>
    post<{ identity: AdminProfile; csrfToken: string }>("/auth/mfa", { code }),

  logout: () => post<{ signedOut: boolean }>("/auth/logout"),

  acceptInvite: (token: string, password: string) =>
    post<{ accepted: boolean; email: string }>("/invite/accept", { token, password }),
};

export interface AdminSessionInfo {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string | null;
  lastSeenAt: string | null;
}

export interface TwoFactorStatus {
  enabled: boolean;
  confirmedAt: string | null;
  recoveryCodesRemaining: number;
}

export const account = {
  load: () =>
    get<{
      identity: AdminProfile;
      permissions: Permission[];
      twoFactor: TwoFactorStatus;
      sessions: AdminSessionInfo[];
    }>("/account"),

  updateProfile: (input: { name?: string; title?: string; avatarUrl?: string | null }) =>
    patch<{ admin: AdminProfile }>("/account", input),

  changePassword: (currentPassword: string, newPassword: string) =>
    post<{ changed: boolean; otherSessionsSignedOut: boolean }>("/account/password", {
      currentPassword,
      newPassword,
    }),

  revokeOtherSessions: () => post<{ revoked: number }>("/account/sessions/revoke-all"),

  startTwoFactor: () => post<{ secret: string; uri: string }>("/account/2fa/start"),

  confirmTwoFactor: (code: string) =>
    post<{ enabled: boolean; recoveryCodes: string[] }>("/account/2fa/confirm", { code }),

  disableTwoFactor: (password: string) =>
    post<{ enabled: boolean }>("/account/2fa/disable", { password }),

  regenerateRecoveryCodes: (password: string) =>
    post<{ recoveryCodes: string[] }>("/account/2fa/recovery-codes", { password }),
};

export const insights = {
  dashboard: () => get<DashboardSnapshot>("/dashboard"),

  search: (term: string, limit = 30) =>
    get<{ results: SearchHit[] }>(`/search${query({ q: term, limit })}`),
};

export interface ContentListParams {
  kind?: ContentKind;
  status?: ContentStatus;
  category?: string;
  tag?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
  sort?: "recent" | "published" | "title";
}

export interface RevisionSummary {
  id: string;
  revision: number;
  note: string;
  createdAt: string;
  createdByEmail: string | null;
  title: string;
}

export interface ContentDraftInput {
  kind?: ContentKind;
  title?: string;
  slug?: string;
  excerpt?: string;
  body?: unknown;
  coverImageUrl?: string | null;
  author?: { name: string; role?: string; avatarUrl?: string } | null;
  category?: string | null;
  tags?: string[];
  seo?: Record<string, unknown>;
  extras?: Record<string, unknown>;
  revision?: number;
}

export const content = {
  list: (params: ContentListParams = {}) =>
    get<{ items: ContentSummary[]; total: number }>(`/content${query({ ...params })}`),

  read: (id: string) => get<{ item: ContentItem; revisions: RevisionSummary[] }>(`/content/${id}`),

  create: (input: ContentDraftInput & { kind: ContentKind }) =>
    post<{ item: ContentItem }>("/content", input),

  update: (id: string, input: ContentDraftInput) =>
    patch<{ item: ContentItem }>(`/content/${id}`, input),

  remove: (id: string) => remove<{ deleted: boolean; id: string }>(`/content/${id}`),

  transition: (id: string, status: ContentStatus, scheduledFor?: string | null) =>
    post<{ item: ContentItem }>(`/content/${id}/transition`, { status, scheduledFor }),

  duplicate: (id: string) => post<{ item: ContentItem }>(`/content/${id}/duplicate`),

  revisions: (id: string) => get<{ revisions: RevisionSummary[] }>(`/content/${id}/revisions`),

  revert: (id: string, revision: number) =>
    post<{ item: ContentItem }>(`/content/${id}/revert`, { revision }),

  checkSlug: (kind: ContentKind, slug: string, excludeId?: string) =>
    get<{ available: boolean; suggestion: string }>(
      `/content/slug-available${query({ kind, slug, excludeId })}`,
    ),

  taxonomies: (kind?: ContentKind) =>
    get<{ categories: string[]; tags: string[] }>(`/taxonomies${query({ kind })}`),
};

export interface KnowledgeStats {
  total: number;
  active: number;
}

export const knowledge = {
  list: (
    params: { search?: string; status?: KnowledgeStatus; limit?: number; offset?: number } = {},
  ) =>
    get<{ entries: KnowledgeEntry[]; total: number; stats: KnowledgeStats }>(
      `/knowledge${query({ ...params })}`,
    ),

  read: (id: string) => get<{ entry: KnowledgeEntry }>(`/knowledge/${id}`),

  createNote: (input: { title: string; body: string; tags?: string[] }) =>
    post<{ entry: KnowledgeEntry }>("/knowledge", input),

  update: (
    id: string,
    input: { title?: string; body?: string; tags?: string[]; status?: KnowledgeStatus },
  ) => patch<{ entry: KnowledgeEntry }>(`/knowledge/${id}`, input),

  remove: (id: string) => remove<{ deleted: boolean; id: string }>(`/knowledge/${id}`),
};

export interface WaitlistQuery {
  search?: string;
  status?: string;
  segment?: string;
  interest?: string;
  consent?: string;
  sort?: string;
  limit?: number;
  offset?: number;
}

export const waitlist = {
  list: (params: WaitlistQuery = {}) =>
    get<{ entries: WaitlistEntry[]; total: number }>(`/waitlist${query({ ...params })}`),

  stats: () => get<{ stats: WaitlistStats }>("/waitlist/stats"),

  update: (
    id: string,
    input: {
      status?: string;
      segment?: string | null;
      notes?: string;
      consent?: boolean;
      markContacted?: boolean;
    },
  ) => patch<{ entry: WaitlistEntry }>(`/waitlist/${id}`, input),

  remove: (id: string) => remove<{ deleted: boolean; id: string }>(`/waitlist/${id}`),

  exportUrl: (params: WaitlistQuery = {}) =>
    `${BASE}/waitlist/export${query({ ...params, limit: undefined, offset: undefined })}`,

  notifyPreview: () => get<{ count: number }>("/waitlist/notify"),

  notify: (input: { subject: string; message: string; expectedCount: number }) =>
    post<{ sent: number; failed: number; remaining: number }>("/waitlist/notify", input),
};

export interface AdminSummary {
  id: string;
  email: string;
  name: string;
  title: string;
  avatarUrl: string | null;
  role: AdminRole;
  status: "active" | "invited" | "suspended";
  twoFactorEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  invitePending: boolean;
}

export interface InviteResponse {
  admin: AdminSummary;
  inviteToken?: string;
  expiresAt?: string;
  emailed?: boolean;
}

export const administrators = {
  list: () => get<{ admins: AdminSummary[] }>("/administrators"),

  invite: (input: { email: string; name?: string; title?: string; role: AdminRole }) =>
    post<InviteResponse>("/administrators", input),

  reissue: (id: string) => post<InviteResponse>(`/administrators/${id}/reissue`, {}),

  update: (
    id: string,
    input: { name?: string; title?: string; role?: AdminRole; status?: string },
  ) => patch<{ admin: AdminSummary }>(`/administrators/${id}`, input),

  remove: (id: string) => remove<{ deleted: boolean; id: string }>(`/administrators/${id}`),

  accept: (token: string, password: string) =>
    post<{ accepted: boolean; email: string }>("/invite/accept", { token, password }),
};
