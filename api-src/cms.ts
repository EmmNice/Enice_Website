import type { ContentKind } from "../src/lib/cms/types";
import { CONTENT_KINDS, CONTENT_STATUSES } from "../src/lib/cms/types";
import { ROLE_PERMISSIONS, type Permission } from "../src/lib/cms/permissions";
import { errorRef, type ApiRequest, type ApiResponse } from "./lib/http";
import {
  DatabaseNotConfiguredError,
  ensureMigrated,
  isDatabaseConfigured,
  isInvalidInputSyntax,
  pruneExpired,
} from "./lib/db";
import {
  AuthError,
  CSRF_COOKIE,
  authenticateWithPassword,
  clearAuthCookies,
  completeMfa,
  ensureBootstrapOwner,
  listSessions,
  parseCookies,
  requireCsrf,
  requireFullSession,
  requirePermission,
  requireSameOrigin,
  resolveSession,
  revokeAllSessions,
  revokeSession,
  setAuthCookies,
  SESSION_COOKIE,
  type AdminIdentity,
} from "./lib/auth";
import {
  SecretNotConfiguredError,
  decryptSecret,
  encryptSecret,
  generateRecoveryCodes,
  generateTotpSecret,
  isSecretConfigured,
  issueCsrfToken,
  totpUri,
  verifyTotp,
} from "./lib/crypto";
import { recordActivity } from "./lib/audit";
import {
  HttpError,
  Router,
  badRequest,
  buildContext,
  enumValue,
  intParam,
  notFound,
  resolveRequestPath,
} from "./lib/router";
import {
  createContent,
  deleteContent,
  duplicateContent,
  getContent,
  isSlugAvailable,
  listContent,
  listRevisions,
  listTaxonomies,
  revertToRevision,
  transitionContent,
  updateContent,
  uniqueSlug,
} from "./lib/repo/content";
import { seedWebsiteDefaults } from "./lib/repo/website";
import {
  applyCopyFixes,
  applyPrideTradeCopy,
  applyHomeCopy,
  applyPortfolioCopy,
  applyPulsePayCopy,
  applyApprovedPulsePayCopy,
  normalizeSectionFields,
} from "./lib/repo/copy-fixes";
import {
  changeOwnPassword,
  twoFactorStatus,
  updateOwnProfile,
  verifyOwnPassword,
} from "./lib/repo/admins";
import { dashboardSnapshot, globalSearch } from "./lib/repo/insights";
import {
  createKnowledge,
  deleteKnowledge,
  getKnowledge,
  knowledgeStats,
  listKnowledge,
  updateKnowledge,
} from "./lib/repo/knowledge";
import { db } from "./lib/db";
import {
  acceptInvite,
  deleteAdmin,
  inviteAdmin,
  listAdmins,
  reissueInvite,
  updateAdmin,
} from "./lib/repo/admins";
import {
  deleteWaitlistEntry,
  exportWaitlist,
  listWaitlist,
  markNotified,
  notifiableRecipients,
  updateWaitlistEntry,
  waitlistStats,
} from "./lib/repo/waitlist";
import { waitlistCsv } from "./lib/waitlist-csv";

const PUBLIC_ROUTES = new Set([
  "POST /auth/login",
  "POST /auth/mfa",
  "POST /auth/logout",
  "GET /auth/session",
  "POST /invite/accept",
]);

const ROUTE_PERMISSIONS: Record<string, Permission> = {
  "GET /content": "content.read",
  "POST /content": "content.write",
  "GET /content/:id": "content.read",
  "PATCH /content/:id": "content.write",
  "DELETE /content/:id": "content.delete",
  "POST /content/:id/transition": "content.publish",
  "POST /content/:id/duplicate": "content.write",
  "GET /content/:id/revisions": "content.read",
  "POST /content/:id/revert": "content.write",
  "GET /taxonomies": "content.read",

  "GET /search": "content.read",

  "GET /knowledge": "ai.knowledge.read",
  "POST /knowledge": "ai.knowledge.write",
  "GET /knowledge/:id": "ai.knowledge.read",
  "PATCH /knowledge/:id": "ai.knowledge.write",
  "DELETE /knowledge/:id": "ai.knowledge.write",

  "GET /waitlist": "waitlist.read",
  "GET /waitlist/stats": "waitlist.read",
  "GET /waitlist/export": "waitlist.export",
  "GET /waitlist/notify": "waitlist.write",
  "POST /waitlist/notify": "waitlist.write",
  "PATCH /waitlist/:id": "waitlist.write",
  "DELETE /waitlist/:id": "waitlist.write",
};

const router = new Router<AdminIdentity>();

router.add("POST /auth/login", async ({ req, res, body }) => {
  await ensureBootstrapOwner();

  const result = await authenticateWithPassword(req, body.email, body.password);

  if (!result.ok) {
    const failure = result.failure;

    if (failure.kind === "mfa_required") {
      setAuthCookies(res, failure.sessionToken, failure.csrfToken);
      return { mfaRequired: true, csrfToken: failure.csrfToken };
    }

    await recordActivity(
      req,
      { email: typeof body.email === "string" ? body.email.slice(0, 200) : undefined },
      failure.kind === "account_locked" ? "login.locked" : "login.failed",
      { outcome: "failure", metadata: { reason: failure.kind } },
    );

    if (failure.kind === "rate_limited" || failure.kind === "account_locked") {
      throw new HttpError(
        429,
        `Too many attempts. Try again in ${Math.ceil(failure.retryAfterSeconds / 60)} minute(s).`,
        failure.kind,
      );
    }
    if (failure.kind === "invite_pending") {
      throw new HttpError(
        403,
        "This account has not been set up yet. Use the invitation link you were sent.",
        failure.kind,
      );
    }
    if (failure.kind === "suspended") {
      throw new HttpError(403, "This account has been suspended.", failure.kind);
    }
    throw new HttpError(401, "Those credentials are not correct.", "invalid_credentials");
  }

  setAuthCookies(res, result.sessionToken, result.csrfToken);
  await recordActivity(req, result.identity, "login.success");

  const session = await resolveSession(req);
  return {
    identity: publicIdentity(session?.identity ?? result.identity),
    csrfToken: result.csrfToken,
  };
});

router.add("POST /auth/mfa", async ({ req, res, body }) => {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) throw new HttpError(401, "Start again from the sign-in screen.", "unauthenticated");

  const result = await completeMfa(req, token, body.code);
  if (!result.ok) {
    const failure = result.failure;
    if (failure.kind === "rate_limited") {
      throw new HttpError(
        429,
        `Too many attempts. Try again in ${Math.ceil(failure.retryAfterSeconds / 60)} minute(s).`,
        failure.kind,
      );
    }
    await recordActivity(req, null, "login.failed", {
      outcome: "failure",
      metadata: { stage: "mfa" },
    });
    throw new HttpError(
      401,
      "That code is not valid. Check your authenticator and try again.",
      "mfa_invalid",
    );
  }

  setAuthCookies(res, result.sessionToken, result.csrfToken);
  await recordActivity(req, result.identity, "login.success", { metadata: { mfa: true } });
  return { identity: publicIdentity(result.identity), csrfToken: result.csrfToken };
});

router.add("POST /auth/logout", async ({ req, res }) => {
  const session = await resolveSession(req);
  if (session) {
    await revokeSession(session.identity.sessionId);
    await recordActivity(req, session.identity, "logout");
  }
  clearAuthCookies(res);
  return { signedOut: true };
});

router.add("GET /auth/session", async ({ req, res }) => {
  const session = await resolveSession(req);
  if (!session) {
    return {
      authenticated: false,
      config: configFlags(),
    };
  }

  if (!session.identity.mfaSatisfied) {
    return { authenticated: false, mfaRequired: true, config: configFlags() };
  }

  const csrfToken = parseCookies(req)[CSRF_COOKIE] || issueCsrfToken(session.identity.sessionId);
  setAuthCookies(res, parseCookies(req)[SESSION_COOKIE], csrfToken);

  return {
    authenticated: true,
    identity: publicIdentity(session.identity),
    permissions: ROLE_PERMISSIONS[session.identity.role],
    csrfToken,
    config: configFlags(),
  };
});

router.add("GET /account", async ({ identity }) => ({
  identity: publicIdentity(identity),
  permissions: ROLE_PERMISSIONS[identity.role],
  twoFactor: await twoFactorStatus(identity.id),
  sessions: await listSessions(identity.id),
}));

router.add("PATCH /account", async ({ req, body, identity }) => {
  const admin = await updateOwnProfile(identity, body);
  await recordActivity(req, identity, "admin.updated", {
    entityType: "admin",
    entityId: identity.id,
    entityLabel: admin.email,
    metadata: { self: true },
  });
  return { admin };
});

router.add("POST /account/password", async ({ req, body, identity }) => {
  await changeOwnPassword(identity, body.currentPassword, body.newPassword);
  await recordActivity(req, identity, "password.changed", {
    entityType: "admin",
    entityId: identity.id,
    entityLabel: identity.email,
  });
  return { changed: true, otherSessionsSignedOut: true };
});

router.add("POST /account/sessions/revoke-all", async ({ req, identity }) => {
  const revoked = await revokeAllSessions(identity.id, identity.sessionId);
  await recordActivity(req, identity, "logout.all", { metadata: { revoked } });
  return { revoked };
});

router.add("POST /account/2fa/start", async ({ identity }) => {
  if (!isSecretConfigured()) throw new SecretNotConfiguredError();

  const secret = generateTotpSecret();
  await db()`
    UPDATE admin_users SET totp_secret = ${encryptSecret(secret)}, updated_at = now()
    WHERE id = ${identity.id}
  `;

  return { secret, uri: totpUri(identity.email, secret) };
});

router.add("POST /account/2fa/confirm", async ({ req, body, identity }) => {
  const rows = await db()<{ totp_secret: string | null }[]>`
    SELECT totp_secret FROM admin_users WHERE id = ${identity.id}
  `;
  const secret = decryptSecret(rows[0]?.totp_secret ?? null);
  if (!secret) throw badRequest("Start the two-factor setup again.");

  if (!verifyTotp(secret, body.code)) {
    throw badRequest("That code is not valid. Check your authenticator app and try again.");
  }

  const { codes, hashes } = generateRecoveryCodes();
  await db()`
    UPDATE admin_users SET
      totp_enabled = true,
      totp_confirmed_at = now(),
      recovery_codes = ${db().json(hashes.map((hash) => ({ hash, usedAt: null })))},
      updated_at = now()
    WHERE id = ${identity.id}
  `;

  await recordActivity(req, identity, "twofactor.enabled", {
    entityType: "admin",
    entityId: identity.id,
    entityLabel: identity.email,
  });

  return { enabled: true, recoveryCodes: codes };
});

router.add("POST /account/2fa/disable", async ({ req, body, identity }) => {
  if (!(await verifyOwnPassword(identity.id, body.password))) {
    throw badRequest("Your password is not correct.");
  }

  await db()`
    UPDATE admin_users SET
      totp_enabled = false, totp_secret = NULL, totp_confirmed_at = NULL,
      recovery_codes = '[]'::jsonb, updated_at = now()
    WHERE id = ${identity.id}
  `;

  await recordActivity(req, identity, "twofactor.disabled", {
    entityType: "admin",
    entityId: identity.id,
    entityLabel: identity.email,
  });

  return { enabled: false };
});

router.add("POST /account/2fa/recovery-codes", async ({ body, identity }) => {
  if (!(await verifyOwnPassword(identity.id, body.password))) {
    throw badRequest("Your password is not correct.");
  }
  const status = await twoFactorStatus(identity.id);
  if (!status.enabled) throw badRequest("Turn on two-factor authentication first.");

  const { codes, hashes } = generateRecoveryCodes();
  await db()`
    UPDATE admin_users SET
      recovery_codes = ${db().json(hashes.map((hash) => ({ hash, usedAt: null })))},
      updated_at = now()
    WHERE id = ${identity.id}
  `;
  return { recoveryCodes: codes };
});

router.add("GET /dashboard", async () => {
  await seedWebsiteDefaults();
  await applyCopyFixes();
  await applyPulsePayCopy();
  await applyPrideTradeCopy();
  await applyPortfolioCopy();
  await applyHomeCopy();
  await normalizeSectionFields();
  await applyApprovedPulsePayCopy();
  return dashboardSnapshot();
});

router.add("GET /search", async ({ query }) => ({
  results: await globalSearch(query.get("q") ?? "", intParam(query, "limit", 30, 60) || 30),
}));

router.add("GET /taxonomies", async ({ query }) => {
  const kind = query.get("kind");
  return listTaxonomies(
    kind && (CONTENT_KINDS as readonly string[]).includes(kind) ? (kind as ContentKind) : undefined,
  );
});

function kindFrom(value: unknown, required: boolean): ContentKind | undefined {
  if (typeof value !== "string" || !value) {
    if (required) throw badRequest(`A content kind is required (${CONTENT_KINDS.join(", ")}).`);
    return undefined;
  }
  return enumValue(value, CONTENT_KINDS, "Content kind");
}

router.add("GET /content", async ({ query }) => {
  const statusParam = query.get("status");
  const result = await listContent({
    kind: kindFrom(query.get("kind"), false),
    status: statusParam ? enumValue(statusParam, CONTENT_STATUSES, "Status") : undefined,
    category: query.get("category") ?? undefined,
    tag: query.get("tag") ?? undefined,
    search: query.get("search") ?? undefined,
    featured: query.get("featured") === "true" ? true : undefined,
    limit: intParam(query, "limit", 50, 200) || 50,
    offset: intParam(query, "offset", 0, 100_000),
    sort: (query.get("sort") as "recent" | "published" | "title" | null) ?? "recent",
  });
  return result;
});

router.add("GET /content/slug-available", async ({ query }) => {
  const kind = kindFrom(query.get("kind"), true) as ContentKind;
  const slug = query.get("slug") ?? "";
  if (!slug) throw badRequest("A slug is required.");
  return {
    available: await isSlugAvailable(kind, slug, query.get("excludeId") ?? undefined),
    suggestion: await uniqueSlug(kind, slug, query.get("excludeId") ?? undefined),
  };
});

router.add("POST /content", async ({ req, body, identity }) => {
  const kind = kindFrom(body.kind, true) as ContentKind;
  const item = await createContent(kind, body, identity);
  await recordActivity(req, identity, "content.created", {
    entityType: kind,
    entityId: item.id,
    entityLabel: item.title,
  });
  return { item };
});

router.add("GET /content/:id", async ({ params }) => {
  const item = await getContent(params.id);
  if (!item) throw notFound("That content");
  return { item, revisions: await listRevisions(item.id) };
});

router.add("PATCH /content/:id", async ({ req, params, body, identity }) => {
  const expected = typeof body.revision === "number" ? body.revision : undefined;
  const item = await updateContent(params.id, body, identity, expected);
  await recordActivity(req, identity, "content.updated", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { revision: item.revision },
  });
  return { item };
});

router.add("DELETE /content/:id", async ({ req, params, identity }) => {
  const item = await deleteContent(params.id);
  await recordActivity(req, identity, "content.deleted", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
  });
  return { deleted: true, id: item.id };
});

router.add("POST /content/:id/transition", async ({ req, params, body, identity }) => {
  const status = enumValue(body.status, CONTENT_STATUSES, "Status");
  const item = await transitionContent(
    params.id,
    status,
    typeof body.scheduledFor === "string" ? body.scheduledFor : null,
    identity,
  );

  const action =
    status === "published"
      ? "content.published"
      : status === "scheduled"
        ? "content.scheduled"
        : status === "archived"
          ? "content.archived"
          : "content.unpublished";

  await recordActivity(req, identity, action, {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { status, scheduledFor: item.scheduledFor },
  });

  return { item };
});

router.add("POST /content/:id/duplicate", async ({ req, params, identity }) => {
  const item = await duplicateContent(params.id, identity);
  await recordActivity(req, identity, "content.duplicated", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { sourceId: params.id },
  });
  return { item };
});

router.add("GET /content/:id/revisions", async ({ params }) => ({
  revisions: await listRevisions(params.id),
}));

router.add("POST /content/:id/revert", async ({ req, params, body, identity }) => {
  const revision = Number(body.revision);
  if (!Number.isFinite(revision)) throw badRequest("Choose a revision to restore.");

  const item = await revertToRevision(params.id, revision, identity);
  await recordActivity(req, identity, "content.restored", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { revertedTo: revision },
  });
  return { item };
});

function requireTeamManager(identity: AdminIdentity): void {
  if (identity.role !== "owner" && identity.role !== "administrator") {
    throw new HttpError(403, "Only an Owner or Administrator can manage the team.", "forbidden");
  }
}

router.add("GET /administrators", async ({ identity }) => {
  requireTeamManager(identity);
  return { admins: await listAdmins() };
});

router.add("POST /administrators", async ({ req, body, identity }) => {
  requireTeamManager(identity);
  const result = await inviteAdmin(body, identity);
  await recordActivity(req, identity, "admin.invited", {
    entityType: "admin",
    entityId: result.admin.id,
    entityLabel: result.admin.email,
    metadata: { role: result.admin.role },
  });

  let emailed = false;
  try {
    const { emailProvider } = await import("../src/lib/email/index.server");
    const { groupSender } = await import("../src/lib/email/senders");
    const { AUTO_GENERATED_HEADERS } = await import("../src/lib/email/types");
    const link = `https://enicehq.com/office-dc5zk6/invite?token=${encodeURIComponent(result.inviteToken)}`;
    await emailProvider().send({
      from: groupSender(),
      to: result.admin.email,
      subject: "You have been invited to the ENICE Website Manager",
      html: `<p style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;color:#111827;">You have been invited to the ENICE Website Manager as ${result.admin.role}.</p>
             <p style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;"><a href="${link}">Set your password and sign in</a></p>
             <p style="font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#6b7280;">This link expires on ${new Date(result.expiresAt).toUTCString()} and can be used once.</p>`,
      headers: AUTO_GENERATED_HEADERS,
    });
    emailed = true;
  } catch (error) {
    console.error("[cms] invite email failed:", error);
  }

  return {
    admin: result.admin,
    inviteToken: result.inviteToken,
    expiresAt: result.expiresAt,
    emailed,
  };
});

router.add("POST /administrators/:id/reissue", async ({ req, params, identity }) => {
  requireTeamManager(identity);
  const result = await reissueInvite(params.id, identity);
  await recordActivity(req, identity, "admin.invited", {
    entityType: "admin",
    entityId: result.admin.id,
    entityLabel: result.admin.email,
    metadata: { reissued: true },
  });
  return { admin: result.admin, inviteToken: result.inviteToken, expiresAt: result.expiresAt };
});

router.add("PATCH /administrators/:id", async ({ req, params, body, identity }) => {
  requireTeamManager(identity);
  const admin = await updateAdmin(params.id, body, identity);
  await recordActivity(req, identity, "admin.updated", {
    entityType: "admin",
    entityId: admin.id,
    entityLabel: admin.email,
    metadata: { fields: Object.keys(body) },
  });
  return { admin };
});

router.add("DELETE /administrators/:id", async ({ req, params, identity }) => {
  requireTeamManager(identity);
  const admin = await deleteAdmin(params.id, identity);
  await recordActivity(req, identity, "admin.removed", {
    entityType: "admin",
    entityId: admin.id,
    entityLabel: admin.email,
  });
  return { deleted: true, id: admin.id };
});

router.add("POST /invite/accept", async ({ body }) => {
  const admin = await acceptInvite(body.token, body.password);
  return { accepted: true, email: admin.email };
});

router.add("POST /email/test", async ({ body, identity }) => {
  if (identity.role !== "owner") {
    throw new HttpError(403, "Only the Owner can run the email test.", "forbidden");
  }
  const { emailProvider, configuredProviderName } = await import("../src/lib/email/index.server");
  const { groupSender } = await import("../src/lib/email/senders");
  const { AUTO_REPLY_HEADERS } = await import("../src/lib/email/types");

  const to = typeof body.to === "string" && body.to.trim() ? body.to.trim() : identity.email;

  try {
    const result = await emailProvider().send({
      from: groupSender(),
      to,
      subject: "You are on the PulsePay waitlist",
      html: `<div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;color:#111827;">
               <p>You are on the PulsePay waitlist, Emmy.</p>
               <p>This is a test of the confirmation message from the ENICE website.</p>
             </div>`,
      text: "You are on the PulsePay waitlist, Emmy.\n\nThis is a test of the confirmation message from the ENICE website.\n\nENICE Group",
      headers: AUTO_REPLY_HEADERS,
    });
    return { ok: true, provider: configuredProviderName(), to, id: result?.id ?? null };
  } catch (error) {
    const err = error as { name?: string; message?: string; status?: number | null };
    return {
      ok: false,
      provider: configuredProviderName(),
      to,
      errorName: err?.name ?? "Error",
      error: err?.message ?? String(error),
      status: err?.status ?? null,
    };
  }
});

router.add("GET /email/domains", async ({ identity }) => {
  if (identity.role !== "owner") {
    throw new HttpError(403, "Only the Owner can inspect mail settings.", "forbidden");
  }
  const { listProviderDomains } = await import("../src/lib/email/provider-faga.server");
  const result = await listProviderDomains();
  return {
    ...result,
    sendingDomain: process.env.EMAIL_FROM_DOMAIN ?? null,
    provider: process.env.FAGA_API_KEY
      ? "faga"
      : process.env.PULSEASSIST_API_KEY
        ? "faga-legacy"
        : "none",
  };
});

function waitlistFilters(query: URLSearchParams) {
  return {
    search: query.get("search") ?? undefined,
    status: query.get("status") ?? undefined,
    segment: query.get("segment") ?? undefined,
    interest: query.get("interest") ?? undefined,
    consent: query.get("consent") ?? undefined,
  };
}

router.add("GET /waitlist", async ({ query }) => {
  const result = await listWaitlist({
    ...waitlistFilters(query),
    sort: query.get("sort") ?? undefined,
    limit: Number(query.get("limit") ?? 25),
    offset: Number(query.get("offset") ?? 0),
  });
  return result;
});

router.add("GET /waitlist/stats", async () => ({ stats: await waitlistStats() }));

router.add("GET /waitlist/export", async ({ req, res, query, identity }) => {
  const entries = await exportWaitlist(waitlistFilters(query));
  await recordActivity(req, identity, "waitlist.exported", {
    entityType: "waitlist",
    entityLabel: `${entries.length} registrations`,
    metadata: { count: entries.length, filters: waitlistFilters(query) },
  });
  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="pulsepay-waitlist-${stamp}.csv"`);
  res.status(200).end(waitlistCsv(entries));
});

router.add("GET /waitlist/notify", async () => {
  const recipients = await notifiableRecipients();
  return { count: recipients.length };
});

router.add("POST /waitlist/notify", async ({ req, body, identity }) => {
  const recipients = await notifiableRecipients();
  const expected = typeof body.expectedCount === "number" ? body.expectedCount : -1;
  if (expected !== recipients.length) {
    throw badRequest(
      `The list changed: ${recipients.length} people can be notified now, not ${expected}. Review and try again.`,
    );
  }
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 200) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 5000) : "";
  if (!subject || !message) throw badRequest("A subject and a message are required.");

  const CHUNK = 300;
  const slice = recipients.slice(0, CHUNK);

  const { sendLaunchNotification } = await import("./lib/waitlist-notify");
  const result = await sendLaunchNotification(slice, subject, message);
  await markNotified(result.sentIds);
  const remaining = recipients.length - result.sentIds.length - result.failed;
  await recordActivity(req, identity, "waitlist.notified", {
    entityType: "waitlist",
    entityLabel: `${result.sentIds.length} of ${slice.length} notified`,
    metadata: { sent: result.sentIds.length, failed: result.failed, remaining, subject },
  });
  return { sent: result.sentIds.length, failed: result.failed, remaining };
});

router.add("PATCH /waitlist/:id", async ({ req, params, body, identity }) => {
  const entry = await updateWaitlistEntry(params.id, body);
  await recordActivity(req, identity, "waitlist.updated", {
    entityType: "waitlist",
    entityId: entry.id,
    entityLabel: entry.name,
    metadata: { fields: Object.keys(body) },
  });
  return { entry };
});

router.add("DELETE /waitlist/:id", async ({ req, params, identity }) => {
  const entry = await deleteWaitlistEntry(params.id);
  await recordActivity(req, identity, "waitlist.deleted", {
    entityType: "waitlist",
    entityId: entry.id,
    entityLabel: entry.name,
  });
  return { deleted: true, id: entry.id };
});

router.add("GET /knowledge", async ({ query }) => {
  const statusParam = query.get("status");
  const result = await listKnowledge({
    search: query.get("search") ?? undefined,
    status: statusParam === "active" || statusParam === "disabled" ? statusParam : undefined,
    limit: intParam(query, "limit", 50, 200) || 50,
    offset: intParam(query, "offset", 0, 100_000),
  });
  return { ...result, stats: await knowledgeStats() };
});

router.add("POST /knowledge", async ({ req, body, identity }) => {
  const entry = await createKnowledge({ ...body, sourceKind: "note" }, identity);
  await recordActivity(req, identity, "knowledge.created", {
    entityType: "knowledge",
    entityId: entry.id,
    entityLabel: entry.title || "Untitled note",
    metadata: { sourceKind: "note", characters: entry.characters },
  });
  return { entry };
});

router.add("GET /knowledge/:id", async ({ params }) => {
  const entry = await getKnowledge(params.id);
  if (!entry) throw notFound("That knowledge entry");
  return { entry };
});

router.add("PATCH /knowledge/:id", async ({ req, params, body, identity }) => {
  const entry = await updateKnowledge(params.id, body, identity);
  await recordActivity(req, identity, "knowledge.updated", {
    entityType: "knowledge",
    entityId: entry.id,
    entityLabel: entry.title || "Untitled entry",
    metadata: { status: entry.status },
  });
  return { entry };
});

router.add("DELETE /knowledge/:id", async ({ req, params, identity }) => {
  const { entry } = await deleteKnowledge(params.id);
  await recordActivity(req, identity, "knowledge.deleted", {
    entityType: "knowledge",
    entityId: entry.id,
    entityLabel: entry.title || "Untitled entry",
  });
  return { deleted: true, id: entry.id };
});

function publicIdentity(identity: AdminIdentity) {
  return {
    id: identity.id,
    email: identity.email,
    name: identity.name,
    title: identity.title,
    avatarUrl: identity.avatarUrl,
    role: identity.role,
    twoFactorEnabled: identity.totpEnabled,
    mustChangePassword: identity.mustChangePassword,
    lastLoginAt: identity.lastLoginAt,
  };
}

function configFlags() {
  return {
    databaseConfigured: isDatabaseConfigured(),
    secretConfigured: isSecretConfigured(),
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const ref = errorRef("CMS");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");

  const { path, query } = resolveRequestPath(req, "/api/cms");
  const method = (req.method ?? "GET").toUpperCase();

  try {
    if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
    if (!isSecretConfigured()) throw new SecretNotConfiguredError();

    await ensureMigrated();

    const matched = router.match(method, path);
    if (matched === null) {
      throw new HttpError(404, `No such endpoint: ${method} ${path}`, "unknown_route");
    }
    if (matched === "method_mismatch") {
      throw new HttpError(405, `${method} is not allowed on ${path}`, "method_not_allowed");
    }

    const routeKey = `${method} ${routePatternFor(path, matched.params)}`;
    let identity = null as AdminIdentity | null;

    if (!PUBLIC_ROUTES.has(routeKey) && !PUBLIC_ROUTES.has(`${method} ${path}`)) {
      const session = await resolveSession(req);
      identity = requireFullSession(session);
      requireSameOrigin(req);
      requireCsrf(req, identity);

      const permission = ROUTE_PERMISSIONS[routeKey];
      if (permission) requirePermission(identity, permission);
    }

    const context = buildContext(req, res, path, query, matched.params, identity as AdminIdentity);
    const payload = await matched.handler(context);

    if (Math.random() < 0.02) await pruneExpired();

    if (!res.headersSent) res.status(200).json({ ok: true, ...(payload as object) });
  } catch (error) {
    respondWithError(res, error, ref);
  }
}

function routePatternFor(path: string, params: Record<string, string>): string {
  if (Object.keys(params).length === 0) return path;

  const byValue = new Map(Object.entries(params).map(([name, value]) => [value, `:${name}`]));
  return `/${path
    .split("/")
    .filter(Boolean)
    .map((segment) => byValue.get(segment) ?? segment)
    .join("/")}`;
}

function respondWithError(res: ApiResponse, error: unknown, ref: string): void {
  if (res.headersSent) return;

  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      ok: false,
      error: error.message,
      code: error.code,
      ...(error.details ? { details: error.details } : {}),
    });
    return;
  }

  if (error instanceof AuthError) {
    res.status(error.statusCode).json({ ok: false, error: error.message, code: error.code });
    return;
  }

  if (isInvalidInputSyntax(error)) {
    res.status(404).json({
      ok: false,
      error: "That item could not be found.",
      code: "not_found",
    });
    return;
  }

  if (error instanceof DatabaseNotConfiguredError || error instanceof SecretNotConfiguredError) {
    console.error(`[api/cms:${ref}] not configured:`, error.message);
    res.status(503).json({ ok: false, error: error.message, code: "not_configured" });
    return;
  }

  console.error(`[api/cms:${ref}]`, error);
  res.status(500).json({
    ok: false,
    error: `Something went wrong on our side. ${faultSummary(error)}`,
    code: "internal_error",
    fault: faultFields(error),
    ref,
  });
}

function faultFields(error: unknown): Record<string, string> {
  const e = (error ?? {}) as {
    name?: string;
    code?: string;
    constraint_name?: string;
    table_name?: string;
    column_name?: string;
    routine?: string;
    errno?: number;
    syscall?: string;
  };

  const fields: Record<string, string> = {};
  const set = (key: string, value: unknown): void => {
    if (typeof value === "string" && value !== "") fields[key] = value.slice(0, 80);
    else if (typeof value === "number") fields[key] = String(value);
  };

  set("name", e.name);
  set("code", e.code);
  set("constraint", e.constraint_name);
  set("table", e.table_name);
  set("column", e.column_name);
  set("routine", e.routine);
  set("syscall", e.syscall);

  return fields;
}

function faultSummary(error: unknown): string {
  const fields = faultFields(error);
  const parts = Object.entries(fields).map(([key, value]) => `${key}=${value}`);

  if (!fields.code && error instanceof Error && error.message) {
    parts.push(`message=${error.message.slice(0, 160)}`);
  }

  return parts.length === 0 ? "No detail was available." : `Fault: ${parts.join(" ")}.`;
}
