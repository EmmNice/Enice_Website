import{createRequire as __nodeCreateRequire}from'node:module';const require=__nodeCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// api-src/lib/http.ts
function clientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const fromHeader = typeof first === "string" ? first.split(",")[0]?.trim() : void 0;
  return fromHeader || req.socket?.remoteAddress || "unknown";
}
function header(req, name) {
  const value = req.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
}
function parseJsonBody(body) {
  if (typeof body === "string") {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  if (body && typeof body === "object") return body;
  return {};
}
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function errorRef(prefix) {
  return `${prefix}${Date.now().toString(36).toUpperCase()}`;
}
var init_http = __esm({
  "api-src/lib/http.ts"() {
    "use strict";
  }
});

// src/lib/email/types.ts
var types_exports = {};
__export(types_exports, {
  AUTO_GENERATED_HEADERS: () => AUTO_GENERATED_HEADERS,
  AUTO_REPLY_HEADERS: () => AUTO_REPLY_HEADERS,
  EmailProviderConfigError: () => EmailProviderConfigError,
  EmailSendError: () => EmailSendError,
  formatAddress: () => formatAddress,
  isTransientStatus: () => isTransientStatus,
  joinName: () => joinName,
  sleep: () => sleep,
  splitName: () => splitName,
  toRecipientArray: () => toRecipientArray,
  withRetry: () => withRetry
});
function displayName(raw) {
  const clean = raw.replace(/[\u0000-\u001F\u007F-\u009F]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_DISPLAY_NAME).trim();
  if (!clean) return "";
  return /^[A-Za-z0-9 !#$%&'*+\-/=?^_`{|}~.]+$/.test(clean) ? clean : `"${clean.replace(/([\\"])/g, "\\$1")}"`;
}
function formatAddress(sender) {
  const address = `${sender.localPart}@${sender.domain}`;
  const name = sender.name ? displayName(sender.name) : "";
  return name ? `${name} <${address}>` : address;
}
function isTransientStatus(status) {
  if (status === null) return false;
  return status === 429 || status >= 500;
}
async function withRetry(label, call2, shouldRetry, attempts = 3) {
  let last;
  for (let i = 0; i < attempts; i++) {
    last = await call2();
    if (!shouldRetry(last)) return last;
    if (i < attempts - 1) {
      const backoff2 = 400 * 2 ** i;
      console.warn(`[email] ${label} hit a transient error; retrying in ${backoff2}ms`);
      await sleep(backoff2);
    }
  }
  return last;
}
function splitName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.length > 1 ? parts.slice(1).join(" ") : null
  };
}
function joinName(firstName, lastName) {
  return [firstName, lastName].filter(Boolean).join(" ").trim();
}
function toRecipientArray(to) {
  return Array.isArray(to) ? to : [to];
}
var MAX_DISPLAY_NAME, AUTO_REPLY_HEADERS, AUTO_GENERATED_HEADERS, EmailProviderConfigError, EmailSendError, sleep;
var init_types = __esm({
  "src/lib/email/types.ts"() {
    "use strict";
    MAX_DISPLAY_NAME = 120;
    AUTO_REPLY_HEADERS = {
      "Auto-Submitted": "auto-replied",
      "X-Auto-Response-Suppress": "All"
    };
    AUTO_GENERATED_HEADERS = {
      "Auto-Submitted": "auto-generated",
      "X-Auto-Response-Suppress": "All"
    };
    EmailProviderConfigError = class extends Error {
      constructor(message) {
        super(message);
        this.name = "EmailProviderConfigError";
      }
    };
    EmailSendError = class extends Error {
      constructor(message, status = null, provider = null) {
        super(message);
        this.status = status;
        this.provider = provider;
        this.name = "EmailSendError";
      }
      status;
      provider;
    };
    sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  }
});

// src/lib/email/provider-faga.server.ts
var provider_faga_server_exports = {};
__export(provider_faga_server_exports, {
  __resetFagaCaches: () => __resetFagaCaches,
  fagaProvider: () => fagaProvider,
  listProviderDomains: () => listProviderDomains
});
function config() {
  const apiKey = process.env.FAGA_API_KEY || process.env.PULSEASSIST_API_KEY;
  if (!apiKey) {
    throw new EmailProviderConfigError(
      "FAGA_API_KEY is not configured (PULSEASSIST_API_KEY is accepted as a legacy fallback)."
    );
  }
  const fromDomain = process.env.EMAIL_FROM_DOMAIN;
  if (!fromDomain) {
    throw new EmailProviderConfigError(
      "EMAIL_FROM_DOMAIN is not configured. It must be a domain verified in Faga."
    );
  }
  const baseUrl = (process.env.FAGA_API_URL || process.env.PULSEASSIST_API_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  return { apiKey, baseUrl, fromDomain };
}
async function call(path, init = {}) {
  const { apiKey, baseUrl } = config();
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json"
  };
  if (init.body) headers["Content-Type"] = "application/json";
  if (init.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;
  let res;
  try {
    res = await fetch(`${baseUrl}/v1${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body ? JSON.stringify(init.body) : void 0
    });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: `Could not reach Faga at ${baseUrl}: ${String(err)}`,
      code: null
    };
  }
  const text = await res.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }
  if (!res.ok) {
    const p = parsed ?? {};
    const detail = typeof p.detail === "string" && p.detail || typeof p.title === "string" && p.title || typeof p.error === "string" && p.error || `Faga returned ${res.status}`;
    const code = typeof p.code === "string" ? p.code : null;
    return { ok: false, status: res.status, data: null, error: detail, code };
  }
  return { ok: true, status: res.status, data: parsed ?? null, error: null, code: null };
}
async function callWithRetry(label, path, init = {}, attempts = 3) {
  let last = {
    ok: false,
    status: 0,
    data: null,
    error: "not attempted",
    code: null
  };
  for (let i = 0; i < attempts; i++) {
    last = await call(path, init);
    if (last.ok) return last;
    const retryable = last.status === 0 || isTransientStatus(last.status);
    if (!retryable) return last;
    if (i < attempts - 1) {
      const backoff2 = 400 * 2 ** i;
      console.warn(`[faga] ${label} failed (${last.status}); retrying in ${backoff2}ms`);
      await sleep(backoff2);
    }
  }
  return last;
}
function isConfigRefusal(res) {
  if (res.status === 401) return true;
  if (res.status !== 403) return false;
  const code = res.code ?? "";
  return /CAPABILITY|ENTITLEMENT|PLAN|SUBSCRIPTION|SCOPE/i.test(code);
}
async function resolveListId(audience) {
  const pinEnvVars = [audience.idEnvVars?.faga, audience.idEnvVars?.pulseassist].filter(
    (name) => Boolean(name)
  );
  const pinned = pinEnvVars.map((name) => process.env[name]).find(Boolean);
  if (pinned && /^\d+$/.test(pinned.trim())) return Number(pinned.trim());
  const cached = listIdCache.get(audience.name);
  if (cached) return cached;
  const existing = await callWithRetry("lists.list", "/email/lists");
  if (!existing.ok) {
    if (isConfigRefusal(existing))
      throw new EmailProviderConfigError(existing.error ?? "Faga refused the API key.");
    throw new EmailSendError(
      `Could not list audiences: ${existing.error}`,
      existing.status,
      "faga"
    );
  }
  const found = (existing.data?.lists ?? []).find((l) => l.name === audience.name);
  if (found) {
    listIdCache.set(audience.name, found.id);
    return found.id;
  }
  const created = await callWithRetry("lists.create", "/email/lists", {
    method: "POST",
    body: { name: audience.name, description: "Created automatically by the ENICE website." }
  });
  if (!created.ok || !created.data?.list?.id) {
    const reread = await callWithRetry("lists.list(retry)", "/email/lists");
    const raced = (reread.data?.lists ?? []).find((l) => l.name === audience.name);
    if (raced) {
      listIdCache.set(audience.name, raced.id);
      return raced.id;
    }
    throw new EmailSendError(
      `Could not create the "${audience.name}" audience: ${created.error}`,
      created.status,
      "faga"
    );
  }
  listIdCache.set(audience.name, created.data.list.id);
  return created.data.list.id;
}
function toAudienceContact(c) {
  return {
    id: String(c.id),
    email: c.email,
    name: c.name ?? c.email,
    attributes: c.attributes ?? {},
    createdAt: c.createdAt
  };
}
async function fetchContact(email) {
  const target = email.trim().toLowerCase();
  if (!target) return null;
  const res = await callWithRetry(
    "contacts.search",
    `/email/contacts?limit=25&search=${encodeURIComponent(target)}`
  );
  if (!res.ok) {
    if (isConfigRefusal(res))
      throw new EmailProviderConfigError(res.error ?? "Faga refused the API key.");
    throw new EmailSendError(`Could not look up the contact: ${res.error}`, res.status, "faga");
  }
  return (res.data?.contacts ?? []).find((c) => c.email.trim().toLowerCase() === target) ?? null;
}
async function listProviderDomains() {
  const res = await call("/domains");
  if (!res.ok) return { domains: [], error: res.error ?? `HTTP ${res.status}` };
  const raw = res.data?.domains ?? (Array.isArray(res.data) ? res.data : []);
  return {
    domains: raw.map((d) => ({
      domain: String(d.domain ?? d.name ?? ""),
      verified: Boolean(d.verified ?? d.isVerified ?? d.status === "verified"),
      records: d.records ?? null
    }))
  };
}
async function addToList(listId, contactId) {
  const res = await callWithRetry("lists.addMembers", `/email/lists/${listId}/members`, {
    method: "POST",
    body: { contactIds: [Number(contactId)] }
  });
  if (!res.ok && !/exist|already|duplicate/i.test(res.error ?? "")) {
    throw new EmailSendError(
      `Could not add the contact to the audience: ${res.error}`,
      res.status,
      "faga"
    );
  }
}
function __resetFagaCaches() {
  listIdCache.clear();
}
var DEFAULT_BASE_URL, listIdCache, fagaProvider;
var init_provider_faga_server = __esm({
  "src/lib/email/provider-faga.server.ts"() {
    "use strict";
    init_types();
    DEFAULT_BASE_URL = "https://getpulseassist.com";
    listIdCache = /* @__PURE__ */ new Map();
    fagaProvider = {
      name: "faga",
      async send(message) {
        const { fromDomain } = config();
        if (message.from.domain.toLowerCase() !== fromDomain.toLowerCase()) {
          throw new EmailProviderConfigError(
            `Refusing to send as "${message.from.localPart}@${message.from.domain}": Faga sends from the account's verified domain, which is configured as "${fromDomain}". Verify the domain in Faga and set EMAIL_FROM_DOMAIN to match.`
          );
        }
        const recipients = toRecipientArray(message.to);
        const res = await callWithRetry("email.send", "/emails", {
          method: "POST",
          body: {
            // A local part only, see the note above.
            from: message.from.localPart,
            /*
             * The display name, sent separately because `from` cannot carry it.
             *
             * Without this the API composes a bare `noreply@enicehq.com` and every message the site
             * sends arrives showing a raw address, which the recipient's inbox lists as though it were
             * machine-generated. ENICE's own team read contact-form enquiries that way: an automated
             * notice rather than a person writing in. Faga sanitises the value server-side, so a
             * visitor's typed name cannot forge a header through it.
             */
            ...message.from.name ? { fromName: message.from.name } : {},
            ...message.headers && Object.keys(message.headers).length > 0 ? { headers: message.headers } : {},
            to: recipients.length === 1 ? recipients[0] : recipients,
            ...message.replyTo ? { replyTo: message.replyTo } : {},
            subject: message.subject,
            html: message.html,
            ...message.text ? { text: message.text } : {}
          },
          idempotencyKey: message.idempotencyKey
        });
        if (!res.ok) {
          if (isConfigRefusal(res)) {
            throw new EmailProviderConfigError(res.error ?? "Faga refused the API key.");
          }
          throw new EmailSendError(res.error ?? "Faga refused the message.", res.status, "faga");
        }
        return { id: res.data?.id ?? res.data?.sendId ?? null, provider: "faga" };
      },
      async findContact(email) {
        const contact = await fetchContact(email);
        return contact ? toAudienceContact(contact) : null;
      },
      async upsertContact(input) {
        const email = input.email.trim().toLowerCase();
        const listId = await resolveListId(input.audience);
        const existing = await fetchContact(email);
        if (existing) {
          const merged = { ...existing.attributes ?? {}, ...input.attributes };
          const updated = await callWithRetry(
            "contacts.update",
            `/email/contacts/${existing.id}`,
            { method: "PATCH", body: { name: existing.name ?? input.name, attributes: merged } }
          );
          if (!updated.ok) {
            throw new EmailSendError(
              `Could not update the contact: ${updated.error}`,
              updated.status,
              "faga"
            );
          }
          await addToList(listId, existing.id);
          return { outcome: "updated" };
        }
        const created = await callWithRetry(
          "contacts.create",
          "/email/contacts",
          {
            method: "POST",
            body: {
              email,
              name: input.name,
              attributes: input.attributes,
              source: "enice_website"
            }
          }
        );
        if (!created.ok || !created.data?.contact?.id) {
          if (isConfigRefusal(created)) {
            throw new EmailProviderConfigError(created.error ?? "Faga refused the API key.");
          }
          throw new EmailSendError(
            `Could not create the contact: ${created.error}`,
            created.status,
            "faga"
          );
        }
        await addToList(listId, created.data.contact.id);
        return { outcome: "created" };
      },
      async updateContactAttributes(email, attributes) {
        const existing = await fetchContact(email);
        if (!existing) return false;
        const merged = { ...existing.attributes ?? {}, ...attributes };
        const res = await callWithRetry(
          "contacts.update(attributes)",
          `/email/contacts/${existing.id}`,
          { method: "PATCH", body: { attributes: merged } }
        );
        if (!res.ok) {
          throw new EmailSendError(`Could not update the contact: ${res.error}`, res.status, "faga");
        }
        return true;
      },
      async listAudienceContacts(audience, limit) {
        const listId = await resolveListId(audience);
        const capped = Math.min(Math.max(limit, 1), 100);
        const res = await callWithRetry(
          "contacts.list",
          `/email/contacts?limit=${capped}&listId=${listId}`
        );
        if (!res.ok) {
          if (isConfigRefusal(res))
            throw new EmailProviderConfigError(res.error ?? "Faga refused the API key.");
          throw new EmailSendError(`Could not list the audience: ${res.error}`, res.status, "faga");
        }
        const contacts = (res.data?.contacts ?? []).map(toAudienceContact);
        return { contacts, hasMore: Boolean(res.data?.nextAfterId) };
      }
    };
  }
});

// node_modules/postal-mime/src/decode-strings.js
function decodeBase64(base64) {
  let bufferLength = Math.ceil(base64.length / 4) * 3;
  const len = base64.length;
  let p = 0;
  if (base64.length % 4 === 3) {
    bufferLength--;
  } else if (base64.length % 4 === 2) {
    bufferLength -= 2;
  } else if (base64[base64.length - 1] === "=") {
    bufferLength--;
    if (base64[base64.length - 2] === "=") {
      bufferLength--;
    }
  }
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const bytes = new Uint8Array(arrayBuffer);
  for (let i = 0; i < len; i += 4) {
    let encoded1 = base64Lookup[base64.charCodeAt(i)];
    let encoded2 = base64Lookup[base64.charCodeAt(i + 1)];
    let encoded3 = base64Lookup[base64.charCodeAt(i + 2)];
    let encoded4 = base64Lookup[base64.charCodeAt(i + 3)];
    bytes[p++] = encoded1 << 2 | encoded2 >> 4;
    bytes[p++] = (encoded2 & 15) << 4 | encoded3 >> 2;
    bytes[p++] = (encoded3 & 3) << 6 | encoded4 & 63;
  }
  return arrayBuffer;
}
function getDecoder(charset) {
  charset = (charset || "utf8").trim().toLowerCase();
  charset = charsetAliases.get(charset) || charset;
  let decoder;
  try {
    decoder = new TextDecoder(charset);
  } catch (err) {
    decoder = new TextDecoder("windows-1252");
  }
  return decoder;
}
async function blobToArrayBuffer(blob) {
  if ("arrayBuffer" in blob) {
    return await blob.arrayBuffer();
  }
  const fr = new FileReader();
  return new Promise((resolve, reject) => {
    fr.onload = function(e) {
      resolve(e.target.result);
    };
    fr.onerror = function(e) {
      reject(fr.error);
    };
    fr.readAsArrayBuffer(blob);
  });
}
function getHex(c) {
  if (c >= 48 && c <= 57 || c >= 97 && c <= 102 || c >= 65 && c <= 70) {
    return String.fromCharCode(c);
  }
  return false;
}
function decodeWord(charset, encoding, str) {
  let splitPos = charset.indexOf("*");
  if (splitPos >= 0) {
    charset = charset.substr(0, splitPos);
  }
  encoding = encoding.toUpperCase();
  let byteStr;
  if (encoding === "Q") {
    str = str.replace(/=\s+([0-9a-fA-F])/g, "=$1").replace(/[_\s]/g, " ");
    let buf = textEncoder.encode(str);
    let encodedBytes = [];
    for (let i = 0, len = buf.length; i < len; i++) {
      let c = buf[i];
      if (i <= len - 2 && c === 61) {
        let c1 = getHex(buf[i + 1]);
        let c2 = getHex(buf[i + 2]);
        if (c1 && c2) {
          let c3 = parseInt(c1 + c2, 16);
          encodedBytes.push(c3);
          i += 2;
          continue;
        }
      }
      encodedBytes.push(c);
    }
    byteStr = new ArrayBuffer(encodedBytes.length);
    let dataView = new DataView(byteStr);
    for (let i = 0, len = encodedBytes.length; i < len; i++) {
      dataView.setUint8(i, encodedBytes[i]);
    }
  } else if (encoding === "B") {
    byteStr = decodeBase64(str.replace(/[^a-zA-Z0-9\+\/=]+/g, ""));
  } else {
    byteStr = textEncoder.encode(str);
  }
  return getDecoder(charset).decode(byteStr);
}
function decodeWords(str) {
  let joinString = true;
  let done = false;
  while (!done) {
    let result = (str || "").toString().replace(
      /(=\?([^?]+)\?[Bb]\?([^?]*)\?=)\s*(?==\?([^?]+)\?[Bb]\?[^?]*\?=)/g,
      (match, left, chLeft, encodedLeftStr, chRight) => {
        if (!joinString) {
          return match;
        }
        if (chLeft === chRight && encodedLeftStr.length % 4 === 0 && !/=$/.test(encodedLeftStr)) {
          return left + "__\0JOIN\0__";
        }
        return match;
      }
    ).replace(
      /(=\?([^?]+)\?[Qq]\?[^?]*\?=)\s*(?==\?([^?]+)\?[Qq]\?[^?]*\?=)/g,
      (match, left, chLeft, chRight) => {
        if (!joinString) {
          return match;
        }
        if (chLeft === chRight) {
          return left + "__\0JOIN\0__";
        }
        return match;
      }
    ).replace(/(\?=)?__\x00JOIN\x00__(=\?([^?]+)\?[QqBb]\?)?/g, "").replace(/(=\?[^?]+\?[QqBb]\?[^?]*\?=)\s+(?==\?[^?]+\?[QqBb]\?[^?]*\?=)/g, "$1").replace(
      /=\?([\w_\-*]+)\?([QqBb])\?([^?]*)\?=/g,
      (m, charset, encoding, text) => decodeWord(charset, encoding, text)
    );
    if (joinString && result.indexOf("\uFFFD") >= 0) {
      joinString = false;
    } else {
      return result;
    }
  }
}
function decodeURIComponentWithCharset(encodedStr, charset) {
  charset = charset || "utf-8";
  let encodedBytes = [];
  for (let i = 0; i < encodedStr.length; i++) {
    let c = encodedStr.charAt(i);
    if (c === "%" && /^[a-f0-9]{2}/i.test(encodedStr.substr(i + 1, 2))) {
      let byte = encodedStr.substr(i + 1, 2);
      i += 2;
      encodedBytes.push(parseInt(byte, 16));
    } else if (c.charCodeAt(0) > 126) {
      c = textEncoder.encode(c);
      for (let j = 0; j < c.length; j++) {
        encodedBytes.push(c[j]);
      }
    } else {
      encodedBytes.push(c.charCodeAt(0));
    }
  }
  const byteStr = new ArrayBuffer(encodedBytes.length);
  const dataView = new DataView(byteStr);
  for (let i = 0, len = encodedBytes.length; i < len; i++) {
    dataView.setUint8(i, encodedBytes[i]);
  }
  return getDecoder(charset).decode(byteStr);
}
function decodeParameterValueContinuations(header2) {
  let paramKeys = /* @__PURE__ */ new Map();
  Object.keys(header2.params).forEach((key) => {
    let match = key.match(/\*((\d+)\*?)?$/);
    if (!match) {
      return;
    }
    let actualKey = key.substr(0, match.index).toLowerCase();
    let nr = Number(match[2]) || 0;
    let paramVal;
    if (!paramKeys.has(actualKey)) {
      paramVal = {
        charset: false,
        values: []
      };
      paramKeys.set(actualKey, paramVal);
    } else {
      paramVal = paramKeys.get(actualKey);
    }
    let value = header2.params[key];
    if (nr === 0 && match[0].charAt(match[0].length - 1) === "*" && (match = value.match(/^([^']*)'[^']*'(.*)$/))) {
      paramVal.charset = match[1] || "utf-8";
      value = match[2];
    }
    paramVal.values.push({ nr, value });
    delete header2.params[key];
  });
  paramKeys.forEach((paramVal, key) => {
    header2.params[key] = decodeURIComponentWithCharset(
      paramVal.values.sort((a, b2) => a.nr - b2.nr).map((a) => a.value).join(""),
      paramVal.charset
    );
  });
}
var textEncoder, base64Chars, base64Lookup, charsetAliases;
var init_decode_strings = __esm({
  "node_modules/postal-mime/src/decode-strings.js"() {
    textEncoder = new TextEncoder();
    base64Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    base64Lookup = new Uint8Array(256);
    for (let i = 0; i < base64Chars.length; i++) {
      base64Lookup[base64Chars.charCodeAt(i)] = i;
    }
    charsetAliases = /* @__PURE__ */ new Map([
      ["iso-8859-8-i", "iso-8859-8"],
      ["iso-8859-8-e", "iso-8859-8"]
    ]);
  }
});

// node_modules/postal-mime/src/pass-through-decoder.js
var PassThroughDecoder;
var init_pass_through_decoder = __esm({
  "node_modules/postal-mime/src/pass-through-decoder.js"() {
    init_decode_strings();
    PassThroughDecoder = class {
      constructor() {
        this.chunks = [];
      }
      update(line) {
        this.chunks.push(line);
        this.chunks.push("\n");
      }
      finalize() {
        return blobToArrayBuffer(new Blob(this.chunks, { type: "application/octet-stream" }));
      }
    };
  }
});

// node_modules/postal-mime/src/base64-decoder.js
var Base64Decoder;
var init_base64_decoder = __esm({
  "node_modules/postal-mime/src/base64-decoder.js"() {
    init_decode_strings();
    Base64Decoder = class {
      constructor(opts) {
        opts = opts || {};
        this.decoder = opts.decoder || new TextDecoder();
        this.maxChunkSize = 100 * 1024;
        this.chunks = [];
        this.remainder = "";
      }
      update(buffer2) {
        let str = this.decoder.decode(buffer2);
        str = str.replace(/[^a-zA-Z0-9+\/]+/g, "");
        this.remainder += str;
        if (this.remainder.length >= this.maxChunkSize) {
          let allowedBytes = Math.floor(this.remainder.length / 4) * 4;
          let base64Str;
          if (allowedBytes === this.remainder.length) {
            base64Str = this.remainder;
            this.remainder = "";
          } else {
            base64Str = this.remainder.substr(0, allowedBytes);
            this.remainder = this.remainder.substr(allowedBytes);
          }
          if (base64Str.length) {
            this.chunks.push(decodeBase64(base64Str));
          }
        }
      }
      finalize() {
        if (this.remainder && !/^=+$/.test(this.remainder)) {
          this.chunks.push(decodeBase64(this.remainder));
        }
        return blobToArrayBuffer(new Blob(this.chunks, { type: "application/octet-stream" }));
      }
    };
  }
});

// node_modules/postal-mime/src/qp-decoder.js
var VALID_QP_REGEX, QP_SPLIT_REGEX, SOFT_LINE_BREAK_REGEX, PARTIAL_QP_ENDING_REGEX, QPDecoder;
var init_qp_decoder = __esm({
  "node_modules/postal-mime/src/qp-decoder.js"() {
    init_decode_strings();
    VALID_QP_REGEX = /^=[a-f0-9]{2}$/i;
    QP_SPLIT_REGEX = /(?==[a-f0-9]{2})/i;
    SOFT_LINE_BREAK_REGEX = /=\r?\n/g;
    PARTIAL_QP_ENDING_REGEX = /=[a-fA-F0-9]?$/;
    QPDecoder = class {
      constructor(opts) {
        opts = opts || {};
        this.decoder = opts.decoder || new TextDecoder();
        this.maxChunkSize = 100 * 1024;
        this.remainder = "";
        this.chunks = [];
      }
      decodeQPBytes(encodedBytes) {
        let buf = new ArrayBuffer(encodedBytes.length);
        let dataView = new DataView(buf);
        for (let i = 0, len = encodedBytes.length; i < len; i++) {
          dataView.setUint8(i, parseInt(encodedBytes[i], 16));
        }
        return buf;
      }
      decodeChunks(str) {
        str = str.replace(SOFT_LINE_BREAK_REGEX, "");
        let list = str.split(QP_SPLIT_REGEX);
        let encodedBytes = [];
        for (let part of list) {
          if (part.charAt(0) !== "=") {
            if (encodedBytes.length) {
              this.chunks.push(this.decodeQPBytes(encodedBytes));
              encodedBytes = [];
            }
            this.chunks.push(part);
            continue;
          }
          if (part.length === 3) {
            if (VALID_QP_REGEX.test(part)) {
              encodedBytes.push(part.substr(1));
            } else {
              if (encodedBytes.length) {
                this.chunks.push(this.decodeQPBytes(encodedBytes));
                encodedBytes = [];
              }
              this.chunks.push(part);
            }
            continue;
          }
          if (part.length > 3) {
            const firstThree = part.substr(0, 3);
            if (VALID_QP_REGEX.test(firstThree)) {
              encodedBytes.push(part.substr(1, 2));
              this.chunks.push(this.decodeQPBytes(encodedBytes));
              encodedBytes = [];
              part = part.substr(3);
              this.chunks.push(part);
            } else {
              if (encodedBytes.length) {
                this.chunks.push(this.decodeQPBytes(encodedBytes));
                encodedBytes = [];
              }
              this.chunks.push(part);
            }
          }
        }
        if (encodedBytes.length) {
          this.chunks.push(this.decodeQPBytes(encodedBytes));
        }
      }
      update(buffer2) {
        let str = this.decoder.decode(buffer2) + "\n";
        str = this.remainder + str;
        if (str.length < this.maxChunkSize) {
          this.remainder = str;
          return;
        }
        this.remainder = "";
        let partialEnding = str.match(PARTIAL_QP_ENDING_REGEX);
        if (partialEnding) {
          if (partialEnding.index === 0) {
            this.remainder = str;
            return;
          }
          this.remainder = str.substr(partialEnding.index);
          str = str.substr(0, partialEnding.index);
        }
        this.decodeChunks(str);
      }
      finalize() {
        if (this.remainder.length) {
          this.decodeChunks(this.remainder);
          this.remainder = "";
        }
        return blobToArrayBuffer(new Blob(this.chunks, { type: "application/octet-stream" }));
      }
    };
  }
});

// node_modules/postal-mime/src/mime-node.js
var defaultDecoder, MimeNode;
var init_mime_node = __esm({
  "node_modules/postal-mime/src/mime-node.js"() {
    init_decode_strings();
    init_pass_through_decoder();
    init_base64_decoder();
    init_qp_decoder();
    defaultDecoder = getDecoder();
    MimeNode = class {
      constructor(options) {
        this.options = options || {};
        this.postalMime = this.options.postalMime;
        this.root = !!this.options.parentNode;
        this.childNodes = [];
        if (this.options.parentNode) {
          this.parentNode = this.options.parentNode;
          this.depth = this.parentNode.depth + 1;
          if (this.depth > this.options.maxNestingDepth) {
            throw new Error(`Maximum MIME nesting depth of ${this.options.maxNestingDepth} levels exceeded`);
          }
          this.options.parentNode.childNodes.push(this);
        } else {
          this.depth = 0;
        }
        this.state = "header";
        this.headerLines = [];
        this.headerSize = 0;
        const parentMultipartType = this.options.parentMultipartType || null;
        const defaultContentType = parentMultipartType === "digest" ? "message/rfc822" : "text/plain";
        this.contentType = {
          value: defaultContentType,
          default: true
        };
        this.contentTransferEncoding = {
          value: "8bit"
        };
        this.contentDisposition = {
          value: ""
        };
        this.headers = [];
        this.contentDecoder = false;
      }
      setupContentDecoder(transferEncoding) {
        if (/base64/i.test(transferEncoding)) {
          this.contentDecoder = new Base64Decoder();
        } else if (/quoted-printable/i.test(transferEncoding)) {
          this.contentDecoder = new QPDecoder({ decoder: getDecoder(this.contentType.parsed.params.charset) });
        } else {
          this.contentDecoder = new PassThroughDecoder();
        }
      }
      async finalize() {
        if (this.state === "finished") {
          return;
        }
        if (this.state === "header") {
          this.processHeaders();
        }
        let boundaries = this.postalMime.boundaries;
        for (let i = boundaries.length - 1; i >= 0; i--) {
          let boundary = boundaries[i];
          if (boundary.node === this) {
            boundaries.splice(i, 1);
            break;
          }
        }
        await this.finalizeChildNodes();
        this.content = this.contentDecoder ? await this.contentDecoder.finalize() : null;
        this.contentDecoder = false;
        this.state = "finished";
      }
      async finalizeChildNodes() {
        for (let childNode of this.childNodes) {
          await childNode.finalize();
        }
      }
      // Strip RFC 822 comments (parenthesized text) from structured header values
      stripComments(str) {
        let result = "";
        let depth = 0;
        let escaped = false;
        let inQuote = false;
        for (let i = 0; i < str.length; i++) {
          const chr = str.charAt(i);
          if (escaped) {
            if (depth === 0) {
              result += chr;
            }
            escaped = false;
            continue;
          }
          if (chr === "\\") {
            escaped = true;
            if (depth === 0) {
              result += chr;
            }
            continue;
          }
          if (chr === '"' && depth === 0) {
            inQuote = !inQuote;
            result += chr;
            continue;
          }
          if (!inQuote) {
            if (chr === "(") {
              depth++;
              continue;
            }
            if (chr === ")" && depth > 0) {
              depth--;
              continue;
            }
          }
          if (depth === 0) {
            result += chr;
          }
        }
        return result;
      }
      parseStructuredHeader(str) {
        str = this.stripComments(str);
        let response = {
          value: false,
          params: {}
        };
        let key = false;
        let value = "";
        let stage = "value";
        let quote = false;
        let escaped = false;
        let chr;
        for (let i = 0, len = str.length; i < len; i++) {
          chr = str.charAt(i);
          switch (stage) {
            case "key":
              if (chr === "=") {
                key = value.trim().toLowerCase();
                stage = "value";
                value = "";
                break;
              }
              value += chr;
              break;
            case "value":
              if (escaped) {
                value += chr;
              } else if (chr === "\\") {
                escaped = true;
                continue;
              } else if (quote && chr === quote) {
                quote = false;
              } else if (!quote && chr === '"') {
                quote = chr;
              } else if (!quote && chr === ";") {
                if (key === false) {
                  response.value = value.trim();
                } else {
                  response.params[key] = value.trim();
                }
                stage = "key";
                value = "";
              } else {
                value += chr;
              }
              escaped = false;
              break;
          }
        }
        value = value.trim();
        if (stage === "value") {
          if (key === false) {
            response.value = value;
          } else {
            response.params[key] = value;
          }
        } else if (value) {
          response.params[value.toLowerCase()] = "";
        }
        if (response.value) {
          response.value = response.value.toLowerCase();
        }
        decodeParameterValueContinuations(response);
        return response;
      }
      decodeFlowedText(str, delSp) {
        return str.split(/\r?\n/).reduce((previousValue, currentValue) => {
          if (previousValue.endsWith(" ") && previousValue !== "-- " && !previousValue.endsWith("\n-- ")) {
            if (delSp) {
              return previousValue.slice(0, -1) + currentValue;
            } else {
              return previousValue + currentValue;
            }
          } else {
            return previousValue + "\n" + currentValue;
          }
        }).replace(/^ /gm, "");
      }
      getTextContent() {
        if (!this.content) {
          return "";
        }
        let str = getDecoder(this.contentType.parsed.params.charset).decode(this.content);
        if (/^flowed$/i.test(this.contentType.parsed.params.format)) {
          str = this.decodeFlowedText(str, /^yes$/i.test(this.contentType.parsed.params.delsp));
        }
        return str;
      }
      processHeaders() {
        for (let i = this.headerLines.length - 1; i >= 0; i--) {
          let line = this.headerLines[i];
          if (i && /^\s/.test(line)) {
            this.headerLines[i - 1] += "\n" + line;
            this.headerLines.splice(i, 1);
          }
        }
        this.rawHeaderLines = [];
        for (let i = this.headerLines.length - 1; i >= 0; i--) {
          let rawLine = this.headerLines[i];
          let sep = rawLine.indexOf(":");
          let rawKey = sep < 0 ? rawLine.trim() : rawLine.substr(0, sep).trim();
          this.rawHeaderLines.push({
            key: rawKey.toLowerCase(),
            line: rawLine
          });
          let normalizedLine = rawLine.replace(/\s+/g, " ");
          sep = normalizedLine.indexOf(":");
          let key = sep < 0 ? normalizedLine.trim() : normalizedLine.substr(0, sep).trim();
          let value = sep < 0 ? "" : normalizedLine.substr(sep + 1).trim();
          this.headers.push({ key: key.toLowerCase(), originalKey: key, value });
          switch (key.toLowerCase()) {
            case "content-type":
              if (this.contentType.default) {
                this.contentType = { value, parsed: {} };
              }
              break;
            case "content-transfer-encoding":
              this.contentTransferEncoding = { value, parsed: {} };
              break;
            case "content-disposition":
              this.contentDisposition = { value, parsed: {} };
              break;
            case "content-id":
              this.contentId = value;
              break;
            case "content-description":
              this.contentDescription = value;
              break;
          }
        }
        this.contentType.parsed = this.parseStructuredHeader(this.contentType.value);
        this.contentType.multipart = /^multipart\//i.test(this.contentType.parsed.value) ? this.contentType.parsed.value.substr(this.contentType.parsed.value.indexOf("/") + 1) : false;
        if (this.contentType.multipart && this.contentType.parsed.params.boundary) {
          this.postalMime.boundaries.push({
            value: textEncoder.encode(this.contentType.parsed.params.boundary),
            node: this
          });
        }
        this.contentDisposition.parsed = this.parseStructuredHeader(this.contentDisposition.value);
        this.contentTransferEncoding.encoding = this.contentTransferEncoding.value.toLowerCase().split(/[^\w-]/).shift();
        this.setupContentDecoder(this.contentTransferEncoding.encoding);
      }
      feed(line) {
        switch (this.state) {
          case "header":
            if (!line.length) {
              this.state = "body";
              return this.processHeaders();
            }
            this.headerSize += line.length;
            if (this.headerSize > this.options.maxHeadersSize) {
              let error = new Error(`Maximum header size of ${this.options.maxHeadersSize} bytes exceeded`);
              throw error;
            }
            this.headerLines.push(defaultDecoder.decode(line));
            break;
          case "body": {
            this.contentDecoder.update(line);
          }
        }
      }
    };
  }
});

// node_modules/postal-mime/src/html-entities.js
var htmlEntities, html_entities_default;
var init_html_entities = __esm({
  "node_modules/postal-mime/src/html-entities.js"() {
    htmlEntities = {
      "&AElig": "\xC6",
      "&AElig;": "\xC6",
      "&AMP": "&",
      "&AMP;": "&",
      "&Aacute": "\xC1",
      "&Aacute;": "\xC1",
      "&Abreve;": "\u0102",
      "&Acirc": "\xC2",
      "&Acirc;": "\xC2",
      "&Acy;": "\u0410",
      "&Afr;": "\u{1D504}",
      "&Agrave": "\xC0",
      "&Agrave;": "\xC0",
      "&Alpha;": "\u0391",
      "&Amacr;": "\u0100",
      "&And;": "\u2A53",
      "&Aogon;": "\u0104",
      "&Aopf;": "\u{1D538}",
      "&ApplyFunction;": "\u2061",
      "&Aring": "\xC5",
      "&Aring;": "\xC5",
      "&Ascr;": "\u{1D49C}",
      "&Assign;": "\u2254",
      "&Atilde": "\xC3",
      "&Atilde;": "\xC3",
      "&Auml": "\xC4",
      "&Auml;": "\xC4",
      "&Backslash;": "\u2216",
      "&Barv;": "\u2AE7",
      "&Barwed;": "\u2306",
      "&Bcy;": "\u0411",
      "&Because;": "\u2235",
      "&Bernoullis;": "\u212C",
      "&Beta;": "\u0392",
      "&Bfr;": "\u{1D505}",
      "&Bopf;": "\u{1D539}",
      "&Breve;": "\u02D8",
      "&Bscr;": "\u212C",
      "&Bumpeq;": "\u224E",
      "&CHcy;": "\u0427",
      "&COPY": "\xA9",
      "&COPY;": "\xA9",
      "&Cacute;": "\u0106",
      "&Cap;": "\u22D2",
      "&CapitalDifferentialD;": "\u2145",
      "&Cayleys;": "\u212D",
      "&Ccaron;": "\u010C",
      "&Ccedil": "\xC7",
      "&Ccedil;": "\xC7",
      "&Ccirc;": "\u0108",
      "&Cconint;": "\u2230",
      "&Cdot;": "\u010A",
      "&Cedilla;": "\xB8",
      "&CenterDot;": "\xB7",
      "&Cfr;": "\u212D",
      "&Chi;": "\u03A7",
      "&CircleDot;": "\u2299",
      "&CircleMinus;": "\u2296",
      "&CirclePlus;": "\u2295",
      "&CircleTimes;": "\u2297",
      "&ClockwiseContourIntegral;": "\u2232",
      "&CloseCurlyDoubleQuote;": "\u201D",
      "&CloseCurlyQuote;": "\u2019",
      "&Colon;": "\u2237",
      "&Colone;": "\u2A74",
      "&Congruent;": "\u2261",
      "&Conint;": "\u222F",
      "&ContourIntegral;": "\u222E",
      "&Copf;": "\u2102",
      "&Coproduct;": "\u2210",
      "&CounterClockwiseContourIntegral;": "\u2233",
      "&Cross;": "\u2A2F",
      "&Cscr;": "\u{1D49E}",
      "&Cup;": "\u22D3",
      "&CupCap;": "\u224D",
      "&DD;": "\u2145",
      "&DDotrahd;": "\u2911",
      "&DJcy;": "\u0402",
      "&DScy;": "\u0405",
      "&DZcy;": "\u040F",
      "&Dagger;": "\u2021",
      "&Darr;": "\u21A1",
      "&Dashv;": "\u2AE4",
      "&Dcaron;": "\u010E",
      "&Dcy;": "\u0414",
      "&Del;": "\u2207",
      "&Delta;": "\u0394",
      "&Dfr;": "\u{1D507}",
      "&DiacriticalAcute;": "\xB4",
      "&DiacriticalDot;": "\u02D9",
      "&DiacriticalDoubleAcute;": "\u02DD",
      "&DiacriticalGrave;": "`",
      "&DiacriticalTilde;": "\u02DC",
      "&Diamond;": "\u22C4",
      "&DifferentialD;": "\u2146",
      "&Dopf;": "\u{1D53B}",
      "&Dot;": "\xA8",
      "&DotDot;": "\u20DC",
      "&DotEqual;": "\u2250",
      "&DoubleContourIntegral;": "\u222F",
      "&DoubleDot;": "\xA8",
      "&DoubleDownArrow;": "\u21D3",
      "&DoubleLeftArrow;": "\u21D0",
      "&DoubleLeftRightArrow;": "\u21D4",
      "&DoubleLeftTee;": "\u2AE4",
      "&DoubleLongLeftArrow;": "\u27F8",
      "&DoubleLongLeftRightArrow;": "\u27FA",
      "&DoubleLongRightArrow;": "\u27F9",
      "&DoubleRightArrow;": "\u21D2",
      "&DoubleRightTee;": "\u22A8",
      "&DoubleUpArrow;": "\u21D1",
      "&DoubleUpDownArrow;": "\u21D5",
      "&DoubleVerticalBar;": "\u2225",
      "&DownArrow;": "\u2193",
      "&DownArrowBar;": "\u2913",
      "&DownArrowUpArrow;": "\u21F5",
      "&DownBreve;": "\u0311",
      "&DownLeftRightVector;": "\u2950",
      "&DownLeftTeeVector;": "\u295E",
      "&DownLeftVector;": "\u21BD",
      "&DownLeftVectorBar;": "\u2956",
      "&DownRightTeeVector;": "\u295F",
      "&DownRightVector;": "\u21C1",
      "&DownRightVectorBar;": "\u2957",
      "&DownTee;": "\u22A4",
      "&DownTeeArrow;": "\u21A7",
      "&Downarrow;": "\u21D3",
      "&Dscr;": "\u{1D49F}",
      "&Dstrok;": "\u0110",
      "&ENG;": "\u014A",
      "&ETH": "\xD0",
      "&ETH;": "\xD0",
      "&Eacute": "\xC9",
      "&Eacute;": "\xC9",
      "&Ecaron;": "\u011A",
      "&Ecirc": "\xCA",
      "&Ecirc;": "\xCA",
      "&Ecy;": "\u042D",
      "&Edot;": "\u0116",
      "&Efr;": "\u{1D508}",
      "&Egrave": "\xC8",
      "&Egrave;": "\xC8",
      "&Element;": "\u2208",
      "&Emacr;": "\u0112",
      "&EmptySmallSquare;": "\u25FB",
      "&EmptyVerySmallSquare;": "\u25AB",
      "&Eogon;": "\u0118",
      "&Eopf;": "\u{1D53C}",
      "&Epsilon;": "\u0395",
      "&Equal;": "\u2A75",
      "&EqualTilde;": "\u2242",
      "&Equilibrium;": "\u21CC",
      "&Escr;": "\u2130",
      "&Esim;": "\u2A73",
      "&Eta;": "\u0397",
      "&Euml": "\xCB",
      "&Euml;": "\xCB",
      "&Exists;": "\u2203",
      "&ExponentialE;": "\u2147",
      "&Fcy;": "\u0424",
      "&Ffr;": "\u{1D509}",
      "&FilledSmallSquare;": "\u25FC",
      "&FilledVerySmallSquare;": "\u25AA",
      "&Fopf;": "\u{1D53D}",
      "&ForAll;": "\u2200",
      "&Fouriertrf;": "\u2131",
      "&Fscr;": "\u2131",
      "&GJcy;": "\u0403",
      "&GT": ">",
      "&GT;": ">",
      "&Gamma;": "\u0393",
      "&Gammad;": "\u03DC",
      "&Gbreve;": "\u011E",
      "&Gcedil;": "\u0122",
      "&Gcirc;": "\u011C",
      "&Gcy;": "\u0413",
      "&Gdot;": "\u0120",
      "&Gfr;": "\u{1D50A}",
      "&Gg;": "\u22D9",
      "&Gopf;": "\u{1D53E}",
      "&GreaterEqual;": "\u2265",
      "&GreaterEqualLess;": "\u22DB",
      "&GreaterFullEqual;": "\u2267",
      "&GreaterGreater;": "\u2AA2",
      "&GreaterLess;": "\u2277",
      "&GreaterSlantEqual;": "\u2A7E",
      "&GreaterTilde;": "\u2273",
      "&Gscr;": "\u{1D4A2}",
      "&Gt;": "\u226B",
      "&HARDcy;": "\u042A",
      "&Hacek;": "\u02C7",
      "&Hat;": "^",
      "&Hcirc;": "\u0124",
      "&Hfr;": "\u210C",
      "&HilbertSpace;": "\u210B",
      "&Hopf;": "\u210D",
      "&HorizontalLine;": "\u2500",
      "&Hscr;": "\u210B",
      "&Hstrok;": "\u0126",
      "&HumpDownHump;": "\u224E",
      "&HumpEqual;": "\u224F",
      "&IEcy;": "\u0415",
      "&IJlig;": "\u0132",
      "&IOcy;": "\u0401",
      "&Iacute": "\xCD",
      "&Iacute;": "\xCD",
      "&Icirc": "\xCE",
      "&Icirc;": "\xCE",
      "&Icy;": "\u0418",
      "&Idot;": "\u0130",
      "&Ifr;": "\u2111",
      "&Igrave": "\xCC",
      "&Igrave;": "\xCC",
      "&Im;": "\u2111",
      "&Imacr;": "\u012A",
      "&ImaginaryI;": "\u2148",
      "&Implies;": "\u21D2",
      "&Int;": "\u222C",
      "&Integral;": "\u222B",
      "&Intersection;": "\u22C2",
      "&InvisibleComma;": "\u2063",
      "&InvisibleTimes;": "\u2062",
      "&Iogon;": "\u012E",
      "&Iopf;": "\u{1D540}",
      "&Iota;": "\u0399",
      "&Iscr;": "\u2110",
      "&Itilde;": "\u0128",
      "&Iukcy;": "\u0406",
      "&Iuml": "\xCF",
      "&Iuml;": "\xCF",
      "&Jcirc;": "\u0134",
      "&Jcy;": "\u0419",
      "&Jfr;": "\u{1D50D}",
      "&Jopf;": "\u{1D541}",
      "&Jscr;": "\u{1D4A5}",
      "&Jsercy;": "\u0408",
      "&Jukcy;": "\u0404",
      "&KHcy;": "\u0425",
      "&KJcy;": "\u040C",
      "&Kappa;": "\u039A",
      "&Kcedil;": "\u0136",
      "&Kcy;": "\u041A",
      "&Kfr;": "\u{1D50E}",
      "&Kopf;": "\u{1D542}",
      "&Kscr;": "\u{1D4A6}",
      "&LJcy;": "\u0409",
      "&LT": "<",
      "&LT;": "<",
      "&Lacute;": "\u0139",
      "&Lambda;": "\u039B",
      "&Lang;": "\u27EA",
      "&Laplacetrf;": "\u2112",
      "&Larr;": "\u219E",
      "&Lcaron;": "\u013D",
      "&Lcedil;": "\u013B",
      "&Lcy;": "\u041B",
      "&LeftAngleBracket;": "\u27E8",
      "&LeftArrow;": "\u2190",
      "&LeftArrowBar;": "\u21E4",
      "&LeftArrowRightArrow;": "\u21C6",
      "&LeftCeiling;": "\u2308",
      "&LeftDoubleBracket;": "\u27E6",
      "&LeftDownTeeVector;": "\u2961",
      "&LeftDownVector;": "\u21C3",
      "&LeftDownVectorBar;": "\u2959",
      "&LeftFloor;": "\u230A",
      "&LeftRightArrow;": "\u2194",
      "&LeftRightVector;": "\u294E",
      "&LeftTee;": "\u22A3",
      "&LeftTeeArrow;": "\u21A4",
      "&LeftTeeVector;": "\u295A",
      "&LeftTriangle;": "\u22B2",
      "&LeftTriangleBar;": "\u29CF",
      "&LeftTriangleEqual;": "\u22B4",
      "&LeftUpDownVector;": "\u2951",
      "&LeftUpTeeVector;": "\u2960",
      "&LeftUpVector;": "\u21BF",
      "&LeftUpVectorBar;": "\u2958",
      "&LeftVector;": "\u21BC",
      "&LeftVectorBar;": "\u2952",
      "&Leftarrow;": "\u21D0",
      "&Leftrightarrow;": "\u21D4",
      "&LessEqualGreater;": "\u22DA",
      "&LessFullEqual;": "\u2266",
      "&LessGreater;": "\u2276",
      "&LessLess;": "\u2AA1",
      "&LessSlantEqual;": "\u2A7D",
      "&LessTilde;": "\u2272",
      "&Lfr;": "\u{1D50F}",
      "&Ll;": "\u22D8",
      "&Lleftarrow;": "\u21DA",
      "&Lmidot;": "\u013F",
      "&LongLeftArrow;": "\u27F5",
      "&LongLeftRightArrow;": "\u27F7",
      "&LongRightArrow;": "\u27F6",
      "&Longleftarrow;": "\u27F8",
      "&Longleftrightarrow;": "\u27FA",
      "&Longrightarrow;": "\u27F9",
      "&Lopf;": "\u{1D543}",
      "&LowerLeftArrow;": "\u2199",
      "&LowerRightArrow;": "\u2198",
      "&Lscr;": "\u2112",
      "&Lsh;": "\u21B0",
      "&Lstrok;": "\u0141",
      "&Lt;": "\u226A",
      "&Map;": "\u2905",
      "&Mcy;": "\u041C",
      "&MediumSpace;": "\u205F",
      "&Mellintrf;": "\u2133",
      "&Mfr;": "\u{1D510}",
      "&MinusPlus;": "\u2213",
      "&Mopf;": "\u{1D544}",
      "&Mscr;": "\u2133",
      "&Mu;": "\u039C",
      "&NJcy;": "\u040A",
      "&Nacute;": "\u0143",
      "&Ncaron;": "\u0147",
      "&Ncedil;": "\u0145",
      "&Ncy;": "\u041D",
      "&NegativeMediumSpace;": "\u200B",
      "&NegativeThickSpace;": "\u200B",
      "&NegativeThinSpace;": "\u200B",
      "&NegativeVeryThinSpace;": "\u200B",
      "&NestedGreaterGreater;": "\u226B",
      "&NestedLessLess;": "\u226A",
      "&NewLine;": "\n",
      "&Nfr;": "\u{1D511}",
      "&NoBreak;": "\u2060",
      "&NonBreakingSpace;": "\xA0",
      "&Nopf;": "\u2115",
      "&Not;": "\u2AEC",
      "&NotCongruent;": "\u2262",
      "&NotCupCap;": "\u226D",
      "&NotDoubleVerticalBar;": "\u2226",
      "&NotElement;": "\u2209",
      "&NotEqual;": "\u2260",
      "&NotEqualTilde;": "\u2242\u0338",
      "&NotExists;": "\u2204",
      "&NotGreater;": "\u226F",
      "&NotGreaterEqual;": "\u2271",
      "&NotGreaterFullEqual;": "\u2267\u0338",
      "&NotGreaterGreater;": "\u226B\u0338",
      "&NotGreaterLess;": "\u2279",
      "&NotGreaterSlantEqual;": "\u2A7E\u0338",
      "&NotGreaterTilde;": "\u2275",
      "&NotHumpDownHump;": "\u224E\u0338",
      "&NotHumpEqual;": "\u224F\u0338",
      "&NotLeftTriangle;": "\u22EA",
      "&NotLeftTriangleBar;": "\u29CF\u0338",
      "&NotLeftTriangleEqual;": "\u22EC",
      "&NotLess;": "\u226E",
      "&NotLessEqual;": "\u2270",
      "&NotLessGreater;": "\u2278",
      "&NotLessLess;": "\u226A\u0338",
      "&NotLessSlantEqual;": "\u2A7D\u0338",
      "&NotLessTilde;": "\u2274",
      "&NotNestedGreaterGreater;": "\u2AA2\u0338",
      "&NotNestedLessLess;": "\u2AA1\u0338",
      "&NotPrecedes;": "\u2280",
      "&NotPrecedesEqual;": "\u2AAF\u0338",
      "&NotPrecedesSlantEqual;": "\u22E0",
      "&NotReverseElement;": "\u220C",
      "&NotRightTriangle;": "\u22EB",
      "&NotRightTriangleBar;": "\u29D0\u0338",
      "&NotRightTriangleEqual;": "\u22ED",
      "&NotSquareSubset;": "\u228F\u0338",
      "&NotSquareSubsetEqual;": "\u22E2",
      "&NotSquareSuperset;": "\u2290\u0338",
      "&NotSquareSupersetEqual;": "\u22E3",
      "&NotSubset;": "\u2282\u20D2",
      "&NotSubsetEqual;": "\u2288",
      "&NotSucceeds;": "\u2281",
      "&NotSucceedsEqual;": "\u2AB0\u0338",
      "&NotSucceedsSlantEqual;": "\u22E1",
      "&NotSucceedsTilde;": "\u227F\u0338",
      "&NotSuperset;": "\u2283\u20D2",
      "&NotSupersetEqual;": "\u2289",
      "&NotTilde;": "\u2241",
      "&NotTildeEqual;": "\u2244",
      "&NotTildeFullEqual;": "\u2247",
      "&NotTildeTilde;": "\u2249",
      "&NotVerticalBar;": "\u2224",
      "&Nscr;": "\u{1D4A9}",
      "&Ntilde": "\xD1",
      "&Ntilde;": "\xD1",
      "&Nu;": "\u039D",
      "&OElig;": "\u0152",
      "&Oacute": "\xD3",
      "&Oacute;": "\xD3",
      "&Ocirc": "\xD4",
      "&Ocirc;": "\xD4",
      "&Ocy;": "\u041E",
      "&Odblac;": "\u0150",
      "&Ofr;": "\u{1D512}",
      "&Ograve": "\xD2",
      "&Ograve;": "\xD2",
      "&Omacr;": "\u014C",
      "&Omega;": "\u03A9",
      "&Omicron;": "\u039F",
      "&Oopf;": "\u{1D546}",
      "&OpenCurlyDoubleQuote;": "\u201C",
      "&OpenCurlyQuote;": "\u2018",
      "&Or;": "\u2A54",
      "&Oscr;": "\u{1D4AA}",
      "&Oslash": "\xD8",
      "&Oslash;": "\xD8",
      "&Otilde": "\xD5",
      "&Otilde;": "\xD5",
      "&Otimes;": "\u2A37",
      "&Ouml": "\xD6",
      "&Ouml;": "\xD6",
      "&OverBar;": "\u203E",
      "&OverBrace;": "\u23DE",
      "&OverBracket;": "\u23B4",
      "&OverParenthesis;": "\u23DC",
      "&PartialD;": "\u2202",
      "&Pcy;": "\u041F",
      "&Pfr;": "\u{1D513}",
      "&Phi;": "\u03A6",
      "&Pi;": "\u03A0",
      "&PlusMinus;": "\xB1",
      "&Poincareplane;": "\u210C",
      "&Popf;": "\u2119",
      "&Pr;": "\u2ABB",
      "&Precedes;": "\u227A",
      "&PrecedesEqual;": "\u2AAF",
      "&PrecedesSlantEqual;": "\u227C",
      "&PrecedesTilde;": "\u227E",
      "&Prime;": "\u2033",
      "&Product;": "\u220F",
      "&Proportion;": "\u2237",
      "&Proportional;": "\u221D",
      "&Pscr;": "\u{1D4AB}",
      "&Psi;": "\u03A8",
      "&QUOT": '"',
      "&QUOT;": '"',
      "&Qfr;": "\u{1D514}",
      "&Qopf;": "\u211A",
      "&Qscr;": "\u{1D4AC}",
      "&RBarr;": "\u2910",
      "&REG": "\xAE",
      "&REG;": "\xAE",
      "&Racute;": "\u0154",
      "&Rang;": "\u27EB",
      "&Rarr;": "\u21A0",
      "&Rarrtl;": "\u2916",
      "&Rcaron;": "\u0158",
      "&Rcedil;": "\u0156",
      "&Rcy;": "\u0420",
      "&Re;": "\u211C",
      "&ReverseElement;": "\u220B",
      "&ReverseEquilibrium;": "\u21CB",
      "&ReverseUpEquilibrium;": "\u296F",
      "&Rfr;": "\u211C",
      "&Rho;": "\u03A1",
      "&RightAngleBracket;": "\u27E9",
      "&RightArrow;": "\u2192",
      "&RightArrowBar;": "\u21E5",
      "&RightArrowLeftArrow;": "\u21C4",
      "&RightCeiling;": "\u2309",
      "&RightDoubleBracket;": "\u27E7",
      "&RightDownTeeVector;": "\u295D",
      "&RightDownVector;": "\u21C2",
      "&RightDownVectorBar;": "\u2955",
      "&RightFloor;": "\u230B",
      "&RightTee;": "\u22A2",
      "&RightTeeArrow;": "\u21A6",
      "&RightTeeVector;": "\u295B",
      "&RightTriangle;": "\u22B3",
      "&RightTriangleBar;": "\u29D0",
      "&RightTriangleEqual;": "\u22B5",
      "&RightUpDownVector;": "\u294F",
      "&RightUpTeeVector;": "\u295C",
      "&RightUpVector;": "\u21BE",
      "&RightUpVectorBar;": "\u2954",
      "&RightVector;": "\u21C0",
      "&RightVectorBar;": "\u2953",
      "&Rightarrow;": "\u21D2",
      "&Ropf;": "\u211D",
      "&RoundImplies;": "\u2970",
      "&Rrightarrow;": "\u21DB",
      "&Rscr;": "\u211B",
      "&Rsh;": "\u21B1",
      "&RuleDelayed;": "\u29F4",
      "&SHCHcy;": "\u0429",
      "&SHcy;": "\u0428",
      "&SOFTcy;": "\u042C",
      "&Sacute;": "\u015A",
      "&Sc;": "\u2ABC",
      "&Scaron;": "\u0160",
      "&Scedil;": "\u015E",
      "&Scirc;": "\u015C",
      "&Scy;": "\u0421",
      "&Sfr;": "\u{1D516}",
      "&ShortDownArrow;": "\u2193",
      "&ShortLeftArrow;": "\u2190",
      "&ShortRightArrow;": "\u2192",
      "&ShortUpArrow;": "\u2191",
      "&Sigma;": "\u03A3",
      "&SmallCircle;": "\u2218",
      "&Sopf;": "\u{1D54A}",
      "&Sqrt;": "\u221A",
      "&Square;": "\u25A1",
      "&SquareIntersection;": "\u2293",
      "&SquareSubset;": "\u228F",
      "&SquareSubsetEqual;": "\u2291",
      "&SquareSuperset;": "\u2290",
      "&SquareSupersetEqual;": "\u2292",
      "&SquareUnion;": "\u2294",
      "&Sscr;": "\u{1D4AE}",
      "&Star;": "\u22C6",
      "&Sub;": "\u22D0",
      "&Subset;": "\u22D0",
      "&SubsetEqual;": "\u2286",
      "&Succeeds;": "\u227B",
      "&SucceedsEqual;": "\u2AB0",
      "&SucceedsSlantEqual;": "\u227D",
      "&SucceedsTilde;": "\u227F",
      "&SuchThat;": "\u220B",
      "&Sum;": "\u2211",
      "&Sup;": "\u22D1",
      "&Superset;": "\u2283",
      "&SupersetEqual;": "\u2287",
      "&Supset;": "\u22D1",
      "&THORN": "\xDE",
      "&THORN;": "\xDE",
      "&TRADE;": "\u2122",
      "&TSHcy;": "\u040B",
      "&TScy;": "\u0426",
      "&Tab;": "	",
      "&Tau;": "\u03A4",
      "&Tcaron;": "\u0164",
      "&Tcedil;": "\u0162",
      "&Tcy;": "\u0422",
      "&Tfr;": "\u{1D517}",
      "&Therefore;": "\u2234",
      "&Theta;": "\u0398",
      "&ThickSpace;": "\u205F\u200A",
      "&ThinSpace;": "\u2009",
      "&Tilde;": "\u223C",
      "&TildeEqual;": "\u2243",
      "&TildeFullEqual;": "\u2245",
      "&TildeTilde;": "\u2248",
      "&Topf;": "\u{1D54B}",
      "&TripleDot;": "\u20DB",
      "&Tscr;": "\u{1D4AF}",
      "&Tstrok;": "\u0166",
      "&Uacute": "\xDA",
      "&Uacute;": "\xDA",
      "&Uarr;": "\u219F",
      "&Uarrocir;": "\u2949",
      "&Ubrcy;": "\u040E",
      "&Ubreve;": "\u016C",
      "&Ucirc": "\xDB",
      "&Ucirc;": "\xDB",
      "&Ucy;": "\u0423",
      "&Udblac;": "\u0170",
      "&Ufr;": "\u{1D518}",
      "&Ugrave": "\xD9",
      "&Ugrave;": "\xD9",
      "&Umacr;": "\u016A",
      "&UnderBar;": "_",
      "&UnderBrace;": "\u23DF",
      "&UnderBracket;": "\u23B5",
      "&UnderParenthesis;": "\u23DD",
      "&Union;": "\u22C3",
      "&UnionPlus;": "\u228E",
      "&Uogon;": "\u0172",
      "&Uopf;": "\u{1D54C}",
      "&UpArrow;": "\u2191",
      "&UpArrowBar;": "\u2912",
      "&UpArrowDownArrow;": "\u21C5",
      "&UpDownArrow;": "\u2195",
      "&UpEquilibrium;": "\u296E",
      "&UpTee;": "\u22A5",
      "&UpTeeArrow;": "\u21A5",
      "&Uparrow;": "\u21D1",
      "&Updownarrow;": "\u21D5",
      "&UpperLeftArrow;": "\u2196",
      "&UpperRightArrow;": "\u2197",
      "&Upsi;": "\u03D2",
      "&Upsilon;": "\u03A5",
      "&Uring;": "\u016E",
      "&Uscr;": "\u{1D4B0}",
      "&Utilde;": "\u0168",
      "&Uuml": "\xDC",
      "&Uuml;": "\xDC",
      "&VDash;": "\u22AB",
      "&Vbar;": "\u2AEB",
      "&Vcy;": "\u0412",
      "&Vdash;": "\u22A9",
      "&Vdashl;": "\u2AE6",
      "&Vee;": "\u22C1",
      "&Verbar;": "\u2016",
      "&Vert;": "\u2016",
      "&VerticalBar;": "\u2223",
      "&VerticalLine;": "|",
      "&VerticalSeparator;": "\u2758",
      "&VerticalTilde;": "\u2240",
      "&VeryThinSpace;": "\u200A",
      "&Vfr;": "\u{1D519}",
      "&Vopf;": "\u{1D54D}",
      "&Vscr;": "\u{1D4B1}",
      "&Vvdash;": "\u22AA",
      "&Wcirc;": "\u0174",
      "&Wedge;": "\u22C0",
      "&Wfr;": "\u{1D51A}",
      "&Wopf;": "\u{1D54E}",
      "&Wscr;": "\u{1D4B2}",
      "&Xfr;": "\u{1D51B}",
      "&Xi;": "\u039E",
      "&Xopf;": "\u{1D54F}",
      "&Xscr;": "\u{1D4B3}",
      "&YAcy;": "\u042F",
      "&YIcy;": "\u0407",
      "&YUcy;": "\u042E",
      "&Yacute": "\xDD",
      "&Yacute;": "\xDD",
      "&Ycirc;": "\u0176",
      "&Ycy;": "\u042B",
      "&Yfr;": "\u{1D51C}",
      "&Yopf;": "\u{1D550}",
      "&Yscr;": "\u{1D4B4}",
      "&Yuml;": "\u0178",
      "&ZHcy;": "\u0416",
      "&Zacute;": "\u0179",
      "&Zcaron;": "\u017D",
      "&Zcy;": "\u0417",
      "&Zdot;": "\u017B",
      "&ZeroWidthSpace;": "\u200B",
      "&Zeta;": "\u0396",
      "&Zfr;": "\u2128",
      "&Zopf;": "\u2124",
      "&Zscr;": "\u{1D4B5}",
      "&aacute": "\xE1",
      "&aacute;": "\xE1",
      "&abreve;": "\u0103",
      "&ac;": "\u223E",
      "&acE;": "\u223E\u0333",
      "&acd;": "\u223F",
      "&acirc": "\xE2",
      "&acirc;": "\xE2",
      "&acute": "\xB4",
      "&acute;": "\xB4",
      "&acy;": "\u0430",
      "&aelig": "\xE6",
      "&aelig;": "\xE6",
      "&af;": "\u2061",
      "&afr;": "\u{1D51E}",
      "&agrave": "\xE0",
      "&agrave;": "\xE0",
      "&alefsym;": "\u2135",
      "&aleph;": "\u2135",
      "&alpha;": "\u03B1",
      "&amacr;": "\u0101",
      "&amalg;": "\u2A3F",
      "&amp": "&",
      "&amp;": "&",
      "&and;": "\u2227",
      "&andand;": "\u2A55",
      "&andd;": "\u2A5C",
      "&andslope;": "\u2A58",
      "&andv;": "\u2A5A",
      "&ang;": "\u2220",
      "&ange;": "\u29A4",
      "&angle;": "\u2220",
      "&angmsd;": "\u2221",
      "&angmsdaa;": "\u29A8",
      "&angmsdab;": "\u29A9",
      "&angmsdac;": "\u29AA",
      "&angmsdad;": "\u29AB",
      "&angmsdae;": "\u29AC",
      "&angmsdaf;": "\u29AD",
      "&angmsdag;": "\u29AE",
      "&angmsdah;": "\u29AF",
      "&angrt;": "\u221F",
      "&angrtvb;": "\u22BE",
      "&angrtvbd;": "\u299D",
      "&angsph;": "\u2222",
      "&angst;": "\xC5",
      "&angzarr;": "\u237C",
      "&aogon;": "\u0105",
      "&aopf;": "\u{1D552}",
      "&ap;": "\u2248",
      "&apE;": "\u2A70",
      "&apacir;": "\u2A6F",
      "&ape;": "\u224A",
      "&apid;": "\u224B",
      "&apos;": "'",
      "&approx;": "\u2248",
      "&approxeq;": "\u224A",
      "&aring": "\xE5",
      "&aring;": "\xE5",
      "&ascr;": "\u{1D4B6}",
      "&ast;": "*",
      "&asymp;": "\u2248",
      "&asympeq;": "\u224D",
      "&atilde": "\xE3",
      "&atilde;": "\xE3",
      "&auml": "\xE4",
      "&auml;": "\xE4",
      "&awconint;": "\u2233",
      "&awint;": "\u2A11",
      "&bNot;": "\u2AED",
      "&backcong;": "\u224C",
      "&backepsilon;": "\u03F6",
      "&backprime;": "\u2035",
      "&backsim;": "\u223D",
      "&backsimeq;": "\u22CD",
      "&barvee;": "\u22BD",
      "&barwed;": "\u2305",
      "&barwedge;": "\u2305",
      "&bbrk;": "\u23B5",
      "&bbrktbrk;": "\u23B6",
      "&bcong;": "\u224C",
      "&bcy;": "\u0431",
      "&bdquo;": "\u201E",
      "&becaus;": "\u2235",
      "&because;": "\u2235",
      "&bemptyv;": "\u29B0",
      "&bepsi;": "\u03F6",
      "&bernou;": "\u212C",
      "&beta;": "\u03B2",
      "&beth;": "\u2136",
      "&between;": "\u226C",
      "&bfr;": "\u{1D51F}",
      "&bigcap;": "\u22C2",
      "&bigcirc;": "\u25EF",
      "&bigcup;": "\u22C3",
      "&bigodot;": "\u2A00",
      "&bigoplus;": "\u2A01",
      "&bigotimes;": "\u2A02",
      "&bigsqcup;": "\u2A06",
      "&bigstar;": "\u2605",
      "&bigtriangledown;": "\u25BD",
      "&bigtriangleup;": "\u25B3",
      "&biguplus;": "\u2A04",
      "&bigvee;": "\u22C1",
      "&bigwedge;": "\u22C0",
      "&bkarow;": "\u290D",
      "&blacklozenge;": "\u29EB",
      "&blacksquare;": "\u25AA",
      "&blacktriangle;": "\u25B4",
      "&blacktriangledown;": "\u25BE",
      "&blacktriangleleft;": "\u25C2",
      "&blacktriangleright;": "\u25B8",
      "&blank;": "\u2423",
      "&blk12;": "\u2592",
      "&blk14;": "\u2591",
      "&blk34;": "\u2593",
      "&block;": "\u2588",
      "&bne;": "=\u20E5",
      "&bnequiv;": "\u2261\u20E5",
      "&bnot;": "\u2310",
      "&bopf;": "\u{1D553}",
      "&bot;": "\u22A5",
      "&bottom;": "\u22A5",
      "&bowtie;": "\u22C8",
      "&boxDL;": "\u2557",
      "&boxDR;": "\u2554",
      "&boxDl;": "\u2556",
      "&boxDr;": "\u2553",
      "&boxH;": "\u2550",
      "&boxHD;": "\u2566",
      "&boxHU;": "\u2569",
      "&boxHd;": "\u2564",
      "&boxHu;": "\u2567",
      "&boxUL;": "\u255D",
      "&boxUR;": "\u255A",
      "&boxUl;": "\u255C",
      "&boxUr;": "\u2559",
      "&boxV;": "\u2551",
      "&boxVH;": "\u256C",
      "&boxVL;": "\u2563",
      "&boxVR;": "\u2560",
      "&boxVh;": "\u256B",
      "&boxVl;": "\u2562",
      "&boxVr;": "\u255F",
      "&boxbox;": "\u29C9",
      "&boxdL;": "\u2555",
      "&boxdR;": "\u2552",
      "&boxdl;": "\u2510",
      "&boxdr;": "\u250C",
      "&boxh;": "\u2500",
      "&boxhD;": "\u2565",
      "&boxhU;": "\u2568",
      "&boxhd;": "\u252C",
      "&boxhu;": "\u2534",
      "&boxminus;": "\u229F",
      "&boxplus;": "\u229E",
      "&boxtimes;": "\u22A0",
      "&boxuL;": "\u255B",
      "&boxuR;": "\u2558",
      "&boxul;": "\u2518",
      "&boxur;": "\u2514",
      "&boxv;": "\u2502",
      "&boxvH;": "\u256A",
      "&boxvL;": "\u2561",
      "&boxvR;": "\u255E",
      "&boxvh;": "\u253C",
      "&boxvl;": "\u2524",
      "&boxvr;": "\u251C",
      "&bprime;": "\u2035",
      "&breve;": "\u02D8",
      "&brvbar": "\xA6",
      "&brvbar;": "\xA6",
      "&bscr;": "\u{1D4B7}",
      "&bsemi;": "\u204F",
      "&bsim;": "\u223D",
      "&bsime;": "\u22CD",
      "&bsol;": "\\",
      "&bsolb;": "\u29C5",
      "&bsolhsub;": "\u27C8",
      "&bull;": "\u2022",
      "&bullet;": "\u2022",
      "&bump;": "\u224E",
      "&bumpE;": "\u2AAE",
      "&bumpe;": "\u224F",
      "&bumpeq;": "\u224F",
      "&cacute;": "\u0107",
      "&cap;": "\u2229",
      "&capand;": "\u2A44",
      "&capbrcup;": "\u2A49",
      "&capcap;": "\u2A4B",
      "&capcup;": "\u2A47",
      "&capdot;": "\u2A40",
      "&caps;": "\u2229\uFE00",
      "&caret;": "\u2041",
      "&caron;": "\u02C7",
      "&ccaps;": "\u2A4D",
      "&ccaron;": "\u010D",
      "&ccedil": "\xE7",
      "&ccedil;": "\xE7",
      "&ccirc;": "\u0109",
      "&ccups;": "\u2A4C",
      "&ccupssm;": "\u2A50",
      "&cdot;": "\u010B",
      "&cedil": "\xB8",
      "&cedil;": "\xB8",
      "&cemptyv;": "\u29B2",
      "&cent": "\xA2",
      "&cent;": "\xA2",
      "&centerdot;": "\xB7",
      "&cfr;": "\u{1D520}",
      "&chcy;": "\u0447",
      "&check;": "\u2713",
      "&checkmark;": "\u2713",
      "&chi;": "\u03C7",
      "&cir;": "\u25CB",
      "&cirE;": "\u29C3",
      "&circ;": "\u02C6",
      "&circeq;": "\u2257",
      "&circlearrowleft;": "\u21BA",
      "&circlearrowright;": "\u21BB",
      "&circledR;": "\xAE",
      "&circledS;": "\u24C8",
      "&circledast;": "\u229B",
      "&circledcirc;": "\u229A",
      "&circleddash;": "\u229D",
      "&cire;": "\u2257",
      "&cirfnint;": "\u2A10",
      "&cirmid;": "\u2AEF",
      "&cirscir;": "\u29C2",
      "&clubs;": "\u2663",
      "&clubsuit;": "\u2663",
      "&colon;": ":",
      "&colone;": "\u2254",
      "&coloneq;": "\u2254",
      "&comma;": ",",
      "&commat;": "@",
      "&comp;": "\u2201",
      "&compfn;": "\u2218",
      "&complement;": "\u2201",
      "&complexes;": "\u2102",
      "&cong;": "\u2245",
      "&congdot;": "\u2A6D",
      "&conint;": "\u222E",
      "&copf;": "\u{1D554}",
      "&coprod;": "\u2210",
      "&copy": "\xA9",
      "&copy;": "\xA9",
      "&copysr;": "\u2117",
      "&crarr;": "\u21B5",
      "&cross;": "\u2717",
      "&cscr;": "\u{1D4B8}",
      "&csub;": "\u2ACF",
      "&csube;": "\u2AD1",
      "&csup;": "\u2AD0",
      "&csupe;": "\u2AD2",
      "&ctdot;": "\u22EF",
      "&cudarrl;": "\u2938",
      "&cudarrr;": "\u2935",
      "&cuepr;": "\u22DE",
      "&cuesc;": "\u22DF",
      "&cularr;": "\u21B6",
      "&cularrp;": "\u293D",
      "&cup;": "\u222A",
      "&cupbrcap;": "\u2A48",
      "&cupcap;": "\u2A46",
      "&cupcup;": "\u2A4A",
      "&cupdot;": "\u228D",
      "&cupor;": "\u2A45",
      "&cups;": "\u222A\uFE00",
      "&curarr;": "\u21B7",
      "&curarrm;": "\u293C",
      "&curlyeqprec;": "\u22DE",
      "&curlyeqsucc;": "\u22DF",
      "&curlyvee;": "\u22CE",
      "&curlywedge;": "\u22CF",
      "&curren": "\xA4",
      "&curren;": "\xA4",
      "&curvearrowleft;": "\u21B6",
      "&curvearrowright;": "\u21B7",
      "&cuvee;": "\u22CE",
      "&cuwed;": "\u22CF",
      "&cwconint;": "\u2232",
      "&cwint;": "\u2231",
      "&cylcty;": "\u232D",
      "&dArr;": "\u21D3",
      "&dHar;": "\u2965",
      "&dagger;": "\u2020",
      "&daleth;": "\u2138",
      "&darr;": "\u2193",
      "&dash;": "\u2010",
      "&dashv;": "\u22A3",
      "&dbkarow;": "\u290F",
      "&dblac;": "\u02DD",
      "&dcaron;": "\u010F",
      "&dcy;": "\u0434",
      "&dd;": "\u2146",
      "&ddagger;": "\u2021",
      "&ddarr;": "\u21CA",
      "&ddotseq;": "\u2A77",
      "&deg": "\xB0",
      "&deg;": "\xB0",
      "&delta;": "\u03B4",
      "&demptyv;": "\u29B1",
      "&dfisht;": "\u297F",
      "&dfr;": "\u{1D521}",
      "&dharl;": "\u21C3",
      "&dharr;": "\u21C2",
      "&diam;": "\u22C4",
      "&diamond;": "\u22C4",
      "&diamondsuit;": "\u2666",
      "&diams;": "\u2666",
      "&die;": "\xA8",
      "&digamma;": "\u03DD",
      "&disin;": "\u22F2",
      "&div;": "\xF7",
      "&divide": "\xF7",
      "&divide;": "\xF7",
      "&divideontimes;": "\u22C7",
      "&divonx;": "\u22C7",
      "&djcy;": "\u0452",
      "&dlcorn;": "\u231E",
      "&dlcrop;": "\u230D",
      "&dollar;": "$",
      "&dopf;": "\u{1D555}",
      "&dot;": "\u02D9",
      "&doteq;": "\u2250",
      "&doteqdot;": "\u2251",
      "&dotminus;": "\u2238",
      "&dotplus;": "\u2214",
      "&dotsquare;": "\u22A1",
      "&doublebarwedge;": "\u2306",
      "&downarrow;": "\u2193",
      "&downdownarrows;": "\u21CA",
      "&downharpoonleft;": "\u21C3",
      "&downharpoonright;": "\u21C2",
      "&drbkarow;": "\u2910",
      "&drcorn;": "\u231F",
      "&drcrop;": "\u230C",
      "&dscr;": "\u{1D4B9}",
      "&dscy;": "\u0455",
      "&dsol;": "\u29F6",
      "&dstrok;": "\u0111",
      "&dtdot;": "\u22F1",
      "&dtri;": "\u25BF",
      "&dtrif;": "\u25BE",
      "&duarr;": "\u21F5",
      "&duhar;": "\u296F",
      "&dwangle;": "\u29A6",
      "&dzcy;": "\u045F",
      "&dzigrarr;": "\u27FF",
      "&eDDot;": "\u2A77",
      "&eDot;": "\u2251",
      "&eacute": "\xE9",
      "&eacute;": "\xE9",
      "&easter;": "\u2A6E",
      "&ecaron;": "\u011B",
      "&ecir;": "\u2256",
      "&ecirc": "\xEA",
      "&ecirc;": "\xEA",
      "&ecolon;": "\u2255",
      "&ecy;": "\u044D",
      "&edot;": "\u0117",
      "&ee;": "\u2147",
      "&efDot;": "\u2252",
      "&efr;": "\u{1D522}",
      "&eg;": "\u2A9A",
      "&egrave": "\xE8",
      "&egrave;": "\xE8",
      "&egs;": "\u2A96",
      "&egsdot;": "\u2A98",
      "&el;": "\u2A99",
      "&elinters;": "\u23E7",
      "&ell;": "\u2113",
      "&els;": "\u2A95",
      "&elsdot;": "\u2A97",
      "&emacr;": "\u0113",
      "&empty;": "\u2205",
      "&emptyset;": "\u2205",
      "&emptyv;": "\u2205",
      "&emsp13;": "\u2004",
      "&emsp14;": "\u2005",
      "&emsp;": "\u2003",
      "&eng;": "\u014B",
      "&ensp;": "\u2002",
      "&eogon;": "\u0119",
      "&eopf;": "\u{1D556}",
      "&epar;": "\u22D5",
      "&eparsl;": "\u29E3",
      "&eplus;": "\u2A71",
      "&epsi;": "\u03B5",
      "&epsilon;": "\u03B5",
      "&epsiv;": "\u03F5",
      "&eqcirc;": "\u2256",
      "&eqcolon;": "\u2255",
      "&eqsim;": "\u2242",
      "&eqslantgtr;": "\u2A96",
      "&eqslantless;": "\u2A95",
      "&equals;": "=",
      "&equest;": "\u225F",
      "&equiv;": "\u2261",
      "&equivDD;": "\u2A78",
      "&eqvparsl;": "\u29E5",
      "&erDot;": "\u2253",
      "&erarr;": "\u2971",
      "&escr;": "\u212F",
      "&esdot;": "\u2250",
      "&esim;": "\u2242",
      "&eta;": "\u03B7",
      "&eth": "\xF0",
      "&eth;": "\xF0",
      "&euml": "\xEB",
      "&euml;": "\xEB",
      "&euro;": "\u20AC",
      "&excl;": "!",
      "&exist;": "\u2203",
      "&expectation;": "\u2130",
      "&exponentiale;": "\u2147",
      "&fallingdotseq;": "\u2252",
      "&fcy;": "\u0444",
      "&female;": "\u2640",
      "&ffilig;": "\uFB03",
      "&fflig;": "\uFB00",
      "&ffllig;": "\uFB04",
      "&ffr;": "\u{1D523}",
      "&filig;": "\uFB01",
      "&fjlig;": "fj",
      "&flat;": "\u266D",
      "&fllig;": "\uFB02",
      "&fltns;": "\u25B1",
      "&fnof;": "\u0192",
      "&fopf;": "\u{1D557}",
      "&forall;": "\u2200",
      "&fork;": "\u22D4",
      "&forkv;": "\u2AD9",
      "&fpartint;": "\u2A0D",
      "&frac12": "\xBD",
      "&frac12;": "\xBD",
      "&frac13;": "\u2153",
      "&frac14": "\xBC",
      "&frac14;": "\xBC",
      "&frac15;": "\u2155",
      "&frac16;": "\u2159",
      "&frac18;": "\u215B",
      "&frac23;": "\u2154",
      "&frac25;": "\u2156",
      "&frac34": "\xBE",
      "&frac34;": "\xBE",
      "&frac35;": "\u2157",
      "&frac38;": "\u215C",
      "&frac45;": "\u2158",
      "&frac56;": "\u215A",
      "&frac58;": "\u215D",
      "&frac78;": "\u215E",
      "&frasl;": "\u2044",
      "&frown;": "\u2322",
      "&fscr;": "\u{1D4BB}",
      "&gE;": "\u2267",
      "&gEl;": "\u2A8C",
      "&gacute;": "\u01F5",
      "&gamma;": "\u03B3",
      "&gammad;": "\u03DD",
      "&gap;": "\u2A86",
      "&gbreve;": "\u011F",
      "&gcirc;": "\u011D",
      "&gcy;": "\u0433",
      "&gdot;": "\u0121",
      "&ge;": "\u2265",
      "&gel;": "\u22DB",
      "&geq;": "\u2265",
      "&geqq;": "\u2267",
      "&geqslant;": "\u2A7E",
      "&ges;": "\u2A7E",
      "&gescc;": "\u2AA9",
      "&gesdot;": "\u2A80",
      "&gesdoto;": "\u2A82",
      "&gesdotol;": "\u2A84",
      "&gesl;": "\u22DB\uFE00",
      "&gesles;": "\u2A94",
      "&gfr;": "\u{1D524}",
      "&gg;": "\u226B",
      "&ggg;": "\u22D9",
      "&gimel;": "\u2137",
      "&gjcy;": "\u0453",
      "&gl;": "\u2277",
      "&glE;": "\u2A92",
      "&gla;": "\u2AA5",
      "&glj;": "\u2AA4",
      "&gnE;": "\u2269",
      "&gnap;": "\u2A8A",
      "&gnapprox;": "\u2A8A",
      "&gne;": "\u2A88",
      "&gneq;": "\u2A88",
      "&gneqq;": "\u2269",
      "&gnsim;": "\u22E7",
      "&gopf;": "\u{1D558}",
      "&grave;": "`",
      "&gscr;": "\u210A",
      "&gsim;": "\u2273",
      "&gsime;": "\u2A8E",
      "&gsiml;": "\u2A90",
      "&gt": ">",
      "&gt;": ">",
      "&gtcc;": "\u2AA7",
      "&gtcir;": "\u2A7A",
      "&gtdot;": "\u22D7",
      "&gtlPar;": "\u2995",
      "&gtquest;": "\u2A7C",
      "&gtrapprox;": "\u2A86",
      "&gtrarr;": "\u2978",
      "&gtrdot;": "\u22D7",
      "&gtreqless;": "\u22DB",
      "&gtreqqless;": "\u2A8C",
      "&gtrless;": "\u2277",
      "&gtrsim;": "\u2273",
      "&gvertneqq;": "\u2269\uFE00",
      "&gvnE;": "\u2269\uFE00",
      "&hArr;": "\u21D4",
      "&hairsp;": "\u200A",
      "&half;": "\xBD",
      "&hamilt;": "\u210B",
      "&hardcy;": "\u044A",
      "&harr;": "\u2194",
      "&harrcir;": "\u2948",
      "&harrw;": "\u21AD",
      "&hbar;": "\u210F",
      "&hcirc;": "\u0125",
      "&hearts;": "\u2665",
      "&heartsuit;": "\u2665",
      "&hellip;": "\u2026",
      "&hercon;": "\u22B9",
      "&hfr;": "\u{1D525}",
      "&hksearow;": "\u2925",
      "&hkswarow;": "\u2926",
      "&hoarr;": "\u21FF",
      "&homtht;": "\u223B",
      "&hookleftarrow;": "\u21A9",
      "&hookrightarrow;": "\u21AA",
      "&hopf;": "\u{1D559}",
      "&horbar;": "\u2015",
      "&hscr;": "\u{1D4BD}",
      "&hslash;": "\u210F",
      "&hstrok;": "\u0127",
      "&hybull;": "\u2043",
      "&hyphen;": "\u2010",
      "&iacute": "\xED",
      "&iacute;": "\xED",
      "&ic;": "\u2063",
      "&icirc": "\xEE",
      "&icirc;": "\xEE",
      "&icy;": "\u0438",
      "&iecy;": "\u0435",
      "&iexcl": "\xA1",
      "&iexcl;": "\xA1",
      "&iff;": "\u21D4",
      "&ifr;": "\u{1D526}",
      "&igrave": "\xEC",
      "&igrave;": "\xEC",
      "&ii;": "\u2148",
      "&iiiint;": "\u2A0C",
      "&iiint;": "\u222D",
      "&iinfin;": "\u29DC",
      "&iiota;": "\u2129",
      "&ijlig;": "\u0133",
      "&imacr;": "\u012B",
      "&image;": "\u2111",
      "&imagline;": "\u2110",
      "&imagpart;": "\u2111",
      "&imath;": "\u0131",
      "&imof;": "\u22B7",
      "&imped;": "\u01B5",
      "&in;": "\u2208",
      "&incare;": "\u2105",
      "&infin;": "\u221E",
      "&infintie;": "\u29DD",
      "&inodot;": "\u0131",
      "&int;": "\u222B",
      "&intcal;": "\u22BA",
      "&integers;": "\u2124",
      "&intercal;": "\u22BA",
      "&intlarhk;": "\u2A17",
      "&intprod;": "\u2A3C",
      "&iocy;": "\u0451",
      "&iogon;": "\u012F",
      "&iopf;": "\u{1D55A}",
      "&iota;": "\u03B9",
      "&iprod;": "\u2A3C",
      "&iquest": "\xBF",
      "&iquest;": "\xBF",
      "&iscr;": "\u{1D4BE}",
      "&isin;": "\u2208",
      "&isinE;": "\u22F9",
      "&isindot;": "\u22F5",
      "&isins;": "\u22F4",
      "&isinsv;": "\u22F3",
      "&isinv;": "\u2208",
      "&it;": "\u2062",
      "&itilde;": "\u0129",
      "&iukcy;": "\u0456",
      "&iuml": "\xEF",
      "&iuml;": "\xEF",
      "&jcirc;": "\u0135",
      "&jcy;": "\u0439",
      "&jfr;": "\u{1D527}",
      "&jmath;": "\u0237",
      "&jopf;": "\u{1D55B}",
      "&jscr;": "\u{1D4BF}",
      "&jsercy;": "\u0458",
      "&jukcy;": "\u0454",
      "&kappa;": "\u03BA",
      "&kappav;": "\u03F0",
      "&kcedil;": "\u0137",
      "&kcy;": "\u043A",
      "&kfr;": "\u{1D528}",
      "&kgreen;": "\u0138",
      "&khcy;": "\u0445",
      "&kjcy;": "\u045C",
      "&kopf;": "\u{1D55C}",
      "&kscr;": "\u{1D4C0}",
      "&lAarr;": "\u21DA",
      "&lArr;": "\u21D0",
      "&lAtail;": "\u291B",
      "&lBarr;": "\u290E",
      "&lE;": "\u2266",
      "&lEg;": "\u2A8B",
      "&lHar;": "\u2962",
      "&lacute;": "\u013A",
      "&laemptyv;": "\u29B4",
      "&lagran;": "\u2112",
      "&lambda;": "\u03BB",
      "&lang;": "\u27E8",
      "&langd;": "\u2991",
      "&langle;": "\u27E8",
      "&lap;": "\u2A85",
      "&laquo": "\xAB",
      "&laquo;": "\xAB",
      "&larr;": "\u2190",
      "&larrb;": "\u21E4",
      "&larrbfs;": "\u291F",
      "&larrfs;": "\u291D",
      "&larrhk;": "\u21A9",
      "&larrlp;": "\u21AB",
      "&larrpl;": "\u2939",
      "&larrsim;": "\u2973",
      "&larrtl;": "\u21A2",
      "&lat;": "\u2AAB",
      "&latail;": "\u2919",
      "&late;": "\u2AAD",
      "&lates;": "\u2AAD\uFE00",
      "&lbarr;": "\u290C",
      "&lbbrk;": "\u2772",
      "&lbrace;": "{",
      "&lbrack;": "[",
      "&lbrke;": "\u298B",
      "&lbrksld;": "\u298F",
      "&lbrkslu;": "\u298D",
      "&lcaron;": "\u013E",
      "&lcedil;": "\u013C",
      "&lceil;": "\u2308",
      "&lcub;": "{",
      "&lcy;": "\u043B",
      "&ldca;": "\u2936",
      "&ldquo;": "\u201C",
      "&ldquor;": "\u201E",
      "&ldrdhar;": "\u2967",
      "&ldrushar;": "\u294B",
      "&ldsh;": "\u21B2",
      "&le;": "\u2264",
      "&leftarrow;": "\u2190",
      "&leftarrowtail;": "\u21A2",
      "&leftharpoondown;": "\u21BD",
      "&leftharpoonup;": "\u21BC",
      "&leftleftarrows;": "\u21C7",
      "&leftrightarrow;": "\u2194",
      "&leftrightarrows;": "\u21C6",
      "&leftrightharpoons;": "\u21CB",
      "&leftrightsquigarrow;": "\u21AD",
      "&leftthreetimes;": "\u22CB",
      "&leg;": "\u22DA",
      "&leq;": "\u2264",
      "&leqq;": "\u2266",
      "&leqslant;": "\u2A7D",
      "&les;": "\u2A7D",
      "&lescc;": "\u2AA8",
      "&lesdot;": "\u2A7F",
      "&lesdoto;": "\u2A81",
      "&lesdotor;": "\u2A83",
      "&lesg;": "\u22DA\uFE00",
      "&lesges;": "\u2A93",
      "&lessapprox;": "\u2A85",
      "&lessdot;": "\u22D6",
      "&lesseqgtr;": "\u22DA",
      "&lesseqqgtr;": "\u2A8B",
      "&lessgtr;": "\u2276",
      "&lesssim;": "\u2272",
      "&lfisht;": "\u297C",
      "&lfloor;": "\u230A",
      "&lfr;": "\u{1D529}",
      "&lg;": "\u2276",
      "&lgE;": "\u2A91",
      "&lhard;": "\u21BD",
      "&lharu;": "\u21BC",
      "&lharul;": "\u296A",
      "&lhblk;": "\u2584",
      "&ljcy;": "\u0459",
      "&ll;": "\u226A",
      "&llarr;": "\u21C7",
      "&llcorner;": "\u231E",
      "&llhard;": "\u296B",
      "&lltri;": "\u25FA",
      "&lmidot;": "\u0140",
      "&lmoust;": "\u23B0",
      "&lmoustache;": "\u23B0",
      "&lnE;": "\u2268",
      "&lnap;": "\u2A89",
      "&lnapprox;": "\u2A89",
      "&lne;": "\u2A87",
      "&lneq;": "\u2A87",
      "&lneqq;": "\u2268",
      "&lnsim;": "\u22E6",
      "&loang;": "\u27EC",
      "&loarr;": "\u21FD",
      "&lobrk;": "\u27E6",
      "&longleftarrow;": "\u27F5",
      "&longleftrightarrow;": "\u27F7",
      "&longmapsto;": "\u27FC",
      "&longrightarrow;": "\u27F6",
      "&looparrowleft;": "\u21AB",
      "&looparrowright;": "\u21AC",
      "&lopar;": "\u2985",
      "&lopf;": "\u{1D55D}",
      "&loplus;": "\u2A2D",
      "&lotimes;": "\u2A34",
      "&lowast;": "\u2217",
      "&lowbar;": "_",
      "&loz;": "\u25CA",
      "&lozenge;": "\u25CA",
      "&lozf;": "\u29EB",
      "&lpar;": "(",
      "&lparlt;": "\u2993",
      "&lrarr;": "\u21C6",
      "&lrcorner;": "\u231F",
      "&lrhar;": "\u21CB",
      "&lrhard;": "\u296D",
      "&lrm;": "\u200E",
      "&lrtri;": "\u22BF",
      "&lsaquo;": "\u2039",
      "&lscr;": "\u{1D4C1}",
      "&lsh;": "\u21B0",
      "&lsim;": "\u2272",
      "&lsime;": "\u2A8D",
      "&lsimg;": "\u2A8F",
      "&lsqb;": "[",
      "&lsquo;": "\u2018",
      "&lsquor;": "\u201A",
      "&lstrok;": "\u0142",
      "&lt": "<",
      "&lt;": "<",
      "&ltcc;": "\u2AA6",
      "&ltcir;": "\u2A79",
      "&ltdot;": "\u22D6",
      "&lthree;": "\u22CB",
      "&ltimes;": "\u22C9",
      "&ltlarr;": "\u2976",
      "&ltquest;": "\u2A7B",
      "&ltrPar;": "\u2996",
      "&ltri;": "\u25C3",
      "&ltrie;": "\u22B4",
      "&ltrif;": "\u25C2",
      "&lurdshar;": "\u294A",
      "&luruhar;": "\u2966",
      "&lvertneqq;": "\u2268\uFE00",
      "&lvnE;": "\u2268\uFE00",
      "&mDDot;": "\u223A",
      "&macr": "\xAF",
      "&macr;": "\xAF",
      "&male;": "\u2642",
      "&malt;": "\u2720",
      "&maltese;": "\u2720",
      "&map;": "\u21A6",
      "&mapsto;": "\u21A6",
      "&mapstodown;": "\u21A7",
      "&mapstoleft;": "\u21A4",
      "&mapstoup;": "\u21A5",
      "&marker;": "\u25AE",
      "&mcomma;": "\u2A29",
      "&mcy;": "\u043C",
      "&mdash;": "\u2014",
      "&measuredangle;": "\u2221",
      "&mfr;": "\u{1D52A}",
      "&mho;": "\u2127",
      "&micro": "\xB5",
      "&micro;": "\xB5",
      "&mid;": "\u2223",
      "&midast;": "*",
      "&midcir;": "\u2AF0",
      "&middot": "\xB7",
      "&middot;": "\xB7",
      "&minus;": "\u2212",
      "&minusb;": "\u229F",
      "&minusd;": "\u2238",
      "&minusdu;": "\u2A2A",
      "&mlcp;": "\u2ADB",
      "&mldr;": "\u2026",
      "&mnplus;": "\u2213",
      "&models;": "\u22A7",
      "&mopf;": "\u{1D55E}",
      "&mp;": "\u2213",
      "&mscr;": "\u{1D4C2}",
      "&mstpos;": "\u223E",
      "&mu;": "\u03BC",
      "&multimap;": "\u22B8",
      "&mumap;": "\u22B8",
      "&nGg;": "\u22D9\u0338",
      "&nGt;": "\u226B\u20D2",
      "&nGtv;": "\u226B\u0338",
      "&nLeftarrow;": "\u21CD",
      "&nLeftrightarrow;": "\u21CE",
      "&nLl;": "\u22D8\u0338",
      "&nLt;": "\u226A\u20D2",
      "&nLtv;": "\u226A\u0338",
      "&nRightarrow;": "\u21CF",
      "&nVDash;": "\u22AF",
      "&nVdash;": "\u22AE",
      "&nabla;": "\u2207",
      "&nacute;": "\u0144",
      "&nang;": "\u2220\u20D2",
      "&nap;": "\u2249",
      "&napE;": "\u2A70\u0338",
      "&napid;": "\u224B\u0338",
      "&napos;": "\u0149",
      "&napprox;": "\u2249",
      "&natur;": "\u266E",
      "&natural;": "\u266E",
      "&naturals;": "\u2115",
      "&nbsp": "\xA0",
      "&nbsp;": "\xA0",
      "&nbump;": "\u224E\u0338",
      "&nbumpe;": "\u224F\u0338",
      "&ncap;": "\u2A43",
      "&ncaron;": "\u0148",
      "&ncedil;": "\u0146",
      "&ncong;": "\u2247",
      "&ncongdot;": "\u2A6D\u0338",
      "&ncup;": "\u2A42",
      "&ncy;": "\u043D",
      "&ndash;": "\u2013",
      "&ne;": "\u2260",
      "&neArr;": "\u21D7",
      "&nearhk;": "\u2924",
      "&nearr;": "\u2197",
      "&nearrow;": "\u2197",
      "&nedot;": "\u2250\u0338",
      "&nequiv;": "\u2262",
      "&nesear;": "\u2928",
      "&nesim;": "\u2242\u0338",
      "&nexist;": "\u2204",
      "&nexists;": "\u2204",
      "&nfr;": "\u{1D52B}",
      "&ngE;": "\u2267\u0338",
      "&nge;": "\u2271",
      "&ngeq;": "\u2271",
      "&ngeqq;": "\u2267\u0338",
      "&ngeqslant;": "\u2A7E\u0338",
      "&nges;": "\u2A7E\u0338",
      "&ngsim;": "\u2275",
      "&ngt;": "\u226F",
      "&ngtr;": "\u226F",
      "&nhArr;": "\u21CE",
      "&nharr;": "\u21AE",
      "&nhpar;": "\u2AF2",
      "&ni;": "\u220B",
      "&nis;": "\u22FC",
      "&nisd;": "\u22FA",
      "&niv;": "\u220B",
      "&njcy;": "\u045A",
      "&nlArr;": "\u21CD",
      "&nlE;": "\u2266\u0338",
      "&nlarr;": "\u219A",
      "&nldr;": "\u2025",
      "&nle;": "\u2270",
      "&nleftarrow;": "\u219A",
      "&nleftrightarrow;": "\u21AE",
      "&nleq;": "\u2270",
      "&nleqq;": "\u2266\u0338",
      "&nleqslant;": "\u2A7D\u0338",
      "&nles;": "\u2A7D\u0338",
      "&nless;": "\u226E",
      "&nlsim;": "\u2274",
      "&nlt;": "\u226E",
      "&nltri;": "\u22EA",
      "&nltrie;": "\u22EC",
      "&nmid;": "\u2224",
      "&nopf;": "\u{1D55F}",
      "&not": "\xAC",
      "&not;": "\xAC",
      "&notin;": "\u2209",
      "&notinE;": "\u22F9\u0338",
      "&notindot;": "\u22F5\u0338",
      "&notinva;": "\u2209",
      "&notinvb;": "\u22F7",
      "&notinvc;": "\u22F6",
      "&notni;": "\u220C",
      "&notniva;": "\u220C",
      "&notnivb;": "\u22FE",
      "&notnivc;": "\u22FD",
      "&npar;": "\u2226",
      "&nparallel;": "\u2226",
      "&nparsl;": "\u2AFD\u20E5",
      "&npart;": "\u2202\u0338",
      "&npolint;": "\u2A14",
      "&npr;": "\u2280",
      "&nprcue;": "\u22E0",
      "&npre;": "\u2AAF\u0338",
      "&nprec;": "\u2280",
      "&npreceq;": "\u2AAF\u0338",
      "&nrArr;": "\u21CF",
      "&nrarr;": "\u219B",
      "&nrarrc;": "\u2933\u0338",
      "&nrarrw;": "\u219D\u0338",
      "&nrightarrow;": "\u219B",
      "&nrtri;": "\u22EB",
      "&nrtrie;": "\u22ED",
      "&nsc;": "\u2281",
      "&nsccue;": "\u22E1",
      "&nsce;": "\u2AB0\u0338",
      "&nscr;": "\u{1D4C3}",
      "&nshortmid;": "\u2224",
      "&nshortparallel;": "\u2226",
      "&nsim;": "\u2241",
      "&nsime;": "\u2244",
      "&nsimeq;": "\u2244",
      "&nsmid;": "\u2224",
      "&nspar;": "\u2226",
      "&nsqsube;": "\u22E2",
      "&nsqsupe;": "\u22E3",
      "&nsub;": "\u2284",
      "&nsubE;": "\u2AC5\u0338",
      "&nsube;": "\u2288",
      "&nsubset;": "\u2282\u20D2",
      "&nsubseteq;": "\u2288",
      "&nsubseteqq;": "\u2AC5\u0338",
      "&nsucc;": "\u2281",
      "&nsucceq;": "\u2AB0\u0338",
      "&nsup;": "\u2285",
      "&nsupE;": "\u2AC6\u0338",
      "&nsupe;": "\u2289",
      "&nsupset;": "\u2283\u20D2",
      "&nsupseteq;": "\u2289",
      "&nsupseteqq;": "\u2AC6\u0338",
      "&ntgl;": "\u2279",
      "&ntilde": "\xF1",
      "&ntilde;": "\xF1",
      "&ntlg;": "\u2278",
      "&ntriangleleft;": "\u22EA",
      "&ntrianglelefteq;": "\u22EC",
      "&ntriangleright;": "\u22EB",
      "&ntrianglerighteq;": "\u22ED",
      "&nu;": "\u03BD",
      "&num;": "#",
      "&numero;": "\u2116",
      "&numsp;": "\u2007",
      "&nvDash;": "\u22AD",
      "&nvHarr;": "\u2904",
      "&nvap;": "\u224D\u20D2",
      "&nvdash;": "\u22AC",
      "&nvge;": "\u2265\u20D2",
      "&nvgt;": ">\u20D2",
      "&nvinfin;": "\u29DE",
      "&nvlArr;": "\u2902",
      "&nvle;": "\u2264\u20D2",
      "&nvlt;": "<\u20D2",
      "&nvltrie;": "\u22B4\u20D2",
      "&nvrArr;": "\u2903",
      "&nvrtrie;": "\u22B5\u20D2",
      "&nvsim;": "\u223C\u20D2",
      "&nwArr;": "\u21D6",
      "&nwarhk;": "\u2923",
      "&nwarr;": "\u2196",
      "&nwarrow;": "\u2196",
      "&nwnear;": "\u2927",
      "&oS;": "\u24C8",
      "&oacute": "\xF3",
      "&oacute;": "\xF3",
      "&oast;": "\u229B",
      "&ocir;": "\u229A",
      "&ocirc": "\xF4",
      "&ocirc;": "\xF4",
      "&ocy;": "\u043E",
      "&odash;": "\u229D",
      "&odblac;": "\u0151",
      "&odiv;": "\u2A38",
      "&odot;": "\u2299",
      "&odsold;": "\u29BC",
      "&oelig;": "\u0153",
      "&ofcir;": "\u29BF",
      "&ofr;": "\u{1D52C}",
      "&ogon;": "\u02DB",
      "&ograve": "\xF2",
      "&ograve;": "\xF2",
      "&ogt;": "\u29C1",
      "&ohbar;": "\u29B5",
      "&ohm;": "\u03A9",
      "&oint;": "\u222E",
      "&olarr;": "\u21BA",
      "&olcir;": "\u29BE",
      "&olcross;": "\u29BB",
      "&oline;": "\u203E",
      "&olt;": "\u29C0",
      "&omacr;": "\u014D",
      "&omega;": "\u03C9",
      "&omicron;": "\u03BF",
      "&omid;": "\u29B6",
      "&ominus;": "\u2296",
      "&oopf;": "\u{1D560}",
      "&opar;": "\u29B7",
      "&operp;": "\u29B9",
      "&oplus;": "\u2295",
      "&or;": "\u2228",
      "&orarr;": "\u21BB",
      "&ord;": "\u2A5D",
      "&order;": "\u2134",
      "&orderof;": "\u2134",
      "&ordf": "\xAA",
      "&ordf;": "\xAA",
      "&ordm": "\xBA",
      "&ordm;": "\xBA",
      "&origof;": "\u22B6",
      "&oror;": "\u2A56",
      "&orslope;": "\u2A57",
      "&orv;": "\u2A5B",
      "&oscr;": "\u2134",
      "&oslash": "\xF8",
      "&oslash;": "\xF8",
      "&osol;": "\u2298",
      "&otilde": "\xF5",
      "&otilde;": "\xF5",
      "&otimes;": "\u2297",
      "&otimesas;": "\u2A36",
      "&ouml": "\xF6",
      "&ouml;": "\xF6",
      "&ovbar;": "\u233D",
      "&par;": "\u2225",
      "&para": "\xB6",
      "&para;": "\xB6",
      "&parallel;": "\u2225",
      "&parsim;": "\u2AF3",
      "&parsl;": "\u2AFD",
      "&part;": "\u2202",
      "&pcy;": "\u043F",
      "&percnt;": "%",
      "&period;": ".",
      "&permil;": "\u2030",
      "&perp;": "\u22A5",
      "&pertenk;": "\u2031",
      "&pfr;": "\u{1D52D}",
      "&phi;": "\u03C6",
      "&phiv;": "\u03D5",
      "&phmmat;": "\u2133",
      "&phone;": "\u260E",
      "&pi;": "\u03C0",
      "&pitchfork;": "\u22D4",
      "&piv;": "\u03D6",
      "&planck;": "\u210F",
      "&planckh;": "\u210E",
      "&plankv;": "\u210F",
      "&plus;": "+",
      "&plusacir;": "\u2A23",
      "&plusb;": "\u229E",
      "&pluscir;": "\u2A22",
      "&plusdo;": "\u2214",
      "&plusdu;": "\u2A25",
      "&pluse;": "\u2A72",
      "&plusmn": "\xB1",
      "&plusmn;": "\xB1",
      "&plussim;": "\u2A26",
      "&plustwo;": "\u2A27",
      "&pm;": "\xB1",
      "&pointint;": "\u2A15",
      "&popf;": "\u{1D561}",
      "&pound": "\xA3",
      "&pound;": "\xA3",
      "&pr;": "\u227A",
      "&prE;": "\u2AB3",
      "&prap;": "\u2AB7",
      "&prcue;": "\u227C",
      "&pre;": "\u2AAF",
      "&prec;": "\u227A",
      "&precapprox;": "\u2AB7",
      "&preccurlyeq;": "\u227C",
      "&preceq;": "\u2AAF",
      "&precnapprox;": "\u2AB9",
      "&precneqq;": "\u2AB5",
      "&precnsim;": "\u22E8",
      "&precsim;": "\u227E",
      "&prime;": "\u2032",
      "&primes;": "\u2119",
      "&prnE;": "\u2AB5",
      "&prnap;": "\u2AB9",
      "&prnsim;": "\u22E8",
      "&prod;": "\u220F",
      "&profalar;": "\u232E",
      "&profline;": "\u2312",
      "&profsurf;": "\u2313",
      "&prop;": "\u221D",
      "&propto;": "\u221D",
      "&prsim;": "\u227E",
      "&prurel;": "\u22B0",
      "&pscr;": "\u{1D4C5}",
      "&psi;": "\u03C8",
      "&puncsp;": "\u2008",
      "&qfr;": "\u{1D52E}",
      "&qint;": "\u2A0C",
      "&qopf;": "\u{1D562}",
      "&qprime;": "\u2057",
      "&qscr;": "\u{1D4C6}",
      "&quaternions;": "\u210D",
      "&quatint;": "\u2A16",
      "&quest;": "?",
      "&questeq;": "\u225F",
      "&quot": '"',
      "&quot;": '"',
      "&rAarr;": "\u21DB",
      "&rArr;": "\u21D2",
      "&rAtail;": "\u291C",
      "&rBarr;": "\u290F",
      "&rHar;": "\u2964",
      "&race;": "\u223D\u0331",
      "&racute;": "\u0155",
      "&radic;": "\u221A",
      "&raemptyv;": "\u29B3",
      "&rang;": "\u27E9",
      "&rangd;": "\u2992",
      "&range;": "\u29A5",
      "&rangle;": "\u27E9",
      "&raquo": "\xBB",
      "&raquo;": "\xBB",
      "&rarr;": "\u2192",
      "&rarrap;": "\u2975",
      "&rarrb;": "\u21E5",
      "&rarrbfs;": "\u2920",
      "&rarrc;": "\u2933",
      "&rarrfs;": "\u291E",
      "&rarrhk;": "\u21AA",
      "&rarrlp;": "\u21AC",
      "&rarrpl;": "\u2945",
      "&rarrsim;": "\u2974",
      "&rarrtl;": "\u21A3",
      "&rarrw;": "\u219D",
      "&ratail;": "\u291A",
      "&ratio;": "\u2236",
      "&rationals;": "\u211A",
      "&rbarr;": "\u290D",
      "&rbbrk;": "\u2773",
      "&rbrace;": "}",
      "&rbrack;": "]",
      "&rbrke;": "\u298C",
      "&rbrksld;": "\u298E",
      "&rbrkslu;": "\u2990",
      "&rcaron;": "\u0159",
      "&rcedil;": "\u0157",
      "&rceil;": "\u2309",
      "&rcub;": "}",
      "&rcy;": "\u0440",
      "&rdca;": "\u2937",
      "&rdldhar;": "\u2969",
      "&rdquo;": "\u201D",
      "&rdquor;": "\u201D",
      "&rdsh;": "\u21B3",
      "&real;": "\u211C",
      "&realine;": "\u211B",
      "&realpart;": "\u211C",
      "&reals;": "\u211D",
      "&rect;": "\u25AD",
      "&reg": "\xAE",
      "&reg;": "\xAE",
      "&rfisht;": "\u297D",
      "&rfloor;": "\u230B",
      "&rfr;": "\u{1D52F}",
      "&rhard;": "\u21C1",
      "&rharu;": "\u21C0",
      "&rharul;": "\u296C",
      "&rho;": "\u03C1",
      "&rhov;": "\u03F1",
      "&rightarrow;": "\u2192",
      "&rightarrowtail;": "\u21A3",
      "&rightharpoondown;": "\u21C1",
      "&rightharpoonup;": "\u21C0",
      "&rightleftarrows;": "\u21C4",
      "&rightleftharpoons;": "\u21CC",
      "&rightrightarrows;": "\u21C9",
      "&rightsquigarrow;": "\u219D",
      "&rightthreetimes;": "\u22CC",
      "&ring;": "\u02DA",
      "&risingdotseq;": "\u2253",
      "&rlarr;": "\u21C4",
      "&rlhar;": "\u21CC",
      "&rlm;": "\u200F",
      "&rmoust;": "\u23B1",
      "&rmoustache;": "\u23B1",
      "&rnmid;": "\u2AEE",
      "&roang;": "\u27ED",
      "&roarr;": "\u21FE",
      "&robrk;": "\u27E7",
      "&ropar;": "\u2986",
      "&ropf;": "\u{1D563}",
      "&roplus;": "\u2A2E",
      "&rotimes;": "\u2A35",
      "&rpar;": ")",
      "&rpargt;": "\u2994",
      "&rppolint;": "\u2A12",
      "&rrarr;": "\u21C9",
      "&rsaquo;": "\u203A",
      "&rscr;": "\u{1D4C7}",
      "&rsh;": "\u21B1",
      "&rsqb;": "]",
      "&rsquo;": "\u2019",
      "&rsquor;": "\u2019",
      "&rthree;": "\u22CC",
      "&rtimes;": "\u22CA",
      "&rtri;": "\u25B9",
      "&rtrie;": "\u22B5",
      "&rtrif;": "\u25B8",
      "&rtriltri;": "\u29CE",
      "&ruluhar;": "\u2968",
      "&rx;": "\u211E",
      "&sacute;": "\u015B",
      "&sbquo;": "\u201A",
      "&sc;": "\u227B",
      "&scE;": "\u2AB4",
      "&scap;": "\u2AB8",
      "&scaron;": "\u0161",
      "&sccue;": "\u227D",
      "&sce;": "\u2AB0",
      "&scedil;": "\u015F",
      "&scirc;": "\u015D",
      "&scnE;": "\u2AB6",
      "&scnap;": "\u2ABA",
      "&scnsim;": "\u22E9",
      "&scpolint;": "\u2A13",
      "&scsim;": "\u227F",
      "&scy;": "\u0441",
      "&sdot;": "\u22C5",
      "&sdotb;": "\u22A1",
      "&sdote;": "\u2A66",
      "&seArr;": "\u21D8",
      "&searhk;": "\u2925",
      "&searr;": "\u2198",
      "&searrow;": "\u2198",
      "&sect": "\xA7",
      "&sect;": "\xA7",
      "&semi;": ";",
      "&seswar;": "\u2929",
      "&setminus;": "\u2216",
      "&setmn;": "\u2216",
      "&sext;": "\u2736",
      "&sfr;": "\u{1D530}",
      "&sfrown;": "\u2322",
      "&sharp;": "\u266F",
      "&shchcy;": "\u0449",
      "&shcy;": "\u0448",
      "&shortmid;": "\u2223",
      "&shortparallel;": "\u2225",
      "&shy": "\xAD",
      "&shy;": "\xAD",
      "&sigma;": "\u03C3",
      "&sigmaf;": "\u03C2",
      "&sigmav;": "\u03C2",
      "&sim;": "\u223C",
      "&simdot;": "\u2A6A",
      "&sime;": "\u2243",
      "&simeq;": "\u2243",
      "&simg;": "\u2A9E",
      "&simgE;": "\u2AA0",
      "&siml;": "\u2A9D",
      "&simlE;": "\u2A9F",
      "&simne;": "\u2246",
      "&simplus;": "\u2A24",
      "&simrarr;": "\u2972",
      "&slarr;": "\u2190",
      "&smallsetminus;": "\u2216",
      "&smashp;": "\u2A33",
      "&smeparsl;": "\u29E4",
      "&smid;": "\u2223",
      "&smile;": "\u2323",
      "&smt;": "\u2AAA",
      "&smte;": "\u2AAC",
      "&smtes;": "\u2AAC\uFE00",
      "&softcy;": "\u044C",
      "&sol;": "/",
      "&solb;": "\u29C4",
      "&solbar;": "\u233F",
      "&sopf;": "\u{1D564}",
      "&spades;": "\u2660",
      "&spadesuit;": "\u2660",
      "&spar;": "\u2225",
      "&sqcap;": "\u2293",
      "&sqcaps;": "\u2293\uFE00",
      "&sqcup;": "\u2294",
      "&sqcups;": "\u2294\uFE00",
      "&sqsub;": "\u228F",
      "&sqsube;": "\u2291",
      "&sqsubset;": "\u228F",
      "&sqsubseteq;": "\u2291",
      "&sqsup;": "\u2290",
      "&sqsupe;": "\u2292",
      "&sqsupset;": "\u2290",
      "&sqsupseteq;": "\u2292",
      "&squ;": "\u25A1",
      "&square;": "\u25A1",
      "&squarf;": "\u25AA",
      "&squf;": "\u25AA",
      "&srarr;": "\u2192",
      "&sscr;": "\u{1D4C8}",
      "&ssetmn;": "\u2216",
      "&ssmile;": "\u2323",
      "&sstarf;": "\u22C6",
      "&star;": "\u2606",
      "&starf;": "\u2605",
      "&straightepsilon;": "\u03F5",
      "&straightphi;": "\u03D5",
      "&strns;": "\xAF",
      "&sub;": "\u2282",
      "&subE;": "\u2AC5",
      "&subdot;": "\u2ABD",
      "&sube;": "\u2286",
      "&subedot;": "\u2AC3",
      "&submult;": "\u2AC1",
      "&subnE;": "\u2ACB",
      "&subne;": "\u228A",
      "&subplus;": "\u2ABF",
      "&subrarr;": "\u2979",
      "&subset;": "\u2282",
      "&subseteq;": "\u2286",
      "&subseteqq;": "\u2AC5",
      "&subsetneq;": "\u228A",
      "&subsetneqq;": "\u2ACB",
      "&subsim;": "\u2AC7",
      "&subsub;": "\u2AD5",
      "&subsup;": "\u2AD3",
      "&succ;": "\u227B",
      "&succapprox;": "\u2AB8",
      "&succcurlyeq;": "\u227D",
      "&succeq;": "\u2AB0",
      "&succnapprox;": "\u2ABA",
      "&succneqq;": "\u2AB6",
      "&succnsim;": "\u22E9",
      "&succsim;": "\u227F",
      "&sum;": "\u2211",
      "&sung;": "\u266A",
      "&sup1": "\xB9",
      "&sup1;": "\xB9",
      "&sup2": "\xB2",
      "&sup2;": "\xB2",
      "&sup3": "\xB3",
      "&sup3;": "\xB3",
      "&sup;": "\u2283",
      "&supE;": "\u2AC6",
      "&supdot;": "\u2ABE",
      "&supdsub;": "\u2AD8",
      "&supe;": "\u2287",
      "&supedot;": "\u2AC4",
      "&suphsol;": "\u27C9",
      "&suphsub;": "\u2AD7",
      "&suplarr;": "\u297B",
      "&supmult;": "\u2AC2",
      "&supnE;": "\u2ACC",
      "&supne;": "\u228B",
      "&supplus;": "\u2AC0",
      "&supset;": "\u2283",
      "&supseteq;": "\u2287",
      "&supseteqq;": "\u2AC6",
      "&supsetneq;": "\u228B",
      "&supsetneqq;": "\u2ACC",
      "&supsim;": "\u2AC8",
      "&supsub;": "\u2AD4",
      "&supsup;": "\u2AD6",
      "&swArr;": "\u21D9",
      "&swarhk;": "\u2926",
      "&swarr;": "\u2199",
      "&swarrow;": "\u2199",
      "&swnwar;": "\u292A",
      "&szlig": "\xDF",
      "&szlig;": "\xDF",
      "&target;": "\u2316",
      "&tau;": "\u03C4",
      "&tbrk;": "\u23B4",
      "&tcaron;": "\u0165",
      "&tcedil;": "\u0163",
      "&tcy;": "\u0442",
      "&tdot;": "\u20DB",
      "&telrec;": "\u2315",
      "&tfr;": "\u{1D531}",
      "&there4;": "\u2234",
      "&therefore;": "\u2234",
      "&theta;": "\u03B8",
      "&thetasym;": "\u03D1",
      "&thetav;": "\u03D1",
      "&thickapprox;": "\u2248",
      "&thicksim;": "\u223C",
      "&thinsp;": "\u2009",
      "&thkap;": "\u2248",
      "&thksim;": "\u223C",
      "&thorn": "\xFE",
      "&thorn;": "\xFE",
      "&tilde;": "\u02DC",
      "&times": "\xD7",
      "&times;": "\xD7",
      "&timesb;": "\u22A0",
      "&timesbar;": "\u2A31",
      "&timesd;": "\u2A30",
      "&tint;": "\u222D",
      "&toea;": "\u2928",
      "&top;": "\u22A4",
      "&topbot;": "\u2336",
      "&topcir;": "\u2AF1",
      "&topf;": "\u{1D565}",
      "&topfork;": "\u2ADA",
      "&tosa;": "\u2929",
      "&tprime;": "\u2034",
      "&trade;": "\u2122",
      "&triangle;": "\u25B5",
      "&triangledown;": "\u25BF",
      "&triangleleft;": "\u25C3",
      "&trianglelefteq;": "\u22B4",
      "&triangleq;": "\u225C",
      "&triangleright;": "\u25B9",
      "&trianglerighteq;": "\u22B5",
      "&tridot;": "\u25EC",
      "&trie;": "\u225C",
      "&triminus;": "\u2A3A",
      "&triplus;": "\u2A39",
      "&trisb;": "\u29CD",
      "&tritime;": "\u2A3B",
      "&trpezium;": "\u23E2",
      "&tscr;": "\u{1D4C9}",
      "&tscy;": "\u0446",
      "&tshcy;": "\u045B",
      "&tstrok;": "\u0167",
      "&twixt;": "\u226C",
      "&twoheadleftarrow;": "\u219E",
      "&twoheadrightarrow;": "\u21A0",
      "&uArr;": "\u21D1",
      "&uHar;": "\u2963",
      "&uacute": "\xFA",
      "&uacute;": "\xFA",
      "&uarr;": "\u2191",
      "&ubrcy;": "\u045E",
      "&ubreve;": "\u016D",
      "&ucirc": "\xFB",
      "&ucirc;": "\xFB",
      "&ucy;": "\u0443",
      "&udarr;": "\u21C5",
      "&udblac;": "\u0171",
      "&udhar;": "\u296E",
      "&ufisht;": "\u297E",
      "&ufr;": "\u{1D532}",
      "&ugrave": "\xF9",
      "&ugrave;": "\xF9",
      "&uharl;": "\u21BF",
      "&uharr;": "\u21BE",
      "&uhblk;": "\u2580",
      "&ulcorn;": "\u231C",
      "&ulcorner;": "\u231C",
      "&ulcrop;": "\u230F",
      "&ultri;": "\u25F8",
      "&umacr;": "\u016B",
      "&uml": "\xA8",
      "&uml;": "\xA8",
      "&uogon;": "\u0173",
      "&uopf;": "\u{1D566}",
      "&uparrow;": "\u2191",
      "&updownarrow;": "\u2195",
      "&upharpoonleft;": "\u21BF",
      "&upharpoonright;": "\u21BE",
      "&uplus;": "\u228E",
      "&upsi;": "\u03C5",
      "&upsih;": "\u03D2",
      "&upsilon;": "\u03C5",
      "&upuparrows;": "\u21C8",
      "&urcorn;": "\u231D",
      "&urcorner;": "\u231D",
      "&urcrop;": "\u230E",
      "&uring;": "\u016F",
      "&urtri;": "\u25F9",
      "&uscr;": "\u{1D4CA}",
      "&utdot;": "\u22F0",
      "&utilde;": "\u0169",
      "&utri;": "\u25B5",
      "&utrif;": "\u25B4",
      "&uuarr;": "\u21C8",
      "&uuml": "\xFC",
      "&uuml;": "\xFC",
      "&uwangle;": "\u29A7",
      "&vArr;": "\u21D5",
      "&vBar;": "\u2AE8",
      "&vBarv;": "\u2AE9",
      "&vDash;": "\u22A8",
      "&vangrt;": "\u299C",
      "&varepsilon;": "\u03F5",
      "&varkappa;": "\u03F0",
      "&varnothing;": "\u2205",
      "&varphi;": "\u03D5",
      "&varpi;": "\u03D6",
      "&varpropto;": "\u221D",
      "&varr;": "\u2195",
      "&varrho;": "\u03F1",
      "&varsigma;": "\u03C2",
      "&varsubsetneq;": "\u228A\uFE00",
      "&varsubsetneqq;": "\u2ACB\uFE00",
      "&varsupsetneq;": "\u228B\uFE00",
      "&varsupsetneqq;": "\u2ACC\uFE00",
      "&vartheta;": "\u03D1",
      "&vartriangleleft;": "\u22B2",
      "&vartriangleright;": "\u22B3",
      "&vcy;": "\u0432",
      "&vdash;": "\u22A2",
      "&vee;": "\u2228",
      "&veebar;": "\u22BB",
      "&veeeq;": "\u225A",
      "&vellip;": "\u22EE",
      "&verbar;": "|",
      "&vert;": "|",
      "&vfr;": "\u{1D533}",
      "&vltri;": "\u22B2",
      "&vnsub;": "\u2282\u20D2",
      "&vnsup;": "\u2283\u20D2",
      "&vopf;": "\u{1D567}",
      "&vprop;": "\u221D",
      "&vrtri;": "\u22B3",
      "&vscr;": "\u{1D4CB}",
      "&vsubnE;": "\u2ACB\uFE00",
      "&vsubne;": "\u228A\uFE00",
      "&vsupnE;": "\u2ACC\uFE00",
      "&vsupne;": "\u228B\uFE00",
      "&vzigzag;": "\u299A",
      "&wcirc;": "\u0175",
      "&wedbar;": "\u2A5F",
      "&wedge;": "\u2227",
      "&wedgeq;": "\u2259",
      "&weierp;": "\u2118",
      "&wfr;": "\u{1D534}",
      "&wopf;": "\u{1D568}",
      "&wp;": "\u2118",
      "&wr;": "\u2240",
      "&wreath;": "\u2240",
      "&wscr;": "\u{1D4CC}",
      "&xcap;": "\u22C2",
      "&xcirc;": "\u25EF",
      "&xcup;": "\u22C3",
      "&xdtri;": "\u25BD",
      "&xfr;": "\u{1D535}",
      "&xhArr;": "\u27FA",
      "&xharr;": "\u27F7",
      "&xi;": "\u03BE",
      "&xlArr;": "\u27F8",
      "&xlarr;": "\u27F5",
      "&xmap;": "\u27FC",
      "&xnis;": "\u22FB",
      "&xodot;": "\u2A00",
      "&xopf;": "\u{1D569}",
      "&xoplus;": "\u2A01",
      "&xotime;": "\u2A02",
      "&xrArr;": "\u27F9",
      "&xrarr;": "\u27F6",
      "&xscr;": "\u{1D4CD}",
      "&xsqcup;": "\u2A06",
      "&xuplus;": "\u2A04",
      "&xutri;": "\u25B3",
      "&xvee;": "\u22C1",
      "&xwedge;": "\u22C0",
      "&yacute": "\xFD",
      "&yacute;": "\xFD",
      "&yacy;": "\u044F",
      "&ycirc;": "\u0177",
      "&ycy;": "\u044B",
      "&yen": "\xA5",
      "&yen;": "\xA5",
      "&yfr;": "\u{1D536}",
      "&yicy;": "\u0457",
      "&yopf;": "\u{1D56A}",
      "&yscr;": "\u{1D4CE}",
      "&yucy;": "\u044E",
      "&yuml": "\xFF",
      "&yuml;": "\xFF",
      "&zacute;": "\u017A",
      "&zcaron;": "\u017E",
      "&zcy;": "\u0437",
      "&zdot;": "\u017C",
      "&zeetrf;": "\u2128",
      "&zeta;": "\u03B6",
      "&zfr;": "\u{1D537}",
      "&zhcy;": "\u0436",
      "&zigrarr;": "\u21DD",
      "&zopf;": "\u{1D56B}",
      "&zscr;": "\u{1D4CF}",
      "&zwj;": "\u200D",
      "&zwnj;": "\u200C"
    };
    html_entities_default = htmlEntities;
  }
});

// node_modules/postal-mime/src/text-format.js
function decodeHTMLEntities(str) {
  return str.replace(/&(#\d+|#x[a-f0-9]+|[a-z]+\d*);?/gi, (match, entity) => {
    if (typeof html_entities_default[match] === "string") {
      return html_entities_default[match];
    }
    if (entity.charAt(0) !== "#" || match.charAt(match.length - 1) !== ";") {
      return match;
    }
    let codePoint;
    if (entity.charAt(1) === "x") {
      codePoint = parseInt(entity.substr(2), 16);
    } else {
      codePoint = parseInt(entity.substr(1), 10);
    }
    let output = "";
    if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
      return "\uFFFD";
    }
    if (codePoint > 65535) {
      codePoint -= 65536;
      output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
      codePoint = 56320 | codePoint & 1023;
    }
    output += String.fromCharCode(codePoint);
    return output;
  });
}
function escapeHtml3(str) {
  return str.trim().replace(/[<>"'?&]/g, (c) => {
    let hex = c.charCodeAt(0).toString(16);
    if (hex.length < 2) {
      hex = "0" + hex;
    }
    return "&#x" + hex.toUpperCase() + ";";
  });
}
function textToHtml(str) {
  let html = escapeHtml3(str).replace(/\n/g, "<br />");
  return "<div>" + html + "</div>";
}
function htmlToText(str) {
  str = str.replace(/\r?\n/g, "").replace(/<\!\-\-.*?\-\->/gi, " ").replace(/<br\b[^>]*>/gi, "\n").replace(/<\/?(p|div|table|tr|td|th)\b[^>]*>/gi, "\n\n").replace(/<script\b[^>]*>.*?<\/script\b[^>]*>/gi, " ").replace(/^.*<body\b[^>]*>/i, "").replace(/^.*<\/head\b[^>]*>/i, "").replace(/^.*<\!doctype\b[^>]*>/i, "").replace(/<\/body\b[^>]*>.*$/i, "").replace(/<\/html\b[^>]*>.*$/i, "").replace(/<a\b[^>]*href\s*=\s*["']?([^\s"']+)[^>]*>/gi, " ($1) ").replace(/<\/?(span|em|i|strong|b|u|a)\b[^>]*>/gi, "").replace(/<li\b[^>]*>[\n\u0001\s]*/gi, "* ").replace(/<hr\b[^>]*>/g, "\n-------------\n").replace(/<[^>]*>/g, " ").replace(/\u0001/g, "\n").replace(/[ \t]+/g, " ").replace(/^\s+$/gm, "").replace(/\n\n+/g, "\n\n").replace(/^\n+/, "\n").replace(/\n+$/, "\n");
  str = decodeHTMLEntities(str);
  return str;
}
function formatTextAddress(address) {
  return [].concat(address.name || []).concat(address.name ? `<${address.address}>` : address.address).join(" ");
}
function formatTextAddresses(addresses) {
  let parts = [];
  let processAddress = (address, partCounter) => {
    if (partCounter) {
      parts.push(", ");
    }
    if (address.group) {
      let groupStart = `${address.name}:`;
      let groupEnd = `;`;
      parts.push(groupStart);
      address.group.forEach(processAddress);
      parts.push(groupEnd);
    } else {
      parts.push(formatTextAddress(address));
    }
  };
  addresses.forEach(processAddress);
  return parts.join("");
}
function formatHtmlAddress(address) {
  return `<a href="mailto:${escapeHtml3(address.address)}" class="postal-email-address">${escapeHtml3(address.name || `<${address.address}>`)}</a>`;
}
function formatHtmlAddresses(addresses) {
  let parts = [];
  let processAddress = (address, partCounter) => {
    if (partCounter) {
      parts.push('<span class="postal-email-address-separator">, </span>');
    }
    if (address.group) {
      let groupStart = `<span class="postal-email-address-group">${escapeHtml3(address.name)}:</span>`;
      let groupEnd = `<span class="postal-email-address-group">;</span>`;
      parts.push(groupStart);
      address.group.forEach(processAddress);
      parts.push(groupEnd);
    } else {
      parts.push(formatHtmlAddress(address));
    }
  };
  addresses.forEach(processAddress);
  return parts.join(" ");
}
function foldLines(str, lineLength, afterSpace) {
  str = (str || "").toString();
  lineLength = lineLength || 76;
  let pos = 0, len = str.length, result = "", line, match;
  while (pos < len) {
    line = str.substr(pos, lineLength);
    if (line.length < lineLength) {
      result += line;
      break;
    }
    if (match = line.match(/^[^\n\r]*(\r?\n|\r)/)) {
      line = match[0];
      result += line;
      pos += line.length;
      continue;
    } else if ((match = line.match(/(\s+)[^\s]*$/)) && match[0].length - (afterSpace ? (match[1] || "").length : 0) < line.length) {
      line = line.substr(0, line.length - (match[0].length - (afterSpace ? (match[1] || "").length : 0)));
    } else if (match = str.substr(pos + line.length).match(/^[^\s]+(\s*)/)) {
      line = line + match[0].substr(0, match[0].length - (!afterSpace ? (match[1] || "").length : 0));
    }
    result += line;
    pos += line.length;
    if (pos < len) {
      result += "\r\n";
    }
  }
  return result;
}
function formatTextHeader(message) {
  let rows = [];
  if (message.from) {
    rows.push({ key: "From", val: formatTextAddress(message.from) });
  }
  if (message.subject) {
    rows.push({ key: "Subject", val: message.subject });
  }
  if (message.date) {
    let dateOptions = {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false
    };
    let dateStr = typeof Intl === "undefined" ? message.date : new Intl.DateTimeFormat("default", dateOptions).format(new Date(message.date));
    rows.push({ key: "Date", val: dateStr });
  }
  if (message.to && message.to.length) {
    rows.push({ key: "To", val: formatTextAddresses(message.to) });
  }
  if (message.cc && message.cc.length) {
    rows.push({ key: "Cc", val: formatTextAddresses(message.cc) });
  }
  if (message.bcc && message.bcc.length) {
    rows.push({ key: "Bcc", val: formatTextAddresses(message.bcc) });
  }
  let maxKeyLength = rows.map((r) => r.key.length).reduce((acc, cur) => {
    return cur > acc ? cur : acc;
  }, 0);
  rows = rows.flatMap((row) => {
    let sepLen = maxKeyLength - row.key.length;
    let prefix = `${row.key}: ${" ".repeat(sepLen)}`;
    let emptyPrefix = `${" ".repeat(row.key.length + 1)} ${" ".repeat(sepLen)}`;
    let foldedLines = foldLines(row.val, 80, true).split(/\r?\n/).map((line) => line.trim());
    return foldedLines.map((line, i) => `${i ? emptyPrefix : prefix}${line}`);
  });
  let maxLineLength = rows.map((r) => r.length).reduce((acc, cur) => {
    return cur > acc ? cur : acc;
  }, 0);
  let lineMarker = "-".repeat(maxLineLength);
  let template = `
${lineMarker}
${rows.join("\n")}
${lineMarker}
`;
  return template;
}
function formatHtmlHeader(message) {
  let rows = [];
  if (message.from) {
    rows.push(
      `<div class="postal-email-header-key">From</div><div class="postal-email-header-value">${formatHtmlAddress(message.from)}</div>`
    );
  }
  if (message.subject) {
    rows.push(
      `<div class="postal-email-header-key">Subject</div><div class="postal-email-header-value postal-email-header-subject">${escapeHtml3(
        message.subject
      )}</div>`
    );
  }
  if (message.date) {
    let dateOptions = {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false
    };
    let dateStr = typeof Intl === "undefined" ? message.date : new Intl.DateTimeFormat("default", dateOptions).format(new Date(message.date));
    rows.push(
      `<div class="postal-email-header-key">Date</div><div class="postal-email-header-value postal-email-header-date" data-date="${escapeHtml3(
        message.date
      )}">${escapeHtml3(dateStr)}</div>`
    );
  }
  if (message.to && message.to.length) {
    rows.push(
      `<div class="postal-email-header-key">To</div><div class="postal-email-header-value">${formatHtmlAddresses(message.to)}</div>`
    );
  }
  if (message.cc && message.cc.length) {
    rows.push(
      `<div class="postal-email-header-key">Cc</div><div class="postal-email-header-value">${formatHtmlAddresses(message.cc)}</div>`
    );
  }
  if (message.bcc && message.bcc.length) {
    rows.push(
      `<div class="postal-email-header-key">Bcc</div><div class="postal-email-header-value">${formatHtmlAddresses(message.bcc)}</div>`
    );
  }
  let template = `<div class="postal-email-header">${rows.length ? '<div class="postal-email-header-row">' : ""}${rows.join(
    '</div>\n<div class="postal-email-header-row">'
  )}${rows.length ? "</div>" : ""}</div>`;
  return template;
}
var init_text_format = __esm({
  "node_modules/postal-mime/src/text-format.js"() {
    init_html_entities();
  }
});

// node_modules/postal-mime/src/address-parser.js
function _handleAddress(tokens, depth) {
  let isGroup = false;
  let state = "text";
  let address;
  let addresses = [];
  let data = {
    address: [],
    comment: [],
    group: [],
    text: [],
    textWasQuoted: []
    // Track which text tokens came from inside quotes
  };
  let i;
  let len;
  let insideQuotes = false;
  for (i = 0, len = tokens.length; i < len; i++) {
    let token = tokens[i];
    let prevToken = i ? tokens[i - 1] : null;
    if (token.type === "operator") {
      switch (token.value) {
        case "<":
          state = "address";
          insideQuotes = false;
          break;
        case "(":
          state = "comment";
          insideQuotes = false;
          break;
        case ":":
          state = "group";
          isGroup = true;
          insideQuotes = false;
          break;
        case '"':
          insideQuotes = !insideQuotes;
          state = "text";
          break;
        default:
          state = "text";
          insideQuotes = false;
          break;
      }
    } else if (token.value) {
      if (state === "address") {
        token.value = token.value.replace(/^[^<]*<\s*/, "");
      }
      if (prevToken && prevToken.noBreak && data[state].length) {
        data[state][data[state].length - 1] += token.value;
        if (state === "text" && insideQuotes) {
          data.textWasQuoted[data.textWasQuoted.length - 1] = true;
        }
      } else {
        data[state].push(token.value);
        if (state === "text") {
          data.textWasQuoted.push(insideQuotes);
        }
      }
    }
  }
  if (!data.text.length && data.comment.length) {
    data.text = data.comment;
    data.comment = [];
  }
  if (isGroup) {
    data.text = data.text.join(" ");
    let groupMembers = [];
    if (data.group.length) {
      let parsedGroup = addressParser(data.group.join(","), { _depth: depth + 1 });
      parsedGroup.forEach((member) => {
        if (member.group) {
          groupMembers = groupMembers.concat(member.group);
        } else {
          groupMembers.push(member);
        }
      });
    }
    addresses.push({
      name: decodeWords(data.text || address && address.name),
      group: groupMembers
    });
  } else {
    if (!data.address.length && data.text.length) {
      for (i = data.text.length - 1; i >= 0; i--) {
        if (!data.textWasQuoted[i] && data.text[i].match(/^[^@\s]+@[^@\s]+$/)) {
          data.address = data.text.splice(i, 1);
          data.textWasQuoted.splice(i, 1);
          break;
        }
      }
      let _regexHandler = function(address2) {
        if (!data.address.length) {
          data.address = [address2.trim()];
          return " ";
        } else {
          return address2;
        }
      };
      if (!data.address.length) {
        for (i = data.text.length - 1; i >= 0; i--) {
          if (!data.textWasQuoted[i]) {
            data.text[i] = data.text[i].replace(/\s*\b[^@\s]+@[^\s]+\b\s*/, _regexHandler).trim();
            if (data.address.length) {
              break;
            }
          }
        }
      }
    }
    if (!data.text.length && data.comment.length) {
      data.text = data.comment;
      data.comment = [];
    }
    if (data.address.length > 1) {
      data.text = data.text.concat(data.address.splice(1));
    }
    data.text = data.text.join(" ");
    data.address = data.address.join(" ");
    if (!data.address && /^=\?[^=]+?=$/.test(data.text.trim())) {
      const decodedText = decodeWords(data.text);
      if (/<[^<>]+@[^<>]+>/.test(decodedText)) {
        const parsedSubAddresses = addressParser(decodedText);
        if (parsedSubAddresses && parsedSubAddresses.length) {
          return parsedSubAddresses;
        }
      }
      return [{ address: "", name: decodedText }];
    }
    address = {
      address: data.address || data.text || "",
      name: decodeWords(data.text || data.address || "")
    };
    if (address.address === address.name) {
      if ((address.address || "").match(/@/)) {
        address.name = "";
      } else {
        address.address = "";
      }
    }
    addresses.push(address);
  }
  return addresses;
}
function addressParser(str, options) {
  options = options || {};
  let depth = options._depth || 0;
  if (depth > MAX_NESTED_GROUP_DEPTH) {
    return [];
  }
  let tokenizer = new Tokenizer(str);
  let tokens = tokenizer.tokenize();
  let addresses = [];
  let address = [];
  let parsedAddresses = [];
  tokens.forEach((token) => {
    if (token.type === "operator" && (token.value === "," || token.value === ";")) {
      if (address.length) {
        addresses.push(address);
      }
      address = [];
    } else {
      address.push(token);
    }
  });
  if (address.length) {
    addresses.push(address);
  }
  addresses.forEach((address2) => {
    address2 = _handleAddress(address2, depth);
    if (address2.length) {
      parsedAddresses = parsedAddresses.concat(address2);
    }
  });
  if (options.flatten) {
    let addresses2 = [];
    let walkAddressList = (list) => {
      list.forEach((address2) => {
        if (address2.group) {
          return walkAddressList(address2.group);
        } else {
          addresses2.push(address2);
        }
      });
    };
    walkAddressList(parsedAddresses);
    return addresses2;
  }
  return parsedAddresses;
}
var Tokenizer, MAX_NESTED_GROUP_DEPTH, address_parser_default;
var init_address_parser = __esm({
  "node_modules/postal-mime/src/address-parser.js"() {
    init_decode_strings();
    Tokenizer = class {
      constructor(str) {
        this.str = (str || "").toString();
        this.operatorCurrent = "";
        this.operatorExpecting = "";
        this.node = null;
        this.escaped = false;
        this.list = [];
        this.operators = {
          '"': '"',
          "(": ")",
          "<": ">",
          ",": "",
          ":": ";",
          // Semicolons are not a legal delimiter per the RFC2822 grammar other
          // than for terminating a group, but they are also not valid for any
          // other use in this context.  Given that some mail clients have
          // historically allowed the semicolon as a delimiter equivalent to the
          // comma in their UI, it makes sense to treat them the same as a comma
          // when used outside of a group.
          ";": ""
        };
      }
      /**
       * Tokenizes the original input string
       *
       * @return {Array} An array of operator|text tokens
       */
      tokenize() {
        let list = [];
        for (let i = 0, len = this.str.length; i < len; i++) {
          let chr = this.str.charAt(i);
          let nextChr = i < len - 1 ? this.str.charAt(i + 1) : null;
          this.checkChar(chr, nextChr);
        }
        this.list.forEach((node) => {
          node.value = (node.value || "").toString().trim();
          if (node.value) {
            list.push(node);
          }
        });
        return list;
      }
      /**
       * Checks if a character is an operator or text and acts accordingly
       *
       * @param {String} chr Character from the address field
       */
      checkChar(chr, nextChr) {
        if (this.escaped) {
        } else if (chr === this.operatorExpecting) {
          this.node = {
            type: "operator",
            value: chr
          };
          if (nextChr && ![" ", "	", "\r", "\n", ",", ";"].includes(nextChr)) {
            this.node.noBreak = true;
          }
          this.list.push(this.node);
          this.node = null;
          this.operatorExpecting = "";
          this.escaped = false;
          return;
        } else if (!this.operatorExpecting && chr in this.operators) {
          this.node = {
            type: "operator",
            value: chr
          };
          this.list.push(this.node);
          this.node = null;
          this.operatorExpecting = this.operators[chr];
          this.escaped = false;
          return;
        } else if (this.operatorExpecting === '"' && chr === "\\") {
          this.escaped = true;
          return;
        }
        if (!this.node) {
          this.node = {
            type: "text",
            value: ""
          };
          this.list.push(this.node);
        }
        if (chr === "\n") {
          chr = " ";
        }
        if (chr.charCodeAt(0) >= 33 || [" ", "	"].includes(chr)) {
          this.node.value += chr;
        }
        this.escaped = false;
      }
    };
    MAX_NESTED_GROUP_DEPTH = 50;
    address_parser_default = addressParser;
  }
});

// node_modules/postal-mime/src/base64-encoder.js
function base64ArrayBuffer(arrayBuffer) {
  var base64 = "";
  var encodings = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var bytes = new Uint8Array(arrayBuffer);
  var byteLength = bytes.byteLength;
  var byteRemainder = byteLength % 3;
  var mainLength = byteLength - byteRemainder;
  var a, b2, c, d;
  var chunk;
  for (var i = 0; i < mainLength; i = i + 3) {
    chunk = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
    a = (chunk & 16515072) >> 18;
    b2 = (chunk & 258048) >> 12;
    c = (chunk & 4032) >> 6;
    d = chunk & 63;
    base64 += encodings[a] + encodings[b2] + encodings[c] + encodings[d];
  }
  if (byteRemainder == 1) {
    chunk = bytes[mainLength];
    a = (chunk & 252) >> 2;
    b2 = (chunk & 3) << 4;
    base64 += encodings[a] + encodings[b2] + "==";
  } else if (byteRemainder == 2) {
    chunk = bytes[mainLength] << 8 | bytes[mainLength + 1];
    a = (chunk & 64512) >> 10;
    b2 = (chunk & 1008) >> 4;
    c = (chunk & 15) << 2;
    base64 += encodings[a] + encodings[b2] + encodings[c] + "=";
  }
  return base64;
}
var init_base64_encoder = __esm({
  "node_modules/postal-mime/src/base64-encoder.js"() {
  }
});

// node_modules/postal-mime/src/postal-mime.js
function toCamelCase(key) {
  return key.replace(/-(.)/g, (o, c) => c.toUpperCase());
}
function parseLimitOption(value, defaultValue, name) {
  if (value === void 0 || value === null) {
    return defaultValue;
  }
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new TypeError(`${name} must be a non-negative integer`);
  }
  return value;
}
var MAX_NESTING_DEPTH, MAX_HEADERS_SIZE, MAX_RFC822_NESTING_DEPTH, PostalMime;
var init_postal_mime = __esm({
  "node_modules/postal-mime/src/postal-mime.js"() {
    init_mime_node();
    init_text_format();
    init_address_parser();
    init_decode_strings();
    init_base64_encoder();
    MAX_NESTING_DEPTH = 256;
    MAX_HEADERS_SIZE = 2 * 1024 * 1024;
    MAX_RFC822_NESTING_DEPTH = 10;
    PostalMime = class _PostalMime {
      // async so that an invalid option rejects the returned promise instead of throwing
      // synchronously, which would escape a `.catch()` chain
      static async parse(buf, options) {
        const parser = new _PostalMime(options);
        return parser.parse(buf);
      }
      // rfc822NestingDepth is internal state that nested parsers receive from their parent.
      // It is deliberately a separate argument rather than an option, so that forwarding a
      // caller supplied options object can not seed it and switch the recursion limit off.
      constructor(options, rfc822NestingDepth = 0) {
        this.options = options || {};
        this.mimeOptions = {
          maxNestingDepth: parseLimitOption(this.options.maxNestingDepth, MAX_NESTING_DEPTH, "maxNestingDepth"),
          maxHeadersSize: parseLimitOption(this.options.maxHeadersSize, MAX_HEADERS_SIZE, "maxHeadersSize")
        };
        this.maxRfc822NestingDepth = parseLimitOption(
          this.options.maxRfc822NestingDepth,
          MAX_RFC822_NESTING_DEPTH,
          "maxRfc822NestingDepth"
        );
        this.rfc822NestingDepth = rfc822NestingDepth;
        this.root = this.currentNode = new MimeNode({
          postalMime: this,
          ...this.mimeOptions
        });
        this.boundaries = [];
        this.textContent = {};
        this.attachments = [];
        this.attachmentEncoding = (this.options.attachmentEncoding || "").toString().replace(/[-_\s]/g, "").trim().toLowerCase() || "arraybuffer";
        this.started = false;
      }
      async finalize() {
        await this.root.finalize();
      }
      async processLine(line, isFinal) {
        let boundaries = this.boundaries;
        if (boundaries.length && line.length > 2 && line[0] === 45 && line[1] === 45) {
          for (let i = boundaries.length - 1; i >= 0; i--) {
            let boundary = boundaries[i];
            if (line.length < boundary.value.length + 2) {
              continue;
            }
            let boundaryMatches = true;
            for (let j = 0; j < boundary.value.length; j++) {
              if (line[j + 2] !== boundary.value[j]) {
                boundaryMatches = false;
                break;
              }
            }
            if (!boundaryMatches) {
              continue;
            }
            let boundaryEnd = boundary.value.length + 2;
            let isTerminator = false;
            if (line.length >= boundary.value.length + 4 && line[boundary.value.length + 2] === 45 && line[boundary.value.length + 3] === 45) {
              isTerminator = true;
              boundaryEnd = boundary.value.length + 4;
            }
            let hasValidTrailing = true;
            for (let j = boundaryEnd; j < line.length; j++) {
              if (line[j] !== 32 && line[j] !== 9) {
                hasValidTrailing = false;
                break;
              }
            }
            if (!hasValidTrailing) {
              continue;
            }
            if (isTerminator) {
              await boundary.node.finalize();
              this.currentNode = boundary.node.parentNode || this.root;
            } else {
              await boundary.node.finalizeChildNodes();
              this.currentNode = new MimeNode({
                postalMime: this,
                parentNode: boundary.node,
                parentMultipartType: boundary.node.contentType.multipart,
                ...this.mimeOptions
              });
            }
            if (isFinal) {
              return this.finalize();
            }
            return;
          }
        }
        this.currentNode.feed(line);
        if (isFinal) {
          return this.finalize();
        }
      }
      readLine() {
        let startPos = this.readPos;
        let endPos = this.readPos;
        while (this.readPos < this.av.length) {
          const c = this.av[this.readPos++];
          if (c !== 13 && c !== 10) {
            endPos = this.readPos;
          }
          if (c === 10) {
            return {
              bytes: new Uint8Array(this.buf, startPos, endPos - startPos),
              done: this.readPos >= this.av.length
            };
          }
        }
        return {
          bytes: new Uint8Array(this.buf, startPos, endPos - startPos),
          done: this.readPos >= this.av.length
        };
      }
      async processNodeTree() {
        let textContent = {};
        let textTypes = /* @__PURE__ */ new Set();
        let textMap = this.textMap = /* @__PURE__ */ new Map();
        let forceRfc822Attachments = this.forceRfc822Attachments();
        let walk = async (node, alternative, related) => {
          alternative = alternative || false;
          related = related || false;
          if (!node.contentType.multipart) {
            const inlineRfc822 = this.isInlineMessageRfc822(node) && !forceRfc822Attachments;
            const rfc822DepthExceeded = inlineRfc822 && this.rfc822NestingDepth >= this.maxRfc822NestingDepth;
            if (inlineRfc822 && !rfc822DepthExceeded) {
              const subParser = new _PostalMime(
                {
                  // Only the limits are inherited. Options that decide how a part
                  // is classified stay with the parser that was configured.
                  ...this.mimeOptions,
                  maxRfc822NestingDepth: this.maxRfc822NestingDepth,
                  // attachments are encoded by the parent parser, keep raw buffers here
                  attachmentEncoding: "arraybuffer"
                },
                this.rfc822NestingDepth + 1
              );
              node.subMessage = await subParser.parse(node.content);
              if (!textMap.has(node)) {
                textMap.set(node, {});
              }
              let textEntry = textMap.get(node);
              if (node.subMessage.text || !node.subMessage.html) {
                textEntry.plain = textEntry.plain || [];
                textEntry.plain.push({ type: "subMessage", value: node.subMessage });
                textTypes.add("plain");
              }
              if (node.subMessage.html) {
                textEntry.html = textEntry.html || [];
                textEntry.html.push({ type: "subMessage", value: node.subMessage });
                textTypes.add("html");
              }
              if (subParser.textMap) {
                subParser.textMap.forEach((subTextEntry, subTextNode) => {
                  textMap.set(subTextNode, subTextEntry);
                });
              }
              for (let attachment of node.subMessage.attachments || []) {
                this.attachments.push(attachment);
              }
            } else if (this.isInlineTextNode(node)) {
              let textType = node.contentType.parsed.value.substr(node.contentType.parsed.value.indexOf("/") + 1);
              let selectorNode = alternative || node;
              if (!textMap.has(selectorNode)) {
                textMap.set(selectorNode, {});
              }
              let textEntry = textMap.get(selectorNode);
              textEntry[textType] = textEntry[textType] || [];
              textEntry[textType].push({ type: "text", value: node.getTextContent() });
              textTypes.add(textType);
            } else if (node.content) {
              const filename = node.contentDisposition?.parsed?.params?.filename || node.contentType.parsed.params.name || null;
              const attachment = {
                filename: filename ? decodeWords(filename) : null,
                mimeType: node.contentType.parsed.value,
                disposition: node.contentDisposition?.parsed?.value || null
              };
              if (related && node.contentId && !rfc822DepthExceeded) {
                attachment.related = true;
              }
              if (rfc822DepthExceeded) {
                attachment.rfc822DepthExceeded = true;
              }
              if (node.contentDescription) {
                attachment.description = node.contentDescription;
              }
              if (node.contentId) {
                attachment.contentId = node.contentId;
              }
              switch (node.contentType.parsed.value) {
                // Special handling for calendar events
                case "text/calendar":
                case "application/ics": {
                  if (node.contentType.parsed.params.method) {
                    attachment.method = node.contentType.parsed.params.method.toString().toUpperCase().trim();
                  }
                  const decodedText = node.getTextContent().replace(/\r?\n/g, "\n").replace(/\n*$/, "\n");
                  attachment.content = textEncoder.encode(decodedText);
                  break;
                }
                // Regular attachments
                default:
                  attachment.content = node.content;
              }
              this.attachments.push(attachment);
            }
          } else if (node.contentType.multipart === "alternative") {
            alternative = node;
          } else if (node.contentType.multipart === "related") {
            related = node;
          }
          for (let childNode of node.childNodes) {
            await walk(childNode, alternative, related);
          }
        };
        await walk(this.root, false, false);
        textMap.forEach((mapEntry2) => {
          textTypes.forEach((textType) => {
            if (!textContent[textType]) {
              textContent[textType] = [];
            }
            if (mapEntry2[textType]) {
              mapEntry2[textType].forEach((textEntry) => {
                switch (textEntry.type) {
                  case "text":
                    textContent[textType].push(textEntry.value);
                    break;
                  case "subMessage":
                    {
                      switch (textType) {
                        case "html":
                          textContent[textType].push(formatHtmlHeader(textEntry.value));
                          break;
                        case "plain":
                          textContent[textType].push(formatTextHeader(textEntry.value));
                          break;
                      }
                    }
                    break;
                }
              });
            } else {
              let alternativeType;
              switch (textType) {
                case "html":
                  alternativeType = "plain";
                  break;
                case "plain":
                  alternativeType = "html";
                  break;
              }
              (mapEntry2[alternativeType] || []).forEach((textEntry) => {
                switch (textEntry.type) {
                  case "text":
                    switch (textType) {
                      case "html":
                        textContent[textType].push(textToHtml(textEntry.value));
                        break;
                      case "plain":
                        textContent[textType].push(htmlToText(textEntry.value));
                        break;
                    }
                    break;
                  case "subMessage":
                    {
                      switch (textType) {
                        case "html":
                          textContent[textType].push(formatHtmlHeader(textEntry.value));
                          break;
                        case "plain":
                          textContent[textType].push(formatTextHeader(textEntry.value));
                          break;
                      }
                    }
                    break;
                }
              });
            }
          });
        });
        Object.keys(textContent).forEach((textType) => {
          textContent[textType] = textContent[textType].join("\n");
        });
        this.textContent = textContent;
      }
      isInlineTextNode(node) {
        if (node.contentDisposition?.parsed?.value === "attachment") {
          return false;
        }
        switch (node.contentType.parsed?.value) {
          case "text/html":
          case "text/plain":
            return true;
          case "text/calendar":
          case "text/csv":
          default:
            return false;
        }
      }
      isInlineMessageRfc822(node) {
        if (node.contentType.parsed?.value !== "message/rfc822") {
          return false;
        }
        let disposition = node.contentDisposition?.parsed?.value || (this.options.rfc822Attachments ? "attachment" : "inline");
        return disposition === "inline";
      }
      // Check if this is a specially crafted report email where message/rfc822 content should not be inlined
      forceRfc822Attachments() {
        if (this.options.forceRfc822Attachments) {
          return true;
        }
        let forceRfc822Attachments = false;
        let walk = (node) => {
          if (!node.contentType.multipart) {
            if (node.contentType.parsed && ["message/delivery-status", "message/feedback-report"].includes(node.contentType.parsed.value)) {
              forceRfc822Attachments = true;
            }
          }
          for (let childNode of node.childNodes) {
            walk(childNode);
          }
        };
        walk(this.root);
        return forceRfc822Attachments;
      }
      async resolveStream(stream) {
        let chunkLen = 0;
        let chunks = [];
        const reader = stream.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          chunks.push(value);
          chunkLen += value.length;
        }
        const result = new Uint8Array(chunkLen);
        let chunkPointer = 0;
        for (let chunk of chunks) {
          result.set(chunk, chunkPointer);
          chunkPointer += chunk.length;
        }
        return result;
      }
      async parse(buf) {
        if (this.started) {
          throw new Error("Can not reuse parser, create a new PostalMime object");
        }
        this.started = true;
        if (buf && typeof buf.getReader === "function") {
          buf = await this.resolveStream(buf);
        }
        buf = buf || new ArrayBuffer(0);
        if (typeof buf === "string") {
          buf = textEncoder.encode(buf);
        }
        if (buf instanceof Blob || Object.prototype.toString.call(buf) === "[object Blob]") {
          buf = await blobToArrayBuffer(buf);
        }
        if (buf.buffer instanceof ArrayBuffer) {
          buf = new Uint8Array(buf).buffer;
        }
        this.buf = buf;
        this.av = new Uint8Array(buf);
        this.readPos = 0;
        while (this.readPos < this.av.length) {
          const line = this.readLine();
          await this.processLine(line.bytes, line.done);
        }
        await this.processNodeTree();
        const message = {
          headers: this.root.headers.map((entry) => ({ key: entry.key, originalKey: entry.originalKey, value: entry.value })).reverse()
        };
        for (const key of ["from", "sender"]) {
          const addressHeader = this.root.headers.find((line) => line.key === key);
          if (addressHeader && addressHeader.value) {
            const addresses = address_parser_default(addressHeader.value);
            if (addresses && addresses.length) {
              message[key] = addresses[0];
            }
          }
        }
        for (const key of ["delivered-to", "return-path"]) {
          const addressHeader = this.root.headers.find((line) => line.key === key);
          if (addressHeader && addressHeader.value) {
            const addresses = address_parser_default(addressHeader.value);
            if (addresses && addresses.length && addresses[0].address) {
              const camelKey = toCamelCase(key);
              message[camelKey] = addresses[0].address;
            }
          }
        }
        for (const key of ["to", "cc", "bcc", "reply-to"]) {
          const addressHeaders = this.root.headers.filter((line) => line.key === key);
          let addresses = [];
          addressHeaders.filter((entry) => entry && entry.value).map((entry) => address_parser_default(entry.value)).forEach((parsed) => addresses = addresses.concat(parsed || []));
          if (addresses && addresses.length) {
            const camelKey = toCamelCase(key);
            message[camelKey] = addresses;
          }
        }
        for (const key of ["subject", "message-id", "in-reply-to", "references"]) {
          const header2 = this.root.headers.find((line) => line.key === key);
          if (header2 && header2.value) {
            const camelKey = toCamelCase(key);
            message[camelKey] = decodeWords(header2.value);
          }
        }
        let dateHeader = this.root.headers.find((line) => line.key === "date");
        if (dateHeader) {
          let date = new Date(dateHeader.value);
          if (date.toString() === "Invalid Date") {
            date = dateHeader.value;
          } else {
            date = date.toISOString();
          }
          message.date = date;
        }
        if (this.textContent?.html) {
          message.html = this.textContent.html;
        }
        if (this.textContent?.plain) {
          message.text = this.textContent.plain;
        }
        message.attachments = this.attachments;
        message.headerLines = (this.root.rawHeaderLines || []).slice().reverse();
        switch (this.attachmentEncoding) {
          case "arraybuffer":
            break;
          case "base64":
            for (let attachment of message.attachments || []) {
              if (attachment?.content) {
                attachment.content = base64ArrayBuffer(attachment.content);
                attachment.encoding = "base64";
              }
            }
            break;
          case "utf8":
            let attachmentDecoder = new TextDecoder("utf8");
            for (let attachment of message.attachments || []) {
              if (attachment?.content) {
                attachment.content = attachmentDecoder.decode(attachment.content);
                attachment.encoding = "utf8";
              }
            }
            break;
          default:
            throw new Error("Unknown attachment encoding");
        }
        return message;
      }
    };
  }
});

// node_modules/@stablelib/base64/lib/base64.js
var require_base64 = __commonJS({
  "node_modules/@stablelib/base64/lib/base64.js"(exports) {
    "use strict";
    var __extends = exports && exports.__extends || /* @__PURE__ */ (function() {
      var extendStatics = function(d, b2) {
        extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d2, b3) {
          d2.__proto__ = b3;
        } || function(d2, b3) {
          for (var p in b3) if (b3.hasOwnProperty(p)) d2[p] = b3[p];
        };
        return extendStatics(d, b2);
      };
      return function(d, b2) {
        extendStatics(d, b2);
        function __() {
          this.constructor = d;
        }
        d.prototype = b2 === null ? Object.create(b2) : (__.prototype = b2.prototype, new __());
      };
    })();
    Object.defineProperty(exports, "__esModule", { value: true });
    var INVALID_BYTE = 256;
    var Coder = (
      /** @class */
      (function() {
        function Coder2(_paddingCharacter) {
          if (_paddingCharacter === void 0) {
            _paddingCharacter = "=";
          }
          this._paddingCharacter = _paddingCharacter;
        }
        Coder2.prototype.encodedLength = function(length) {
          if (!this._paddingCharacter) {
            return (length * 8 + 5) / 6 | 0;
          }
          return (length + 2) / 3 * 4 | 0;
        };
        Coder2.prototype.encode = function(data) {
          var out = "";
          var i = 0;
          for (; i < data.length - 2; i += 3) {
            var c = data[i] << 16 | data[i + 1] << 8 | data[i + 2];
            out += this._encodeByte(c >>> 3 * 6 & 63);
            out += this._encodeByte(c >>> 2 * 6 & 63);
            out += this._encodeByte(c >>> 1 * 6 & 63);
            out += this._encodeByte(c >>> 0 * 6 & 63);
          }
          var left = data.length - i;
          if (left > 0) {
            var c = data[i] << 16 | (left === 2 ? data[i + 1] << 8 : 0);
            out += this._encodeByte(c >>> 3 * 6 & 63);
            out += this._encodeByte(c >>> 2 * 6 & 63);
            if (left === 2) {
              out += this._encodeByte(c >>> 1 * 6 & 63);
            } else {
              out += this._paddingCharacter || "";
            }
            out += this._paddingCharacter || "";
          }
          return out;
        };
        Coder2.prototype.maxDecodedLength = function(length) {
          if (!this._paddingCharacter) {
            return (length * 6 + 7) / 8 | 0;
          }
          return length / 4 * 3 | 0;
        };
        Coder2.prototype.decodedLength = function(s) {
          return this.maxDecodedLength(s.length - this._getPaddingLength(s));
        };
        Coder2.prototype.decode = function(s) {
          if (s.length === 0) {
            return new Uint8Array(0);
          }
          var paddingLength = this._getPaddingLength(s);
          var length = s.length - paddingLength;
          var out = new Uint8Array(this.maxDecodedLength(length));
          var op = 0;
          var i = 0;
          var haveBad = 0;
          var v0 = 0, v1 = 0, v2 = 0, v3 = 0;
          for (; i < length - 4; i += 4) {
            v0 = this._decodeChar(s.charCodeAt(i + 0));
            v1 = this._decodeChar(s.charCodeAt(i + 1));
            v2 = this._decodeChar(s.charCodeAt(i + 2));
            v3 = this._decodeChar(s.charCodeAt(i + 3));
            out[op++] = v0 << 2 | v1 >>> 4;
            out[op++] = v1 << 4 | v2 >>> 2;
            out[op++] = v2 << 6 | v3;
            haveBad |= v0 & INVALID_BYTE;
            haveBad |= v1 & INVALID_BYTE;
            haveBad |= v2 & INVALID_BYTE;
            haveBad |= v3 & INVALID_BYTE;
          }
          if (i < length - 1) {
            v0 = this._decodeChar(s.charCodeAt(i));
            v1 = this._decodeChar(s.charCodeAt(i + 1));
            out[op++] = v0 << 2 | v1 >>> 4;
            haveBad |= v0 & INVALID_BYTE;
            haveBad |= v1 & INVALID_BYTE;
          }
          if (i < length - 2) {
            v2 = this._decodeChar(s.charCodeAt(i + 2));
            out[op++] = v1 << 4 | v2 >>> 2;
            haveBad |= v2 & INVALID_BYTE;
          }
          if (i < length - 3) {
            v3 = this._decodeChar(s.charCodeAt(i + 3));
            out[op++] = v2 << 6 | v3;
            haveBad |= v3 & INVALID_BYTE;
          }
          if (haveBad !== 0) {
            throw new Error("Base64Coder: incorrect characters for decoding");
          }
          return out;
        };
        Coder2.prototype._encodeByte = function(b2) {
          var result = b2;
          result += 65;
          result += 25 - b2 >>> 8 & 0 - 65 - 26 + 97;
          result += 51 - b2 >>> 8 & 26 - 97 - 52 + 48;
          result += 61 - b2 >>> 8 & 52 - 48 - 62 + 43;
          result += 62 - b2 >>> 8 & 62 - 43 - 63 + 47;
          return String.fromCharCode(result);
        };
        Coder2.prototype._decodeChar = function(c) {
          var result = INVALID_BYTE;
          result += (42 - c & c - 44) >>> 8 & -INVALID_BYTE + c - 43 + 62;
          result += (46 - c & c - 48) >>> 8 & -INVALID_BYTE + c - 47 + 63;
          result += (47 - c & c - 58) >>> 8 & -INVALID_BYTE + c - 48 + 52;
          result += (64 - c & c - 91) >>> 8 & -INVALID_BYTE + c - 65 + 0;
          result += (96 - c & c - 123) >>> 8 & -INVALID_BYTE + c - 97 + 26;
          return result;
        };
        Coder2.prototype._getPaddingLength = function(s) {
          var paddingLength = 0;
          if (this._paddingCharacter) {
            for (var i = s.length - 1; i >= 0; i--) {
              if (s[i] !== this._paddingCharacter) {
                break;
              }
              paddingLength++;
            }
            if (s.length < 4 || paddingLength > 2) {
              throw new Error("Base64Coder: incorrect padding");
            }
          }
          return paddingLength;
        };
        return Coder2;
      })()
    );
    exports.Coder = Coder;
    var stdCoder = new Coder();
    function encode(data) {
      return stdCoder.encode(data);
    }
    exports.encode = encode;
    function decode(s) {
      return stdCoder.decode(s);
    }
    exports.decode = decode;
    var URLSafeCoder = (
      /** @class */
      (function(_super) {
        __extends(URLSafeCoder2, _super);
        function URLSafeCoder2() {
          return _super !== null && _super.apply(this, arguments) || this;
        }
        URLSafeCoder2.prototype._encodeByte = function(b2) {
          var result = b2;
          result += 65;
          result += 25 - b2 >>> 8 & 0 - 65 - 26 + 97;
          result += 51 - b2 >>> 8 & 26 - 97 - 52 + 48;
          result += 61 - b2 >>> 8 & 52 - 48 - 62 + 45;
          result += 62 - b2 >>> 8 & 62 - 45 - 63 + 95;
          return String.fromCharCode(result);
        };
        URLSafeCoder2.prototype._decodeChar = function(c) {
          var result = INVALID_BYTE;
          result += (44 - c & c - 46) >>> 8 & -INVALID_BYTE + c - 45 + 62;
          result += (94 - c & c - 96) >>> 8 & -INVALID_BYTE + c - 95 + 63;
          result += (47 - c & c - 58) >>> 8 & -INVALID_BYTE + c - 48 + 52;
          result += (64 - c & c - 91) >>> 8 & -INVALID_BYTE + c - 65 + 0;
          result += (96 - c & c - 123) >>> 8 & -INVALID_BYTE + c - 97 + 26;
          return result;
        };
        return URLSafeCoder2;
      })(Coder)
    );
    exports.URLSafeCoder = URLSafeCoder;
    var urlSafeCoder = new URLSafeCoder();
    function encodeURLSafe(data) {
      return urlSafeCoder.encode(data);
    }
    exports.encodeURLSafe = encodeURLSafe;
    function decodeURLSafe(s) {
      return urlSafeCoder.decode(s);
    }
    exports.decodeURLSafe = decodeURLSafe;
    exports.encodedLength = function(length) {
      return stdCoder.encodedLength(length);
    };
    exports.maxDecodedLength = function(length) {
      return stdCoder.maxDecodedLength(length);
    };
    exports.decodedLength = function(s) {
      return stdCoder.decodedLength(s);
    };
  }
});

// node_modules/fast-sha256/sha256.js
var require_sha256 = __commonJS({
  "node_modules/fast-sha256/sha256.js"(exports, module) {
    (function(root, factory) {
      var exports2 = {};
      factory(exports2);
      var sha2563 = exports2["default"];
      for (var k in exports2) {
        sha2563[k] = exports2[k];
      }
      if (typeof module === "object" && typeof module.exports === "object") {
        module.exports = sha2563;
      } else if (typeof define === "function" && define.amd) {
        define(function() {
          return sha2563;
        });
      } else {
        root.sha256 = sha2563;
      }
    })(exports, function(exports2) {
      "use strict";
      exports2.__esModule = true;
      exports2.digestLength = 32;
      exports2.blockSize = 64;
      var K = new Uint32Array([
        1116352408,
        1899447441,
        3049323471,
        3921009573,
        961987163,
        1508970993,
        2453635748,
        2870763221,
        3624381080,
        310598401,
        607225278,
        1426881987,
        1925078388,
        2162078206,
        2614888103,
        3248222580,
        3835390401,
        4022224774,
        264347078,
        604807628,
        770255983,
        1249150122,
        1555081692,
        1996064986,
        2554220882,
        2821834349,
        2952996808,
        3210313671,
        3336571891,
        3584528711,
        113926993,
        338241895,
        666307205,
        773529912,
        1294757372,
        1396182291,
        1695183700,
        1986661051,
        2177026350,
        2456956037,
        2730485921,
        2820302411,
        3259730800,
        3345764771,
        3516065817,
        3600352804,
        4094571909,
        275423344,
        430227734,
        506948616,
        659060556,
        883997877,
        958139571,
        1322822218,
        1537002063,
        1747873779,
        1955562222,
        2024104815,
        2227730452,
        2361852424,
        2428436474,
        2756734187,
        3204031479,
        3329325298
      ]);
      function hashBlocks(w, v, p, pos, len) {
        var a, b2, c, d, e, f, g, h, u, i, j, t1, t2;
        while (len >= 64) {
          a = v[0];
          b2 = v[1];
          c = v[2];
          d = v[3];
          e = v[4];
          f = v[5];
          g = v[6];
          h = v[7];
          for (i = 0; i < 16; i++) {
            j = pos + i * 4;
            w[i] = (p[j] & 255) << 24 | (p[j + 1] & 255) << 16 | (p[j + 2] & 255) << 8 | p[j + 3] & 255;
          }
          for (i = 16; i < 64; i++) {
            u = w[i - 2];
            t1 = (u >>> 17 | u << 32 - 17) ^ (u >>> 19 | u << 32 - 19) ^ u >>> 10;
            u = w[i - 15];
            t2 = (u >>> 7 | u << 32 - 7) ^ (u >>> 18 | u << 32 - 18) ^ u >>> 3;
            w[i] = (t1 + w[i - 7] | 0) + (t2 + w[i - 16] | 0);
          }
          for (i = 0; i < 64; i++) {
            t1 = (((e >>> 6 | e << 32 - 6) ^ (e >>> 11 | e << 32 - 11) ^ (e >>> 25 | e << 32 - 25)) + (e & f ^ ~e & g) | 0) + (h + (K[i] + w[i] | 0) | 0) | 0;
            t2 = ((a >>> 2 | a << 32 - 2) ^ (a >>> 13 | a << 32 - 13) ^ (a >>> 22 | a << 32 - 22)) + (a & b2 ^ a & c ^ b2 & c) | 0;
            h = g;
            g = f;
            f = e;
            e = d + t1 | 0;
            d = c;
            c = b2;
            b2 = a;
            a = t1 + t2 | 0;
          }
          v[0] += a;
          v[1] += b2;
          v[2] += c;
          v[3] += d;
          v[4] += e;
          v[5] += f;
          v[6] += g;
          v[7] += h;
          pos += 64;
          len -= 64;
        }
        return pos;
      }
      var Hash = (
        /** @class */
        (function() {
          function Hash2() {
            this.digestLength = exports2.digestLength;
            this.blockSize = exports2.blockSize;
            this.state = new Int32Array(8);
            this.temp = new Int32Array(64);
            this.buffer = new Uint8Array(128);
            this.bufferLength = 0;
            this.bytesHashed = 0;
            this.finished = false;
            this.reset();
          }
          Hash2.prototype.reset = function() {
            this.state[0] = 1779033703;
            this.state[1] = 3144134277;
            this.state[2] = 1013904242;
            this.state[3] = 2773480762;
            this.state[4] = 1359893119;
            this.state[5] = 2600822924;
            this.state[6] = 528734635;
            this.state[7] = 1541459225;
            this.bufferLength = 0;
            this.bytesHashed = 0;
            this.finished = false;
            return this;
          };
          Hash2.prototype.clean = function() {
            for (var i = 0; i < this.buffer.length; i++) {
              this.buffer[i] = 0;
            }
            for (var i = 0; i < this.temp.length; i++) {
              this.temp[i] = 0;
            }
            this.reset();
          };
          Hash2.prototype.update = function(data, dataLength) {
            if (dataLength === void 0) {
              dataLength = data.length;
            }
            if (this.finished) {
              throw new Error("SHA256: can't update because hash was finished.");
            }
            var dataPos = 0;
            this.bytesHashed += dataLength;
            if (this.bufferLength > 0) {
              while (this.bufferLength < 64 && dataLength > 0) {
                this.buffer[this.bufferLength++] = data[dataPos++];
                dataLength--;
              }
              if (this.bufferLength === 64) {
                hashBlocks(this.temp, this.state, this.buffer, 0, 64);
                this.bufferLength = 0;
              }
            }
            if (dataLength >= 64) {
              dataPos = hashBlocks(this.temp, this.state, data, dataPos, dataLength);
              dataLength %= 64;
            }
            while (dataLength > 0) {
              this.buffer[this.bufferLength++] = data[dataPos++];
              dataLength--;
            }
            return this;
          };
          Hash2.prototype.finish = function(out) {
            if (!this.finished) {
              var bytesHashed = this.bytesHashed;
              var left = this.bufferLength;
              var bitLenHi = bytesHashed / 536870912 | 0;
              var bitLenLo = bytesHashed << 3;
              var padLength = bytesHashed % 64 < 56 ? 64 : 128;
              this.buffer[left] = 128;
              for (var i = left + 1; i < padLength - 8; i++) {
                this.buffer[i] = 0;
              }
              this.buffer[padLength - 8] = bitLenHi >>> 24 & 255;
              this.buffer[padLength - 7] = bitLenHi >>> 16 & 255;
              this.buffer[padLength - 6] = bitLenHi >>> 8 & 255;
              this.buffer[padLength - 5] = bitLenHi >>> 0 & 255;
              this.buffer[padLength - 4] = bitLenLo >>> 24 & 255;
              this.buffer[padLength - 3] = bitLenLo >>> 16 & 255;
              this.buffer[padLength - 2] = bitLenLo >>> 8 & 255;
              this.buffer[padLength - 1] = bitLenLo >>> 0 & 255;
              hashBlocks(this.temp, this.state, this.buffer, 0, padLength);
              this.finished = true;
            }
            for (var i = 0; i < 8; i++) {
              out[i * 4 + 0] = this.state[i] >>> 24 & 255;
              out[i * 4 + 1] = this.state[i] >>> 16 & 255;
              out[i * 4 + 2] = this.state[i] >>> 8 & 255;
              out[i * 4 + 3] = this.state[i] >>> 0 & 255;
            }
            return this;
          };
          Hash2.prototype.digest = function() {
            var out = new Uint8Array(this.digestLength);
            this.finish(out);
            return out;
          };
          Hash2.prototype._saveState = function(out) {
            for (var i = 0; i < this.state.length; i++) {
              out[i] = this.state[i];
            }
          };
          Hash2.prototype._restoreState = function(from, bytesHashed) {
            for (var i = 0; i < this.state.length; i++) {
              this.state[i] = from[i];
            }
            this.bytesHashed = bytesHashed;
            this.finished = false;
            this.bufferLength = 0;
          };
          return Hash2;
        })()
      );
      exports2.Hash = Hash;
      var HMAC = (
        /** @class */
        (function() {
          function HMAC2(key) {
            this.inner = new Hash();
            this.outer = new Hash();
            this.blockSize = this.inner.blockSize;
            this.digestLength = this.inner.digestLength;
            var pad = new Uint8Array(this.blockSize);
            if (key.length > this.blockSize) {
              new Hash().update(key).finish(pad).clean();
            } else {
              for (var i = 0; i < key.length; i++) {
                pad[i] = key[i];
              }
            }
            for (var i = 0; i < pad.length; i++) {
              pad[i] ^= 54;
            }
            this.inner.update(pad);
            for (var i = 0; i < pad.length; i++) {
              pad[i] ^= 54 ^ 92;
            }
            this.outer.update(pad);
            this.istate = new Uint32Array(8);
            this.ostate = new Uint32Array(8);
            this.inner._saveState(this.istate);
            this.outer._saveState(this.ostate);
            for (var i = 0; i < pad.length; i++) {
              pad[i] = 0;
            }
          }
          HMAC2.prototype.reset = function() {
            this.inner._restoreState(this.istate, this.inner.blockSize);
            this.outer._restoreState(this.ostate, this.outer.blockSize);
            return this;
          };
          HMAC2.prototype.clean = function() {
            for (var i = 0; i < this.istate.length; i++) {
              this.ostate[i] = this.istate[i] = 0;
            }
            this.inner.clean();
            this.outer.clean();
          };
          HMAC2.prototype.update = function(data) {
            this.inner.update(data);
            return this;
          };
          HMAC2.prototype.finish = function(out) {
            if (this.outer.finished) {
              this.outer.finish(out);
            } else {
              this.inner.finish(out);
              this.outer.update(out, this.digestLength).finish(out);
            }
            return this;
          };
          HMAC2.prototype.digest = function() {
            var out = new Uint8Array(this.digestLength);
            this.finish(out);
            return out;
          };
          return HMAC2;
        })()
      );
      exports2.HMAC = HMAC;
      function hash(data) {
        var h = new Hash().update(data);
        var digest = h.digest();
        h.clean();
        return digest;
      }
      exports2.hash = hash;
      exports2["default"] = hash;
      function hmac2(key, data) {
        var h = new HMAC(key).update(data);
        var digest = h.digest();
        h.clean();
        return digest;
      }
      exports2.hmac = hmac2;
      function fillBuffer(buffer2, hmac3, info, counter) {
        var num = counter[0];
        if (num === 0) {
          throw new Error("hkdf: cannot expand more");
        }
        hmac3.reset();
        if (num > 1) {
          hmac3.update(buffer2);
        }
        if (info) {
          hmac3.update(info);
        }
        hmac3.update(counter);
        hmac3.finish(buffer2);
        counter[0]++;
      }
      var hkdfSalt = new Uint8Array(exports2.digestLength);
      function hkdf(key, salt, info, length) {
        if (salt === void 0) {
          salt = hkdfSalt;
        }
        if (length === void 0) {
          length = 32;
        }
        var counter = new Uint8Array([1]);
        var okm = hmac2(salt, key);
        var hmac_ = new HMAC(okm);
        var buffer2 = new Uint8Array(hmac_.digestLength);
        var bufpos = buffer2.length;
        var out = new Uint8Array(length);
        for (var i = 0; i < length; i++) {
          if (bufpos === buffer2.length) {
            fillBuffer(buffer2, hmac_, info, counter);
            bufpos = 0;
          }
          out[i] = buffer2[bufpos++];
        }
        hmac_.clean();
        buffer2.fill(0);
        counter.fill(0);
        return out;
      }
      exports2.hkdf = hkdf;
      function pbkdf2(password, salt, iterations, dkLen) {
        var prf = new HMAC(password);
        var len = prf.digestLength;
        var ctr = new Uint8Array(4);
        var t = new Uint8Array(len);
        var u = new Uint8Array(len);
        var dk = new Uint8Array(dkLen);
        for (var i = 0; i * len < dkLen; i++) {
          var c = i + 1;
          ctr[0] = c >>> 24 & 255;
          ctr[1] = c >>> 16 & 255;
          ctr[2] = c >>> 8 & 255;
          ctr[3] = c >>> 0 & 255;
          prf.reset();
          prf.update(salt);
          prf.update(ctr);
          prf.finish(u);
          for (var j = 0; j < len; j++) {
            t[j] = u[j];
          }
          for (var j = 2; j <= iterations; j++) {
            prf.reset();
            prf.update(u).finish(u);
            for (var k = 0; k < len; k++) {
              t[k] ^= u[k];
            }
          }
          for (var j = 0; j < len && i * len + j < dkLen; j++) {
            dk[i * len + j] = t[j];
          }
        }
        for (var i = 0; i < len; i++) {
          t[i] = u[i] = 0;
        }
        for (var i = 0; i < 4; i++) {
          ctr[i] = 0;
        }
        prf.clean();
        return dk;
      }
      exports2.pbkdf2 = pbkdf2;
    });
  }
});

// node_modules/standardwebhooks/dist/timing_safe_equal.js
var require_timing_safe_equal = __commonJS({
  "node_modules/standardwebhooks/dist/timing_safe_equal.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.timingSafeEqual = timingSafeEqual2;
    function assert(expr, msg = "") {
      if (!expr) {
        throw new Error(msg);
      }
    }
    function timingSafeEqual2(a, b2) {
      if (a.byteLength !== b2.byteLength) {
        return false;
      }
      if (!(a instanceof DataView)) {
        a = new DataView(ArrayBuffer.isView(a) ? a.buffer : a);
      }
      if (!(b2 instanceof DataView)) {
        b2 = new DataView(ArrayBuffer.isView(b2) ? b2.buffer : b2);
      }
      assert(a instanceof DataView);
      assert(b2 instanceof DataView);
      const length = a.byteLength;
      let out = 0;
      let i = -1;
      while (++i < length) {
        out |= a.getUint8(i) ^ b2.getUint8(i);
      }
      return out === 0;
    }
  }
});

// node_modules/standardwebhooks/dist/index.js
var require_dist = __commonJS({
  "node_modules/standardwebhooks/dist/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Webhook = exports.WebhookVerificationError = void 0;
    var base64 = require_base64();
    var sha2563 = require_sha256();
    var timing_safe_equal_1 = require_timing_safe_equal();
    var WEBHOOK_TOLERANCE_IN_SECONDS = 5 * 60;
    var ExtendableError = class _ExtendableError extends Error {
      constructor(message) {
        super(message);
        Object.setPrototypeOf(this, _ExtendableError.prototype);
        this.name = "ExtendableError";
        this.stack = new Error(message).stack;
      }
    };
    var WebhookVerificationError = class _WebhookVerificationError extends ExtendableError {
      constructor(message) {
        super(message);
        Object.setPrototypeOf(this, _WebhookVerificationError.prototype);
        this.name = "WebhookVerificationError";
      }
    };
    exports.WebhookVerificationError = WebhookVerificationError;
    var Webhook2 = class _Webhook {
      constructor(secret, options) {
        if ((options === null || options === void 0 ? void 0 : options.format) === "raw") {
          if (secret instanceof Uint8Array) {
            this.key = secret;
          } else {
            this.key = Uint8Array.from(secret, (c) => c.charCodeAt(0));
          }
        } else {
          if (typeof secret !== "string") {
            throw new Error("Expected secret to be of type string");
          }
          if (secret.startsWith(_Webhook.prefix)) {
            secret = secret.substring(_Webhook.prefix.length);
          }
          this.key = base64.decode(secret);
        }
        if (this.key.length === 0) {
          throw new Error("Secret can't be empty.");
        }
      }
      verify(payload, headers, options) {
        var _a;
        const jsonParse = (_a = options === null || options === void 0 ? void 0 : options.jsonParse) !== null && _a !== void 0 ? _a : true;
        const normalizedHeaders = {};
        for (const key of Object.keys(headers)) {
          normalizedHeaders[key.toLowerCase()] = headers[key];
        }
        const msgId = normalizedHeaders["webhook-id"];
        const msgSignature = normalizedHeaders["webhook-signature"];
        const msgTimestamp = normalizedHeaders["webhook-timestamp"];
        if (!msgSignature || !msgId || !msgTimestamp) {
          throw new WebhookVerificationError("Missing required headers");
        }
        const timestamp = this.verifyTimestamp(msgTimestamp);
        const computedSignature = this.sign(msgId, timestamp, payload);
        const expectedSignature = computedSignature.split(",")[1];
        const passedSignatures = msgSignature.split(" ");
        const encoder = new globalThis.TextEncoder();
        for (const versionedSignature of passedSignatures) {
          const [version2, signature] = versionedSignature.split(",");
          if (version2 !== "v1") {
            continue;
          }
          if ((0, timing_safe_equal_1.timingSafeEqual)(encoder.encode(signature), encoder.encode(expectedSignature))) {
            const payloadString = payload.toString();
            if (payloadString === "") {
              return void 0;
            }
            if (jsonParse) {
              return JSON.parse(payloadString);
            } else {
              return void 0;
            }
          }
        }
        throw new WebhookVerificationError("No matching signature found");
      }
      sign(msgId, timestamp, payload) {
        if (typeof payload === "string") {
        } else if (payload.constructor.name === "Buffer") {
          payload = payload.toString();
        } else {
          throw new Error("Expected payload to be of type string or Buffer.");
        }
        const encoder = new TextEncoder();
        const timestampNumber = Math.floor(timestamp.getTime() / 1e3);
        const toSign = encoder.encode(`${msgId}.${timestampNumber}.${payload}`);
        const expectedSignature = base64.encode(sha2563.hmac(this.key, toSign));
        return `v1,${expectedSignature}`;
      }
      verifyTimestamp(timestampHeader) {
        const now = Math.floor(Date.now() / 1e3);
        const timestamp = parseInt(timestampHeader, 10);
        if (Number.isNaN(timestamp)) {
          throw new WebhookVerificationError("Invalid Signature Headers");
        }
        if (now - timestamp > WEBHOOK_TOLERANCE_IN_SECONDS) {
          throw new WebhookVerificationError("Message timestamp too old");
        }
        if (timestamp > now + WEBHOOK_TOLERANCE_IN_SECONDS) {
          throw new WebhookVerificationError("Message timestamp too new");
        }
        return new Date(timestamp * 1e3);
      }
    };
    exports.Webhook = Webhook2;
    Webhook2.prefix = "whsec_";
  }
});

// node_modules/resend/dist/index.mjs
function buildPaginationUrl(base, options) {
  const queryString = buildPaginationQuery(options);
  return queryString ? `${base}?${queryString}` : base;
}
function buildPaginationQuery(options) {
  const searchParams = new URLSearchParams();
  if (options.limit !== void 0) searchParams.set("limit", options.limit.toString());
  if ("after" in options && options.after !== void 0) searchParams.set("after", options.after);
  if ("before" in options && options.before !== void 0) searchParams.set("before", options.before);
  return searchParams.toString();
}
function renameFields(config2, fields) {
  const result = {};
  for (const sdkField of Object.keys(fields)) result[fields[sdkField]] = config2[sdkField];
  return result;
}
function parseStepConfig(step) {
  switch (step.type) {
    case "trigger":
      return {
        key: step.key,
        type: step.type,
        config: renameFields(step.config, TRIGGER_FIELDS)
      };
    case "delay":
      return {
        key: step.key,
        type: step.type,
        config: step.config
      };
    case "send_email":
      return {
        key: step.key,
        type: step.type,
        config: renameFields(step.config, SEND_EMAIL_FIELDS)
      };
    case "wait_for_event":
      return {
        key: step.key,
        type: step.type,
        config: renameFields(step.config, WAIT_FOR_EVENT_FIELDS)
      };
    case "condition":
      return {
        key: step.key,
        type: step.type,
        config: step.config
      };
    case "contact_update":
      return {
        key: step.key,
        type: step.type,
        config: renameFields(step.config, CONTACT_UPDATE_FIELDS)
      };
    case "contact_delete":
      return {
        key: step.key,
        type: step.type,
        config: step.config
      };
    case "add_to_segment":
      return {
        key: step.key,
        type: step.type,
        config: renameFields(step.config, ADD_TO_SEGMENT_FIELDS)
      };
  }
}
function parseConnection(connection2) {
  return {
    from: connection2.from,
    to: connection2.to,
    type: connection2.type
  };
}
function parseAutomationToApiOptions(automation) {
  return {
    name: automation.name,
    status: automation.status,
    steps: automation.steps.map(parseStepConfig),
    connections: automation.connections.map(parseConnection)
  };
}
function parseEventToApiOptions(event) {
  return {
    event: event.event,
    contact_id: event.contactId,
    email: event.email,
    payload: event.payload
  };
}
function encodeBase64(bytes) {
  if (typeof Buffer !== "undefined") return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("base64");
  let binary = "";
  for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binary);
}
function parseAttachmentContent(content) {
  if (ArrayBuffer.isView(content)) return encodeBase64(new Uint8Array(content.buffer, content.byteOffset, content.byteLength));
  if (content instanceof ArrayBuffer) return encodeBase64(new Uint8Array(content));
  return content;
}
function parseAttachments(attachments) {
  return attachments?.map((attachment) => ({
    content: parseAttachmentContent(attachment.content),
    filename: attachment.filename,
    path: attachment.path,
    content_type: attachment.contentType,
    content_id: attachment.contentId
  }));
}
function parseEmailToApiOptions(email) {
  return {
    attachments: parseAttachments(email.attachments),
    bcc: email.bcc,
    cc: email.cc,
    from: email.from,
    headers: email.headers,
    html: email.html,
    reply_to: email.replyTo,
    scheduled_at: email.scheduledAt,
    subject: email.subject,
    tags: email.tags,
    text: email.text,
    to: email.to,
    template: email.template ? {
      id: email.template.id,
      variables: email.template.variables
    } : void 0,
    topic_id: email.topicId
  };
}
async function render(node) {
  let render2;
  try {
    ({ render: render2 } = await import("@react-email/render"));
  } catch {
    throw new Error("Failed to render React component. Make sure to install `@react-email/render` or `@react-email/components`.");
  }
  return render2(node);
}
function buildRecipientsQuery(options) {
  const { type, email, bounceType, ...pagination } = options;
  const searchParams = new URLSearchParams(buildPaginationQuery(pagination));
  searchParams.set("type", type);
  if (email !== void 0) searchParams.set("email", email);
  if (bounceType !== void 0) searchParams.set("bounce_type", bounceType);
  return searchParams.toString();
}
function stripIgnoredCharacters(requestPath) {
  let path = requestPath.replace(/[\t\n\r]/g, "");
  while (path.length > 0 && path.charCodeAt(path.length - 1) <= 32) path = path.slice(0, -1);
  return path;
}
function hasDotSegment(requestPath) {
  const [pathname] = stripIgnoredCharacters(requestPath).split(/[?#]/);
  return pathname.split(/[\\/]/).some((segment) => DOT_SEGMENT.test(segment));
}
function parseContactPropertyFromApi(contactProperty) {
  return {
    id: contactProperty.id,
    key: contactProperty.key,
    createdAt: contactProperty.created_at,
    type: contactProperty.type,
    fallbackValue: contactProperty.fallback_value
  };
}
function parseContactPropertyToApiOptions(contactProperty) {
  if ("key" in contactProperty) return {
    key: contactProperty.key,
    type: contactProperty.type,
    fallback_value: contactProperty.fallbackValue
  };
  return { fallback_value: contactProperty.fallbackValue };
}
function isLegacyCreateContactOptions(payload) {
  return "audienceId" in payload && Boolean(payload.audienceId);
}
function parseDomainToApiOptions(domain) {
  return {
    name: domain.name,
    region: domain.region,
    custom_return_path: domain.customReturnPath,
    capabilities: domain.capabilities,
    open_tracking: domain.openTracking,
    click_tracking: domain.clickTracking,
    tls: domain.tls,
    tracking_subdomain: domain.trackingSubdomain
  };
}
function buildMetricsQuery(options) {
  const params = {
    start_date: options.startDate,
    end_date: options.endDate,
    timezone: options.timezone,
    granularity: options.granularity,
    metrics: options.metrics?.join(","),
    dimensions: options.dimensions?.join(","),
    domain_id: options.domainId?.join(","),
    email_id: options.emailId?.join(","),
    broadcast_id: options.broadcastId?.join(",")
  };
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== void 0 && value !== "") searchParams.set(key, value);
  return searchParams.toString();
}
function buildInboxPath(selector) {
  const idOrEmail = selector?.inboxId ?? selector?.emailAddress;
  return idOrEmail ? `/inboxes/${encodeURIComponent(idOrEmail)}` : void 0;
}
function buildInboxCursorUrl(base, options = {}) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value === void 0) continue;
    searchParams.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }
  const queryString = searchParams.toString();
  return queryString ? `${base}?${queryString}` : base;
}
function buildSuppressionsQuery(options) {
  const { origin, ...pagination } = options;
  const searchParams = new URLSearchParams(buildPaginationQuery(pagination));
  if (origin) searchParams.set("origin", origin);
  return searchParams.toString();
}
function getPaginationQueryProperties(options = {}) {
  const query = new URLSearchParams();
  if (options.before) query.set("before", options.before);
  if (options.after) query.set("after", options.after);
  if (options.limit) query.set("limit", options.limit.toString());
  return query.size > 0 ? `?${query.toString()}` : "";
}
function parseVariables(variables) {
  return variables?.map((variable) => ({
    key: variable.key,
    type: variable.type,
    fallback_value: variable.fallbackValue
  }));
}
function parseTemplateToApiOptions(template) {
  return {
    name: "name" in template ? template.name : void 0,
    subject: template.subject,
    html: template.html,
    text: template.text,
    alias: template.alias,
    from: template.from,
    reply_to: template.replyTo,
    variables: parseVariables(template.variables)
  };
}
function getDefaultBaseUrl() {
  return typeof process !== "undefined" && process.env ? process.env.RESEND_BASE_URL || defaultBaseUrl : defaultBaseUrl;
}
function getDefaultUserAgent() {
  return typeof process !== "undefined" && process.env ? process.env.RESEND_USER_AGENT || defaultUserAgent : defaultUserAgent;
}
function isDebugEnabled() {
  return typeof process !== "undefined" && process.env ? process.env.RESEND_DEBUG === "true" : false;
}
var import_standardwebhooks, version, ApiKeys, AutomationRuns, TRIGGER_FIELDS, SEND_EMAIL_FIELDS, WAIT_FOR_EVENT_FIELDS, CONTACT_UPDATE_FIELDS, ADD_TO_SEGMENT_FIELDS, Automations, Batch$1, Broadcasts, DOT_SEGMENT, ContactProperties, ContactImports, ContactSegments, ContactTopics, Contacts, DomainClaims, Domains, Attachments$1, Attachments, Receiving, Emails, Events$1, missingInboxError, InboxAgent, InboxDrafts, InboxLabels, InboxThreadEmails, InboxThreadLabels, InboxThreads, Inboxes, Logs, OAuthGrants, Segments, Batch, missingIdentifierError, Suppressions, ChainableTemplateResult, Templates, Topics, Usage, Attempts, Events, Webhooks, defaultBaseUrl, defaultUserAgent, Resend;
var init_dist = __esm({
  "node_modules/resend/dist/index.mjs"() {
    init_postal_mime();
    import_standardwebhooks = __toESM(require_dist(), 1);
    version = "6.38.1";
    ApiKeys = class {
      constructor(resend) {
        this.resend = resend;
      }
      async create(payload, requestOptions = {}) {
        return await this.resend.post("/api-keys", payload, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/api-keys", options);
        return await this.resend.get(url, requestOptions);
      }
      async update(id, payload, requestOptions = {}) {
        return await this.resend.patch(`/api-keys/${id}`, payload, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        return await this.resend.delete(`/api-keys/${id}`, void 0, requestOptions);
      }
    };
    AutomationRuns = class {
      constructor(resend) {
        this.resend = resend;
      }
      async get(options, requestOptions = {}) {
        return await this.resend.get(`/automations/${options.automationId}/runs/${options.runId}`, requestOptions);
      }
      async list(options, requestOptions = {}) {
        const queryString = buildPaginationQuery(options);
        const searchParams = new URLSearchParams(queryString);
        if (options.status) {
          const statusValue = Array.isArray(options.status) ? options.status.join(",") : options.status;
          searchParams.set("status", statusValue);
        }
        const qs = searchParams.toString();
        const url = qs ? `/automations/${options.automationId}/runs?${qs}` : `/automations/${options.automationId}/runs`;
        return await this.resend.get(url, requestOptions);
      }
    };
    TRIGGER_FIELDS = { eventName: "event_name" };
    SEND_EMAIL_FIELDS = {
      template: "template",
      subject: "subject",
      from: "from",
      replyTo: "reply_to",
      topicId: "topic_id"
    };
    WAIT_FOR_EVENT_FIELDS = {
      eventName: "event_name",
      timeout: "timeout",
      filterRule: "filter_rule"
    };
    CONTACT_UPDATE_FIELDS = {
      firstName: "first_name",
      lastName: "last_name",
      unsubscribed: "unsubscribed",
      properties: "properties"
    };
    ADD_TO_SEGMENT_FIELDS = { segmentId: "segment_id" };
    Automations = class {
      constructor(resend) {
        this.resend = resend;
        this.runs = new AutomationRuns(this.resend);
      }
      async create(payload, requestOptions = {}) {
        return await this.resend.post("/automations", parseAutomationToApiOptions(payload), requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const params = [buildPaginationQuery(options)];
        if (options.status) params.push(`status=${encodeURIComponent(options.status)}`);
        const qs = params.filter(Boolean).join("&");
        const url = qs ? `/automations?${qs}` : "/automations";
        return await this.resend.get(url, requestOptions);
      }
      async get(id, requestOptions = {}) {
        return await this.resend.get(`/automations/${id}`, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        return await this.resend.delete(`/automations/${id}`, void 0, requestOptions);
      }
      async update(id, payload, requestOptions = {}) {
        const apiPayload = {};
        if (payload.name !== void 0) apiPayload.name = payload.name;
        if (payload.status !== void 0) apiPayload.status = payload.status;
        if (payload.steps !== void 0) apiPayload.steps = payload.steps.map(parseStepConfig);
        if (payload.connections !== void 0) apiPayload.connections = payload.connections.map(parseConnection);
        return await this.resend.patch(`/automations/${id}`, apiPayload, requestOptions);
      }
      async duplicate(id, requestOptions = {}) {
        return await this.resend.post(`/automations/${id}/duplicate`, void 0, requestOptions);
      }
      async stop(id, requestOptions = {}) {
        return await this.resend.post(`/automations/${id}/stop`, void 0, requestOptions);
      }
    };
    Batch$1 = class {
      constructor(resend) {
        this.resend = resend;
      }
      async send(payload, requestOptions) {
        return this.create(payload, requestOptions);
      }
      async create(payload, requestOptions) {
        const emails = [];
        for (const email of payload) {
          const body = { ...email };
          if (body.react) {
            body.html = await render(body.react);
            body.react = void 0;
          }
          emails.push(parseEmailToApiOptions(body));
        }
        const headers = new Headers({ "x-batch-validation": requestOptions?.batchValidation ?? "strict" });
        for (const [key, value] of new Headers(requestOptions?.headers || void 0)) headers.set(key, value);
        return await this.resend.post("/emails/batch", emails, {
          ...requestOptions,
          headers
        });
      }
    };
    Broadcasts = class {
      constructor(resend) {
        this.resend = resend;
      }
      async create(payload, requestOptions = {}) {
        const html = payload.react ? await render(payload.react) : payload.html;
        return await this.resend.post("/broadcasts", {
          name: payload.name,
          segment_id: payload.segmentId,
          audience_id: payload.audienceId,
          preview_text: payload.previewText,
          from: payload.from,
          html,
          reply_to: payload.replyTo,
          subject: payload.subject,
          text: payload.text,
          topic_id: payload.topicId,
          send: payload.send,
          scheduled_at: payload.scheduledAt
        }, requestOptions);
      }
      async send(id, payload, requestOptions = {}) {
        return await this.resend.post(`/broadcasts/${id}/send`, { scheduled_at: payload?.scheduledAt }, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/broadcasts", options);
        return await this.resend.get(url, requestOptions);
      }
      async get(id, requestOptions = {}) {
        return await this.resend.get(`/broadcasts/${id}`, requestOptions);
      }
      async recipients(id, options, requestOptions = {}) {
        const url = `/broadcasts/${id}/recipients?${buildRecipientsQuery(options)}`;
        return await this.resend.get(url, requestOptions);
      }
      async clickedLinks(id, options = {}, requestOptions = {}) {
        const url = buildPaginationUrl(`/broadcasts/${id}/clicked-links`, options);
        return await this.resend.get(url, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        return await this.resend.delete(`/broadcasts/${id}`, void 0, requestOptions);
      }
      async cancel(id, requestOptions = {}) {
        return await this.resend.post(`/broadcasts/${id}/cancel`, void 0, requestOptions);
      }
      async duplicate(id, requestOptions = {}) {
        return await this.resend.post(`/broadcasts/${id}/duplicate`, void 0, requestOptions);
      }
      async update(id, payload, requestOptions = {}) {
        const html = payload.react ? await render(payload.react) : payload.html;
        return await this.resend.patch(`/broadcasts/${id}`, {
          name: payload.name,
          segment_id: payload.segmentId,
          audience_id: payload.audienceId,
          from: payload.from,
          html,
          text: payload.text,
          subject: payload.subject,
          reply_to: payload.replyTo,
          preview_text: payload.previewText,
          topic_id: payload.topicId
        }, requestOptions);
      }
    };
    DOT_SEGMENT = /^(?:\.|%2e){1,2}$/i;
    ContactProperties = class {
      constructor(resend) {
        this.resend = resend;
      }
      async create(options, requestOptions = {}) {
        const apiOptions = parseContactPropertyToApiOptions(options);
        return await this.resend.post("/contact-properties", apiOptions, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/contact-properties", options);
        const response = await this.resend.get(url, requestOptions);
        if (response.data) return {
          data: {
            ...response.data,
            data: response.data.data.map((apiContactProperty) => parseContactPropertyFromApi(apiContactProperty))
          },
          headers: response.headers,
          error: null
        };
        return response;
      }
      async get(id, requestOptions = {}) {
        if (!id) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        const response = await this.resend.get(`/contact-properties/${id}`, requestOptions);
        if (response.data) return {
          data: {
            object: "contact_property",
            ...parseContactPropertyFromApi(response.data)
          },
          headers: response.headers,
          error: null
        };
        return response;
      }
      async update(payload, requestOptions = {}) {
        if (!payload.id) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        const apiOptions = parseContactPropertyToApiOptions(payload);
        return await this.resend.patch(`/contact-properties/${payload.id}`, apiOptions, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        if (!id) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        return await this.resend.delete(`/contact-properties/${id}`, void 0, requestOptions);
      }
    };
    ContactImports = class {
      constructor(resend) {
        this.resend = resend;
      }
      async create(payload, requestOptions = {}) {
        const formData = this.buildCreateFormData(payload);
        return this.resend.post("/contacts/imports", formData, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const searchParams = new URLSearchParams(buildPaginationQuery(options));
        if (options.status !== void 0) searchParams.set("status", options.status);
        const queryString = searchParams.toString();
        const url = queryString ? `/contacts/imports?${queryString}` : "/contacts/imports";
        return this.resend.get(url, requestOptions);
      }
      async get(id, requestOptions = {}) {
        return this.resend.get(`/contacts/imports/${id}`, requestOptions);
      }
      buildCreateFormData(payload) {
        const formData = new FormData();
        formData.append("file", payload.file);
        this.appendField(formData, "column_map", this.buildColumnMap(payload.columnMap ?? null));
        this.appendField(formData, "on_conflict", payload.onConflict ?? null);
        this.appendField(formData, "segments", payload.segments ?? null);
        this.appendField(formData, "topics", payload.topics ?? null);
        return formData;
      }
      buildColumnMap(columnMap) {
        if (columnMap === null) return null;
        return {
          email: columnMap.email,
          first_name: columnMap.firstName,
          last_name: columnMap.lastName,
          unsubscribed: columnMap.unsubscribed,
          properties: columnMap.properties
        };
      }
      appendField(formData, name, value) {
        if (value === null) return;
        formData.append(name, typeof value === "string" ? value : JSON.stringify(value));
      }
    };
    ContactSegments = class {
      constructor(resend) {
        this.resend = resend;
      }
      async list(options, requestOptions = {}) {
        if (!options.contactId && !options.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        const url = buildPaginationUrl(`/contacts/${options.email ? options.email : options.contactId}/segments`, options);
        return await this.resend.get(url, requestOptions);
      }
      async add(options, requestOptions = {}) {
        if (!options.contactId && !options.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        const identifier = options.email ? options.email : options.contactId;
        return this.resend.post(`/contacts/${identifier}/segments/${options.segmentId}`, void 0, requestOptions);
      }
      async remove(options, requestOptions = {}) {
        if (!options.contactId && !options.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        const identifier = options.email ? options.email : options.contactId;
        return this.resend.delete(`/contacts/${identifier}/segments/${options.segmentId}`, void 0, requestOptions);
      }
    };
    ContactTopics = class {
      constructor(resend) {
        this.resend = resend;
      }
      async update(payload, requestOptions = {}) {
        if (!payload.id && !payload.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        const identifier = payload.email ? payload.email : payload.id;
        return this.resend.patch(`/contacts/${identifier}/topics`, payload.topics, requestOptions);
      }
      async list(options, requestOptions = {}) {
        if (!options.id && !options.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        const url = buildPaginationUrl(`/contacts/${options.email ? options.email : options.id}/topics`, options);
        return this.resend.get(url, requestOptions);
      }
    };
    Contacts = class {
      constructor(resend) {
        this.resend = resend;
        this.imports = new ContactImports(this.resend);
        this.topics = new ContactTopics(this.resend);
        this.segments = new ContactSegments(this.resend);
      }
      async create(payload, requestOptions = {}) {
        if (isLegacyCreateContactOptions(payload)) {
          if ("segments" in payload || "topics" in payload) return {
            data: null,
            headers: null,
            error: {
              message: "`audienceId` is deprecated, and cannot be used together with `segments` or `topics`. Use `segments` instead to add one or more segments to the new contact.",
              statusCode: null,
              name: "invalid_parameter"
            }
          };
          return await this.resend.post(`/audiences/${payload.audienceId}/contacts`, {
            unsubscribed: payload.unsubscribed,
            email: payload.email,
            first_name: payload.firstName,
            last_name: payload.lastName,
            properties: payload.properties
          }, requestOptions);
        }
        return await this.resend.post("/contacts", {
          unsubscribed: payload.unsubscribed,
          email: payload.email,
          first_name: payload.firstName,
          last_name: payload.lastName,
          properties: payload.properties,
          segments: payload.segments,
          topics: payload.topics
        }, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const segmentId = options.segmentId ?? options.audienceId;
        if (!segmentId) {
          const url2 = buildPaginationUrl("/contacts", options);
          return await this.resend.get(url2, requestOptions);
        }
        const url = buildPaginationUrl(`/segments/${segmentId}/contacts`, options);
        return await this.resend.get(url, requestOptions);
      }
      async get(options, requestOptions = {}) {
        if (typeof options === "string") return this.resend.get(`/contacts/${options}`, requestOptions);
        if (!options.id && !options.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        if (!options.audienceId) return this.resend.get(`/contacts/${options?.email ? options?.email : options?.id}`, requestOptions);
        return this.resend.get(`/audiences/${options.audienceId}/contacts/${options?.email ? options?.email : options?.id}`, requestOptions);
      }
      async update(options, requestOptions = {}) {
        if (!options.id && !options.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        if (!options.audienceId) return await this.resend.patch(`/contacts/${options?.email ? options?.email : options?.id}`, {
          unsubscribed: options.unsubscribed,
          first_name: options.firstName,
          last_name: options.lastName,
          properties: options.properties
        }, requestOptions);
        return await this.resend.patch(`/audiences/${options.audienceId}/contacts/${options?.email ? options?.email : options?.id}`, {
          unsubscribed: options.unsubscribed,
          first_name: options.firstName,
          last_name: options.lastName,
          properties: options.properties
        }, requestOptions);
      }
      async remove(payload, requestOptions = {}) {
        if (typeof payload === "string") return this.resend.delete(`/contacts/${payload}`, void 0, requestOptions);
        if (!payload.id && !payload.email) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` or `email` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        if (!payload.audienceId) return this.resend.delete(`/contacts/${payload?.email ? payload?.email : payload?.id}`, void 0, requestOptions);
        return this.resend.delete(`/audiences/${payload.audienceId}/contacts/${payload?.email ? payload?.email : payload?.id}`, void 0, requestOptions);
      }
    };
    DomainClaims = class {
      constructor(resend) {
        this.resend = resend;
      }
      async create(payload, requestOptions = {}) {
        return await this.resend.post("/domains/claim", {
          name: payload.name,
          region: payload.region,
          custom_return_path: payload.customReturnPath,
          open_tracking: payload.openTracking,
          click_tracking: payload.clickTracking,
          tracking_subdomain: payload.trackingSubdomain
        }, requestOptions);
      }
      async get(domainId, requestOptions = {}) {
        return await this.resend.get(`/domains/${domainId}/claim`, requestOptions);
      }
      async verify(domainId, requestOptions = {}) {
        return await this.resend.post(`/domains/${domainId}/claim/verify`, void 0, requestOptions);
      }
    };
    Domains = class {
      constructor(resend) {
        this.resend = resend;
        this.claims = new DomainClaims(this.resend);
      }
      async create(payload, requestOptions = {}) {
        return await this.resend.post("/domains", parseDomainToApiOptions(payload), requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/domains", options);
        return await this.resend.get(url, requestOptions);
      }
      async get(id, requestOptions = {}) {
        return await this.resend.get(`/domains/${id}`, requestOptions);
      }
      async update(payload, requestOptions = {}) {
        return await this.resend.patch(`/domains/${payload.id}`, {
          click_tracking: payload.clickTracking,
          open_tracking: payload.openTracking,
          tls: payload.tls,
          capabilities: payload.capabilities,
          tracking_subdomain: payload.trackingSubdomain
        }, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        return await this.resend.delete(`/domains/${id}`, void 0, requestOptions);
      }
      async verify(id, requestOptions = {}) {
        return await this.resend.post(`/domains/${id}/verify`, void 0, requestOptions);
      }
    };
    Attachments$1 = class {
      constructor(resend) {
        this.resend = resend;
      }
      async get(options, requestOptions = {}) {
        const { emailId, id } = options;
        return await this.resend.get(`/emails/${emailId}/attachments/${id}`, requestOptions);
      }
      async list(options, requestOptions = {}) {
        const { emailId } = options;
        const url = buildPaginationUrl(`/emails/${emailId}/attachments`, options);
        return await this.resend.get(url, requestOptions);
      }
    };
    Attachments = class {
      constructor(resend) {
        this.resend = resend;
      }
      async get(options, requestOptions = {}) {
        const { emailId, id } = options;
        return await this.resend.get(`/emails/receiving/${emailId}/attachments/${id}`, requestOptions);
      }
      async list(options, requestOptions = {}) {
        const { emailId } = options;
        const url = buildPaginationUrl(`/emails/receiving/${emailId}/attachments`, options);
        return await this.resend.get(url, requestOptions);
      }
    };
    Receiving = class {
      constructor(resend) {
        this.resend = resend;
        this.attachments = new Attachments(resend);
      }
      async get(id, options = {}, requestOptions = {}) {
        const searchParams = new URLSearchParams();
        if (options.html_format !== void 0) searchParams.set("html_format", options.html_format);
        const queryString = searchParams.toString();
        const path = queryString ? `/emails/receiving/${id}?${queryString}` : `/emails/receiving/${id}`;
        return await this.resend.get(path, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/emails/receiving", options);
        return await this.resend.get(url, requestOptions);
      }
      async forward(options, requestOptions = {}) {
        const { emailId, to, from } = options;
        const passthrough = options.passthrough !== false;
        const emailResponse = await this.get(emailId, {}, { signal: requestOptions.signal });
        if (emailResponse.error) return {
          data: null,
          error: emailResponse.error,
          headers: emailResponse.headers
        };
        const email = emailResponse.data;
        const originalSubject = email.subject || "(no subject)";
        if (passthrough) return this.forwardPassthrough(email, {
          to,
          from,
          subject: originalSubject
        }, requestOptions);
        const forwardSubject = originalSubject.startsWith("Fwd:") ? originalSubject : `Fwd: ${originalSubject}`;
        return this.forwardWrapped(email, {
          to,
          from,
          subject: forwardSubject,
          text: "text" in options ? options.text : void 0,
          html: "html" in options ? options.html : void 0
        }, requestOptions);
      }
      async forwardPassthrough(email, options, requestOptions) {
        const { to, from, subject } = options;
        if (!email.raw?.download_url) return {
          data: null,
          error: {
            name: "validation_error",
            message: "Raw email content is not available for this email",
            statusCode: 400
          },
          headers: null
        };
        const raw = await this.downloadRaw(email.raw.download_url, requestOptions.signal);
        if (raw.error) return {
          data: null,
          error: raw.error,
          headers: null
        };
        const parsed = await PostalMime.parse(raw.content, { attachmentEncoding: "base64" });
        const attachments = parsed.attachments.map((attachment) => {
          const contentId = attachment.contentId ? attachment.contentId.replace(/^<|>$/g, "") : void 0;
          return {
            filename: attachment.filename,
            content: attachment.content.toString(),
            content_type: attachment.mimeType,
            content_id: contentId || void 0
          };
        });
        return await this.resend.post("/emails", {
          from,
          to,
          subject,
          text: parsed.text || void 0,
          html: parsed.html || void 0,
          attachments: attachments.length > 0 ? attachments : void 0
        }, requestOptions);
      }
      async forwardWrapped(email, options, requestOptions) {
        const { to, from, subject, text, html } = options;
        if (!email.raw?.download_url) return {
          data: null,
          error: {
            name: "validation_error",
            message: "Raw email content is not available for this email",
            statusCode: 400
          },
          headers: null
        };
        const raw = await this.downloadRaw(email.raw.download_url, requestOptions.signal);
        if (raw.error) return {
          data: null,
          error: raw.error,
          headers: null
        };
        return await this.resend.post("/emails", {
          from,
          to,
          subject,
          text,
          html,
          attachments: [{
            filename: "forwarded_message.eml",
            content: Buffer.from(raw.content).toString("base64"),
            content_type: "message/rfc822"
          }]
        }, requestOptions);
      }
      async downloadRaw(url, signal) {
        try {
          const response = await fetch(url, { signal });
          if (!response.ok) return {
            content: null,
            error: {
              name: "application_error",
              message: "Failed to download raw email content",
              statusCode: response.status
            }
          };
          return {
            content: await response.arrayBuffer(),
            error: null
          };
        } catch {
          return {
            content: null,
            error: {
              name: "application_error",
              message: "Failed to download raw email content",
              statusCode: null
            }
          };
        }
      }
    };
    Emails = class {
      constructor(resend) {
        this.resend = resend;
        this.attachments = new Attachments$1(resend);
        this.receiving = new Receiving(resend);
      }
      async send(payload, requestOptions = {}) {
        return this.create(payload, requestOptions);
      }
      async create(payload, requestOptions = {}) {
        const body = { ...payload };
        if (payload.react) body.html = await render(payload.react);
        return await this.resend.post("/emails", parseEmailToApiOptions(body), requestOptions);
      }
      async get(id, requestOptions = {}) {
        return await this.resend.get(`/emails/${id}`, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/emails", options);
        return await this.resend.get(url, requestOptions);
      }
      async update(payload, requestOptions = {}) {
        return await this.resend.patch(`/emails/${payload.id}`, { scheduled_at: payload.scheduledAt }, requestOptions);
      }
      async cancel(id, requestOptions = {}) {
        return await this.resend.post(`/emails/${id}/cancel`, void 0, requestOptions);
      }
      async share(id, payload, requestOptions = {}) {
        return await this.resend.post(`/emails/${id}/share`, { expires_in: payload?.expiresIn }, requestOptions);
      }
      async metrics(options = {}, requestOptions = {}) {
        const queryString = buildMetricsQuery(options);
        const url = queryString ? `/emails/metrics?${queryString}` : "/emails/metrics";
        return await this.resend.get(url, requestOptions);
      }
    };
    Events$1 = class {
      constructor(resend) {
        this.resend = resend;
      }
      async send(payload, requestOptions = {}) {
        return await this.resend.post("/events/send", parseEventToApiOptions(payload), requestOptions);
      }
      async create(payload, requestOptions = {}) {
        return await this.resend.post("/events", payload, requestOptions);
      }
      async get(identifier, requestOptions = {}) {
        return await this.resend.get(`/events/${encodeURIComponent(identifier)}`, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/events", options);
        return await this.resend.get(url, requestOptions);
      }
      async update(identifier, payload, requestOptions = {}) {
        return await this.resend.patch(`/events/${encodeURIComponent(identifier)}`, payload, requestOptions);
      }
      async remove(identifier, requestOptions = {}) {
        return await this.resend.delete(`/events/${encodeURIComponent(identifier)}`, void 0, requestOptions);
      }
    };
    missingInboxError = () => ({
      data: null,
      headers: null,
      error: {
        message: "Missing `inboxId` or `emailAddress` field.",
        statusCode: null,
        name: "missing_required_field"
      }
    });
    InboxAgent = class {
      constructor(resend) {
        this.resend = resend;
      }
      async get(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        return this.resend.get(`${inboxPath}/agent`, requestOptions);
      }
      async update(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { instructions, tone, actions } = options;
        return this.resend.patch(`${inboxPath}/agent`, {
          instructions,
          tone,
          actions
        }, requestOptions);
      }
    };
    InboxDrafts = class {
      constructor(resend) {
        this.resend = resend;
      }
      async list(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { limit, after, before } = options;
        const url = buildInboxCursorUrl(`${inboxPath}/drafts`, {
          limit,
          after,
          before
        });
        return this.resend.get(url, requestOptions);
      }
      async create(payload, options = {}) {
        const inboxPath = buildInboxPath(payload);
        if (!inboxPath) return missingInboxError();
        const { inboxId, emailAddress, threadId, replyToEmailId, attachments, ...content } = payload;
        return this.resend.post(`${inboxPath}/drafts`, {
          ...content,
          attachments: parseAttachments(attachments),
          thread_id: threadId,
          reply_to_email_id: replyToEmailId
        }, options);
      }
      async get(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        return this.resend.get(`${inboxPath}/drafts/${options.draftId}`, requestOptions);
      }
      async update(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { inboxId, emailAddress, draftId, attachments, ...content } = options;
        return this.resend.patch(`${inboxPath}/drafts/${draftId}`, {
          ...content,
          attachments: attachments === null ? null : parseAttachments(attachments)
        }, requestOptions);
      }
      async remove(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        return this.resend.delete(`${inboxPath}/drafts/${options.draftId}`, void 0, requestOptions);
      }
      async send(payload, options = {}) {
        const inboxPath = buildInboxPath(payload);
        if (!inboxPath) return missingInboxError();
        const { draftId, headers } = payload;
        return this.resend.post(`${inboxPath}/drafts/${draftId}/send`, headers ? { headers } : void 0, options);
      }
    };
    InboxLabels = class {
      constructor(resend) {
        this.resend = resend;
      }
      async list(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        return this.resend.get(`${inboxPath}/labels`, requestOptions);
      }
      async create(payload, options = {}) {
        const inboxPath = buildInboxPath(payload);
        if (!inboxPath) return missingInboxError();
        const { name, color } = payload;
        return this.resend.post(`${inboxPath}/labels`, {
          name,
          color
        }, options);
      }
      async update(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { labelId, name, color } = options;
        return this.resend.patch(`${inboxPath}/labels/${labelId}`, {
          name,
          color
        }, requestOptions);
      }
      async remove(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        return this.resend.delete(`${inboxPath}/labels/${options.labelId}`, void 0, requestOptions);
      }
    };
    InboxThreadEmails = class {
      constructor(resend) {
        this.resend = resend;
      }
      async list(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { inboxId, emailAddress, threadId, ...pagination } = options;
        const url = buildPaginationUrl(`${inboxPath}/threads/${threadId}/emails`, pagination);
        return this.resend.get(url, requestOptions);
      }
      async get(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { threadId, emailId } = options;
        return this.resend.get(`${inboxPath}/threads/${threadId}/emails/${emailId}`, requestOptions);
      }
      async reply(payload, options = {}) {
        const inboxPath = buildInboxPath(payload);
        if (!inboxPath) return missingInboxError();
        const { threadId, emailId, cc, bcc, html, text, subject, replyAll, attachments, headers } = payload;
        return this.resend.post(`${inboxPath}/threads/${threadId}/emails/${emailId}/reply`, {
          cc,
          bcc,
          html,
          text,
          subject,
          reply_all: replyAll,
          attachments: parseAttachments(attachments),
          headers
        }, options);
      }
      async forward(payload, options = {}) {
        const inboxPath = buildInboxPath(payload);
        if (!inboxPath) return missingInboxError();
        const { threadId, emailId, to, cc, bcc, html, text, subject, attachments, headers } = payload;
        return this.resend.post(`${inboxPath}/threads/${threadId}/emails/${emailId}/forward`, {
          to,
          cc,
          bcc,
          html,
          text,
          subject,
          attachments: parseAttachments(attachments),
          headers
        }, options);
      }
    };
    InboxThreadLabels = class {
      constructor(resend) {
        this.resend = resend;
      }
      async add(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { threadId, labels } = options;
        return this.resend.post(`${inboxPath}/threads/${threadId}/labels`, { labels }, requestOptions);
      }
      async set(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { threadId, labels } = options;
        return this.resend.put(`${inboxPath}/threads/${threadId}/labels`, { labels }, requestOptions);
      }
      async remove(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { threadId, labelId } = options;
        return this.resend.delete(`${inboxPath}/threads/${threadId}/labels/${labelId}`, void 0, requestOptions);
      }
    };
    InboxThreads = class {
      constructor(resend) {
        this.resend = resend;
        this.emails = new InboxThreadEmails(resend);
        this.labels = new InboxThreadLabels(resend);
      }
      async list(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { folders, labels, read, limit, after, before } = options;
        const url = buildInboxCursorUrl(`${inboxPath}/threads`, {
          folders,
          labels,
          read,
          limit,
          after,
          before
        });
        return this.resend.get(url, requestOptions);
      }
      async search(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { folders, labels, read, query, from, to, cc, bcc, hasAttachment, startDate, endDate, limit, after, before } = options;
        const url = buildInboxCursorUrl(`${inboxPath}/threads/search`, {
          folders,
          labels,
          read,
          query,
          from,
          to,
          cc,
          bcc,
          has_attachment: hasAttachment,
          start_date: startDate,
          end_date: endDate,
          limit,
          after,
          before
        });
        return this.resend.get(url, requestOptions);
      }
      async get(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        return this.resend.get(`${inboxPath}/threads/${options.threadId}`, requestOptions);
      }
      async update(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        const { threadId, read, folder } = options;
        return this.resend.patch(`${inboxPath}/threads/${threadId}`, {
          read,
          folder
        }, requestOptions);
      }
      async remove(options, requestOptions = {}) {
        const inboxPath = buildInboxPath(options);
        if (!inboxPath) return missingInboxError();
        return this.resend.delete(`${inboxPath}/threads/${options.threadId}`, void 0, requestOptions);
      }
    };
    Inboxes = class {
      constructor(resend) {
        this.resend = resend;
        this.threads = new InboxThreads(resend);
        this.labels = new InboxLabels(resend);
        this.drafts = new InboxDrafts(resend);
        this.agent = new InboxAgent(resend);
      }
      async create(payload, options = {}) {
        return this.resend.post("/inboxes", {
          email_address: payload.emailAddress,
          name: payload.name,
          forwarding: payload.forwarding,
          from_name: payload.fromName
        }, options);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/inboxes", options);
        return this.resend.get(url, requestOptions);
      }
      async get(idOrEmail, requestOptions = {}) {
        return this.resend.get(`/inboxes/${encodeURIComponent(idOrEmail)}`, requestOptions);
      }
      async update(idOrEmail, payload, requestOptions = {}) {
        return this.resend.patch(`/inboxes/${encodeURIComponent(idOrEmail)}`, {
          name: payload.name,
          from_name: payload.fromName
        }, requestOptions);
      }
      async remove(idOrEmail, requestOptions = {}) {
        return this.resend.delete(`/inboxes/${encodeURIComponent(idOrEmail)}`, void 0, requestOptions);
      }
    };
    Logs = class {
      constructor(resend) {
        this.resend = resend;
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/logs", options);
        return await this.resend.get(url, requestOptions);
      }
      async get(id, requestOptions = {}) {
        return await this.resend.get(`/logs/${id}`, requestOptions);
      }
    };
    OAuthGrants = class {
      constructor(resend) {
        this.resend = resend;
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/oauth/grants", options);
        return await this.resend.get(url, requestOptions);
      }
      async revoke(id, requestOptions = {}) {
        return await this.resend.delete(`/oauth/grants/${id}`, void 0, requestOptions);
      }
    };
    Segments = class {
      constructor(resend) {
        this.resend = resend;
      }
      async create(payload, requestOptions = {}) {
        return await this.resend.post("/segments", payload, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/segments", options);
        return await this.resend.get(url, requestOptions);
      }
      async get(id, requestOptions = {}) {
        return await this.resend.get(`/segments/${id}`, requestOptions);
      }
      async update(id, payload, requestOptions = {}) {
        return await this.resend.patch(`/segments/${id}`, payload, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        return await this.resend.delete(`/segments/${id}`, void 0, requestOptions);
      }
    };
    Batch = class {
      constructor(resend) {
        this.resend = resend;
      }
      async add(options, requestOptions = {}) {
        return this.resend.post("/suppressions/batch/add", options, requestOptions);
      }
      async remove(options, requestOptions = {}) {
        return this.resend.post("/suppressions/batch/remove", options, requestOptions);
      }
    };
    missingIdentifierError = () => ({
      data: null,
      headers: null,
      error: {
        message: "Missing `id` field.",
        statusCode: null,
        name: "missing_required_field"
      }
    });
    Suppressions = class {
      constructor(resend) {
        this.resend = resend;
        this.batch = new Batch(resend);
      }
      async add(options, requestOptions = {}) {
        return this.resend.post("/suppressions", options, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const queryString = buildSuppressionsQuery(options);
        const url = queryString ? `/suppressions?${queryString}` : "/suppressions";
        return this.resend.get(url, requestOptions);
      }
      async get(idOrEmail, requestOptions = {}) {
        if (!idOrEmail) return missingIdentifierError();
        return this.resend.get(`/suppressions/${encodeURIComponent(idOrEmail)}`, requestOptions);
      }
      async remove(idOrEmail, requestOptions = {}) {
        if (!idOrEmail) return missingIdentifierError();
        return this.resend.delete(`/suppressions/${encodeURIComponent(idOrEmail)}`, void 0, requestOptions);
      }
    };
    ChainableTemplateResult = class {
      constructor(promise, publishFn) {
        this.promise = promise;
        this.publishFn = publishFn;
      }
      then(onfulfilled, onrejected) {
        return this.promise.then(onfulfilled, onrejected);
      }
      async publish(requestOptions = {}) {
        const { data, error, headers } = await this.promise;
        if (error) return {
          data: null,
          headers,
          error
        };
        return this.publishFn(data.id, requestOptions);
      }
    };
    Templates = class {
      constructor(resend) {
        this.resend = resend;
      }
      create(payload, requestOptions = {}) {
        return new ChainableTemplateResult(this.performCreate(payload, requestOptions), this.publish.bind(this));
      }
      async performCreate(payload, requestOptions) {
        const body = { ...payload };
        if (payload.react) body.html = await render(payload.react);
        return this.resend.post("/templates", parseTemplateToApiOptions(body), requestOptions);
      }
      async remove(identifier, requestOptions = {}) {
        return await this.resend.delete(`/templates/${identifier}`, void 0, requestOptions);
      }
      async get(identifier, requestOptions = {}) {
        return await this.resend.get(`/templates/${identifier}`, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        return this.resend.get(`/templates${getPaginationQueryProperties(options)}`, requestOptions);
      }
      duplicate(identifier, requestOptions = {}) {
        return new ChainableTemplateResult(this.resend.post(`/templates/${identifier}/duplicate`, void 0, requestOptions), this.publish.bind(this));
      }
      async publish(identifier, requestOptions = {}) {
        return await this.resend.post(`/templates/${identifier}/publish`, void 0, requestOptions);
      }
      async update(identifier, payload, requestOptions = {}) {
        return await this.resend.patch(`/templates/${identifier}`, parseTemplateToApiOptions(payload), requestOptions);
      }
    };
    Topics = class {
      constructor(resend) {
        this.resend = resend;
      }
      async create(payload, requestOptions = {}) {
        const { defaultSubscription, ...body } = payload;
        return await this.resend.post("/topics", {
          ...body,
          default_subscription: defaultSubscription
        }, requestOptions);
      }
      async list(requestOptions = {}) {
        return await this.resend.get("/topics", requestOptions);
      }
      async get(id, requestOptions = {}) {
        if (!id) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        return await this.resend.get(`/topics/${id}`, requestOptions);
      }
      async update(payload, requestOptions = {}) {
        if (!payload.id) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        return await this.resend.patch(`/topics/${payload.id}`, payload, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        if (!id) return {
          data: null,
          headers: null,
          error: {
            message: "Missing `id` field.",
            statusCode: null,
            name: "missing_required_field"
          }
        };
        return await this.resend.delete(`/topics/${id}`, void 0, requestOptions);
      }
    };
    Usage = class {
      constructor(resend) {
        this.resend = resend;
      }
      async get(requestOptions = {}) {
        return await this.resend.get("/usage", requestOptions);
      }
    };
    Attempts = class {
      constructor(resend) {
        this.resend = resend;
      }
      async list(options, requestOptions = {}) {
        const { webhookId, eventId } = options;
        const url = buildPaginationUrl(`/webhooks/${webhookId}/events/${eventId}/attempts`, options);
        return await this.resend.get(url, requestOptions);
      }
    };
    Events = class {
      constructor(resend) {
        this.resend = resend;
        this.attempts = new Attempts(resend);
      }
      async list(options, requestOptions = {}) {
        const { webhookId } = options;
        const url = buildPaginationUrl(`/webhooks/${webhookId}/events`, options);
        return await this.resend.get(url, requestOptions);
      }
      async get(options, requestOptions = {}) {
        const { webhookId, eventId } = options;
        return await this.resend.get(`/webhooks/${webhookId}/events/${eventId}`, requestOptions);
      }
      async replay(options, requestOptions = {}) {
        const { webhookId, eventId } = options;
        return await this.resend.post(`/webhooks/${webhookId}/events/${eventId}/replay`, void 0, requestOptions);
      }
    };
    Webhooks = class {
      constructor(resend) {
        this.resend = resend;
        this.events = new Events(resend);
      }
      async create(payload, requestOptions = {}) {
        return await this.resend.post("/webhooks", payload, requestOptions);
      }
      async get(id, requestOptions = {}) {
        return await this.resend.get(`/webhooks/${id}`, requestOptions);
      }
      async list(options = {}, requestOptions = {}) {
        const url = buildPaginationUrl("/webhooks", options);
        return await this.resend.get(url, requestOptions);
      }
      async update(id, payload, requestOptions = {}) {
        return await this.resend.patch(`/webhooks/${id}`, payload, requestOptions);
      }
      async remove(id, requestOptions = {}) {
        return await this.resend.delete(`/webhooks/${id}`, void 0, requestOptions);
      }
      async rotateSigningSecret(id, requestOptions = {}) {
        return await this.resend.post(`/webhooks/${id}/signing-secret/rotate`, void 0, requestOptions);
      }
      verify(payload) {
        return new import_standardwebhooks.Webhook(payload.webhookSecret).verify(payload.payload, {
          "webhook-id": payload.headers.id,
          "webhook-timestamp": payload.headers.timestamp,
          "webhook-signature": payload.headers.signature
        });
      }
    };
    defaultBaseUrl = "https://api.resend.com";
    defaultUserAgent = `resend-node:${version}`;
    Resend = class {
      constructor(key, options) {
        this.key = key;
        this.segments = new Segments(this);
        this.apiKeys = new ApiKeys(this);
        this.audiences = this.segments;
        this.automations = new Automations(this);
        this.batch = new Batch$1(this);
        this.broadcasts = new Broadcasts(this);
        this.contactProperties = new ContactProperties(this);
        this.contacts = new Contacts(this);
        this.domains = new Domains(this);
        this.emails = new Emails(this);
        this.events = new Events$1(this);
        this.inboxes = new Inboxes(this);
        this.logs = new Logs(this);
        this.oauthGrants = new OAuthGrants(this);
        this.suppressions = new Suppressions(this);
        this.templates = new Templates(this);
        this.topics = new Topics(this);
        this.usage = new Usage(this);
        this.webhooks = new Webhooks(this);
        if (!key) {
          if (typeof process !== "undefined" && process.env) this.key = process.env.RESEND_API_KEY;
          if (!this.key) throw new Error('Missing API key. Pass it to the constructor `new Resend("re_123")`');
        }
        this.baseUrl = options?.baseUrl ?? getDefaultBaseUrl();
        this.userAgent = options?.userAgent ?? getDefaultUserAgent();
        this.debug = isDebugEnabled();
        this.headers = new Headers({
          Authorization: `Bearer ${this.key}`,
          "User-Agent": this.userAgent,
          "Content-Type": "application/json"
        });
      }
      logError(error, path, status) {
        if (!this.debug) return;
        console.error("[Resend API Error]:", {
          ...status !== void 0 && { status },
          error,
          path
        });
      }
      async fetchRequest(path, options = {}) {
        if (hasDotSegment(path)) return {
          data: null,
          error: {
            message: "Path parameters cannot be `.` or `..`.",
            statusCode: null,
            name: "invalid_parameter"
          },
          headers: null
        };
        const { signal } = options;
        try {
          const response = await fetch(`${this.baseUrl}${path}`, options);
          if (!response.ok) try {
            const rawError = await response.text();
            const parsedError = JSON.parse(rawError);
            this.logError(parsedError, path, response.status);
            return {
              data: null,
              error: parsedError,
              headers: Object.fromEntries(response.headers.entries())
            };
          } catch (err) {
            if (signal?.aborted && err === signal.reason) throw err;
            if (err instanceof SyntaxError) {
              const error2 = {
                name: "application_error",
                statusCode: response.status,
                message: "Internal server error. We are unable to process your request right now, please try again later."
              };
              this.logError(error2, path, response.status);
              return {
                data: null,
                error: error2,
                headers: Object.fromEntries(response.headers.entries())
              };
            }
            const error = {
              message: response.statusText,
              statusCode: response.status,
              name: "application_error"
            };
            if (err instanceof Error) {
              const errorWithMessage = {
                ...error,
                message: err.message
              };
              this.logError(errorWithMessage, path, response.status);
              return {
                data: null,
                error: errorWithMessage,
                headers: Object.fromEntries(response.headers.entries())
              };
            }
            this.logError(error, path, response.status);
            return {
              data: null,
              error,
              headers: Object.fromEntries(response.headers.entries())
            };
          }
          return {
            data: await response.json(),
            error: null,
            headers: Object.fromEntries(response.headers.entries())
          };
        } catch {
          const error = {
            name: "application_error",
            statusCode: null,
            message: "Unable to fetch data. The request could not be resolved."
          };
          this.logError(error, path);
          return {
            data: null,
            error,
            headers: null
          };
        }
      }
      async post(path, entity, options = {}) {
        const headers = new Headers(this.headers);
        const isFormData = typeof FormData !== "undefined" && entity instanceof FormData;
        if (isFormData) headers.delete("Content-Type");
        if (options.headers) for (const [key, value] of new Headers(options.headers).entries()) headers.set(key, value);
        if (options.idempotencyKey) headers.set("Idempotency-Key", options.idempotencyKey);
        const requestOptions = {
          method: "POST",
          body: isFormData ? entity : JSON.stringify(entity),
          ...options,
          headers
        };
        return this.fetchRequest(path, requestOptions);
      }
      async get(path, options = {}) {
        const headers = new Headers(this.headers);
        if (options.headers) for (const [key, value] of new Headers(options.headers).entries()) headers.set(key, value);
        const requestOptions = {
          method: "GET",
          ...options,
          headers
        };
        return this.fetchRequest(path, requestOptions);
      }
      async put(path, entity, options = {}) {
        const headers = new Headers(this.headers);
        if (options.headers) for (const [key, value] of new Headers(options.headers).entries()) headers.set(key, value);
        const requestOptions = {
          method: "PUT",
          body: JSON.stringify(entity),
          ...options,
          headers
        };
        return this.fetchRequest(path, requestOptions);
      }
      async patch(path, entity, options = {}) {
        const headers = new Headers(this.headers);
        if (options.headers) for (const [key, value] of new Headers(options.headers).entries()) headers.set(key, value);
        const requestOptions = {
          method: "PATCH",
          body: JSON.stringify(entity),
          ...options,
          headers
        };
        return this.fetchRequest(path, requestOptions);
      }
      async delete(path, query, options = {}) {
        const headers = new Headers(this.headers);
        if (options.headers) for (const [key, value] of new Headers(options.headers).entries()) headers.set(key, value);
        const requestOptions = {
          method: "DELETE",
          body: query === void 0 ? void 0 : JSON.stringify(query),
          ...options,
          headers
        };
        return this.fetchRequest(path, requestOptions);
      }
    };
  }
});

// src/lib/email/provider-resend.server.ts
function client2() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new EmailProviderConfigError("RESEND_API_KEY is not configured.");
  return new Resend(apiKey);
}
function isTransient(error) {
  if (!error) return false;
  const status = error.statusCode ?? 0;
  return status === 429 || status >= 500 || /rate.?limit|too many/i.test(error.message);
}
function retry(label, call2) {
  return withRetry(label, call2, (r) => isTransient(r.error));
}
async function ensureProperties(resend, keys) {
  if (keys.length === 0) return;
  const cacheKey = [...keys].sort().join(",");
  const cached = propertyCache.get(cacheKey);
  if (cached) return cached;
  const task = (async () => {
    const existing = await retry(
      "contactProperties.list",
      () => resend.contactProperties.list({ limit: 100 })
    );
    if (existing.error)
      throw new Error(`Could not list contact properties: ${existing.error.message}`);
    const have = new Set((existing.data?.data ?? []).map((p) => p.key));
    const missing = keys.filter((k) => !have.has(k));
    for (const [index, key] of missing.entries()) {
      if (index > 0) await sleep(THROTTLE_MS);
      const created = await retry(
        `contactProperties.create(${key})`,
        () => resend.contactProperties.create({ key, type: "string", fallbackValue: null })
      );
      if (created.error && !/exist/i.test(created.error.message)) {
        throw new Error(`Could not create contact property "${key}": ${created.error.message}`);
      }
    }
  })().catch((err) => {
    propertyCache.delete(cacheKey);
    throw err;
  });
  propertyCache.set(cacheKey, task);
  return task;
}
async function resolveSegmentId(resend, audience) {
  const pinEnvVar = audience.idEnvVars?.resend;
  const pinned = pinEnvVar ? process.env[pinEnvVar]?.trim() : void 0;
  if (pinned) return pinned;
  const cached = segmentCache.get(audience.name);
  if (cached) return cached;
  const list = await retry(
    "segments.list",
    () => resend.segments.list({ limit: 100 })
  );
  if (list.error) throw new Error(`Could not list segments: ${list.error.message}`);
  const found = (list.data?.data ?? []).find((s) => s.name === audience.name);
  if (found) {
    segmentCache.set(audience.name, found.id);
    return found.id;
  }
  const created = await retry(
    "segments.create",
    () => resend.segments.create({ name: audience.name })
  );
  if (created.error || !created.data?.id) {
    throw new Error(`Could not create the "${audience.name}" segment: ${created.error?.message}`);
  }
  segmentCache.set(audience.name, created.data.id);
  return created.data.id;
}
function readProperties(raw) {
  const out = {};
  for (const [key, entry] of Object.entries(raw ?? {})) {
    if (!entry) continue;
    out[key] = typeof entry.value === "string" ? entry.value : String(entry.value);
  }
  return out;
}
async function getContact(resend, email) {
  try {
    const res = await retry(
      "contacts.get",
      () => resend.contacts.get({ email })
    );
    if (res.error || !res.data) return null;
    return res.data;
  } catch {
    return null;
  }
}
function toAudienceContact2(c) {
  return {
    id: c.id,
    email: c.email,
    name: joinName(c.first_name, c.last_name) || c.email,
    attributes: readProperties(c.properties),
    createdAt: c.created_at
  };
}
var THROTTLE_MS, propertyCache, segmentCache, resendProvider;
var init_provider_resend_server = __esm({
  "src/lib/email/provider-resend.server.ts"() {
    "use strict";
    init_dist();
    init_types();
    THROTTLE_MS = 260;
    propertyCache = /* @__PURE__ */ new Map();
    segmentCache = /* @__PURE__ */ new Map();
    resendProvider = {
      name: "resend",
      async sendBatch(messages2) {
        if (messages2.length === 0) return [];
        const resend = client2();
        const payload = messages2.map((message) => ({
          from: formatAddress(message.from),
          to: toRecipientArray(message.to),
          subject: message.subject,
          html: message.html,
          ...message.text ? { text: message.text } : {},
          ...message.replyTo ? { replyTo: message.replyTo } : {},
          ...message.headers && Object.keys(message.headers).length > 0 ? { headers: message.headers } : {}
        }));
        const res = await resend.batch.send(payload);
        if (res.error) {
          const message = res.error.message ?? "Resend refused the batch.";
          return messages2.map(() => ({ id: null, provider: "resend", error: message }));
        }
        const ids = res.data?.data ?? [];
        return messages2.map((_, index) => ({
          id: ids[index]?.id ?? null,
          provider: "resend",
          ...ids[index]?.id ? {} : { error: "Resend did not return an id for this message." }
        }));
      },
      async send(message) {
        const resend = client2();
        const res = await retry(
          "emails.send",
          () => resend.emails.send({
            from: formatAddress(message.from),
            to: toRecipientArray(message.to),
            ...message.replyTo ? { replyTo: message.replyTo } : {},
            subject: message.subject,
            html: message.html,
            ...message.text ? { text: message.text } : {},
            // The RFC 3834 auto-reply markers travel here on this path. Kept in step with the
            // PulseAssist adapter so switching provider does not quietly un-mark automated mail.
            ...message.headers && Object.keys(message.headers).length > 0 ? { headers: message.headers } : {}
          })
        );
        if (res.error) {
          throw new EmailSendError(res.error.message, res.error.statusCode ?? null, "resend");
        }
        return { id: res.data?.id ?? null, provider: "resend" };
      },
      async findContact(email) {
        const contact = await getContact(client2(), email);
        return contact ? toAudienceContact2(contact) : null;
      },
      async upsertContact(input) {
        const resend = client2();
        const keys = Object.keys(input.attributes);
        await ensureProperties(resend, keys);
        const segmentId = await resolveSegmentId(resend, input.audience);
        const email = input.email.trim().toLowerCase();
        const existing = await getContact(resend, email);
        const { firstName, lastName } = splitName(input.name);
        if (existing) {
          const updated = await retry(
            "contacts.update",
            () => resend.contacts.update({
              email,
              // Only fill in a name if Resend does not already hold one.
              firstName: existing.first_name ?? firstName,
              lastName: existing.last_name ?? lastName,
              properties: input.attributes
            })
          );
          if (updated.error) throw new Error(`Could not update contact: ${updated.error.message}`);
          const added = await retry(
            "contacts.segments.add",
            () => resend.contacts.segments.add({ email, segmentId })
          );
          if (added.error && !/exist|already/i.test(added.error.message)) {
            throw new Error(`Could not add contact to the segment: ${added.error.message}`);
          }
          return { outcome: "updated" };
        }
        const created = await retry(
          "contacts.create",
          () => resend.contacts.create({
            email,
            firstName,
            // `create` accepts `string | undefined` while `update` accepts `string | null`.
            lastName: lastName ?? void 0,
            properties: input.attributes,
            segments: [{ id: segmentId }]
          })
        );
        if (created.error) throw new Error(`Could not create contact: ${created.error.message}`);
        return { outcome: "created" };
      },
      async updateContactAttributes(email, attributes) {
        const resend = client2();
        await ensureProperties(resend, Object.keys(attributes));
        const existing = await getContact(resend, email);
        if (!existing) return false;
        const res = await retry(
          "contacts.update(attributes)",
          () => resend.contacts.update({ email, properties: attributes })
        );
        if (res.error) throw new Error(`Could not update status: ${res.error.message}`);
        return true;
      },
      async listAudienceContacts(audience, limit) {
        const resend = client2();
        const segmentId = await resolveSegmentId(resend, audience);
        const capped = Math.min(Math.max(limit, 1), 100);
        const list = await retry(
          "contacts.list",
          () => resend.contacts.list({ segmentId, limit: capped })
        );
        if (list.error) throw new Error(`Could not list contacts: ${list.error.message}`);
        const rows = list.data?.data ?? [];
        const contacts = [];
        const CONCURRENCY = 3;
        for (let i = 0; i < rows.length; i += CONCURRENCY) {
          const batch = rows.slice(i, i + CONCURRENCY);
          const details = await Promise.all(
            batch.map(async (row) => {
              const full = await getContact(resend, row.email);
              return toAudienceContact2(full ?? row);
            })
          );
          contacts.push(...details);
        }
        return { contacts, hasMore: Boolean(list.data?.has_more) };
      }
    };
  }
});

// src/lib/email/index.server.ts
var index_server_exports = {};
__export(index_server_exports, {
  DEFAULT_PROVIDER: () => DEFAULT_PROVIDER,
  EmailProviderConfigError: () => EmailProviderConfigError,
  EmailSendError: () => EmailSendError,
  configuredProviderName: () => configuredProviderName,
  emailProvider: () => emailProvider,
  formatAddress: () => formatAddress
});
function configuredProviderName() {
  const raw = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (!raw) return DEFAULT_PROVIDER;
  if (raw in PROVIDERS) return raw;
  throw new EmailProviderConfigError(
    `EMAIL_PROVIDER="${raw}" is not a known provider. Use one of: ${Object.keys(PROVIDERS).join(", ")}.`
  );
}
function emailProvider() {
  return PROVIDERS[configuredProviderName()];
}
var PROVIDERS, DEFAULT_PROVIDER;
var init_index_server = __esm({
  "src/lib/email/index.server.ts"() {
    "use strict";
    init_types();
    init_provider_faga_server();
    init_provider_resend_server();
    init_types();
    PROVIDERS = {
      faga: fagaProvider,
      // Keep the old selector working while deployed environments migrate to EMAIL_PROVIDER=faga.
      pulseassist: fagaProvider,
      resend: resendProvider
    };
    DEFAULT_PROVIDER = "faga";
  }
});

// src/lib/email/senders.ts
var senders_exports = {};
__export(senders_exports, {
  DEFAULT_SENDING_DOMAIN: () => DEFAULT_SENDING_DOMAIN,
  INTERNAL_RECIPIENT: () => INTERNAL_RECIPIENT,
  contactFormSender: () => contactFormSender,
  groupSender: () => groupSender
});
function sendingDomain() {
  return process.env.EMAIL_FROM_DOMAIN?.trim() || DEFAULT_SENDING_DOMAIN;
}
function contactFormSender() {
  return { name: "ENICE Contact", localPart: "corporate", domain: sendingDomain() };
}
function groupSender() {
  return { name: "ENICE Group", localPart: "corporate", domain: sendingDomain() };
}
var DEFAULT_SENDING_DOMAIN, INTERNAL_RECIPIENT;
var init_senders = __esm({
  "src/lib/email/senders.ts"() {
    "use strict";
    DEFAULT_SENDING_DOMAIN = "enicehq.com";
    INTERNAL_RECIPIENT = "corporate@enicehq.com";
  }
});

// api-src/lib/waitlist-notify.ts
var waitlist_notify_exports = {};
__export(waitlist_notify_exports, {
  sendLaunchNotification: () => sendLaunchNotification
});
async function sendLaunchNotification(recipients, subject, message) {
  const provider = emailProvider();
  const sentIds = [];
  let failed = 0;
  const paragraphs = message.split(/\n{2,}/).map(
    (p) => `<p style="margin:0 0 14px;font-size:14px;line-height:1.7;color:#111827;">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`
  ).join("");
  const compose = (person) => {
    const first = escapeHtml(person.name.split(/\s+/)[0] || "there");
    return {
      from: groupSender(),
      to: person.email,
      subject,
      html: `<!DOCTYPE html><html lang="en"><body style="margin:0;padding:24px;font-family:Helvetica,Arial,sans-serif;">
          <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#0048ed;font-weight:700;">ENICE Group</p>
          <p style="margin:0 0 14px;font-size:14px;color:#111827;">Hi ${first},</p>
          ${paragraphs}
          <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#6b7280;">You are receiving this because you joined the PulsePay waitlist and agreed to hear from us about the launch. Reply to this email and we will remove you.</p>
        </body></html>`,
      text: [
        `Hi ${person.name.split(/\s+/)[0] || "there"},`,
        "",
        message,
        "",
        "You are receiving this because you joined the PulsePay waitlist and agreed to hear from us about the launch. Reply to this email and we will remove you.",
        "",
        "ENICE Group"
      ].join("\n"),
      headers: AUTO_GENERATED_HEADERS,
      idempotencyKey: `waitlist-launch-${person.id}`
    };
  };
  const BATCH = 100;
  for (let start = 0; start < recipients.length; start += BATCH) {
    const group = recipients.slice(start, start + BATCH);
    const messages2 = group.map(compose);
    if (provider.sendBatch) {
      try {
        const results = await provider.sendBatch(messages2);
        for (let i = 0; i < group.length; i += 1) {
          if (results[i]?.id) {
            sentIds.push(group[i].id);
          } else {
            failed += 1;
            console.error(`[waitlist-notify] batch refused ${group[i].id}:`, results[i]?.error);
          }
        }
        continue;
      } catch (error) {
        console.error("[waitlist-notify] batch failed, retrying individually:", error);
      }
    }
    for (let i = 0; i < group.length; i += 1) {
      try {
        await provider.send(messages2[i]);
        sentIds.push(group[i].id);
      } catch (error) {
        failed += 1;
        console.error(`[waitlist-notify] could not send to ${group[i].id}:`, error);
      }
    }
  }
  return { sentIds, failed };
}
var init_waitlist_notify = __esm({
  "api-src/lib/waitlist-notify.ts"() {
    "use strict";
    init_http();
    init_index_server();
    init_types();
    init_senders();
  }
});

// src/lib/cms/types.ts
var CONTENT_KINDS = ["blog", "announcement", "update", "news"];
var CONTENT_KIND_META = {
  blog: {
    singular: "Blog post",
    plural: "Blog",
    route: "/office-dc5zk6/content/blog",
    publicPrefix: "/blog",
    description: "Long-form articles published to the ENICE Group blog."
  },
  announcement: {
    singular: "Announcement",
    plural: "Announcements",
    route: "/office-dc5zk6/content/announcements",
    publicPrefix: "/announcements",
    description: "Company, product and partnership announcements, with an optional call to action."
  },
  update: {
    singular: "Update",
    plural: "Updates",
    route: "/office-dc5zk6/content/updates",
    publicPrefix: null,
    description: "Short notices about new services, features and expansions."
  },
  news: {
    singular: "News entry",
    plural: "News",
    route: "/office-dc5zk6/content/news",
    publicPrefix: "/news",
    description: "The ENICE news feed and changelog of milestones and platform changes."
  }
};
var CONTENT_STATUSES = ["draft", "scheduled", "published", "archived"];
var CONTENT_KIND_SEGMENT = {
  blog: "blog",
  announcement: "announcements",
  update: "updates",
  news: "news"
};
var KIND_BY_SEGMENT = new Map(
  Object.entries(CONTENT_KIND_SEGMENT).map(([kind, segment]) => [segment, kind])
);
var SECTION_SCHEMAS = {
  hero: {
    type: "hero",
    label: "Hero",
    description: "Page-opening headline with supporting copy and up to two actions.",
    icon: "Sparkles",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the headline." },
      {
        key: "heading",
        label: "Headline",
        type: "text",
        required: true,
        help: "Style with **bold** and [[highlight]] (highlight shows in the accent colour). A new line splits the headline."
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]]."
      },
      { key: "primaryCtaLabel", label: "Primary button label", type: "text" },
      { key: "primaryCtaUrl", label: "Primary button URL", type: "url" },
      { key: "secondaryCtaLabel", label: "Secondary button label", type: "text" },
      { key: "secondaryCtaUrl", label: "Secondary button URL", type: "url" },
      { key: "image", label: "Accompanying image", type: "image" }
    ]
  },
  /**
   * A heading with plain paragraphs.
   *
   * Distinct from `richText`, which uses the full block editor and its own article typography.
   * These bands are body copy inside a page's existing layout, so they must inherit that layout's
   * type styling exactly, a paragraph here is text, not a document. Editing is a single textarea,
   * which is also less work than a block editor for what is only ever a few paragraphs.
   */
  prose: {
    type: "prose",
    label: "Text band",
    description: "A heading with one or more paragraphs.",
    icon: "AlignLeft",
    fields: [
      // `hero`, `featureGrid` and `faq` all carry an eyebrow; `prose` and `cta` did not, which
      // meant the small label above a text or hiring band was the one string on those sections an
      // editor could not change. Optional, so an existing section without one is unaffected.
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        help: "Style with **bold** and [[highlight]]."
      },
      {
        key: "body",
        label: "Paragraphs",
        type: "textarea",
        required: true,
        help: "Leave a blank line between paragraphs. Supports **bold** and [[highlight]]."
      }
    ]
  },
  richText: {
    type: "richText",
    label: "Rich text",
    description: "A block of formatted prose, using the full editor.",
    icon: "AlignLeft",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "body", label: "Content", type: "richtext", required: true }
    ]
  },
  featureGrid: {
    type: "featureGrid",
    label: "Feature grid",
    description: "A grid of capabilities, services or products.",
    icon: "LayoutGrid",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        required: true,
        help: "Style with **bold** and [[highlight]]. A new line splits the heading."
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]]."
      },
      {
        key: "items",
        label: "Features",
        type: "repeater",
        max: 12,
        of: [
          {
            key: "icon",
            label: "Icon name",
            type: "text",
            help: "A lucide icon, e.g. ShieldCheck"
          },
          { key: "kicker", label: "Kicker", type: "text", help: "Small label above the title." },
          { key: "title", label: "Title", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea" },
          {
            key: "bullets",
            label: "Bullet points",
            type: "textarea",
            help: "One per line. Rendered as a ticked list."
          },
          { key: "url", label: "Link", type: "url" }
        ]
      }
    ]
  },
  statistics: {
    type: "statistics",
    label: "Company statistics",
    description: "A band of headline numbers.",
    icon: "BarChart3",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "items",
        label: "Statistics",
        type: "repeater",
        max: 6,
        of: [
          { key: "value", label: "Value", type: "text", required: true },
          { key: "label", label: "Label", type: "text", required: true }
        ]
      }
    ]
  },
  logoStrip: {
    type: "logoStrip",
    label: "Partners",
    description: "A strip of partner or customer logos.",
    icon: "Handshake",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "items",
        label: "Partners",
        type: "repeater",
        max: 24,
        of: [
          { key: "name", label: "Name", type: "text", required: true },
          { key: "tagline", label: "Tagline (sub-line)", type: "text" },
          { key: "logo", label: "Logo", type: "image" },
          { key: "url", label: "Website", type: "url" }
        ]
      }
    ]
  },
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    description: "Quotes from customers or partners.",
    icon: "Quote",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "items",
        label: "Testimonials",
        type: "repeater",
        max: 9,
        of: [
          { key: "quote", label: "Quote", type: "textarea", required: true },
          { key: "name", label: "Name", type: "text", required: true },
          { key: "role", label: "Role and company", type: "text" },
          { key: "avatar", label: "Photo", type: "image" }
        ]
      }
    ]
  },
  cta: {
    type: "cta",
    label: "Call to action",
    description: "A closing band that drives one action.",
    icon: "MousePointerClick",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "subheading", label: "Supporting copy", type: "textarea" },
      { key: "ctaLabel", label: "Button label", type: "text", required: true },
      { key: "ctaUrl", label: "Button URL", type: "url", required: true },
      {
        key: "style",
        label: "Emphasis",
        type: "select",
        options: ["standard", "prominent"],
        help: "Both styles are brand-approved."
      }
    ]
  },
  faq: {
    type: "faq",
    label: "FAQ",
    description: "Expandable questions and answers.",
    icon: "CircleHelp",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        help: "Style with **bold** and [[highlight]]."
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]]."
      },
      {
        key: "items",
        label: "Questions",
        type: "repeater",
        max: 30,
        of: [
          { key: "question", label: "Question", type: "text", required: true },
          {
            key: "answer",
            label: "Answer",
            type: "textarea",
            required: true,
            help: "Plain text. These answers are also published as FAQ search markup, so keep them factual and avoid styling."
          }
        ]
      }
    ]
  },
  contact: {
    type: "contact",
    label: "Contact",
    description: "Contact details alongside the enquiry form.",
    icon: "Mail",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        help: "Style with **bold** and [[highlight]]."
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]]."
      },
      { key: "email", label: "Email address", type: "text" },
      { key: "showForm", label: "Show the enquiry form", type: "boolean" }
    ]
  },
  mediaSplit: {
    type: "mediaSplit",
    label: "Media and text",
    description: "An image beside a block of copy.",
    icon: "Columns2",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "body", label: "Content", type: "richtext" },
      { key: "image", label: "Image", type: "image", required: true },
      { key: "imageSide", label: "Image side", type: "select", options: ["left", "right"] },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaUrl", label: "Button URL", type: "url" }
    ]
  },
  pricing: {
    type: "pricing",
    label: "Plans",
    description: "Comparable plans or packages.",
    icon: "CreditCard",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "subheading", label: "Supporting copy", type: "textarea" },
      {
        key: "items",
        label: "Plans",
        type: "repeater",
        max: 4,
        of: [
          { key: "name", label: "Plan name", type: "text", required: true },
          { key: "price", label: "Price", type: "text" },
          { key: "cadence", label: "Billing cadence", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "features", label: "Features, one per line", type: "textarea" },
          { key: "ctaLabel", label: "Button label", type: "text" },
          { key: "ctaUrl", label: "Button URL", type: "url" },
          { key: "highlighted", label: "Highlight this plan", type: "boolean" }
        ]
      }
    ]
  },
  steps: {
    type: "steps",
    label: "Process steps",
    description: "A numbered sequence explaining how something works.",
    icon: "ListOrdered",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "subheading", label: "Supporting copy", type: "textarea" },
      {
        key: "items",
        label: "Steps",
        // Raised from 8. The roadmap is a `steps` section and already has nine milestones, so the
        // old ceiling silently dropped the last one on a fresh-install seed and would have dropped
        // it again on the first admin save of that section, `sanitizeSectionFields` trims to `max`.
        type: "repeater",
        max: 16,
        of: [
          { key: "title", label: "Title", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea" }
        ]
      }
    ]
  }
};
var MEDIA_LIMITS = {
  image: {
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"],
    maxBytes: 12 * 1024 * 1024
  },
  video: {
    mimeTypes: ["video/mp4", "video/webm"],
    maxBytes: 200 * 1024 * 1024
  },
  document: {
    mimeTypes: ["application/pdf"],
    maxBytes: 25 * 1024 * 1024
  }
};
var KNOWLEDGE_MAX_CHARS = 2e5;

// src/lib/cms/permissions.ts
var ADMIN_ROLES = ["owner", "administrator", "editor"];
var ROLE_META = {
  owner: {
    label: "Owner",
    description: "Complete control, including administrators, critical website settings and deploying code changes.",
    rank: 0
  },
  administrator: {
    label: "Administrator",
    description: "Manages all website content, pages, sections, media and design. Can approve AI changes but cannot deploy code or manage administrators.",
    rank: 1
  },
  editor: {
    label: "Editor",
    description: "Writes and publishes blog posts, news, announcements and updates, and manages media. Cannot change website settings or deploy.",
    rank: 2
  }
};
var PERMISSIONS = [
  // Editorial content: blog, announcements, updates, news.
  "content.read",
  "content.write",
  "content.publish",
  "content.delete",
  // AI assistant knowledge base (what the public chatbot is trained on).
  "ai.knowledge.read",
  "ai.knowledge.write",
  // PulsePay waitlist: personal data of people who have not yet become customers.
  "waitlist.read",
  "waitlist.write",
  "waitlist.export",
  // The team: who can sign in and what they may do.
  "team.manage"
];
var ROLE_PERMISSIONS = {
  owner: PERMISSIONS,
  administrator: [
    "content.read",
    "content.write",
    "content.publish",
    "content.delete",
    "ai.knowledge.read",
    "ai.knowledge.write",
    "waitlist.read",
    "waitlist.write",
    "waitlist.export",
    "team.manage"
  ],
  editor: ["content.read", "content.write", "content.publish", "ai.knowledge.read"]
};
function can(role, permission) {
  if (!role) return false;
  const granted = ROLE_PERMISSIONS[role];
  return granted ? granted.includes(permission) : false;
}
function canManageRole(actor, target) {
  return ROLE_META[actor].rank < ROLE_META[target].rank;
}

// api-src/cms.ts
init_http();

// api-src/lib/db.ts
import { randomUUID } from "node:crypto";

// node_modules/postgres/src/index.js
import os from "os";
import fs from "fs";

// node_modules/postgres/src/query.js
var originCache = /* @__PURE__ */ new Map();
var originStackCache = /* @__PURE__ */ new Map();
var originError = /* @__PURE__ */ Symbol("OriginError");
var CLOSE = {};
var Query = class extends Promise {
  constructor(strings, args, handler2, canceller, options = {}) {
    let resolve, reject;
    super((a, b2) => {
      resolve = a;
      reject = b2;
    });
    this.tagged = Array.isArray(strings.raw);
    this.strings = strings;
    this.args = args;
    this.handler = handler2;
    this.canceller = canceller;
    this.options = options;
    this.state = null;
    this.statement = null;
    this.resolve = (x) => (this.active = false, resolve(x));
    this.reject = (x) => (this.active = false, reject(x));
    this.active = false;
    this.cancelled = null;
    this.executed = false;
    this.signature = "";
    this[originError] = this.handler.debug ? new Error() : this.tagged && cachedError(this.strings);
  }
  get origin() {
    return (this.handler.debug ? this[originError].stack : this.tagged && originStackCache.has(this.strings) ? originStackCache.get(this.strings) : originStackCache.set(this.strings, this[originError].stack).get(this.strings)) || "";
  }
  static get [Symbol.species]() {
    return Promise;
  }
  cancel() {
    return this.canceller && (this.canceller(this), this.canceller = null);
  }
  simple() {
    this.options.simple = true;
    this.options.prepare = false;
    return this;
  }
  async readable() {
    this.simple();
    this.streaming = true;
    return this;
  }
  async writable() {
    this.simple();
    this.streaming = true;
    return this;
  }
  cursor(rows = 1, fn) {
    this.options.simple = false;
    if (typeof rows === "function") {
      fn = rows;
      rows = 1;
    }
    this.cursorRows = rows;
    if (typeof fn === "function")
      return this.cursorFn = fn, this;
    let prev;
    return {
      [Symbol.asyncIterator]: () => ({
        next: () => {
          if (this.executed && !this.active)
            return { done: true };
          prev && prev();
          const promise = new Promise((resolve, reject) => {
            this.cursorFn = (value) => {
              resolve({ value, done: false });
              return new Promise((r) => prev = r);
            };
            this.resolve = () => (this.active = false, resolve({ done: true }));
            this.reject = (x) => (this.active = false, reject(x));
          });
          this.execute();
          return promise;
        },
        return() {
          prev && prev(CLOSE);
          return { done: true };
        }
      })
    };
  }
  describe() {
    this.options.simple = false;
    this.onlyDescribe = this.options.prepare = true;
    return this;
  }
  stream() {
    throw new Error(".stream has been renamed to .forEach");
  }
  forEach(fn) {
    this.forEachFn = fn;
    this.handle();
    return this;
  }
  raw() {
    this.isRaw = true;
    return this;
  }
  values() {
    this.isRaw = "values";
    return this;
  }
  async handle() {
    !this.executed && (this.executed = true) && await 1 && this.handler(this);
  }
  execute() {
    this.handle();
    return this;
  }
  then() {
    this.handle();
    return super.then.apply(this, arguments);
  }
  catch() {
    this.handle();
    return super.catch.apply(this, arguments);
  }
  finally() {
    this.handle();
    return super.finally.apply(this, arguments);
  }
};
function cachedError(xs) {
  if (originCache.has(xs))
    return originCache.get(xs);
  const x = Error.stackTraceLimit;
  Error.stackTraceLimit = 4;
  originCache.set(xs, new Error());
  Error.stackTraceLimit = x;
  return originCache.get(xs);
}

// node_modules/postgres/src/errors.js
var PostgresError = class extends Error {
  constructor(x) {
    super(x.message);
    this.name = this.constructor.name;
    Object.assign(this, x);
  }
};
var Errors = {
  connection,
  postgres,
  generic,
  notSupported
};
function connection(x, options, socket) {
  const { host, port } = socket || options;
  const error = Object.assign(
    new Error("write " + x + " " + (options.path || host + ":" + port)),
    {
      code: x,
      errno: x,
      address: options.path || host
    },
    options.path ? {} : { port }
  );
  Error.captureStackTrace(error, connection);
  return error;
}
function postgres(x) {
  const error = new PostgresError(x);
  Error.captureStackTrace(error, postgres);
  return error;
}
function generic(code, message) {
  const error = Object.assign(new Error(code + ": " + message), { code });
  Error.captureStackTrace(error, generic);
  return error;
}
function notSupported(x) {
  const error = Object.assign(
    new Error(x + " (B) is not supported"),
    {
      code: "MESSAGE_NOT_SUPPORTED",
      name: x
    }
  );
  Error.captureStackTrace(error, notSupported);
  return error;
}

// node_modules/postgres/src/types.js
var types = {
  string: {
    to: 25,
    from: null,
    // defaults to string
    serialize: (x) => "" + x
  },
  number: {
    to: 0,
    from: [21, 23, 26, 700, 701],
    serialize: (x) => "" + x,
    parse: (x) => +x
  },
  json: {
    to: 114,
    from: [114, 3802],
    serialize: (x) => JSON.stringify(x),
    parse: (x) => JSON.parse(x)
  },
  boolean: {
    to: 16,
    from: 16,
    serialize: (x) => x === true ? "t" : "f",
    parse: (x) => x === "t"
  },
  date: {
    to: 1184,
    from: [1082, 1114, 1184],
    serialize: (x) => (x instanceof Date ? x : new Date(x)).toISOString(),
    parse: (x) => new Date(x)
  },
  bytea: {
    to: 17,
    from: 17,
    serialize: (x) => "\\x" + Buffer.from(x).toString("hex"),
    parse: (x) => Buffer.from(x.slice(2), "hex")
  }
};
var NotTagged = class {
  then() {
    notTagged();
  }
  catch() {
    notTagged();
  }
  finally() {
    notTagged();
  }
};
var Identifier = class extends NotTagged {
  constructor(value) {
    super();
    this.value = escapeIdentifier(value);
  }
};
var Parameter = class extends NotTagged {
  constructor(value, type, array) {
    super();
    this.value = value;
    this.type = type;
    this.array = array;
  }
};
var Builder = class extends NotTagged {
  constructor(first, rest) {
    super();
    this.first = first;
    this.rest = rest;
  }
  build(before, parameters, types2, options) {
    const keyword = builders.map(([x, fn]) => ({ fn, i: before.search(x) })).sort((a, b2) => a.i - b2.i).pop();
    return keyword.i === -1 ? escapeIdentifiers(this.first, options) : keyword.fn(this.first, this.rest, parameters, types2, options);
  }
};
function handleValue(x, parameters, types2, options) {
  let value = x instanceof Parameter ? x.value : x;
  if (value === void 0) {
    x instanceof Parameter ? x.value = options.transform.undefined : value = x = options.transform.undefined;
    if (value === void 0)
      throw Errors.generic("UNDEFINED_VALUE", "Undefined values are not allowed");
  }
  return "$" + types2.push(
    x instanceof Parameter ? (parameters.push(x.value), x.array ? x.array[x.type || inferType(x.value)] || x.type || firstIsString(x.value) : x.type) : (parameters.push(x), inferType(x))
  );
}
var defaultHandlers = typeHandlers(types);
function stringify(q, string, value, parameters, types2, options) {
  for (let i = 1; i < q.strings.length; i++) {
    string += stringifyValue(string, value, parameters, types2, options) + q.strings[i];
    value = q.args[i];
  }
  return string;
}
function stringifyValue(string, value, parameters, types2, o) {
  return value instanceof Builder ? value.build(string, parameters, types2, o) : value instanceof Query ? fragment(value, parameters, types2, o) : value instanceof Identifier ? value.value : value && value[0] instanceof Query ? value.reduce((acc, x) => acc + " " + fragment(x, parameters, types2, o), "") : handleValue(value, parameters, types2, o);
}
function fragment(q, parameters, types2, options) {
  q.fragment = true;
  return stringify(q, q.strings[0], q.args[0], parameters, types2, options);
}
function valuesBuilder(first, parameters, types2, columns, options) {
  return first.map(
    (row) => "(" + columns.map(
      (column) => stringifyValue("values", row[column], parameters, types2, options)
    ).join(",") + ")"
  ).join(",");
}
function values(first, rest, parameters, types2, options) {
  const multi = Array.isArray(first[0]);
  const columns = rest.length ? rest.flat() : Object.keys(multi ? first[0] : first);
  return valuesBuilder(multi ? first : [first], parameters, types2, columns, options);
}
function select(first, rest, parameters, types2, options) {
  typeof first === "string" && (first = [first].concat(rest));
  if (Array.isArray(first))
    return escapeIdentifiers(first, options);
  let value;
  const columns = rest.length ? rest.flat() : Object.keys(first);
  return columns.map((x) => {
    value = first[x];
    return (value instanceof Query ? fragment(value, parameters, types2, options) : value instanceof Identifier ? value.value : handleValue(value, parameters, types2, options)) + " as " + escapeIdentifier(options.transform.column.to ? options.transform.column.to(x) : x);
  }).join(",");
}
var builders = Object.entries({
  values,
  in: (...xs) => {
    const x = values(...xs);
    return x === "()" ? "(null)" : x;
  },
  select,
  as: select,
  returning: select,
  "\\(": select,
  update(first, rest, parameters, types2, options) {
    return (rest.length ? rest.flat() : Object.keys(first)).map(
      (x) => escapeIdentifier(options.transform.column.to ? options.transform.column.to(x) : x) + "=" + stringifyValue("values", first[x], parameters, types2, options)
    );
  },
  insert(first, rest, parameters, types2, options) {
    const columns = rest.length ? rest.flat() : Object.keys(Array.isArray(first) ? first[0] : first);
    return "(" + escapeIdentifiers(columns, options) + ")values" + valuesBuilder(Array.isArray(first) ? first : [first], parameters, types2, columns, options);
  }
}).map(([x, fn]) => [new RegExp("((?:^|[\\s(])" + x + "(?:$|[\\s(]))(?![\\s\\S]*\\1)", "i"), fn]);
function notTagged() {
  throw Errors.generic("NOT_TAGGED_CALL", "Query not called as a tagged template literal");
}
var serializers = defaultHandlers.serializers;
var parsers = defaultHandlers.parsers;
function firstIsString(x) {
  if (Array.isArray(x))
    return firstIsString(x[0]);
  return typeof x === "string" ? 1009 : 0;
}
var mergeUserTypes = function(types2) {
  const user = typeHandlers(types2 || {});
  return {
    serializers: Object.assign({}, serializers, user.serializers),
    parsers: Object.assign({}, parsers, user.parsers)
  };
};
function typeHandlers(types2) {
  return Object.keys(types2).reduce((acc, k) => {
    types2[k].from && [].concat(types2[k].from).forEach((x) => acc.parsers[x] = types2[k].parse);
    if (types2[k].serialize) {
      acc.serializers[types2[k].to] = types2[k].serialize;
      types2[k].from && [].concat(types2[k].from).forEach((x) => acc.serializers[x] = types2[k].serialize);
    }
    return acc;
  }, { parsers: {}, serializers: {} });
}
function escapeIdentifiers(xs, { transform: { column } }) {
  return xs.map((x) => escapeIdentifier(column.to ? column.to(x) : x)).join(",");
}
var escapeIdentifier = function escape(str) {
  return '"' + str.replace(/"/g, '""').replace(/\./g, '"."') + '"';
};
var inferType = function inferType2(x) {
  return x instanceof Parameter ? x.type : x instanceof Date ? 1184 : x instanceof Uint8Array ? 17 : x === true || x === false ? 16 : typeof x === "bigint" ? 20 : Array.isArray(x) ? inferType2(x[0]) : 0;
};
var escapeBackslash = /\\/g;
var escapeQuote = /"/g;
function arrayEscape(x) {
  return x.replace(escapeBackslash, "\\\\").replace(escapeQuote, '\\"');
}
var arraySerializer = function arraySerializer2(xs, serializer, options, typarray) {
  if (Array.isArray(xs) === false)
    return xs;
  if (!xs.length)
    return "{}";
  const first = xs[0];
  const delimiter = typarray === 1020 ? ";" : ",";
  if (Array.isArray(first) && !first.type)
    return "{" + xs.map((x) => arraySerializer2(x, serializer, options, typarray)).join(delimiter) + "}";
  return "{" + xs.map((x) => {
    if (x === void 0) {
      x = options.transform.undefined;
      if (x === void 0)
        throw Errors.generic("UNDEFINED_VALUE", "Undefined values are not allowed");
    }
    return x === null ? "null" : '"' + arrayEscape(serializer ? serializer(x.type ? x.value : x) : "" + x) + '"';
  }).join(delimiter) + "}";
};
var arrayParserState = {
  i: 0,
  char: null,
  str: "",
  quoted: false,
  last: 0
};
var arrayParser = function arrayParser2(x, parser, typarray) {
  arrayParserState.i = arrayParserState.last = 0;
  return arrayParserLoop(arrayParserState, x, parser, typarray);
};
function arrayParserLoop(s, x, parser, typarray) {
  const xs = [];
  const delimiter = typarray === 1020 ? ";" : ",";
  for (; s.i < x.length; s.i++) {
    s.char = x[s.i];
    if (s.quoted) {
      if (s.char === "\\") {
        s.str += x[++s.i];
      } else if (s.char === '"') {
        xs.push(parser ? parser(s.str) : s.str);
        s.str = "";
        s.quoted = x[s.i + 1] === '"';
        s.last = s.i + 2;
      } else {
        s.str += s.char;
      }
    } else if (s.char === '"') {
      s.quoted = true;
    } else if (s.char === "{") {
      s.last = ++s.i;
      xs.push(arrayParserLoop(s, x, parser, typarray));
    } else if (s.char === "}") {
      s.quoted = false;
      s.last < s.i && xs.push(parser ? parser(x.slice(s.last, s.i)) : x.slice(s.last, s.i));
      s.last = s.i + 1;
      break;
    } else if (s.char === delimiter && s.p !== "}" && s.p !== '"') {
      xs.push(parser ? parser(x.slice(s.last, s.i)) : x.slice(s.last, s.i));
      s.last = s.i + 1;
    }
    s.p = s.char;
  }
  s.last < s.i && xs.push(parser ? parser(x.slice(s.last, s.i + 1)) : x.slice(s.last, s.i + 1));
  return xs;
}
var toCamel = (x) => {
  let str = x[0];
  for (let i = 1; i < x.length; i++)
    str += x[i] === "_" ? x[++i].toUpperCase() : x[i];
  return str;
};
var toPascal = (x) => {
  let str = x[0].toUpperCase();
  for (let i = 1; i < x.length; i++)
    str += x[i] === "_" ? x[++i].toUpperCase() : x[i];
  return str;
};
var toKebab = (x) => x.replace(/_/g, "-");
var fromCamel = (x) => x.replace(/([A-Z])/g, "_$1").toLowerCase();
var fromPascal = (x) => (x.slice(0, 1) + x.slice(1).replace(/([A-Z])/g, "_$1")).toLowerCase();
var fromKebab = (x) => x.replace(/-/g, "_");
function createJsonTransform(fn) {
  return function jsonTransform(x, column) {
    return typeof x === "object" && x !== null && (column.type === 114 || column.type === 3802) ? Array.isArray(x) ? x.map((x2) => jsonTransform(x2, column)) : Object.entries(x).reduce((acc, [k, v]) => Object.assign(acc, { [fn(k)]: jsonTransform(v, column) }), {}) : x;
  };
}
toCamel.column = { from: toCamel };
toCamel.value = { from: createJsonTransform(toCamel) };
fromCamel.column = { to: fromCamel };
var camel = { ...toCamel };
camel.column.to = fromCamel;
toPascal.column = { from: toPascal };
toPascal.value = { from: createJsonTransform(toPascal) };
fromPascal.column = { to: fromPascal };
var pascal = { ...toPascal };
pascal.column.to = fromPascal;
toKebab.column = { from: toKebab };
toKebab.value = { from: createJsonTransform(toKebab) };
fromKebab.column = { to: fromKebab };
var kebab = { ...toKebab };
kebab.column.to = fromKebab;

// node_modules/postgres/src/connection.js
import net from "net";
import tls from "tls";
import crypto from "crypto";
import Stream from "stream";
import { performance } from "perf_hooks";

// node_modules/postgres/src/result.js
var Result = class extends Array {
  constructor() {
    super();
    Object.defineProperties(this, {
      count: { value: null, writable: true },
      state: { value: null, writable: true },
      command: { value: null, writable: true },
      columns: { value: null, writable: true },
      statement: { value: null, writable: true }
    });
  }
  static get [Symbol.species]() {
    return Array;
  }
};

// node_modules/postgres/src/queue.js
var queue_default = Queue;
function Queue(initial = []) {
  let xs = initial.slice();
  let index = 0;
  return {
    get length() {
      return xs.length - index;
    },
    remove: (x) => {
      const index2 = xs.indexOf(x);
      return index2 === -1 ? null : (xs.splice(index2, 1), x);
    },
    push: (x) => (xs.push(x), x),
    shift: () => {
      const out = xs[index++];
      if (index === xs.length) {
        index = 0;
        xs = [];
      } else {
        xs[index - 1] = void 0;
      }
      return out;
    }
  };
}

// node_modules/postgres/src/bytes.js
var size = 256;
var buffer = Buffer.allocUnsafe(size);
var messages = "BCcDdEFfHPpQSX".split("").reduce((acc, x) => {
  const v = x.charCodeAt(0);
  acc[x] = () => {
    buffer[0] = v;
    b.i = 5;
    return b;
  };
  return acc;
}, {});
var b = Object.assign(reset, messages, {
  N: String.fromCharCode(0),
  i: 0,
  inc(x) {
    b.i += x;
    return b;
  },
  str(x) {
    const length = Buffer.byteLength(x);
    fit(length);
    b.i += buffer.write(x, b.i, length, "utf8");
    return b;
  },
  i16(x) {
    fit(2);
    buffer.writeUInt16BE(x, b.i);
    b.i += 2;
    return b;
  },
  i32(x, i) {
    if (i || i === 0) {
      buffer.writeUInt32BE(x, i);
      return b;
    }
    fit(4);
    buffer.writeUInt32BE(x, b.i);
    b.i += 4;
    return b;
  },
  z(x) {
    fit(x);
    buffer.fill(0, b.i, b.i + x);
    b.i += x;
    return b;
  },
  raw(x) {
    buffer = Buffer.concat([buffer.subarray(0, b.i), x]);
    b.i = buffer.length;
    return b;
  },
  end(at = 1) {
    buffer.writeUInt32BE(b.i - at, at);
    const out = buffer.subarray(0, b.i);
    b.i = 0;
    buffer = Buffer.allocUnsafe(size);
    return out;
  }
});
var bytes_default = b;
function fit(x) {
  if (buffer.length - b.i < x) {
    const prev = buffer, length = prev.length;
    buffer = Buffer.allocUnsafe(length + (length >> 1) + x);
    prev.copy(buffer);
  }
}
function reset() {
  b.i = 0;
  return b;
}

// node_modules/postgres/src/connection.js
var connection_default = Connection;
var uid = 1;
var Sync = bytes_default().S().end();
var Flush = bytes_default().H().end();
var SSLRequest = bytes_default().i32(8).i32(80877103).end(8);
var ExecuteUnnamed = Buffer.concat([bytes_default().E().str(bytes_default.N).i32(0).end(), Sync]);
var DescribeUnnamed = bytes_default().D().str("S").str(bytes_default.N).end();
var noop = () => {
};
var retryRoutines = /* @__PURE__ */ new Set([
  "FetchPreparedStatement",
  "RevalidateCachedQuery",
  "transformAssignedExpr"
]);
var errorFields = {
  83: "severity_local",
  // S
  86: "severity",
  // V
  67: "code",
  // C
  77: "message",
  // M
  68: "detail",
  // D
  72: "hint",
  // H
  80: "position",
  // P
  112: "internal_position",
  // p
  113: "internal_query",
  // q
  87: "where",
  // W
  115: "schema_name",
  // s
  116: "table_name",
  // t
  99: "column_name",
  // c
  100: "data type_name",
  // d
  110: "constraint_name",
  // n
  70: "file",
  // F
  76: "line",
  // L
  82: "routine"
  // R
};
function Connection(options, queues = {}, { onopen = noop, onend = noop, onclose = noop } = {}) {
  const {
    sslnegotiation,
    ssl,
    max,
    user,
    host,
    port,
    database,
    parsers: parsers2,
    transform,
    onnotice,
    onnotify,
    onparameter,
    max_pipeline,
    keep_alive,
    backoff: backoff2,
    target_session_attrs
  } = options;
  const sent = queue_default(), id = uid++, backend = { pid: null, secret: null }, idleTimer = timer(end, options.idle_timeout), lifeTimer = timer(end, options.max_lifetime), connectTimer = timer(connectTimedOut, options.connect_timeout);
  let socket = null, cancelMessage, errorResponse = null, result = new Result(), incoming = Buffer.alloc(0), needsTypes = options.fetch_types, backendParameters = {}, statements = {}, statementId = Math.random().toString(36).slice(2), statementCount = 1, closedTime = 0, remaining = 0, hostIndex = 0, retries = 0, length = 0, delay = 0, rows = 0, serverSignature = null, nextWriteTimer = null, terminated = false, incomings = null, results = null, initial = null, ending = null, stream = null, chunk = null, ended = null, nonce = null, query = null, final = null;
  const connection2 = {
    queue: queues.closed,
    idleTimer,
    connect(query2) {
      initial = query2;
      reconnect();
    },
    terminate,
    execute,
    cancel,
    end,
    count: 0,
    id
  };
  queues.closed && queues.closed.push(connection2);
  return connection2;
  async function createSocket() {
    let x;
    try {
      x = options.socket ? await Promise.resolve(options.socket(options)) : new net.Socket();
    } catch (e) {
      error(e);
      return;
    }
    x.on("error", error);
    x.on("close", closed);
    x.on("drain", drain);
    return x;
  }
  async function cancel({ pid, secret }, resolve, reject) {
    try {
      cancelMessage = bytes_default().i32(16).i32(80877102).i32(pid).i32(secret).end(16);
      await connect();
      socket.once("error", reject);
      socket.once("close", resolve);
    } catch (error2) {
      reject(error2);
    }
  }
  function execute(q) {
    if (terminated)
      return queryError(q, Errors.connection("CONNECTION_DESTROYED", options));
    if (stream)
      return queryError(q, Errors.generic("COPY_IN_PROGRESS", "You cannot execute queries during copy"));
    if (q.cancelled)
      return;
    try {
      q.state = backend;
      query ? sent.push(q) : (query = q, query.active = true);
      build(q);
      return write(toBuffer(q)) && !q.describeFirst && !q.cursorFn && sent.length < max_pipeline && (!q.options.onexecute || q.options.onexecute(connection2));
    } catch (error2) {
      sent.length === 0 && write(Sync);
      errored(error2);
      return true;
    }
  }
  function toBuffer(q) {
    if (q.parameters.length >= 65534)
      throw Errors.generic("MAX_PARAMETERS_EXCEEDED", "Max number of parameters (65534) exceeded");
    return q.options.simple ? bytes_default().Q().str(q.statement.string + bytes_default.N).end() : q.describeFirst ? Buffer.concat([describe(q), Flush]) : q.prepare ? q.prepared ? prepared(q) : Buffer.concat([describe(q), prepared(q)]) : unnamed(q);
  }
  function describe(q) {
    return Buffer.concat([
      Parse(q.statement.string, q.parameters, q.statement.types, q.statement.name),
      Describe("S", q.statement.name)
    ]);
  }
  function prepared(q) {
    return Buffer.concat([
      Bind(q.parameters, q.statement.types, q.statement.name, q.cursorName),
      q.cursorFn ? Execute("", q.cursorRows) : ExecuteUnnamed
    ]);
  }
  function unnamed(q) {
    return Buffer.concat([
      Parse(q.statement.string, q.parameters, q.statement.types),
      DescribeUnnamed,
      prepared(q)
    ]);
  }
  function build(q) {
    const parameters = [], types2 = [];
    const string = stringify(q, q.strings[0], q.args[0], parameters, types2, options);
    !q.tagged && q.args.forEach((x) => handleValue(x, parameters, types2, options));
    q.prepare = options.prepare && ("prepare" in q.options ? q.options.prepare : true);
    q.string = string;
    q.signature = q.prepare && types2 + string;
    q.onlyDescribe && delete statements[q.signature];
    q.parameters = q.parameters || parameters;
    q.prepared = q.prepare && q.signature in statements;
    q.describeFirst = q.onlyDescribe || parameters.length && !q.prepared;
    q.statement = q.prepared ? statements[q.signature] : { string, types: types2, name: q.prepare ? statementId + statementCount++ : "" };
    typeof options.debug === "function" && options.debug(id, string, parameters, types2);
  }
  function write(x, fn) {
    chunk = chunk ? Buffer.concat([chunk, x]) : Buffer.from(x);
    if (fn || chunk.length >= 1024)
      return nextWrite(fn);
    nextWriteTimer === null && (nextWriteTimer = setImmediate(nextWrite));
    return true;
  }
  function nextWrite(fn) {
    const x = socket.write(chunk, fn);
    nextWriteTimer !== null && clearImmediate(nextWriteTimer);
    chunk = nextWriteTimer = null;
    return x;
  }
  function connectTimedOut() {
    errored(Errors.connection("CONNECT_TIMEOUT", options, socket));
    socket.destroy();
  }
  async function secure() {
    if (sslnegotiation !== "direct") {
      write(SSLRequest);
      const canSSL = await new Promise((r) => socket.once("data", (x) => r(x[0] === 83)));
      if (!canSSL && ssl === "prefer")
        return connected();
    }
    const options2 = {
      socket,
      servername: net.isIP(socket.host) ? void 0 : socket.host
    };
    if (sslnegotiation === "direct")
      options2.ALPNProtocols = ["postgresql"];
    if (ssl === "require" || ssl === "allow" || ssl === "prefer")
      options2.rejectUnauthorized = false;
    else if (typeof ssl === "object")
      Object.assign(options2, ssl);
    socket.removeAllListeners();
    socket = tls.connect(options2);
    socket.on("secureConnect", connected);
    socket.on("error", error);
    socket.on("close", closed);
    socket.on("drain", drain);
  }
  function drain() {
    !query && onopen(connection2);
  }
  function data(x) {
    if (incomings) {
      incomings.push(x);
      remaining -= x.length;
      if (remaining > 0)
        return;
    }
    incoming = incomings ? Buffer.concat(incomings, length - remaining) : incoming.length === 0 ? x : Buffer.concat([incoming, x], incoming.length + x.length);
    while (incoming.length > 4) {
      length = incoming.readUInt32BE(1);
      if (length >= incoming.length) {
        remaining = length - incoming.length;
        incomings = [incoming];
        break;
      }
      try {
        handle(incoming.subarray(0, length + 1));
      } catch (e) {
        query && (query.cursorFn || query.describeFirst) && write(Sync);
        errored(e);
      }
      incoming = incoming.subarray(length + 1);
      remaining = 0;
      incomings = null;
    }
  }
  async function connect() {
    terminated = false;
    backendParameters = {};
    socket || (socket = await createSocket());
    if (!socket)
      return;
    connectTimer.start();
    if (options.socket)
      return ssl ? secure() : connected();
    socket.on("connect", ssl ? secure : connected);
    if (options.path)
      return socket.connect(options.path);
    socket.ssl = ssl;
    socket.connect(port[hostIndex], host[hostIndex]);
    socket.host = host[hostIndex];
    socket.port = port[hostIndex];
    hostIndex = (hostIndex + 1) % port.length;
  }
  function reconnect() {
    setTimeout(connect, closedTime ? Math.max(0, closedTime + delay - performance.now()) : 0);
  }
  function connected() {
    try {
      statements = {};
      needsTypes = options.fetch_types;
      statementId = Math.random().toString(36).slice(2);
      statementCount = 1;
      lifeTimer.start();
      socket.on("data", data);
      keep_alive && socket.setKeepAlive && socket.setKeepAlive(true, 1e3 * keep_alive);
      const s = StartupMessage();
      write(s);
    } catch (err) {
      error(err);
    }
  }
  function error(err) {
    if (connection2.queue === queues.connecting && options.host[retries + 1])
      return;
    errored(err);
    while (sent.length)
      queryError(sent.shift(), err);
  }
  function errored(err) {
    stream && (stream.destroy(err), stream = null);
    query && queryError(query, err);
    initial && (queryError(initial, err), initial = null);
  }
  function queryError(query2, err) {
    if (query2.reserve)
      return query2.reject(err);
    if (!err || typeof err !== "object")
      err = new Error(err);
    "query" in err || "parameters" in err || Object.defineProperties(err, {
      stack: { value: err.stack + query2.origin.replace(/.*\n/, "\n"), enumerable: options.debug },
      query: { value: query2.string, enumerable: options.debug },
      parameters: { value: query2.parameters, enumerable: options.debug },
      args: { value: query2.args, enumerable: options.debug },
      types: { value: query2.statement && query2.statement.types, enumerable: options.debug }
    });
    query2.reject(err);
  }
  function end() {
    return ending || (!connection2.reserved && onend(connection2), !connection2.reserved && !initial && !query && sent.length === 0 ? (terminate(), new Promise((r) => socket && socket.readyState !== "closed" ? socket.once("close", r) : r())) : ending = new Promise((r) => ended = r));
  }
  function terminate() {
    terminated = true;
    if (stream || query || initial || sent.length)
      error(Errors.connection("CONNECTION_DESTROYED", options));
    clearImmediate(nextWriteTimer);
    if (socket) {
      socket.removeListener("data", data);
      socket.removeListener("connect", connected);
      socket.readyState === "open" && socket.end(bytes_default().X().end());
    }
    ended && (ended(), ending = ended = null);
  }
  async function closed(hadError) {
    incoming = Buffer.alloc(0);
    remaining = 0;
    incomings = null;
    clearImmediate(nextWriteTimer);
    socket.removeListener("data", data);
    socket.removeListener("connect", connected);
    idleTimer.cancel();
    lifeTimer.cancel();
    connectTimer.cancel();
    socket.removeAllListeners();
    socket = null;
    if (initial)
      return reconnect();
    !hadError && (query || sent.length) && error(Errors.connection("CONNECTION_CLOSED", options, socket));
    closedTime = performance.now();
    hadError && options.shared.retries++;
    delay = (typeof backoff2 === "function" ? backoff2(options.shared.retries) : backoff2) * 1e3;
    onclose(connection2, Errors.connection("CONNECTION_CLOSED", options, socket));
  }
  function handle(xs, x = xs[0]) {
    (x === 68 ? DataRow : (
      // D
      x === 100 ? CopyData : (
        // d
        x === 65 ? NotificationResponse : (
          // A
          x === 83 ? ParameterStatus : (
            // S
            x === 90 ? ReadyForQuery : (
              // Z
              x === 67 ? CommandComplete : (
                // C
                x === 50 ? BindComplete : (
                  // 2
                  x === 49 ? ParseComplete : (
                    // 1
                    x === 116 ? ParameterDescription : (
                      // t
                      x === 84 ? RowDescription : (
                        // T
                        x === 82 ? Authentication : (
                          // R
                          x === 110 ? NoData : (
                            // n
                            x === 75 ? BackendKeyData : (
                              // K
                              x === 69 ? ErrorResponse : (
                                // E
                                x === 115 ? PortalSuspended : (
                                  // s
                                  x === 51 ? CloseComplete : (
                                    // 3
                                    x === 71 ? CopyInResponse : (
                                      // G
                                      x === 78 ? NoticeResponse : (
                                        // N
                                        x === 72 ? CopyOutResponse : (
                                          // H
                                          x === 99 ? CopyDone : (
                                            // c
                                            x === 73 ? EmptyQueryResponse : (
                                              // I
                                              x === 86 ? FunctionCallResponse : (
                                                // V
                                                x === 118 ? NegotiateProtocolVersion : (
                                                  // v
                                                  x === 87 ? CopyBothResponse : (
                                                    // W
                                                    /* c8 ignore next */
                                                    UnknownMessage
                                                  )
                                                )
                                              )
                                            )
                                          )
                                        )
                                      )
                                    )
                                  )
                                )
                              )
                            )
                          )
                        )
                      )
                    )
                  )
                )
              )
            )
          )
        )
      )
    ))(xs);
  }
  function DataRow(x) {
    let index = 7;
    let length2;
    let column;
    let value;
    const row = query.isRaw ? new Array(query.statement.columns.length) : {};
    for (let i = 0; i < query.statement.columns.length; i++) {
      column = query.statement.columns[i];
      length2 = x.readInt32BE(index);
      index += 4;
      value = length2 === -1 ? null : query.isRaw === true ? x.subarray(index, index += length2) : column.parser === void 0 ? x.toString("utf8", index, index += length2) : column.parser.array === true ? column.parser(x.toString("utf8", index + 1, index += length2)) : column.parser(x.toString("utf8", index, index += length2));
      query.isRaw ? row[i] = query.isRaw === true ? value : transform.value.from ? transform.value.from(value, column) : value : row[column.name] = transform.value.from ? transform.value.from(value, column) : value;
    }
    query.forEachFn ? query.forEachFn(transform.row.from ? transform.row.from(row) : row, result) : result[rows++] = transform.row.from ? transform.row.from(row) : row;
  }
  function ParameterStatus(x) {
    const [k, v] = x.toString("utf8", 5, x.length - 1).split(bytes_default.N);
    backendParameters[k] = v;
    if (options.parameters[k] !== v) {
      options.parameters[k] = v;
      onparameter && onparameter(k, v);
    }
  }
  function ReadyForQuery(x) {
    if (query) {
      if (errorResponse) {
        query.retried ? errored(query.retried) : query.prepared && retryRoutines.has(errorResponse.routine) ? retry2(query, errorResponse) : errored(errorResponse);
      } else {
        query.resolve(results || result);
      }
    } else if (errorResponse) {
      errored(errorResponse);
    }
    query = results = errorResponse = null;
    result = new Result();
    connectTimer.cancel();
    if (initial) {
      if (target_session_attrs) {
        if (!backendParameters.in_hot_standby || !backendParameters.default_transaction_read_only)
          return fetchState();
        else if (tryNext(target_session_attrs, backendParameters))
          return terminate();
      }
      if (needsTypes) {
        initial.reserve && (initial = null);
        return fetchArrayTypes();
      }
      initial && !initial.reserve && execute(initial);
      options.shared.retries = retries = 0;
      initial = null;
      return;
    }
    while (sent.length && (query = sent.shift()) && (query.active = true, query.cancelled))
      Connection(options).cancel(query.state, query.cancelled.resolve, query.cancelled.reject);
    if (query)
      return;
    connection2.reserved ? !connection2.reserved.release && x[5] === 73 ? ending ? terminate() : (connection2.reserved = null, onopen(connection2)) : connection2.reserved() : ending ? terminate() : onopen(connection2);
  }
  function CommandComplete(x) {
    rows = 0;
    for (let i = x.length - 1; i > 0; i--) {
      if (x[i] === 32 && x[i + 1] < 58 && result.count === null)
        result.count = +x.toString("utf8", i + 1, x.length - 1);
      if (x[i - 1] >= 65) {
        result.command = x.toString("utf8", 5, i);
        result.state = backend;
        break;
      }
    }
    final && (final(), final = null);
    if (result.command === "BEGIN" && max !== 1 && !connection2.reserved)
      return errored(Errors.generic("UNSAFE_TRANSACTION", "Only use sql.begin, sql.reserved or max: 1"));
    if (query.options.simple)
      return BindComplete();
    if (query.cursorFn) {
      result.count && query.cursorFn(result);
      write(Sync);
    }
  }
  function ParseComplete() {
    query.parsing = false;
  }
  function BindComplete() {
    !result.statement && (result.statement = query.statement);
    result.columns = query.statement.columns;
  }
  function ParameterDescription(x) {
    const length2 = x.readUInt16BE(5);
    for (let i = 0; i < length2; ++i)
      !query.statement.types[i] && (query.statement.types[i] = x.readUInt32BE(7 + i * 4));
    query.prepare && (statements[query.signature] = query.statement);
    query.describeFirst && !query.onlyDescribe && (write(prepared(query)), query.describeFirst = false);
  }
  function RowDescription(x) {
    if (result.command) {
      results = results || [result];
      results.push(result = new Result());
      result.count = null;
      query.statement.columns = null;
    }
    const length2 = x.readUInt16BE(5);
    let index = 7;
    let start;
    query.statement.columns = Array(length2);
    for (let i = 0; i < length2; ++i) {
      start = index;
      while (x[index++] !== 0) ;
      const table = x.readUInt32BE(index);
      const number = x.readUInt16BE(index + 4);
      const type = x.readUInt32BE(index + 6);
      query.statement.columns[i] = {
        name: transform.column.from ? transform.column.from(x.toString("utf8", start, index - 1)) : x.toString("utf8", start, index - 1),
        parser: parsers2[type],
        table,
        number,
        type
      };
      index += 18;
    }
    result.statement = query.statement;
    if (query.onlyDescribe)
      return query.resolve(query.statement), write(Sync);
  }
  async function Authentication(x, type = x.readUInt32BE(5)) {
    (type === 3 ? AuthenticationCleartextPassword : type === 5 ? AuthenticationMD5Password : type === 10 ? SASL : type === 11 ? SASLContinue : type === 12 ? SASLFinal : type !== 0 ? UnknownAuth : noop)(x, type);
  }
  async function AuthenticationCleartextPassword() {
    const payload = await Pass();
    write(
      bytes_default().p().str(payload).z(1).end()
    );
  }
  async function AuthenticationMD5Password(x) {
    const payload = "md5" + await md5(
      Buffer.concat([
        Buffer.from(await md5(await Pass() + user)),
        x.subarray(9)
      ])
    );
    write(
      bytes_default().p().str(payload).z(1).end()
    );
  }
  async function SASL() {
    nonce = (await crypto.randomBytes(18)).toString("base64");
    bytes_default().p().str("SCRAM-SHA-256" + bytes_default.N);
    const i = bytes_default.i;
    write(bytes_default.inc(4).str("n,,n=*,r=" + nonce).i32(bytes_default.i - i - 4, i).end());
  }
  async function SASLContinue(x) {
    const res = x.toString("utf8", 9).split(",").reduce((acc, x2) => (acc[x2[0]] = x2.slice(2), acc), {});
    const saltedPassword = await crypto.pbkdf2Sync(
      await Pass(),
      Buffer.from(res.s, "base64"),
      parseInt(res.i),
      32,
      "sha256"
    );
    const clientKey = await hmac(saltedPassword, "Client Key");
    const auth = "n=*,r=" + nonce + ",r=" + res.r + ",s=" + res.s + ",i=" + res.i + ",c=biws,r=" + res.r;
    serverSignature = (await hmac(await hmac(saltedPassword, "Server Key"), auth)).toString("base64");
    const payload = "c=biws,r=" + res.r + ",p=" + xor(
      clientKey,
      Buffer.from(await hmac(await sha256(clientKey), auth))
    ).toString("base64");
    write(
      bytes_default().p().str(payload).end()
    );
  }
  function SASLFinal(x) {
    if (x.toString("utf8", 9).split(bytes_default.N, 1)[0].slice(2) === serverSignature)
      return;
    errored(Errors.generic("SASL_SIGNATURE_MISMATCH", "The server did not return the correct signature"));
    socket.destroy();
  }
  function Pass() {
    return Promise.resolve(
      typeof options.pass === "function" ? options.pass() : options.pass
    );
  }
  function NoData() {
    result.statement = query.statement;
    result.statement.columns = [];
    if (query.onlyDescribe)
      return query.resolve(query.statement), write(Sync);
  }
  function BackendKeyData(x) {
    backend.pid = x.readUInt32BE(5);
    backend.secret = x.readUInt32BE(9);
  }
  async function fetchArrayTypes() {
    needsTypes = false;
    const types2 = await new Query([`
      select b.oid, b.typarray
      from pg_catalog.pg_type a
      left join pg_catalog.pg_type b on b.oid = a.typelem
      where a.typcategory = 'A'
      group by b.oid, b.typarray
      order by b.oid
    `], [], execute);
    types2.forEach(({ oid, typarray }) => addArrayType(oid, typarray));
  }
  function addArrayType(oid, typarray) {
    if (!!options.parsers[typarray] && !!options.serializers[typarray]) return;
    const parser = options.parsers[oid];
    options.shared.typeArrayMap[oid] = typarray;
    options.parsers[typarray] = (xs) => arrayParser(xs, parser, typarray);
    options.parsers[typarray].array = true;
    options.serializers[typarray] = (xs) => arraySerializer(xs, options.serializers[oid], options, typarray);
  }
  function tryNext(x, xs) {
    return x === "read-write" && xs.default_transaction_read_only === "on" || x === "read-only" && xs.default_transaction_read_only === "off" || x === "primary" && xs.in_hot_standby === "on" || x === "standby" && xs.in_hot_standby === "off" || x === "prefer-standby" && xs.in_hot_standby === "off" && options.host[retries];
  }
  function fetchState() {
    const query2 = new Query([`
      show transaction_read_only;
      select pg_catalog.pg_is_in_recovery()
    `], [], execute, null, { simple: true });
    query2.resolve = ([[a], [b2]]) => {
      backendParameters.default_transaction_read_only = a.transaction_read_only;
      backendParameters.in_hot_standby = b2.pg_is_in_recovery ? "on" : "off";
    };
    query2.execute();
  }
  function ErrorResponse(x) {
    if (query) {
      (query.cursorFn || query.describeFirst) && write(Sync);
      errorResponse = Errors.postgres(parseError(x));
    } else {
      errored(Errors.postgres(parseError(x)));
    }
  }
  function retry2(q, error2) {
    delete statements[q.signature];
    q.retried = error2;
    execute(q);
  }
  function NotificationResponse(x) {
    if (!onnotify)
      return;
    let index = 9;
    while (x[index++] !== 0) ;
    onnotify(
      x.toString("utf8", 9, index - 1),
      x.toString("utf8", index, x.length - 1)
    );
  }
  async function PortalSuspended() {
    try {
      const x = await Promise.resolve(query.cursorFn(result));
      rows = 0;
      x === CLOSE ? write(Close(query.portal)) : (result = new Result(), write(Execute("", query.cursorRows)));
    } catch (err) {
      write(Sync);
      query.reject(err);
    }
  }
  function CloseComplete() {
    result.count && query.cursorFn(result);
    query.resolve(result);
  }
  function CopyInResponse() {
    stream = new Stream.Writable({
      autoDestroy: true,
      write(chunk2, encoding, callback) {
        socket.write(bytes_default().d().raw(chunk2).end(), callback);
      },
      destroy(error2, callback) {
        callback(error2);
        socket.write(bytes_default().f().str(error2 + bytes_default.N).end());
        stream = null;
      },
      final(callback) {
        socket.write(bytes_default().c().end());
        final = callback;
        stream = null;
      }
    });
    query.resolve(stream);
  }
  function CopyOutResponse() {
    stream = new Stream.Readable({
      read() {
        socket.resume();
      }
    });
    query.resolve(stream);
  }
  function CopyBothResponse() {
    stream = new Stream.Duplex({
      autoDestroy: true,
      read() {
        socket.resume();
      },
      /* c8 ignore next 11 */
      write(chunk2, encoding, callback) {
        socket.write(bytes_default().d().raw(chunk2).end(), callback);
      },
      destroy(error2, callback) {
        callback(error2);
        socket.write(bytes_default().f().str(error2 + bytes_default.N).end());
        stream = null;
      },
      final(callback) {
        socket.write(bytes_default().c().end());
        final = callback;
      }
    });
    query.resolve(stream);
  }
  function CopyData(x) {
    stream && (stream.push(x.subarray(5)) || socket.pause());
  }
  function CopyDone() {
    stream && stream.push(null);
    stream = null;
  }
  function NoticeResponse(x) {
    onnotice ? onnotice(parseError(x)) : console.log(parseError(x));
  }
  function EmptyQueryResponse() {
  }
  function FunctionCallResponse() {
    errored(Errors.notSupported("FunctionCallResponse"));
  }
  function NegotiateProtocolVersion() {
    errored(Errors.notSupported("NegotiateProtocolVersion"));
  }
  function UnknownMessage(x) {
    console.error("Postgres.js : Unknown Message:", x[0]);
  }
  function UnknownAuth(x, type) {
    console.error("Postgres.js : Unknown Auth:", type);
  }
  function Bind(parameters, types2, statement = "", portal = "") {
    let prev, type;
    bytes_default().B().str(portal + bytes_default.N).str(statement + bytes_default.N).i16(0).i16(parameters.length);
    parameters.forEach((x, i) => {
      if (x === null)
        return bytes_default.i32(4294967295);
      type = types2[i];
      parameters[i] = x = type in options.serializers ? options.serializers[type](x) : "" + x;
      prev = bytes_default.i;
      bytes_default.inc(4).str(x).i32(bytes_default.i - prev - 4, prev);
    });
    bytes_default.i16(0);
    return bytes_default.end();
  }
  function Parse(str, parameters, types2, name = "") {
    bytes_default().P().str(name + bytes_default.N).str(str + bytes_default.N).i16(parameters.length);
    parameters.forEach((x, i) => bytes_default.i32(types2[i] || 0));
    return bytes_default.end();
  }
  function Describe(x, name = "") {
    return bytes_default().D().str(x).str(name + bytes_default.N).end();
  }
  function Execute(portal = "", rows2 = 0) {
    return Buffer.concat([
      bytes_default().E().str(portal + bytes_default.N).i32(rows2).end(),
      Flush
    ]);
  }
  function Close(portal = "") {
    return Buffer.concat([
      bytes_default().C().str("P").str(portal + bytes_default.N).end(),
      bytes_default().S().end()
    ]);
  }
  function StartupMessage() {
    return cancelMessage || bytes_default().inc(4).i16(3).z(2).str(
      Object.entries(Object.assign(
        {
          user,
          database,
          client_encoding: "UTF8"
        },
        options.connection
      )).filter(([, v]) => v).map(([k, v]) => k + bytes_default.N + v).join(bytes_default.N)
    ).z(2).end(0);
  }
}
function parseError(x) {
  const error = {};
  let start = 5;
  for (let i = 5; i < x.length - 1; i++) {
    if (x[i] === 0) {
      error[errorFields[x[start]]] = x.toString("utf8", start + 1, i);
      start = i + 1;
    }
  }
  return error;
}
function md5(x) {
  return crypto.createHash("md5").update(x).digest("hex");
}
function hmac(key, x) {
  return crypto.createHmac("sha256", key).update(x).digest();
}
function sha256(x) {
  return crypto.createHash("sha256").update(x).digest();
}
function xor(a, b2) {
  const length = Math.max(a.length, b2.length);
  const buffer2 = Buffer.allocUnsafe(length);
  for (let i = 0; i < length; i++)
    buffer2[i] = a[i] ^ b2[i];
  return buffer2;
}
function timer(fn, seconds) {
  seconds = typeof seconds === "function" ? seconds() : seconds;
  if (!seconds)
    return { cancel: noop, start: noop };
  let timer2;
  return {
    cancel() {
      timer2 && (clearTimeout(timer2), timer2 = null);
    },
    start() {
      timer2 && clearTimeout(timer2);
      timer2 = setTimeout(done, seconds * 1e3, arguments);
    }
  };
  function done(args) {
    fn.apply(null, args);
    timer2 = null;
  }
}

// node_modules/postgres/src/subscribe.js
var noop2 = () => {
};
function Subscribe(postgres2, options) {
  const subscribers = /* @__PURE__ */ new Map(), slot = "postgresjs_" + Math.random().toString(36).slice(2), state = {};
  let connection2, stream, ended = false;
  const sql = subscribe.sql = postgres2({
    ...options,
    transform: { column: {}, value: {}, row: {} },
    max: 1,
    fetch_types: false,
    idle_timeout: null,
    max_lifetime: null,
    connection: {
      ...options.connection,
      replication: "database"
    },
    onclose: async function() {
      if (ended)
        return;
      stream = null;
      state.pid = state.secret = void 0;
      connected(await init(sql, slot, options.publications));
      subscribers.forEach((event) => event.forEach(({ onsubscribe }) => onsubscribe()));
    },
    no_subscribe: true
  });
  const end = sql.end, close = sql.close;
  sql.end = async () => {
    ended = true;
    stream && await new Promise((r) => (stream.once("close", r), stream.end()));
    return end();
  };
  sql.close = async () => {
    stream && await new Promise((r) => (stream.once("close", r), stream.end()));
    return close();
  };
  return subscribe;
  async function subscribe(event, fn, onsubscribe = noop2, onerror = noop2) {
    event = parseEvent(event);
    if (!connection2)
      connection2 = init(sql, slot, options.publications);
    const subscriber = { fn, onsubscribe };
    const fns = subscribers.has(event) ? subscribers.get(event).add(subscriber) : subscribers.set(event, /* @__PURE__ */ new Set([subscriber])).get(event);
    const unsubscribe = () => {
      fns.delete(subscriber);
      fns.size === 0 && subscribers.delete(event);
    };
    return connection2.then((x) => {
      connected(x);
      onsubscribe();
      stream && stream.on("error", onerror);
      return { unsubscribe, state, sql };
    });
  }
  function connected(x) {
    stream = x.stream;
    state.pid = x.state.pid;
    state.secret = x.state.secret;
  }
  async function init(sql2, slot2, publications) {
    if (!publications)
      throw new Error("Missing publication names");
    const xs = await sql2.unsafe(
      `CREATE_REPLICATION_SLOT ${slot2} TEMPORARY LOGICAL pgoutput NOEXPORT_SNAPSHOT`
    );
    const [x] = xs;
    const stream2 = await sql2.unsafe(
      `START_REPLICATION SLOT ${slot2} LOGICAL ${x.consistent_point} (proto_version '1', publication_names '${publications}')`
    ).writable();
    const state2 = {
      lsn: Buffer.concat(x.consistent_point.split("/").map((x2) => Buffer.from(("00000000" + x2).slice(-8), "hex")))
    };
    stream2.on("data", data);
    stream2.on("error", error);
    stream2.on("close", sql2.close);
    return { stream: stream2, state: xs.state };
    function error(e) {
      console.error("Unexpected error during logical streaming - reconnecting", e);
    }
    function data(x2) {
      if (x2[0] === 119) {
        parse(x2.subarray(25), state2, sql2.options.parsers, handle, options.transform);
      } else if (x2[0] === 107 && x2[17]) {
        state2.lsn = x2.subarray(1, 9);
        pong();
      }
    }
    function handle(a, b2) {
      const path = b2.relation.schema + "." + b2.relation.table;
      call2("*", a, b2);
      call2("*:" + path, a, b2);
      b2.relation.keys.length && call2("*:" + path + "=" + b2.relation.keys.map((x2) => a[x2.name]), a, b2);
      call2(b2.command, a, b2);
      call2(b2.command + ":" + path, a, b2);
      b2.relation.keys.length && call2(b2.command + ":" + path + "=" + b2.relation.keys.map((x2) => a[x2.name]), a, b2);
    }
    function pong() {
      const x2 = Buffer.alloc(34);
      x2[0] = "r".charCodeAt(0);
      x2.fill(state2.lsn, 1);
      x2.writeBigInt64BE(BigInt(Date.now() - Date.UTC(2e3, 0, 1)) * BigInt(1e3), 25);
      stream2.write(x2);
    }
  }
  function call2(x, a, b2) {
    subscribers.has(x) && subscribers.get(x).forEach(({ fn }) => fn(a, b2, x));
  }
}
function Time(x) {
  return new Date(Date.UTC(2e3, 0, 1) + Number(x / BigInt(1e3)));
}
function parse(x, state, parsers2, handle, transform) {
  const char = (acc, [k, v]) => (acc[k.charCodeAt(0)] = v, acc);
  Object.entries({
    R: (x2) => {
      let i = 1;
      const r = state[x2.readUInt32BE(i)] = {
        schema: x2.toString("utf8", i += 4, i = x2.indexOf(0, i)) || "pg_catalog",
        table: x2.toString("utf8", i + 1, i = x2.indexOf(0, i + 1)),
        columns: Array(x2.readUInt16BE(i += 2)),
        keys: []
      };
      i += 2;
      let columnIndex = 0, column;
      while (i < x2.length) {
        column = r.columns[columnIndex++] = {
          key: x2[i++],
          name: transform.column.from ? transform.column.from(x2.toString("utf8", i, i = x2.indexOf(0, i))) : x2.toString("utf8", i, i = x2.indexOf(0, i)),
          type: x2.readUInt32BE(i += 1),
          parser: parsers2[x2.readUInt32BE(i)],
          atttypmod: x2.readUInt32BE(i += 4)
        };
        column.key && r.keys.push(column);
        i += 4;
      }
    },
    Y: () => {
    },
    // Type
    O: () => {
    },
    // Origin
    B: (x2) => {
      state.date = Time(x2.readBigInt64BE(9));
      state.lsn = x2.subarray(1, 9);
    },
    I: (x2) => {
      let i = 1;
      const relation = state[x2.readUInt32BE(i)];
      const { row } = tuples(x2, relation.columns, i += 7, transform);
      handle(row, {
        command: "insert",
        relation
      });
    },
    D: (x2) => {
      let i = 1;
      const relation = state[x2.readUInt32BE(i)];
      i += 4;
      const key = x2[i] === 75;
      handle(
        key || x2[i] === 79 ? tuples(x2, relation.columns, i += 3, transform).row : null,
        {
          command: "delete",
          relation,
          key
        }
      );
    },
    U: (x2) => {
      let i = 1;
      const relation = state[x2.readUInt32BE(i)];
      i += 4;
      const key = x2[i] === 75;
      const xs = key || x2[i] === 79 ? tuples(x2, relation.columns, i += 3, transform) : null;
      xs && (i = xs.i);
      const { row } = tuples(x2, relation.columns, i + 3, transform);
      handle(row, {
        command: "update",
        relation,
        key,
        old: xs && xs.row
      });
    },
    T: () => {
    },
    // Truncate,
    C: () => {
    }
    // Commit
  }).reduce(char, {})[x[0]](x);
}
function tuples(x, columns, xi, transform) {
  let type, column, value;
  const row = transform.raw ? new Array(columns.length) : {};
  for (let i = 0; i < columns.length; i++) {
    type = x[xi++];
    column = columns[i];
    value = type === 110 ? null : type === 117 ? void 0 : column.parser === void 0 ? x.toString("utf8", xi + 4, xi += 4 + x.readUInt32BE(xi)) : column.parser.array === true ? column.parser(x.toString("utf8", xi + 5, xi += 4 + x.readUInt32BE(xi))) : column.parser(x.toString("utf8", xi + 4, xi += 4 + x.readUInt32BE(xi)));
    transform.raw ? row[i] = transform.raw === true ? value : transform.value.from ? transform.value.from(value, column) : value : row[column.name] = transform.value.from ? transform.value.from(value, column) : value;
  }
  return { i: xi, row: transform.row.from ? transform.row.from(row) : row };
}
function parseEvent(x) {
  const xs = x.match(/^(\*|insert|update|delete)?:?([^.]+?\.?[^=]+)?=?(.+)?/i) || [];
  if (!xs)
    throw new Error("Malformed subscribe pattern: " + x);
  const [, command, path, key] = xs;
  return (command || "*") + (path ? ":" + (path.indexOf(".") === -1 ? "public." + path : path) : "") + (key ? "=" + key : "");
}

// node_modules/postgres/src/large.js
import Stream2 from "stream";
function largeObject(sql, oid, mode = 131072 | 262144) {
  return new Promise(async (resolve, reject) => {
    await sql.begin(async (sql2) => {
      let finish;
      !oid && ([{ oid }] = await sql2`select lo_creat(-1) as oid`);
      const [{ fd }] = await sql2`select lo_open(${oid}, ${mode}) as fd`;
      const lo = {
        writable,
        readable,
        close: () => sql2`select lo_close(${fd})`.then(finish),
        tell: () => sql2`select lo_tell64(${fd})`,
        read: (x) => sql2`select loread(${fd}, ${x}) as data`,
        write: (x) => sql2`select lowrite(${fd}, ${x})`,
        truncate: (x) => sql2`select lo_truncate64(${fd}, ${x})`,
        seek: (x, whence = 0) => sql2`select lo_lseek64(${fd}, ${x}, ${whence})`,
        size: () => sql2`
          select
            lo_lseek64(${fd}, location, 0) as position,
            seek.size
          from (
            select
              lo_lseek64($1, 0, 2) as size,
              tell.location
            from (select lo_tell64($1) as location) tell
          ) seek
        `
      };
      resolve(lo);
      return new Promise(async (r) => finish = r);
      async function readable({
        highWaterMark = 2048 * 8,
        start = 0,
        end = Infinity
      } = {}) {
        let max = end - start;
        start && await lo.seek(start);
        return new Stream2.Readable({
          highWaterMark,
          async read(size2) {
            const l = size2 > max ? size2 - max : size2;
            max -= size2;
            const [{ data }] = await lo.read(l);
            this.push(data);
            if (data.length < size2)
              this.push(null);
          }
        });
      }
      async function writable({
        highWaterMark = 2048 * 8,
        start = 0
      } = {}) {
        start && await lo.seek(start);
        return new Stream2.Writable({
          highWaterMark,
          write(chunk, encoding, callback) {
            lo.write(chunk).then(() => callback(), callback);
          }
        });
      }
    }).catch(reject);
  });
}

// node_modules/postgres/src/index.js
Object.assign(Postgres, {
  PostgresError,
  toPascal,
  pascal,
  toCamel,
  camel,
  toKebab,
  kebab,
  fromPascal,
  fromCamel,
  fromKebab,
  BigInt: {
    to: 20,
    from: [20],
    parse: (x) => BigInt(x),
    // eslint-disable-line
    serialize: (x) => x.toString()
  }
});
var src_default = Postgres;
function Postgres(a, b2) {
  const options = parseOptions(a, b2), subscribe = options.no_subscribe || Subscribe(Postgres, { ...options });
  let ending = false;
  const queries = queue_default(), connecting = queue_default(), reserved = queue_default(), closed = queue_default(), ended = queue_default(), open = queue_default(), busy = queue_default(), full = queue_default(), queues = { connecting, reserved, closed, ended, open, busy, full };
  const connections = [...Array(options.max)].map(() => connection_default(options, queues, { onopen, onend, onclose }));
  const sql = Sql(handler2);
  Object.assign(sql, {
    get parameters() {
      return options.parameters;
    },
    largeObject: largeObject.bind(null, sql),
    subscribe,
    CLOSE,
    END: CLOSE,
    PostgresError,
    options,
    reserve,
    listen,
    begin,
    close,
    end
  });
  return sql;
  function Sql(handler3) {
    handler3.debug = options.debug;
    Object.entries(options.types).reduce((acc, [name, type]) => {
      acc[name] = (x) => new Parameter(x, type.to);
      return acc;
    }, typed);
    Object.assign(sql2, {
      types: typed,
      typed,
      unsafe,
      notify,
      array,
      json: json2,
      file
    });
    return sql2;
    function typed(value, type) {
      return new Parameter(value, type);
    }
    function sql2(strings, ...args) {
      const query = strings && Array.isArray(strings.raw) ? new Query(strings, args, handler3, cancel) : typeof strings === "string" && !args.length ? new Identifier(options.transform.column.to ? options.transform.column.to(strings) : strings) : new Builder(strings, args);
      return query;
    }
    function unsafe(string, args = [], options2 = {}) {
      arguments.length === 2 && !Array.isArray(args) && (options2 = args, args = []);
      const query = new Query([string], args, handler3, cancel, {
        prepare: false,
        ...options2,
        simple: "simple" in options2 ? options2.simple : args.length === 0
      });
      return query;
    }
    function file(path, args = [], options2 = {}) {
      arguments.length === 2 && !Array.isArray(args) && (options2 = args, args = []);
      const query = new Query([], args, (query2) => {
        fs.readFile(path, "utf8", (err, string) => {
          if (err)
            return query2.reject(err);
          query2.strings = [string];
          handler3(query2);
        });
      }, cancel, {
        ...options2,
        simple: "simple" in options2 ? options2.simple : args.length === 0
      });
      return query;
    }
  }
  async function listen(name, fn, onlisten) {
    const listener = { fn, onlisten };
    const sql2 = listen.sql || (listen.sql = Postgres({
      ...options,
      max: 1,
      idle_timeout: null,
      max_lifetime: null,
      fetch_types: false,
      onclose() {
        Object.entries(listen.channels).forEach(([name2, { listeners }]) => {
          delete listen.channels[name2];
          Promise.all(listeners.map((l) => listen(name2, l.fn, l.onlisten).catch(() => {
          })));
        });
      },
      onnotify(c, x) {
        c in listen.channels && listen.channels[c].listeners.forEach((l) => l.fn(x));
      }
    }));
    const channels = listen.channels || (listen.channels = {}), exists = name in channels;
    if (exists) {
      channels[name].listeners.push(listener);
      const result2 = await channels[name].result;
      listener.onlisten && listener.onlisten();
      return { state: result2.state, unlisten };
    }
    channels[name] = { result: sql2`listen ${sql2.unsafe('"' + name.replace(/"/g, '""') + '"')}`, listeners: [listener] };
    const result = await channels[name].result;
    listener.onlisten && listener.onlisten();
    return { state: result.state, unlisten };
    async function unlisten() {
      if (name in channels === false)
        return;
      channels[name].listeners = channels[name].listeners.filter((x) => x !== listener);
      if (channels[name].listeners.length)
        return;
      delete channels[name];
      return sql2`unlisten ${sql2.unsafe('"' + name.replace(/"/g, '""') + '"')}`;
    }
  }
  async function notify(channel, payload) {
    return await sql`select pg_notify(${channel}, ${"" + payload})`;
  }
  async function reserve() {
    const queue = queue_default();
    const c = open.length ? open.shift() : await new Promise((resolve, reject) => {
      const query = { reserve: resolve, reject };
      queries.push(query);
      closed.length && connect(closed.shift(), query);
    });
    move(c, reserved);
    c.reserved = () => queue.length ? c.execute(queue.shift()) : move(c, reserved);
    c.reserved.release = true;
    const sql2 = Sql(handler3);
    sql2.release = () => {
      c.reserved = null;
      onopen(c);
    };
    return sql2;
    function handler3(q) {
      c.queue === full ? queue.push(q) : c.execute(q) || move(c, full);
    }
  }
  async function begin(options2, fn) {
    !fn && (fn = options2, options2 = "");
    const queries2 = queue_default();
    let savepoints = 0, connection2, prepare = null;
    try {
      await sql.unsafe("begin " + options2.replace(/[^a-z ]/ig, ""), [], { onexecute }).execute();
      return await Promise.race([
        scope(connection2, fn),
        new Promise((_, reject) => connection2.onclose = reject)
      ]);
    } catch (error) {
      throw error;
    }
    async function scope(c, fn2, name) {
      const sql2 = Sql(handler3);
      sql2.savepoint = savepoint;
      sql2.prepare = (x) => prepare = x.replace(/[^a-z0-9$-_. ]/gi);
      let uncaughtError, result;
      name && await sql2`savepoint ${sql2(name)}`;
      try {
        result = await new Promise((resolve, reject) => {
          const x = fn2(sql2);
          Promise.resolve(Array.isArray(x) ? Promise.all(x) : x).then(resolve, reject);
        });
        if (uncaughtError)
          throw uncaughtError;
      } catch (e) {
        await (name ? sql2`rollback to ${sql2(name)}` : sql2`rollback`);
        throw e instanceof PostgresError && e.code === "25P02" && uncaughtError || e;
      }
      if (!name) {
        prepare ? await sql2`prepare transaction '${sql2.unsafe(prepare)}'` : await sql2`commit`;
      }
      return result;
      function savepoint(name2, fn3) {
        if (name2 && Array.isArray(name2.raw))
          return savepoint((sql3) => sql3.apply(sql3, arguments));
        arguments.length === 1 && (fn3 = name2, name2 = null);
        return scope(c, fn3, "s" + savepoints++ + (name2 ? "_" + name2 : ""));
      }
      function handler3(q) {
        q.catch((e) => uncaughtError || (uncaughtError = e));
        c.queue === full ? queries2.push(q) : c.execute(q) || move(c, full);
      }
    }
    function onexecute(c) {
      connection2 = c;
      move(c, reserved);
      c.reserved = () => queries2.length ? c.execute(queries2.shift()) : move(c, reserved);
    }
  }
  function move(c, queue) {
    c.queue.remove(c);
    queue.push(c);
    c.queue = queue;
    queue === open ? c.idleTimer.start() : c.idleTimer.cancel();
    return c;
  }
  function json2(x) {
    return new Parameter(x, 3802);
  }
  function array(x, type) {
    if (!Array.isArray(x))
      return array(Array.from(arguments));
    return new Parameter(x, type || (x.length ? inferType(x) || 25 : 0), options.shared.typeArrayMap);
  }
  function handler2(query) {
    if (ending)
      return query.reject(Errors.connection("CONNECTION_ENDED", options, options));
    if (open.length)
      return go(open.shift(), query);
    if (closed.length)
      return connect(closed.shift(), query);
    busy.length ? go(busy.shift(), query) : queries.push(query);
  }
  function go(c, query) {
    return c.execute(query) ? move(c, busy) : move(c, full);
  }
  function cancel(query) {
    return new Promise((resolve, reject) => {
      query.state ? query.active ? connection_default(options).cancel(query.state, resolve, reject) : query.cancelled = { resolve, reject } : (queries.remove(query), query.cancelled = true, query.reject(Errors.generic("57014", "canceling statement due to user request")), resolve());
    });
  }
  async function end({ timeout = null } = {}) {
    if (ending)
      return ending;
    await 1;
    let timer2;
    return ending = Promise.race([
      new Promise((r) => timeout !== null && (timer2 = setTimeout(destroy, timeout * 1e3, r))),
      Promise.all(connections.map((c) => c.end()).concat(
        listen.sql ? listen.sql.end({ timeout: 0 }) : [],
        subscribe.sql ? subscribe.sql.end({ timeout: 0 }) : []
      ))
    ]).then(() => clearTimeout(timer2));
  }
  async function close() {
    await Promise.all(connections.map((c) => c.end()));
  }
  async function destroy(resolve) {
    await Promise.all(connections.map((c) => c.terminate()));
    while (queries.length)
      queries.shift().reject(Errors.connection("CONNECTION_DESTROYED", options));
    resolve();
  }
  function connect(c, query) {
    move(c, connecting);
    c.connect(query);
    return c;
  }
  function onend(c) {
    move(c, ended);
  }
  function onopen(c) {
    if (queries.length === 0)
      return move(c, open);
    let max = Math.ceil(queries.length / (connecting.length + 1)), ready = true;
    while (ready && queries.length && max-- > 0) {
      const query = queries.shift();
      if (query.reserve)
        return query.reserve(c);
      ready = c.execute(query);
    }
    ready ? move(c, busy) : move(c, full);
  }
  function onclose(c, e) {
    move(c, closed);
    c.reserved = null;
    c.onclose && (c.onclose(e), c.onclose = null);
    options.onclose && options.onclose(c.id);
    queries.length && connect(c, queries.shift());
  }
}
function parseOptions(a, b2) {
  if (a && a.shared)
    return a;
  const env = process.env, o = (!a || typeof a === "string" ? b2 : a) || {}, { url, multihost } = parseUrl(a), query = [...url.searchParams].reduce((a2, [b3, c]) => (a2[b3] = c, a2), {}), host = o.hostname || o.host || multihost || url.hostname || env.PGHOST || "localhost", port = o.port || url.port || env.PGPORT || 5432, user = o.user || o.username || url.username || env.PGUSERNAME || env.PGUSER || osUsername();
  o.no_prepare && (o.prepare = false);
  query.sslmode && (query.ssl = query.sslmode, delete query.sslmode);
  "timeout" in o && (console.log("The timeout option is deprecated, use idle_timeout instead"), o.idle_timeout = o.timeout);
  query.sslrootcert === "system" && (query.ssl = "verify-full");
  const ints = ["idle_timeout", "connect_timeout", "max_lifetime", "max_pipeline", "backoff", "keep_alive"];
  const defaults = {
    max: globalThis.Cloudflare ? 3 : 10,
    ssl: false,
    sslnegotiation: null,
    idle_timeout: null,
    connect_timeout: 30,
    max_lifetime,
    max_pipeline: 100,
    backoff,
    keep_alive: 60,
    prepare: true,
    debug: false,
    fetch_types: true,
    publications: "alltables",
    target_session_attrs: null
  };
  return {
    host: Array.isArray(host) ? host : host.split(",").map((x) => x.split(":")[0]),
    port: Array.isArray(port) ? port : host.split(",").map((x) => parseInt(x.split(":")[1] || port)),
    path: o.path || host.indexOf("/") > -1 && host + "/.s.PGSQL." + port,
    database: o.database || o.db || (url.pathname || "").slice(1) || env.PGDATABASE || user,
    user,
    pass: o.pass || o.password || url.password || env.PGPASSWORD || "",
    ...Object.entries(defaults).reduce(
      (acc, [k, d]) => {
        const value = k in o ? o[k] : k in query ? query[k] === "disable" || query[k] === "false" ? false : query[k] : env["PG" + k.toUpperCase()] || d;
        acc[k] = typeof value === "string" && ints.includes(k) ? +value : value;
        return acc;
      },
      {}
    ),
    connection: {
      application_name: env.PGAPPNAME || "postgres.js",
      ...o.connection,
      ...Object.entries(query).reduce((acc, [k, v]) => (k in defaults || (acc[k] = v), acc), {})
    },
    types: o.types || {},
    target_session_attrs: tsa(o, url, env),
    onnotice: o.onnotice,
    onnotify: o.onnotify,
    onclose: o.onclose,
    onparameter: o.onparameter,
    socket: o.socket,
    transform: parseTransform(o.transform || { undefined: void 0 }),
    parameters: {},
    shared: { retries: 0, typeArrayMap: {} },
    ...mergeUserTypes(o.types)
  };
}
function tsa(o, url, env) {
  const x = o.target_session_attrs || url.searchParams.get("target_session_attrs") || env.PGTARGETSESSIONATTRS;
  if (!x || ["read-write", "read-only", "primary", "standby", "prefer-standby"].includes(x))
    return x;
  throw new Error("target_session_attrs " + x + " is not supported");
}
function backoff(retries) {
  return (0.5 + Math.random() / 2) * Math.min(3 ** retries / 100, 20);
}
function max_lifetime() {
  return 60 * (30 + Math.random() * 30);
}
function parseTransform(x) {
  return {
    undefined: x.undefined,
    column: {
      from: typeof x.column === "function" ? x.column : x.column && x.column.from,
      to: x.column && x.column.to
    },
    value: {
      from: typeof x.value === "function" ? x.value : x.value && x.value.from,
      to: x.value && x.value.to
    },
    row: {
      from: typeof x.row === "function" ? x.row : x.row && x.row.from,
      to: x.row && x.row.to
    }
  };
}
function parseUrl(url) {
  if (!url || typeof url !== "string")
    return { url: { searchParams: /* @__PURE__ */ new Map() } };
  let host = url;
  host = host.slice(host.indexOf("://") + 3).split(/[?/]/)[0];
  host = decodeURIComponent(host.slice(host.indexOf("@") + 1));
  const urlObj = new URL(url.replace(host, host.split(",")[0]));
  return {
    url: {
      username: decodeURIComponent(urlObj.username),
      password: decodeURIComponent(urlObj.password),
      host: urlObj.host,
      hostname: urlObj.hostname,
      port: urlObj.port,
      pathname: urlObj.pathname,
      searchParams: urlObj.searchParams
    },
    multihost: host.indexOf(",") > -1 && host
  };
}
function osUsername() {
  try {
    return os.userInfo().username;
  } catch (_) {
    return process.env.USERNAME || process.env.USER || process.env.LOGNAME;
  }
}

// api-src/lib/env.ts
function findEnv(names, accept = () => true, env = process.env) {
  for (const name of names) {
    const matches = Object.keys(env).filter((key) => key === name || key.endsWith(`_${name}`)).filter((key) => {
      const value = (env[key] ?? "").trim();
      return value !== "" && accept(value);
    }).sort((a, b2) => a.length - b2.length || a.localeCompare(b2));
    const match = matches[0];
    if (match !== void 0) return { name: match, value: env[match].trim() };
  }
  return null;
}

// api-src/lib/schema.ts
var MIGRATIONS = [
  {
    id: 1,
    name: "initial_schema",
    sql: (
      /* sql */
      `
-- \u2500\u2500\u2500 Administrators \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Email is stored lower-cased by the application; the UNIQUE constraint then gives
-- case-insensitive uniqueness without depending on the citext extension.
CREATE TABLE IF NOT EXISTS admin_users (
  id                    uuid PRIMARY KEY,
  email                 text NOT NULL UNIQUE,
  name                  text NOT NULL DEFAULT '',
  title                 text NOT NULL DEFAULT '',
  avatar_url            text,
  role                  text NOT NULL DEFAULT 'editor',
  -- active | invited | suspended
  status                text NOT NULL DEFAULT 'invited',

  -- NULL until an invited administrator sets a password.
  password_hash         text,
  password_updated_at   timestamptz,
  must_change_password  boolean NOT NULL DEFAULT false,

  -- TOTP secret, encrypted at rest (see api-src/lib/crypto.ts). Never returned by the API.
  totp_secret           text,
  totp_enabled          boolean NOT NULL DEFAULT false,
  totp_confirmed_at     timestamptz,
  -- Hashed single-use recovery codes: [{ "hash": "...", "usedAt": null }]
  recovery_codes        jsonb NOT NULL DEFAULT '[]'::jsonb,

  invite_token_hash     text,
  invite_expires_at     timestamptz,

  -- Brute-force state. Persisted rather than held in memory because each serverless
  -- instance has its own memory, so an in-process counter is trivially bypassed by
  -- spreading attempts across concurrent invocations.
  failed_attempts       integer NOT NULL DEFAULT 0,
  locked_until          timestamptz,

  last_login_at         timestamptz,
  last_login_ip         text,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_users_role_idx ON admin_users (role);
CREATE INDEX IF NOT EXISTS admin_users_status_idx ON admin_users (status);

-- \u2500\u2500\u2500 Sessions \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Only the SHA-256 of the session token is stored. A database leak therefore does not
-- hand over usable sessions, exactly as with password hashes.
CREATE TABLE IF NOT EXISTS admin_sessions (
  id             uuid PRIMARY KEY,
  user_id        uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash     text NOT NULL UNIQUE,
  ip_address     text,
  user_agent     text,
  -- False between password verification and the TOTP step, so a half-authenticated
  -- session cannot reach any content route.
  mfa_satisfied  boolean NOT NULL DEFAULT false,
  created_at     timestamptz NOT NULL DEFAULT now(),
  last_seen_at   timestamptz NOT NULL DEFAULT now(),
  expires_at     timestamptz NOT NULL,
  revoked_at     timestamptz
);

CREATE INDEX IF NOT EXISTS admin_sessions_user_idx ON admin_sessions (user_id);
CREATE INDEX IF NOT EXISTS admin_sessions_expiry_idx ON admin_sessions (expires_at);

-- \u2500\u2500\u2500 Persisted rate limiting \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- A fixed-window counter shared by every instance. Used for login attempts and for
-- capping AI requests.
CREATE TABLE IF NOT EXISTS cms_rate_limits (
  key       text PRIMARY KEY,
  count     integer NOT NULL DEFAULT 0,
  reset_at  timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS cms_rate_limits_reset_idx ON cms_rate_limits (reset_at);

-- \u2500\u2500\u2500 Editorial content \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Blog posts, announcements, updates and news share this table. They differ in where
-- they surface and which extras they carry, not in how they are authored, scheduled,
-- previewed or audited \u2014 so one table means one publishing pipeline and one audit path.
CREATE TABLE IF NOT EXISTS content_items (
  id               uuid PRIMARY KEY,
  kind             text NOT NULL,
  status           text NOT NULL DEFAULT 'draft',
  title            text NOT NULL DEFAULT '',
  slug             text NOT NULL,
  excerpt          text NOT NULL DEFAULT '',
  body             jsonb NOT NULL DEFAULT '{"version":1,"blocks":[]}'::jsonb,
  cover_image_url  text,
  author           jsonb,
  category         text,
  tags             text[] NOT NULL DEFAULT '{}',
  seo              jsonb NOT NULL DEFAULT '{}'::jsonb,
  extras           jsonb NOT NULL DEFAULT '{}'::jsonb,

  -- Derived on write so listings never have to parse a document to render a card.
  reading_minutes  integer NOT NULL DEFAULT 0,
  search_text      text NOT NULL DEFAULT '',

  published_at     timestamptz,
  scheduled_for    timestamptz,
  archived_at      timestamptz,

  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  created_by       uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_by_email text,
  updated_by_email text,
  revision         integer NOT NULL DEFAULT 1,

  -- Slugs are unique per kind, so a blog post and an announcement may share one.
  CONSTRAINT content_items_kind_slug_key UNIQUE (kind, slug)
);

CREATE INDEX IF NOT EXISTS content_items_feed_idx
  ON content_items (kind, status, published_at DESC);
CREATE INDEX IF NOT EXISTS content_items_status_idx ON content_items (status);
-- Partial index: the scheduler only ever asks for rows still waiting to go live.
CREATE INDEX IF NOT EXISTS content_items_due_idx
  ON content_items (scheduled_for)
  WHERE status = 'scheduled';
CREATE INDEX IF NOT EXISTS content_items_updated_idx ON content_items (updated_at DESC);
-- to_tsvector with a literal configuration is immutable, so it can be indexed directly.
-- 'english' is core Postgres; no extension required.
CREATE INDEX IF NOT EXISTS content_items_search_idx
  ON content_items USING gin (to_tsvector('english', search_text));

-- \u2500\u2500\u2500 Revisions \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- A snapshot per save, which is what makes "revert this change" possible.
CREATE TABLE IF NOT EXISTS content_revisions (
  id               uuid PRIMARY KEY,
  content_id       uuid NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  revision         integer NOT NULL,
  snapshot         jsonb NOT NULL,
  note             text NOT NULL DEFAULT '',
  created_at       timestamptz NOT NULL DEFAULT now(),
  created_by_email text,
  CONSTRAINT content_revisions_unique UNIQUE (content_id, revision)
);

CREATE INDEX IF NOT EXISTS content_revisions_lookup_idx
  ON content_revisions (content_id, revision DESC);

-- \u2500\u2500\u2500 Taxonomies \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Categories and tags are suggestions surfaced in the editor, not a constraint on
-- content_items. Adding one must never require a deploy.
CREATE TABLE IF NOT EXISTS content_taxonomies (
  id         uuid PRIMARY KEY,
  kind       text NOT NULL DEFAULT 'global',
  taxonomy   text NOT NULL,
  name       text NOT NULL,
  slug       text NOT NULL,
  usage_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_taxonomies_unique UNIQUE (kind, taxonomy, slug)
);

-- \u2500\u2500\u2500 Pages \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
CREATE TABLE IF NOT EXISTS cms_pages (
  id               uuid PRIMARY KEY,
  path             text NOT NULL UNIQUE,
  title            text NOT NULL DEFAULT '',
  summary          text NOT NULL DEFAULT '',
  status           text NOT NULL DEFAULT 'draft',
  -- Ordered PageSection[]: structured blocks from the design system, never free layout.
  sections         jsonb NOT NULL DEFAULT '[]'::jsonb,
  seo              jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- True for paths backed by a hand-built React route. Editable, but not deletable:
  -- removing the row would leave a route in the bundle pointing at nothing.
  system_route     boolean NOT NULL DEFAULT false,
  published_at     timestamptz,
  scheduled_for    timestamptz,
  archived_at      timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by_email text,
  revision         integer NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS cms_pages_status_idx ON cms_pages (status);

-- \u2500\u2500\u2500 Global website sections \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Sections belonging to the site rather than to one page: the homepage hero, the
-- partners strip, the FAQ. Addressed by a stable key that a React component looks up.
CREATE TABLE IF NOT EXISTS site_sections (
  key              text PRIMARY KEY,
  label            text NOT NULL,
  group_name       text NOT NULL DEFAULT 'General',
  type             text NOT NULL,
  visible          boolean NOT NULL DEFAULT true,
  status           text NOT NULL DEFAULT 'published',
  fields           jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order       integer NOT NULL DEFAULT 0,
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by_email text,
  revision         integer NOT NULL DEFAULT 1
);

-- \u2500\u2500\u2500 Settings \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- One row per settings document: 'design', 'header', 'footer', 'seo', 'general'.
CREATE TABLE IF NOT EXISTS site_settings (
  key              text PRIMARY KEY,
  value            jsonb NOT NULL,
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by_email text
);

-- \u2500\u2500\u2500 Media \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Metadata only. Bytes live in S3-compatible object storage; storage_key is what a
-- delete acts on. Keeping large files out of Postgres keeps backups and reads sane.
CREATE TABLE IF NOT EXISTS media_assets (
  id                 uuid PRIMARY KEY,
  storage_key        text NOT NULL UNIQUE,
  url                text NOT NULL,
  filename           text NOT NULL,
  mime_type          text NOT NULL,
  size_bytes         bigint NOT NULL DEFAULT 0,
  width              integer,
  height             integer,
  alt                text NOT NULL DEFAULT '',
  folder             text NOT NULL DEFAULT '',
  uploaded_by_email  text,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS media_assets_created_idx ON media_assets (created_at DESC);
CREATE INDEX IF NOT EXISTS media_assets_folder_idx ON media_assets (folder);
CREATE INDEX IF NOT EXISTS media_assets_search_idx
  ON media_assets USING gin (to_tsvector('english', filename || ' ' || alt));

-- \u2500\u2500\u2500 Activity log \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Append-only. The API never exposes an update or delete for this table.
CREATE TABLE IF NOT EXISTS activity_log (
  id           uuid PRIMARY KEY,
  actor_id     uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  actor_email  text,
  actor_name   text,
  action       text NOT NULL,
  entity_type  text,
  entity_id    text,
  entity_label text,
  outcome      text NOT NULL DEFAULT 'success',
  ip_address   text,
  metadata     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activity_log_recent_idx ON activity_log (created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_actor_idx ON activity_log (actor_email, created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_action_idx ON activity_log (action, created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_entity_idx ON activity_log (entity_type, entity_id);

-- \u2500\u2500\u2500 AI change requests \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- The review pipeline for AI-assisted changes. 'content' requests apply to CMS data on
-- approval; 'code' requests become a pull request, so a human still merges.
CREATE TABLE IF NOT EXISTS ai_change_requests (
  id                 uuid PRIMARY KEY,
  prompt             text NOT NULL,
  kind               text NOT NULL DEFAULT 'content',
  status             text NOT NULL DEFAULT 'queued',
  summary            text NOT NULL DEFAULT '',
  plan               jsonb NOT NULL DEFAULT '[]'::jsonb,
  content_edits      jsonb NOT NULL DEFAULT '[]'::jsonb,
  code_edits         jsonb NOT NULL DEFAULT '[]'::jsonb,
  checks             jsonb NOT NULL DEFAULT '[]'::jsonb,
  preview_url        text,
  branch             text,
  pull_request_url   text,
  review_note        text,
  error_message      text,
  -- The prior state of everything a 'content' request touched, so an applied change
  -- can be rolled back after the fact.
  rollback_snapshot  jsonb,
  requested_by_email text,
  reviewed_by_email  text,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ai_change_requests_status_idx
  ON ai_change_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_change_requests_recent_idx
  ON ai_change_requests (created_at DESC);
`
    )
  },
  {
    id: 2,
    name: "knowledge_base",
    sql: (
      /* sql */
      `
-- \u2500\u2500\u2500 AI assistant knowledge base \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
-- Curated facts the PUBLIC chatbot (api/chat) grounds its answers in, so the site owner
-- can teach the assistant without a code change to the static system prompt.
--
-- An entry is either a typed note or the text extracted from an uploaded PDF; 'source_kind'
-- records which. The bytes of a PDF live in object storage like any other media \u2014 only the
-- extracted text is stored here, because that is what retrieval needs.
--
-- Retrieval is native Postgres full-text search over 'search_text' (title + body), exactly as
-- content_items and media_assets already do. Deliberately NOT pgvector: that needs
-- CREATE EXTENSION, which managed Postgres may refuse, and would break the zero-extension
-- guarantee the rest of this schema keeps. 'english' is a core dictionary, no extension needed.
CREATE TABLE IF NOT EXISTS knowledge_entries (
  id                uuid PRIMARY KEY,
  title             text NOT NULL DEFAULT '',
  body              text NOT NULL DEFAULT '',
  -- 'note' (typed) | 'pdf' (extracted). Kept as text, not an enum, so a new source needs
  -- no migration.
  source_kind       text NOT NULL DEFAULT 'note',
  -- Original filename for a PDF, so the UI can show what an entry came from.
  source_name       text,
  -- Where the uploaded document is readable, when the entry came from one.
  source_url        text,
  storage_key       text,
  -- 'active' entries are eligible for retrieval; 'disabled' are kept but never surfaced to
  -- the assistant, so an entry can be parked without deleting it.
  status            text NOT NULL DEFAULT 'active',
  tags              text[] NOT NULL DEFAULT '{}',
  -- Derived on write (title || ' ' || body). Never selected back; only fed to to_tsvector.
  search_text       text NOT NULL DEFAULT '',
  created_by_email  text,
  updated_by_email  text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS knowledge_entries_search_idx
  ON knowledge_entries USING gin (to_tsvector('english', search_text));
CREATE INDEX IF NOT EXISTS knowledge_entries_status_idx
  ON knowledge_entries (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS knowledge_entries_recent_idx
  ON knowledge_entries (updated_at DESC);
`
    )
  },
  {
    id: 3,
    name: "seed_partner_logos",
    sql: (
      /* sql */
      `
-- Populate the homepage partners strip with the infrastructure providers, each with a
-- self-hosted brand logo (public/partners/*.svg). Before this, the strip's default content was
-- empty, so once the homepage was wired to the CMS it showed only whatever an administrator had
-- typed. This seeds the providers so the strip looks complete out of the box, while leaving any
-- partners the administrator already added in place \u2014 their entries are kept, the providers are
-- prepended. Guarded on the AWS entry so re-running (or an operator who already added AWS) is a
-- no-op rather than creating duplicates.
UPDATE site_sections
SET fields = jsonb_set(
  COALESCE(fields, '{}'::jsonb),
  '{items}',
  '[
    {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
    {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
    {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
    {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
    {"name":"AWS Activate","tagline":"Startup Program","logo":"/partners/aws-activate.svg","url":"https://aws.amazon.com/activate/"},
    {"name":"Resend","tagline":"Transactional Email","logo":"/partners/resend.svg","url":"https://resend.com"}
  ]'::jsonb || COALESCE(fields->'items', '[]'::jsonb)
)
WHERE key = 'home.partners'
  AND NOT (COALESCE(fields->'items', '[]'::jsonb) @> '[{"name":"Amazon Web Services"}]'::jsonb);
`
    )
  },
  {
    id: 4,
    name: "repair_partners_section",
    sql: (
      /* sql */
      `
-- Repair the homepage partners strip so it is present, visible and populated regardless of the
-- state it was left in while editing. Migration 3 only updated an existing row's items; if the
-- row was missing or had been hidden/unpublished, the strip would still not appear once the
-- homepage reads it from the CMS. This upserts the section: it creates it if absent, forces it
-- back to visible + published, and ensures the infrastructure providers are present (prepended,
-- keeping any partners already added). Idempotent \u2014 providers are only added when absent.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES (
  'home.partners', 'Partners strip', 'Home', 'logoStrip', true, 'published',
  '{"heading":"Working with","items":[
    {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
    {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
    {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
    {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
    {"name":"AWS Activate","tagline":"Startup Program","logo":"/partners/aws-activate.svg","url":"https://aws.amazon.com/activate/"},
    {"name":"Resend","tagline":"Transactional Email","logo":"/partners/resend.svg","url":"https://resend.com"}
  ]}'::jsonb,
  40
)
ON CONFLICT (key) DO UPDATE SET
  visible = true,
  status = 'published',
  fields = jsonb_set(
    COALESCE(site_sections.fields, '{}'::jsonb),
    '{items}',
    CASE
      WHEN COALESCE(site_sections.fields->'items', '[]'::jsonb) @> '[{"name":"Amazon Web Services"}]'::jsonb
        THEN site_sections.fields->'items'
      ELSE '[
        {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
        {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
        {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
        {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
        {"name":"AWS Activate","tagline":"Startup Program","logo":"/partners/aws-activate.svg","url":"https://aws.amazon.com/activate/"},
        {"name":"Resend","tagline":"Transactional Email","logo":"/partners/resend.svg","url":"https://resend.com"}
      ]'::jsonb || COALESCE(site_sections.fields->'items', '[]'::jsonb)
    END
  ),
  updated_at = now();
`
    )
  },
  {
    id: 5,
    name: "hero_current_copy",
    sql: (
      /* sql */
      `
-- The homepage hero is now rendered from this section. Set its content to the copy the site
-- already displays, so wiring it changes nothing visible. Only applied when the hero still holds
-- the original generic seed heading, so an operator who has edited it is left untouched. In the
-- heading, a newline splits the line and [[...]] marks the phrase shown in the accent colour.
UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "Technology Group \xB7 Building for Africa",
  "heading": "We build the technology\\n[[behind Africa''s next]]\\ngeneration of\\nbusinesses.",
  "subheading": "ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.",
  "primaryCtaLabel": "Explore our products",
  "primaryCtaUrl": "/portfolio",
  "secondaryCtaLabel": "What we build",
  "secondaryCtaUrl": "/about"
}'::jsonb,
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'Technology products for financial services, commerce, and communication';
`
    )
  },
  {
    id: 6,
    name: "home_bands_current_copy",
    sql: (
      /* sql */
      `
-- The hero's statistics strip and the product band's heading are now rendered from these
-- sections, so set them to the copy the site already displays \u2014 wiring them changes nothing
-- visible. Each is guarded on its original seed value, so a band an operator has already edited
-- is left alone.
UPDATE site_sections
SET fields = fields || '{
  "heading": "Built for scale",
  "items": [
    {"value":"4","label":"Products in Ecosystem"},
    {"value":"99.99%","label":"Infrastructure SLA"},
    {"value":"< 14ms","label":"API Latency P50"},
    {"value":"AES-256","label":"Encryption Standard"}
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Products in the portfolio"}]'::jsonb;

UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "What we''re building",
  "heading": "Products and platforms.\\nBuilt to one standard.",
  "subheading": "ENICE Group takes hard problems in financial services and business communication and turns them into products people can rely on."
}'::jsonb,
    updated_at = now()
WHERE key = 'home.products'
  AND fields->>'heading' = 'What we build';
`
    )
  },
  {
    id: 7,
    name: "home_product_cards",
    sql: (
      /* sql */
      `
-- The homepage product band renders its cards from this section's items. Its seeded items were a
-- five-entry product list that the homepage never rendered, so set them to the three cards the
-- band actually shows \u2014 wiring the cards changes nothing visible, and they become editable.
-- Guarded on the original seed (the PulsePay entry), so a list an operator has already edited is
-- left untouched. Bullets are newline-separated in one field; card numbering is positional.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
  {
    "icon": "Banknote",
    "kicker": "Fintech",
    "title": "Financial Infrastructure Systems",
    "description": "Transaction networks, ledger databases, and virtual card infrastructure built for Nigeria''s digital economy, with room to expand across the region.",
    "bullets": "Virtual Card Issuance\\nTreasury and Ledger\\nKYC and Compliance Tooling"
  },
  {
    "icon": "BrainCircuit",
    "kicker": "Artificial Intelligence",
    "title": "Autonomous Enterprise AI",
    "description": "Conversational AI that handles customer support, compliance monitoring, and daily operations for banks, fintechs, and telecoms.",
    "bullets": "Autonomous Customer Support\\nPolicy-Bound AI Agents\\nWorkflow Automation"
  },
  {
    "icon": "Boxes",
    "kicker": "Product Engineering",
    "title": "Products built to operate",
    "description": "We build, own, and operate full-stack products. Each platform starts from a real customer problem and goes through engineering, launch, and day-to-day operation.",
    "bullets": "Product Ownership\\nPlatform Engineering\\nContinuous Operation"
  }
]'::jsonb),
    updated_at = now()
WHERE key = 'home.products'
  AND fields->'items' @> '[{"title":"PulsePay"}]'::jsonb;
`
    )
  },
  {
    id: 8,
    name: "home_faq_current_copy",
    sql: (
      /* sql */
      `
-- The homepage FAQ is now rendered from this section, and its FAQPage search markup is generated
-- from the same questions, so the two can never describe different things. Seed the section with
-- the questions the page already shows. Guarded on the items list still being empty, so an FAQ an
-- operator has already written is left untouched.
UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "Frequently asked",
  "heading": "Questions, answered.",
  "subheading": "A plain look at the company, the products, and the technology behind them.",
  "items": [
    {
      "question": "What does ENICE Group build?",
      "answer": "ENICE Group builds and operates technology products for financial services, commerce, and business communication. PulsePay is our digital financial platform. PulseAssist handles AI-powered business communication and customer support."
    },
    {
      "question": "Which problems are ENICE products built to solve?",
      "answer": "Our products focus on financial services, telecommunications, and business operations. PulsePay covers digital finance, PulseAssist covers business communication and customer support, and ePulse and PulseX extend the ecosystem into digital banking and digital assets."
    },
    {
      "question": "What does the ENICE Core provide?",
      "answer": "A shared AI and automation pipeline, a fast ledger and payment core, an automated KYC and compliance layer, and a global cloud grid. Every product inherits the same scale, security, and observability from day one."
    },
    {
      "question": "How does ENICE Group approach security and compliance?",
      "answer": "We run a zero-trust architecture with per-tenant database isolation, row-level security, audit logging, and continuous monitoring. Every system is built for regulatory readiness from day one and aligned with SOC 2 control objectives."
    },
    {
      "question": "How can businesses access ENICE products?",
      "answer": "Businesses and institutions can reach the ENICE team through the Contact page to ask about product access, licensing, or integration requirements."
    }
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND COALESCE(jsonb_array_length(fields->'items'), 0) = 0;
`
    )
  },
  {
    id: 9,
    name: "about_contact_current_copy",
    sql: (
      /* sql */
      `
-- The About page header and principles band, and the Contact page header, now render from these
-- sections. Seed them with the copy those pages already show, so wiring changes nothing visible.
-- 'about.hero' did not exist before, so it is inserted; the other two are updated only while they
-- still hold their original seed values, leaving an edited band untouched.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.hero', 'About page header', 'About', 'hero', true, 'published',
  '{
  "eyebrow": "About ENICE Group",
  "heading": "We build technology products. [[Then we operate them.]]",
  "subheading": "ENICE Group is the parent company behind a growing set of software products. We find real problems in financial services, commerce, and business communication, then build and run the platforms that solve them."
}'::jsonb, 105)
ON CONFLICT (key) DO NOTHING;

UPDATE site_sections
SET fields = fields || '{
  "heading": "Our Principles",
  "subheading": "These aren''t aspirational values written for a careers page. They''re the standards we hold every decision, every system, and every person on the team to.",
  "items": [
    {
      "title": "Long-Term Thinking",
      "description": "We evaluate decisions against decades, not quarters. We want companies that outlast trends and survive economic cycles. We won''t trade long-term integrity for short-term convenience."
    },
    {
      "title": "Engineering Excellence",
      "description": "We hold our engineering to the standards of regulated industries. Our codebases are documented, our APIs are versioned and backward-compatible, and our system designs favour resilience over novelty."
    },
    {
      "title": "Security by Design",
      "description": "Security isn''t added after a product ships. It''s built in from the start. Zero-trust architecture, per-tenant data isolation, end-to-end encryption, and continuous threat modelling are standard across every product we run. We treat our partners'' data as our responsibility."
    },
    {
      "title": "Customer Obsession",
      "description": "We measure ourselves by outcomes for the people we serve, not feature counts. Every product decision traces back to a real constraint facing a specific type of business, and our job is to remove it."
    },
    {
      "title": "Institutional Quality",
      "description": "We build for enterprise, not for early adopters willing to tolerate rough edges. Our documentation, onboarding, support, and SLA commitments are built to satisfy legal, compliance, and procurement teams at serious organisations."
    },
    {
      "title": "Responsible AI",
      "description": "AI can help or cause real harm. Our AI systems ship with clear guardrails, full auditability, and ongoing human oversight. We don''t release a capability until we''re confident in its reliability and we can explain how it works."
    },
    {
      "title": "Continuous Innovation",
      "description": "Staying relevant takes sustained investment in research and experimentation. It isn''t one team''s job, it''s built into how every product team works. We set aside engineering time for exploratory work because what we build in five years doesn''t have a name yet."
    },
    {
      "title": "Ownership Mentality",
      "description": "Everyone at ENICE, from engineers to operations leads, is expected to think like an owner: accountable, deeply knowledgeable in their domain, and biased toward action. We trust people to lead, and we hold them to that standard."
    }
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'about.values'
  AND COALESCE(jsonb_array_length(fields->'items'), 0) = 0;

UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "Corporate Engagement",
  "heading": "Get in Touch",
  "subheading": "Reach the ENICE Group team about product access, platform integration, enterprise licensing, or technology partnerships."
}'::jsonb,
    updated_at = now()
WHERE key = 'contact.details'
  AND fields->>'heading' = 'Contact ENICE Group';
`
    )
  },
  {
    id: 10,
    name: "about_prose_bands",
    sql: (
      /* sql */
      `
-- The About page's five numbered prose bands now render from these sections. Create them with the
-- copy those bands already show, so wiring changes nothing visible. ON CONFLICT DO NOTHING means a
-- band an operator has already written is never overwritten, and re-running is a no-op.
--
-- Paragraphs are separated by a blank line inside 'body'. Note the doubled backslashes: this SQL
-- lives in a JavaScript template literal, where a lone backslash-n would become a real newline and
-- Postgres rejects an unescaped newline inside a JSON string.
--
-- 'about.intro' was seeded as an unused richText section with an empty body, rendering nowhere.
-- Remove it (only while still empty) so the About group carries no dead section; 'about.story'
-- replaces it, using a plain-paragraph type that inherits the page's own typography.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.story', 'Our Story', 'About', 'prose', true, 'published', '{
  "heading": "Our Story",
  "body": "ENICE Group started from one observation: the biggest problems facing African businesses aren''t problems of ambition, they''re problems of infrastructure. The software systems and financial rails that large organisations rely on elsewhere have historically been too expensive, too inaccessible, or simply missing for businesses in emerging markets.\\n\\nWe''re building more than one product on the same foundation. The same engineering standards and shared infrastructure can support multiple purpose-built platforms, each serving a distinct need and strengthening the system around it.\\n\\nThis isn''t a collection of separate experiments. It''s a deliberate approach: shared infrastructure compounds in value, and the quality of one product raises the bar for whatever we build next."
}'::jsonb, 130)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.mission', 'Our Mission', 'About', 'prose', true, 'published', '{
  "heading": "Our Mission",
  "body": "We want to build the technology layer that lets businesses, institutions, and developers across Africa, and eventually beyond, operate at real scale. Not software that works well enough, but software built with the reliability, security, and performance that institutional operations require.\\n\\nOur customers aren''t test users. They''re financial service providers, enterprise operations teams, and technology builders who need infrastructure they can stake their business on. We serve them with platforms that are secure by design and built to hold up under real commercial volume.\\n\\nWe''re aiming for structural impact, not just features. When payment infrastructure is reliable, commerce expands. When enterprise AI is trustworthy, teams get more done. When developer tools are solid, the next generation of companies gets built faster. That''s the impact we''re here for."
}'::jsonb, 140)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.vision', 'Our Vision', 'About', 'prose', true, 'published', '{
  "heading": "Our Vision",
  "body": "Over the next ten to twenty years, we want to build what Africa doesn''t yet have: a home-grown technology infrastructure group that competes globally, not one that just follows trends.\\n\\nWe''re building toward a future where African-originated financial infrastructure is trusted across multiple continents, where enterprise AI built here sets the regional standard for reliability, and where developer tools from our ecosystem are chosen by builders worldwide because they''re simply good.\\n\\nThat''s a ten-to-twenty-year project. It takes discipline and patience most organisations aren''t built to sustain. We''re structured for the long run, not the short cycle of a typical startup."
}'::jsonb, 150)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.ecosystem', 'Our Ecosystem', 'About', 'prose', true, 'published', '{
  "heading": "Our Ecosystem",
  "body": "The most important part of the ENICE Group model isn''t any single product, it''s the infrastructure they share. Every product we build runs on the same engineering foundation: the same security architecture, the same zero-trust access model, the same data isolation standards, and the same deployment pipeline.\\n\\nThat shared foundation pays off twice. Each new product reaches production-grade reliability faster, because the hard infrastructure problems are already solved at the group level. And each existing product gets stronger as we add new ones, through shared investment and shared operational standards.\\n\\nThe result is a set of products that gets more capable with each addition. Security improvements spread across the ecosystem. Infrastructure work lifts every product. Compliance work done once serves every regulated platform.\\n\\nThat''s why we call it an ecosystem rather than a collection of products. They''re built to compound."
}'::jsonb, 160)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.outlook', 'Looking Ahead', 'About', 'prose', true, 'published', '{
  "heading": "Looking Ahead",
  "body": "The financial and technological infrastructure African businesses depend on is still largely being built. That''s not a criticism, it''s just where things stand, and it''s the opportunity we''re focused on.\\n\\nWe want to build the systems businesses on this continent will run on for the next generation. This isn''t charity. Demand for institutional-quality infrastructure is large, growing, and underserved, and we intend to supply it.\\n\\nWe''re also building for a global market. What we build will scale across regions, meet international compliance standards, and compete with any equivalent platform anywhere. We''re not trying to be the best option in Nigeria or in Africa. We''re trying to be the best option, period.\\n\\nTo the businesses that use our products, and the engineers and operators who build with us: we''re committed to building technology that matters, to a standard that matters, and taking the time it takes to do it properly."
}'::jsonb, 170)
ON CONFLICT (key) DO NOTHING;

DELETE FROM site_sections
WHERE key = 'about.intro'
  AND COALESCE(jsonb_array_length(fields->'body'->'blocks'), 0) = 0;
`
    )
  },
  {
    id: 11,
    name: "portfolio_page_headers",
    sql: (
      /* sql */
      `
-- Each portfolio page's header (eyebrow, headline, supporting copy) now renders from its own
-- section. Create them with the copy those pages already show, so wiring changes nothing visible.
-- ON CONFLICT DO NOTHING leaves a header an operator has edited untouched and makes re-runs a no-op.
--
-- Two headings carry a [[\u2026]] marker: the ePulse and PulseX wordmarks style part of the name in the
-- accent colour, and that is expressed in the text rather than in markup so it stays editable.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.index', 'Products page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "ENICE Products",
  "heading": "Products built by ENICE Group",
  "subheading": "Payments, financial services, business communication, and digital commerce. Each product runs on the same infrastructure and is built to operate at scale."
}'::jsonb, 200)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay', 'PulsePay page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "Digital Banking & Financial Platform",
  "heading": "PulsePay",
  "subheading": "A complete digital banking platform for everyday money\u2014open instant Naira accounts, send fast transfers, pay bills, spend globally with Naira and USD virtual cards, and manage your money with Fin, your built-in AI financial assistant."
}'::jsonb, 210)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist', 'PulseAssist page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "Enterprise Conversational SaaS",
  "heading": "PulseAssist",
  "subheading": "A multi-tenant AI operations platform for telecoms and financial networks. It handles customer support routing, provides API-driven account management, and hands calls to live agents in real time when needed."
}'::jsonb, 220)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse', 'ePulse page', 'Portfolio', 'hero', true, 'published', '{
  "heading": "e[[Pulse]]",
  "subheading": "ePulse is ENICE Group''s upcoming global financial platform, built for people who **earn, send, and spend money across borders**. Designed for freelancers, remote workers, creators, and global businesses, ePulse aims to make international finance *simple and accessible*."
}'::jsonb, 230)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsex', 'PulseX page', 'Portfolio', 'hero', true, 'published', '{
  "heading": "Pulse[[X]]",
  "subheading": "PulseX is ENICE Group''s digital asset platform, designed to make cryptocurrency and digital finance **simple, secure, and accessible**. The platform will let users manage digital assets easily, while staying connected to the broader ENICE ecosystem."
}'::jsonb, 240)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection', 'Payment Collection page', 'Portfolio', 'hero', true, 'published', '{
  "heading": "PulsePay Payment Collection",
  "subheading": "Simple, reliable payment infrastructure for modern businesses. Accept and manage customer payments through a single, developer friendly integration."
}'::jsonb, 250)
ON CONFLICT (key) DO NOTHING;
`
    )
  },
  {
    id: 12,
    name: "home_bands_made_editable",
    sql: (
      /* sql */
      `
-- Seven homepage bands were hardcoded in React and could only be changed by a deploy: the featured
-- products, the ENICE Core, the technology stack, the company band, the founders' letter and the
-- hiring band. They are now sections, seeded here with the copy those bands already render, so
-- wiring them changes nothing visible and the next edit does not need an engineer.
--
-- ON CONFLICT DO NOTHING throughout, so this is a no-op on re-run and never overwrites an edit.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.portfolio', 'Featured products', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "Built and operated by ENICE",
  "heading": "The products we run.\\nNot a services menu.",
  "subheading": "Each one began as a problem we hit ourselves, and each one is a platform we operate day to day rather than hand over.",
  "items": [
    {"icon":"CreditCard","kicker":"Fintech infrastructure","title":"PulsePay","description":"A virtual payment platform for modern commerce: instant Naira card issuance, programmable wallets, embedded KYC, and peer-to-peer transfers built for Nigerian institutions.","bullets":"Cards: Naira & USD\\nMarket: Nigeria","url":"/portfolio/pulsepay"},
    {"icon":"BrainCircuit","kicker":"Enterprise AI","title":"PulseAssist","description":"An AI operations platform for banking, fintech, and telecoms, with automated queue handling, live agent handoff, and policy-bound workflow automation.","bullets":"Channels: WhatsApp, web, email, SMS, voice\\nTenancy: Multi-tenant","url":"/portfolio/pulseassist"},
    {"icon":"Banknote","kicker":"Fintech infrastructure","title":"PulsePay Payment Collection","description":"Payment infrastructure for businesses to accept and manage customer payments through a single, developer friendly API, with real time updates and webhook notifications.","bullets":"Launch: Q1 2027\\nIntegration: One API","url":"/portfolio/payment-collection"}
  ]
}'::jsonb, 32)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.core', 'The ENICE Core', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "What powers our products",
  "heading": "The ENICE Core.",
  "subheading": "Every product we operate runs on a shared infrastructure core, so the software customers use inherits scale, compliance, and reliability from the ground up.",
  "items": [
    {"icon":"Cpu","title":"Unified AI and Automation Pipeline","description":"Centralized LLM orchestration and vector search routing that powers products like PulseAssist across every tenant."},
    {"icon":"Database","title":"High-Velocity Ledger and Payment Core","description":"A fast transaction engine and virtual account infrastructure that anchors PulsePay and the financial products we build next."},
    {"icon":"FileCheck2","title":"Automated Compliance and KYC Layer","description":"Identity verification, fraud detection, and regulatory screening, run in real time and shared across every product."},
    {"icon":"Globe","title":"Global Cloud Grid","description":"Managed database clustering and serverless edge delivery, so the same infrastructure serves every product without each one reinventing it."}
  ]
}'::jsonb, 34)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.infrastructure', 'Technology stack', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "Technology foundation",
  "heading": "The stack underneath.",
  "subheading": "Every ENICE Group product runs on the same backbone. We chose it for reliability, compliance, and scale, not because it was the easy option.",
  "items": [
    {"kicker":"AWS","title":"Amazon Web Services","description":"Our main cloud backbone. It handles compute, storage, and edge delivery across every ENICE Group platform.","bullets":"Cloud infrastructure and security"},
    {"kicker":"GCP","title":"Google Cloud","description":"Runs PulseAssist''s AI pipeline: LLM orchestration and workflow automation across tenants, with Gemini as the model layer.","bullets":"Core AI engine and computational intelligence"},
    {"kicker":"PG","title":"Supabase","description":"Row-level security, real-time data streams, and managed Postgres for PulsePay''s transaction systems.","bullets":"Database infrastructure and auth"}
  ]
}'::jsonb, 36)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.company', 'Company band', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "The company",
  "heading": "ENICE Group is a product company.",
  "subheading": "We are the parent company behind a growing set of software platforms. We find real problems in financial services, commerce, and business communication, then build and run the products that solve them.",
  "items": [
    {"title":"We start from the friction","description":"Every product traces back to something that failed in ordinary use: a payment that should have been simple, a support queue nobody answered. We build from the specific problem outward, not from a category we want to be in."},
    {"title":"One core, many products","description":"Ledgers, identity, AI orchestration and compliance are solved once and shared. A new product inherits that foundation on its first day instead of rebuilding it, which is what makes a small team''s output look like a much larger one."},
    {"title":"We operate what we ship","description":"We own the products end to end \u2014 engineering, launch, and the day-to-day running of them. Nothing is handed to someone else to keep alive, which keeps the cost of a bad decision with the people who made it."},
    {"title":"Built to still be here","description":"We design for the version of these systems that exists in ten years: versioned APIs, documented internals, and infrastructure choices made for reliability rather than novelty. Regulated markets do not reward clever."}
  ]
}'::jsonb, 38)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.founders', 'Founders'' letter', 'Home', 'prose', true, 'published', '{
  "eyebrow": "From the founders",
  "heading": "A letter from the founders",
  "body": "Every good business runs on good infrastructure. That''s the idea behind ENICE Group. We don''t build technology for its own sake. We build products that solve real problems and give people and businesses infrastructure they can depend on for years.\\n\\nThat idea didn''t start in a boardroom. It came from everyday life in Nigeria: calling a company for help and waiting too long, dealing with poor service, hitting friction that shouldn''t exist. It came from financial platforms that failed exactly when we needed them, from declined international cards to simple payments that turned into a headache.\\n\\nWe decided that shouldn''t be normal. ENICE Group exists because African businesses and consumers deserve technology that is reliable, secure, and built to the same standard as anywhere else. Every product we launch is a step toward that, for Africa first, and for the world as we grow."
}'::jsonb, 40)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.careers', 'Hiring band', 'Home', 'cta', true, 'published', '{
  "eyebrow": "Join the builders",
  "heading": "Build products that matter.",
  "subheading": "We work with people who care about product quality, solid engineering, and technology that holds up at real scale. If that sounds like you, we want to hear from you.",
  "ctaLabel": "Meet the team",
  "ctaUrl": "/contact",
  "style": "standard"
}'::jsonb, 60)
ON CONFLICT (key) DO NOTHING;

-- The stats strip carried three claims nothing backs \u2014 a 99.99% SLA, a < 14ms p50 latency and an
-- encryption standard as a headline metric \u2014 plus a product count that was wrong (4 for five).
-- All four were deleted from the page long ago, but this section still served them, so any site
-- reading the CMS published them again. Replaced only while the row still holds those exact seeded
-- values, so an operator who has already curated this band is left alone.
UPDATE site_sections
SET fields = fields || '{
  "items": [
    {"value": "5", "label": "Products in the ecosystem"},
    {"value": "2", "label": "Offices in Nigeria"}
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Infrastructure SLA"}]'::jsonb;

-- The hero headline's hardcoded line breaks were tuned for one viewport and ragged at every other,
-- and the [[highlight]] put two lines of display-size accent colour at the top of the page. Both
-- are still available to an editor; the shipped copy simply no longer uses them. Guarded on the
-- original string, so an edited headline is untouched.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{heading}',
      '"We build the technology behind Africa''s next generation of businesses."'::jsonb
    ),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'We build the technology
[[behind Africa''s next]]
generation of
businesses.';
`
    )
  },
  {
    id: 13,
    name: "product_page_bands_and_roadmap_made_editable",
    sql: (
      /* sql */
      `
-- Migration 11 made each product page's *header* editable and stopped there. Everything below the
-- header stayed hardcoded in React: the capability grids, the facts strips, the sector tiles, the
-- compliance pills, the launch framing on the three unlaunched products, the homepage's platform
-- capabilities band, and the roadmap. Those are the most perishable things on the site \u2014 a
-- milestone slips, a channel is added, a mechanism lands \u2014 and every one of them needed an engineer
-- and a deploy to change.
--
-- Each band below is now a section, using an existing section type so the admin form and the
-- sanitiser already understand it, and seeded here with exactly the copy the page already renders.
-- Wiring therefore changes nothing visible; the next edit simply no longer needs a deploy. Each
-- component also keeps its built-in copy as a fallback, which is what paints before the CMS answers
-- and what survives an outage.
--
-- ON CONFLICT (key) DO NOTHING throughout, so this is a no-op on re-run and never overwrites an
-- edit an administrator has already made.
--
-- Two conventions are worth stating, because the code parses them back out:
--
--   * Launch-fact strips are \`statistics\` sections, which carry a value and a label and nothing
--     else. Which row carries the accent is a styling decision, not content, so it is not stored:
--     the first row is the status row and the component accents it by position.
--
--   * Roadmap milestones are \`steps\` rows, which carry a title and a description. A milestone needs
--     four more things, so they are written as \`label: value\` lines at the top of the description,
--     with the body after a blank line:
--
--         when: Q4 2026
--         status: in-progress
--         product: PulseAssist
--         tags: AI, B2B, Telecom
--
--         First rollout of support automation \u2026
--
--     Only leading lines matching when/status/product/tags are read as metadata; the first line
--     that does not starts the body. \`status\` accepts completed, in-progress or planned, and
--     anything else \u2014 including a missing status \u2014 resolves to planned rather than throwing. See
--     \`parseMilestone\` in src/components/site/Roadmap.tsx.

-- \u2500\u2500\u2500 Home \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.capabilities', 'Platform capabilities', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform capabilities",
  "heading": "How the platform is built.",
  "subheading": "Mechanisms in place across every product. Current availability is reported on the status page.",
  "items": [
    {"icon":"Gauge","kicker":"API delivery","title":"Edge","description":"Multi-region, served from the nearest edge"},
    {"icon":"Activity","kicker":"Tenant isolation","title":"Row-level","description":"Enforced in the database, not the application"},
    {"icon":"ShieldCheck","kicker":"Data encryption","title":"TLS + at rest","description":"Managed database and object storage"},
    {"icon":"Zap","kicker":"Card issuance","title":"< 5s","description":"Virtual card provisioning"},
    {"icon":"Lock","kicker":"KYC verification","title":"Real-time","description":"Automated compliance checks"}
  ]
}'::jsonb, 35)
ON CONFLICT (key) DO NOTHING;

-- Nine milestones. \`SECTION_SCHEMAS.steps\` caps its repeater at eight rows, which only bites on a
-- write path: this insert writes the JSON directly, so every milestone survives here.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.roadmap', 'Strategic roadmap', 'Home', 'steps', true, 'published', '{
  "heading": "Built step by step, for the long run.",
  "subheading": "Our roadmap follows the maturity of the platforms we operate, sequenced so each step builds on the last.",
  "items": [
    {"title":"Shared Ecosystem Framework","description":"when: Q1 2026\\nstatus: completed\\nproduct: ENICE Core\\ntags: Infrastructure, AI, Compliance\\n\\nThe unified AI pipeline, ledger, and compliance backbone that now underpins every ENICE product."},
    {"title":"Extended Pilot with Regional Treasury Partners","description":"when: Q3 2026\\nstatus: completed\\nproduct: PulsePay\\ntags: Fintech, Wallets, KYC\\n\\nProgrammable wallets, instant virtual card issuance, and embedded compliance controls, rolled out to a wider pilot group across West Africa."},
    {"title":"Enterprise B2B Launch","description":"when: Q4 2026\\nstatus: in-progress\\nproduct: PulseAssist\\ntags: AI, B2B, Telecom\\n\\nFirst rollout of support automation to banking, fintech, and telecom partners, with policy-bound agents and live-agent failover."},
    {"title":"Developer API Public Beta","description":"when: Q2 2026\\nstatus: in-progress\\nproduct: PulsePay\\ntags: API, Developer, Fintech\\n\\nThe ENICE Core API opens to verified integration partners, with wallet issuance, ledger, KYC, and Assist endpoints available in a sandbox."},
    {"title":"Multi-Currency Expansion","description":"when: Q3 2026\\nstatus: planned\\nproduct: PulsePay\\ntags: Fintech, Multi-Currency, Treasury\\n\\nMulti-currency wallet rails, programmable spend controls, and embedded treasury operations for the payment platform."},
    {"title":"Payment Collection Launch","description":"when: Q1 2027\\nstatus: planned\\nproduct: PulsePay\\ntags: Fintech, Payments, API\\n\\nPulsePay Payment Collection launches: a unified API for businesses to accept and manage customer payments, with real time status updates and webhook notifications."},
    {"title":"Global Digital Asset Exchange Private Beta","description":"when: Q3 2027\\nstatus: planned\\nproduct: PulseX\\ntags: Crypto, Exchange, Global\\n\\nPulseX opens to institutional and qualified retail participants, with support for major digital asset pairs, custody, and compliance reporting."},
    {"title":"Digital Banking Infrastructure Closed Alpha","description":"when: Q4 2027\\nstatus: planned\\nproduct: ePulse\\ntags: Banking, Alpha\\n\\nePulse begins closed alpha with select institutional partners: digital banking core, account management, and statement APIs."},
    {"title":"Universal Financial Hub","description":"when: 2027\\nstatus: planned\\nproduct: ENICE Core\\ntags: Infrastructure, Global, Liquidity\\n\\nA global virtual-dollar and asset infrastructure layer connecting institutional liquidity across markets through a single API."}
  ]
}'::jsonb, 45)
ON CONFLICT (key) DO NOTHING;

-- \u2500\u2500\u2500 PulsePay \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay.stats', 'PulsePay facts strip', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulsePay at a glance",
  "items": [
    {"value":"Naira & USD","label":"Card currencies"},
    {"value":"2","label":"Currency rails (NGN + USD)"},
    {"value":"Every account","label":"KYC screening"}
  ]
}'::jsonb, 211)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay.features', 'PulsePay capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform Capabilities",
  "heading": "Everything a modern payments stack should be.",
  "subheading": "PulsePay covers the full payments stack: issuance, compliance, transfers, and spending controls, in one integrated platform.",
  "items": [
    {"icon":"CreditCard","title":"Instant virtual card issuance","description":"Issue Naira and USD virtual cards in seconds for individuals and teams."},
    {"icon":"ShieldCheck","title":"Built-in KYC verification","description":"Identity verification and compliance checks built directly into the onboarding flow."},
    {"icon":"Users","title":"Peer-to-peer transfers","description":"Move funds between users and fund wallets instantly with no friction."},
    {"icon":"Lock","title":"Built-in KYC & Fraud Protection","description":"Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer."},
    {"icon":"Zap","title":"Value-added services","description":"Bill payments, airtime, utilities, and more built directly into the platform."},
    {"icon":"BarChart3","title":"Fin AI Financial Assistant","description":"Track spending, get smart cashflow insights, and execute transfers or bill payments using natural voice and text commands."}
  ]
}'::jsonb, 212)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay.compliance', 'PulsePay compliance', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Compliance & Regulation",
  "heading": "Built for regulated markets from the ground up.",
  "subheading": "PulsePay operates within Nigeria''s regulatory framework, with row-level security, KYC screening on every account, and audit logging of privileged actions. ",
  "items": [
    {"title":"Row-Level Security"},
    {"title":"Tenant Isolation"},
    {"title":"Audit Logging"},
    {"title":"KYC Screening"}
  ]
}'::jsonb, 213)
ON CONFLICT (key) DO NOTHING;

-- \u2500\u2500\u2500 PulseAssist \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.stats', 'PulseAssist facts strip', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulseAssist at a glance",
  "items": [
    {"value":"WhatsApp \xB7 Web \xB7 Email \xB7 SMS \xB7 Voice","label":"Channels"},
    {"value":"Multi-tenant","label":"Architecture"}
  ]
}'::jsonb, 221)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.features', 'PulseAssist capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform Capabilities",
  "heading": "Operations that run themselves.",
  "subheading": "PulseAssist covers the full customer operations lifecycle, from first contact to resolution, without needing a human for every interaction.",
  "items": [
    {"icon":"Inbox","title":"Five channels, one inbox","description":"WhatsApp, web chat, email, SMS and voice answered from a single shared inbox, so support is consistent wherever people reach you."},
    {"icon":"MessageSquare","title":"Autonomous support routing","description":"AI-driven triage and routing that resolves common queries without human intervention."},
    {"icon":"ShieldCheck","title":"Policy-bound agents","description":"Conversational agents that operate strictly within configurable organisational policies."},
    {"icon":"Zap","title":"Real-time live-agent handoff","description":"Escalation to a human agent mid-conversation, with full context preserved."},
    {"icon":"Globe","title":"API-driven account management","description":"Agents can query and update account state through secure, scoped API integrations."},
    {"icon":"Network","title":"Multi-tenant architecture","description":"Enterprise-grade isolation between clients with dedicated model and routing configs."},
    {"icon":"FileCheck2","title":"Compliance-ready audit trails","description":"Every interaction is logged, timestamped, and exportable for regulatory review."}
  ]
}'::jsonb, 222)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.sectors', 'PulseAssist sectors served', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Sectors Served",
  "heading": "Built for businesses that put customer communication first.",
  "items": [
    {"icon":"CreditCard","title":"Fintech"},
    {"icon":"ShoppingBag","title":"E-commerce & Retail"},
    {"icon":"HeartPulse","title":"Healthcare & Wellness"},
    {"icon":"Cloud","title":"Technology & SaaS"}
  ]
}'::jsonb, 223)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.compliance', 'PulseAssist compliance', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Enterprise Compliance",
  "heading": "Every interaction is compliant by design.",
  "subheading": "PulseAssist maintains comprehensive audit trails of every agent interaction. Policy configurations are version-controlled, every model decision is logged, and all data is tenant-isolated, meeting the regulatory requirements of banking and telecom in Africa and beyond.",
  "items": [
    {"title":"Tenant Isolation"},
    {"title":"Audit Logs"},
    {"title":"Policy Versioning"},
    {"title":"Row-Level Security"}
  ]
}'::jsonb, 224)
ON CONFLICT (key) DO NOTHING;

-- \u2500\u2500\u2500 ePulse \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse.facts', 'ePulse launch facts', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "ePulse launch framing",
  "items": [
    {"value":"In Development","label":"Status"},
    {"value":"To Be Announced","label":"Expected Launch"}
  ]
}'::jsonb, 231)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse.audience', 'ePulse audience', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Built For",
  "heading": "People who live and work globally.",
  "items": [
    {"icon":"Briefcase","title":"Freelancers","description":"Get paid in USD, GBP, or EUR directly from international clients."},
    {"icon":"Users","title":"Remote Workers","description":"Receive your salary, save in multiple currencies, spend globally."},
    {"icon":"CreditCard","title":"Creators","description":"Monetise your content globally and manage earnings in one place."},
    {"icon":"Globe2","title":"Global Businesses","description":"Pay international suppliers and accept payments from anywhere."}
  ]
}'::jsonb, 232)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse.vision', 'ePulse vision', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "The Vision",
  "heading": "International finance, made simple.",
  "subheading": "The ePulse platform includes everything you need to live your financial life without borders, from day-to-day spending to long-distance transfers to lifestyle services.",
  "items": [
    {"icon":"Wallet","title":"Multi-currency accounts","description":"Hold and manage balances in the currencies that matter to you: NGN, USD, GBP, EUR and more, from a single account."},
    {"icon":"Building2","title":"Dedicated receiving accounts","description":"Local account details for supported countries, including the US, UK, and Europe. Get paid like a local from anywhere."},
    {"icon":"Send","title":"Fast international transfers","description":"Send money across borders with predictable timing, transparent fees, and clear pricing. No surprises."},
    {"icon":"Globe2","title":"Global payment solutions","description":"Pay and get paid anywhere your work takes you, from client invoices to vendor payments across continents."},
    {"icon":"Gift","title":"Gift card marketplace","description":"Buy and redeem gift cards from trusted global and local brands, all within the ePulse platform."},
    {"icon":"Plane","title":"Lifestyle services","description":"Book hotels, plan travel, and access premium experiences. Good finance should make life easier too."}
  ]
}'::jsonb, 233)
ON CONFLICT (key) DO NOTHING;

-- \u2500\u2500\u2500 PulseX \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsex.facts', 'PulseX launch facts', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulseX launch framing",
  "items": [
    {"value":"Planned Project","label":"Status"},
    {"value":"Q3 2027","label":"Launch"},
    {"value":"Digital Assets","label":"Category"}
  ]
}'::jsonb, 241)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsex.highlights', 'PulseX capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform Capabilities",
  "heading": "Digital assets, without the friction.",
  "subheading": "PulseX will let users manage digital assets easily, fully integrated across the broader ENICE Group ecosystem.",
  "items": [
    {"icon":"BarChart3","title":"Multi-asset trading","description":"Trade major digital assets with deep liquidity and institutional-grade execution: Bitcoin, Ethereum, and beyond."},
    {"icon":"Lock","title":"Secure custody","description":"Cold storage, multi-signature protection, and continuous on-chain monitoring for every asset in your portfolio."},
    {"icon":"Layers","title":"Ecosystem-native","description":"Move between PulseX, PulsePay, and ePulse without leaving the ENICE stack: one account, every service."},
    {"icon":"Globe","title":"Built for scale","description":"Global access with compliance and reporting designed for regulated markets from day one, in Africa, Europe, and beyond."},
    {"icon":"Zap","title":"Instant settlement","description":"Near-instant on-chain and off-chain settlement rails so your capital moves as fast as the market does."},
    {"icon":"ShieldCheck","title":"Regulatory-ready","description":"Compliance built in from the ground up: KYC, AML, and transaction monitoring at the core."}
  ]
}'::jsonb, 242)
ON CONFLICT (key) DO NOTHING;

-- \u2500\u2500\u2500 PulsePay Payment Collection \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection.facts', 'Payment Collection launch facts', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "Payment Collection launch framing",
  "items": [
    {"value":"Planned","label":"Status"},
    {"value":"Q1 2027","label":"Launch"},
    {"value":"Payments","label":"Category"}
  ]
}'::jsonb, 251)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection.audience', 'Payment Collection audience', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Built For",
  "heading": "From online businesses to growing enterprises.",
  "items": [
    {"icon":"Globe2","title":"Online Businesses","description":"Accept customer payments without stitching together separate providers."},
    {"icon":"Code2","title":"SaaS Platforms","description":"Add payment collection to your product through one integration."},
    {"icon":"ShoppingCart","title":"Marketplaces","description":"Manage payments across many sellers and transactions from one place."},
    {"icon":"TrendingUp","title":"Growing Enterprises","description":"Infrastructure built to scale with transaction volume, not against it."}
  ]
}'::jsonb, 252)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection.capabilities', 'Payment Collection capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Key Capabilities",
  "heading": "Payments, made easier to collect and scale.",
  "subheading": "Payment Collection is being built as part of ENICE Group''s broader financial infrastructure, giving businesses the tools to run modern payment experiences.",
  "items": [
    {"icon":"Code2","title":"Unified payment API","description":"Accept payments through a single, developer friendly integration."},
    {"icon":"Zap","title":"Real time status updates","description":"Track transactions and payment status as they happen, not after the fact."},
    {"icon":"Webhook","title":"Webhook notifications","description":"Get notified the moment a payment is received, so your product can react instantly."},
    {"icon":"Store","title":"Merchant management","description":"View and manage merchants and transactions from a single, clear dashboard."},
    {"icon":"Users","title":"Built for platforms","description":"Designed for businesses that collect payments on behalf of others, at any scale."},
    {"icon":"CheckCircle2","title":"Reliable by design","description":"Payment infrastructure built to stay dependable as transaction volume grows."}
  ]
}'::jsonb, 253)
ON CONFLICT (key) DO NOTHING;
`
    )
  },
  {
    id: 14,
    name: "homepage_and_about_remaining_bands_made_editable",
    sql: (
      /* sql */
      `
-- The last content arrays still living in React on the two most-read pages. Migration 13 did this
-- for the product pages and the roadmap; these six bands were what it left behind:
--
--   home.principles     the three "Built around real problems" cards under the product grid
--   home.mechanisms     the mechanisms strip at the foot of the ENICE Core band, its sentence
--                       included \u2014 and, with it, the hero's trust-signal list
--   about.build         the "What We Build" paragraphs
--   about.verticals     the six sector tiles beneath them
--   about.leadership    the founding-team cards and the executive-contact note
--   about.closing       the closing statement and its attribution
--
-- Each uses an existing section type, so the admin form and \`sanitizeSectionFields\` already
-- understand every field, and each is seeded with exactly the copy the page already renders.
-- Wiring therefore changes nothing visible; the next edit simply no longer needs a deploy. Every
-- component also keeps its built-in copy as a fallback, which is what paints before the CMS answers
-- and what survives an outage \u2014 \`useSectionFields\` treats a degraded bootstrap as "not loaded".
--
-- ON CONFLICT (key) DO NOTHING throughout, so this is a no-op on re-run and never overwrites an
-- edit an administrator has already made.
--
-- Four conventions are worth stating, because the components read them back out:
--
--   * \`home.principles\` and \`about.verticals\` render no heading of their own, and neither does the
--     mechanisms strip. Their \`heading\` is seeded for the admin section list only \u2014 a row with no
--     heading is unnavigable there, and \`featureGrid\` requires the field regardless.
--
--   * The hero's trust-signal strip renders the *first three* rows of \`home.mechanisms\`. It was a
--     second hardcoded copy of the same three strings ("Row-level security", "Per-tenant
--     isolation", "Audit logging"), and \`hero\` has neither a repeater nor a spare text field to
--     put them on, so folding them in here is what makes them editable at all. The hero paints a
--     fixed tick against each one: that icon is the strip's design, not content.
--
--   * \`about.build\` interpolates \`{liveProducts}\` with the number of products whose stage is
--     \`available\`, read from the product registry. The figure used to be written by hand, which is
--     how it went stale the day a product shipped, and a seeded literal would go stale the same
--     way. \`**PulsePay**\` and \`**PulseAssist**\` are \`StyledText\`'s bold marker: a text field
--     cannot carry a \`<strong>\`, and should not be able to.
--
--   * \`about.leadership\`'s \`subheading\` is the note *under* the cards, not the lead above them.
--     \`featureGrid\` has one supporting-copy field and the note is the sentence that changes,
--     because it carries the contact address. The anchor stays in code: whichever part of the
--     sentence is the email address is rendered as a mailto link, so an edit can neither break the
--     link nor inject markup. The lead paragraph above the cards is still in React.

-- \u2500\u2500\u2500 Home \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.principles', 'Build principles', 'Home', 'featureGrid', true, 'published', '{
  "heading": "Build principles",
  "items": [
    {"title":"Built around real problems","description":"We start with problems people and businesses actually face."},
    {"title":"Built to grow","description":"Our products are designed to support users as their needs grow."},
    {"title":"Built in Africa","description":"We understand the realities of African markets and build with those realities in mind."}
  ]
}'::jsonb, 31)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.mechanisms', 'Platform mechanisms', 'Home', 'featureGrid', true, 'published', '{
  "heading": "Platform mechanisms",
  "subheading": "Regulated in the Federal Republic of Nigeria. These are mechanisms the platform implements, not certifications we hold.",
  "items": [
    {"icon":"ShieldCheck","title":"Row-level security"},
    {"icon":"Lock","title":"Per-tenant isolation"},
    {"icon":"Check","title":"Audit logging"},
    {"icon":"Wifi","title":"Encrypted in transit and at rest"}
  ]
}'::jsonb, 33)
ON CONFLICT (key) DO NOTHING;

-- \u2500\u2500\u2500 About \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.build', 'What We Build', 'About', 'prose', true, 'published', '{
  "heading": "What We Build",
  "body": "We find a real gap, design a product around what it takes to close it, build it to a high standard, launch it, and then operate it with the same discipline we used to build it. We don''t hand products off. We own the full lifecycle.\\n\\nWe work across areas where technical complexity meets real-world consequence: financial infrastructure and digital banking, AI-powered enterprise communication and automation, developer tools and API infrastructure, digital commerce systems, cloud infrastructure, and longer-horizon research.\\n\\nOur {liveProducts} current products are the foundation of this. **PulsePay** is our financial infrastructure platform, a Naira-native payment processing and digital banking system built for Nigerian businesses, from high-frequency transactions to compliance. **PulseAssist** is our enterprise AI platform, a communication and automation layer that helps enterprise teams cut down on procedural overhead.\\n\\nThese are the first two products in a lineup we plan to grow the same way: deliberately, and to a high standard."
}'::jsonb, 152)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.verticals', 'Sectors we build in', 'About', 'featureGrid', true, 'published', '{
  "heading": "Sectors we build in",
  "items": [
    {"title":"Financial Infrastructure","description":"Core transaction rails, digital banking architecture, and payment processing systems."},
    {"title":"Enterprise AI","description":"Automated communication and process automation for enterprise teams."},
    {"title":"Developer Infrastructure","description":"APIs, SDKs, and tooling that give builders a reliable foundation to scale on."},
    {"title":"Digital Commerce","description":"Commerce platforms built for high transaction volume and institutional standards."},
    {"title":"Cloud Infrastructure","description":"Region-aware deployment systems with security and compliance built into the architecture."},
    {"title":"Future Technology","description":"Long-horizon research programmes exploring what comes after our current products."}
  ]
}'::jsonb, 153)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.leadership', 'The Founding Team', 'About', 'featureGrid', true, 'published', '{
  "heading": "The Founding Team",
  "subheading": "Our founding team prefers to let the work speak. Executive contact is available through corporate@enicehq.com for qualified enterprise and partnership inquiries.",
  "items": [
    {"kicker":"CEO","title":"Founder & Chief Executive Officer","description":"Corporate strategy, venture direction, and ecosystem growth."},
    {"kicker":"CTO","title":"Chief Technology Officer","description":"Platform architecture, engineering standards, and infrastructure design."},
    {"kicker":"COO","title":"Chief Operations Officer","description":"Product delivery, partner operations, and compliance execution."}
  ]
}'::jsonb, 154)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.closing', 'Closing statement', 'About', 'prose', true, 'published', '{
  "heading": "\u2014 The Founders, ENICE Group",
  "body": "\\"The infrastructure a society depends on is the most durable thing it can build. That''s what we''re here to build.\\""
}'::jsonb, 172)
ON CONFLICT (key) DO NOTHING;
`
    )
  },
  {
    id: 15,
    name: "stored_header_and_footer_follow_the_new_information_architecture",
    sql: (
      /* sql */
      `
-- The header and footer are now read from the CMS instead of from hardcoded arrays in React, and
-- \`defaultSettings()\` was rewritten to the site's real information architecture at the same time:
-- a grouped header (Products with five children \xB7 Company \xB7 Resources with five children, CTA
-- "Contact") and four footer columns (Products \xB7 Developers \xB7 Company \xB7 Legal).
--
-- A database with no stored 'header' or 'footer' row needs nothing at all \u2014 \`getSettings()\` merges
-- stored values over \`defaultSettings()\`, so a fresh install already serves the new IA. This
-- migration exists solely for databases seeded or saved *before* that rewrite, which hold a
-- settings document that would otherwise keep overriding the new defaults and leave the live site
-- on the old four-link header and three-column footer.
--
-- Both statements are guarded on the *previous defaults* being still intact \u2014 the retired
-- \`nav-home\` item with a list of exactly four, and the retired \`Updates\` column with exactly three
-- \u2014 so an operator who has added, removed or reordered anything is left completely alone. The
-- guards also make this idempotent: once applied, neither marker is present, so a re-run matches
-- nothing.
--
-- \`value ||\` merges rather than replaces, so the header's \`showCta\` / \`sticky\` toggles and the
-- footer's tagline, copyright and \`showSocials\` survive untouched. \`site_settings\` stores one
-- JSONB document per key in \`value\` (the section tables use \`fields\`; this table does not).
--
-- The JSON below is field-for-field identical to \`defaultSettings()\` in
-- api-src/lib/repo/website.ts \u2014 same ids, labels, urls, order and children. A migrated database
-- that disagreed with a fresh install is precisely the bug this migration exists to prevent, so
-- the two must be edited together.
UPDATE site_settings
SET value = value || '{
  "items": [
    {"id":"nav-products","label":"Products","url":"/portfolio","visible":true,"children":[
      {"id":"nav-pulsepay","label":"PulsePay","url":"/portfolio/pulsepay","visible":true},
      {"id":"nav-pulseassist","label":"PulseAssist","url":"/portfolio/pulseassist","visible":true},
      {"id":"nav-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true},
      {"id":"nav-collection","label":"Payment Collection","url":"/portfolio/payment-collection","visible":true},
      {"id":"nav-epulse","label":"ePulse","url":"/portfolio/epulse","visible":true},
      {"id":"nav-pulsex","label":"PulseX","url":"/portfolio/pulsex","visible":true}
    ]},
    {"id":"nav-company","label":"Company","url":"/about","visible":true},
    {"id":"nav-resources","label":"Resources","url":"#","visible":true,"children":[
      {"id":"nav-docs","label":"Documentation","url":"/docs","visible":true},
      {"id":"nav-roadmap","label":"Roadmap","url":"/roadmap","visible":true},
      {"id":"nav-blog","label":"Blog","url":"/blog/","visible":true},
      {"id":"nav-news","label":"News & Changelog","url":"/news/","visible":true},
      {"id":"nav-status","label":"System Status","url":"/status","visible":true}
    ]}
  ],
  "ctaLabel": "Contact",
  "ctaUrl": "/contact"
}'::jsonb,
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND jsonb_array_length(value->'items') = 4
  AND value->'items' @> '[{"id":"nav-home"}]'::jsonb;

UPDATE site_settings
SET value = value || '{
  "columns": [
    {"id":"col-products","heading":"Products","links":[
      {"id":"f-pulsepay","label":"PulsePay","url":"/portfolio/pulsepay","visible":true},
      {"id":"f-pulseassist","label":"PulseAssist","url":"/portfolio/pulseassist","visible":true},
      {"id":"f-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true},
      {"id":"f-collection","label":"Payment Collection","url":"/portfolio/payment-collection","visible":true},
      {"id":"f-epulse","label":"ePulse","url":"/portfolio/epulse","visible":true},
      {"id":"f-pulsex","label":"PulseX","url":"/portfolio/pulsex","visible":true},
      {"id":"f-all-products","label":"All products","url":"/portfolio","visible":true}
    ]},
    {"id":"col-developers","heading":"Developers","links":[
      {"id":"f-docs","label":"API documentation","url":"/docs","visible":true},
      {"id":"f-roadmap","label":"Product roadmap","url":"/roadmap","visible":true},
      {"id":"f-status","label":"System status","url":"/status","visible":true}
    ]},
    {"id":"col-company","heading":"Company","links":[
      {"id":"f-about","label":"About ENICE Group","url":"/about","visible":true},
      {"id":"f-contact","label":"Contact","url":"/contact","visible":true},
      {"id":"f-blog","label":"Blog","url":"/blog/","visible":true},
      {"id":"f-news","label":"News & changelog","url":"/news/","visible":true},
      {"id":"f-announcements","label":"Announcements","url":"/announcements/","visible":true}
    ]},
    {"id":"col-legal","heading":"Legal","links":[
      {"id":"f-privacy","label":"Privacy policy","url":"/privacy","visible":true},
      {"id":"f-terms","label":"Terms of service","url":"/terms","visible":true},
      {"id":"f-compliance","label":"Regulatory compliance","url":"/compliance","visible":true}
    ]}
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND jsonb_array_length(value->'columns') = 3
  AND value->'columns' @> '[{"heading":"Updates"}]'::jsonb;
`
    )
  },
  {
    id: 16,
    name: "pulseassist_email_product_page",
    sql: (
      /* sql */
      `
-- PulseAssist Email is a shipping ENICE product that had no page on the company's own website,
-- while this site's own transactional mail -- contact replies, early-access confirmations -- has
-- been sent through it since #31. A product ENICE runs, sells and depends on, missing from its own
-- portfolio, is an omission rather than a decision.
--
-- It is framed as a PulseAssist product, the same way Payment Collection is a PulsePay product:
-- the product's own page presents it as part of the PulseAssist platform. The copy below is
-- condensed from that page (getpulseassist.com/email) and is identical to the in-code fallback in
-- DEFAULT_SECTIONS, verified string-for-string whenever either side is edited.
--
-- ON CONFLICT DO NOTHING throughout: safe to re-run, and it never overwrites an edit.

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email', 'PulseAssist Email page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "PulseAssist Email",
  "heading": "Professional email, on your own domain.",
  "subheading": "Send and receive email from the domain your customers already know. Mailboxes, templates, campaigns and automations in one console, with a REST API, signed webhooks and delivery analytics when you would rather run it from your own systems."
}'::jsonb, 225)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email.facts', 'PulseAssist Email facts strip', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulseAssist Email at a glance",
  "items": [
    {
      "value": "Your domain",
      "label": "Verified in live DNS"
    },
    {
      "value": "Send + receive",
      "label": "Inbound routing included"
    },
    {
      "value": "REST API",
      "label": "Scoped, rotatable keys"
    },
    {
      "value": "Webhooks",
      "label": "Signed delivery events"
    }
  ]
}'::jsonb, 226)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email.capabilities', 'PulseAssist Email capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "What you get",
  "heading": "Everything the product actually does.",
  "subheading": "This is the implementation rather than a roadmap. If something is missing from the list, it is because it has not been built yet.",
  "items": [
    {
      "icon": "Globe2",
      "title": "Your own sending domain",
      "description": "Mail goes out from your domain, not ours. The DKIM, SPF and MAIL FROM records are generated for you, then checked against public DNS \u2014 a domain is only marked connected once those records genuinely resolve."
    },
    {
      "icon": "Send",
      "title": "Transactional and bulk sending",
      "description": "A single message and a campaign run through the same pipeline, each with its own delivery status. Sends are recorded with the idempotency key you supplied, so a retried request cannot become a duplicate email."
    },
    {
      "icon": "Inbox",
      "title": "Inbound email and routing",
      "description": "Receive mail on your own domain and route it by recipient, sender or subject \u2014 to a mailbox, a team, or your own webhook. Inbound is part of the product rather than a forwarding workaround."
    },
    {
      "icon": "AtSign",
      "title": "Mailboxes and sending addresses",
      "description": "Mailboxes that receive and addresses that send, each tied to a verified domain. An address is claimed once across the platform, so two workspaces cannot share an identity."
    },
    {
      "icon": "Layers",
      "title": "Templates with version history",
      "description": "Write a template once and use it from the console or the API. Versions are append-only, so a campaign keeps sending the wording it was reviewed with even after the template moves on."
    },
    {
      "icon": "Sparkles",
      "title": "Automations and sequences",
      "description": "Multi-step sequences with delays between steps. Consent is re-checked when each step sends rather than when someone was enrolled, so an unsubscribe takes effect mid-sequence."
    },
    {
      "icon": "BarChart3",
      "title": "Delivery analytics",
      "description": "Delivered, bounced and complained totals with the rates behind them, measured against what the provider accepted rather than what was attempted. Rates are withheld until the sample is large enough to mean anything."
    },
    {
      "icon": "ShieldCheck",
      "title": "Suppression and deliverability protection",
      "description": "Hard bounces and complaints are suppressed automatically and permanently, and a suppressed address is refused before it costs another bounce. The list is yours to inspect, search and export."
    },
    {
      "icon": "KeyRound",
      "title": "REST API with scoped keys",
      "description": "A documented API for sending, addresses, suppressions, analytics and events. Keys carry scopes \u2014 a key that reads analytics cannot send mail \u2014 and any key can be rotated or revoked without downtime."
    },
    {
      "icon": "Webhook",
      "title": "Signed delivery webhooks",
      "description": "Register endpoints and receive delivery, bounce and complaint events as they happen, signed and deduplicated. Failed deliveries are retried and visible, so a broken endpoint does not fail quietly."
    },
    {
      "icon": "BrainCircuit",
      "title": "AI drafting and classification",
      "description": "Draft, rewrite, summarise and classify mail using the same AI that answers support in PulseAssist. It draws on its own credit pool, so ordinary sending never consumes it."
    },
    {
      "icon": "Code2",
      "title": "Usage you can see coming",
      "description": "Live usage against your plan''s allowances \u2014 sent this month, addresses, domains, endpoints \u2014 read from your entitlements rather than estimated, so a limit is visible while there is still time to act."
    }
  ]
}'::jsonb, 227)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email.setup', 'PulseAssist Email setup steps', 'Portfolio', 'steps', true, 'published', '{
  "heading": "Four steps, and the hard one is checked for you.",
  "subheading": "DNS is where email setup usually goes wrong, so the console names the records that are still outstanding and the ones that are published but wrong \u2014 the ones that never fix themselves while you wait.",
  "items": [
    {
      "title": "Add your domain",
      "description": "Enter the domain you want to send from. It is registered with the sending provider and the exact records it needs are generated for you."
    },
    {
      "title": "Publish the records",
      "description": "Add the DKIM, SPF and MAIL FROM records at your DNS provider. Each is shown with its host and value, and the console tells you which are still outstanding."
    },
    {
      "title": "Verification against real DNS",
      "description": "The records are looked up in public DNS, not just requested from the provider. A record that is published but wrong \u2014 a stale value, a proxied CNAME, a second SPF line \u2014 is reported as exactly that."
    },
    {
      "title": "Send, receive and watch it",
      "description": "Once the records agree, sending is live. Add mailboxes and routing rules for inbound, then follow delivery, bounces and complaints from the first message onward."
    }
  ]
}'::jsonb, 228)
ON CONFLICT (key) DO NOTHING;

-- Register the route as a system page so its SEO is manageable like every other built-in route.
INSERT INTO cms_pages (id, path, title, summary, status, sections, seo, system_route, published_at)
SELECT md5(random()::text || clock_timestamp()::text)::uuid, '/portfolio/pulseassist-email',
       'PulseAssist Email', 'Transactional and marketing email on a verified domain.',
       'published', '[]'::jsonb, '{}'::jsonb, true, now()
ON CONFLICT (path) DO NOTHING;

-- Add the product to the header's Products menu and the footer's Products column, but only where
-- they still hold the shipped structure and do not already list it -- so a navigation an operator
-- has customised is left alone, and a database that arrived via migration 15 (whose payload already
-- includes the link) is a no-op here.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'id' = 'nav-products'
                 THEN jsonb_set(item, '{children}',
                        COALESCE(item->'children', '[]'::jsonb)
                        || '[{"id":"nav-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true}]'::jsonb)
                 ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND value->'items' @> '[{"id":"nav-products"}]'::jsonb
  AND position('nav-pulseassist-email' in value::text) = 0;

UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT jsonb_agg(
               CASE WHEN col->>'id' = 'col-products'
                 THEN jsonb_set(col, '{links}',
                        COALESCE(col->'links', '[]'::jsonb)
                        || '[{"id":"f-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true}]'::jsonb)
                 ELSE col END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND value->'columns' @> '[{"id":"col-products"}]'::jsonb
  AND position('f-pulseassist-email' in value::text) = 0;

-- The ecosystem is six products now. Corrected only where the strip still reads the seeded five,
-- so an edited band is untouched. The code derives this figure from the product registry; the
-- section only has to agree with it.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
    {"value": "6", "label": "Products in the ecosystem"},
    {"value": "2", "label": "Offices in Nigeria"}
  ]'::jsonb),
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"value":"5","label":"Products in the ecosystem"}]'::jsonb;
`
    )
  },
  {
    id: 17,
    name: "rename_payment_collection_to_devapay",
    sql: (
      /* sql */
      `
-- PulsePay Payment Collection is now DevaPay: its own brand rather than a PulsePay sub-product.
-- The route moved from /portfolio/payment-collection to /portfolio/devapay (with a 308 redirect in
-- vercel.json so the old address keeps working), so the section keys, the page record and every
-- stored label and URL have to follow. Without this an existing database would keep serving the
-- old name from the CMS over the new code.
--
-- Section keys are renamed rather than re-inserted, so any copy an operator has already edited
-- moves across with them. Guarded on the old key still existing, which also makes it idempotent.

UPDATE site_sections SET key = 'portfolio.devapay',
       label = 'DevaPay page', updated_at = now()
WHERE key = 'portfolio.payment-collection'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay');

UPDATE site_sections SET key = 'portfolio.devapay.facts',
       label = 'DevaPay launch facts', updated_at = now()
WHERE key = 'portfolio.payment-collection.facts'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay.facts');

UPDATE site_sections SET key = 'portfolio.devapay.audience',
       label = 'DevaPay audience', updated_at = now()
WHERE key = 'portfolio.payment-collection.audience'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay.audience');

UPDATE site_sections SET key = 'portfolio.devapay.capabilities',
       label = 'DevaPay capabilities', updated_at = now()
WHERE key = 'portfolio.payment-collection.capabilities'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay.capabilities');

-- The product name inside the seeded copy, wherever it was stored as the old brand.
UPDATE site_sections
SET fields = replace(replace(fields::text, 'PulsePay Payment Collection', 'DevaPay'), 'Payment Collection', 'DevaPay')::jsonb,
    updated_at = now()
WHERE fields::text LIKE '%Payment Collection%';

-- The managed page record and its address.
UPDATE cms_pages
SET path = '/portfolio/devapay', title = 'DevaPay',
    summary = 'Payment infrastructure for businesses, on one developer-friendly API.',
    updated_at = now()
WHERE path = '/portfolio/payment-collection'
  AND NOT EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/devapay');

-- Navigation and footer: the stored label and URL both carried the old brand.
UPDATE site_settings
SET value = replace(
      replace(
        replace(value::text, '/portfolio/payment-collection', '/portfolio/devapay'),
        'PulsePay Payment Collection', 'DevaPay'),
      'Payment Collection', 'DevaPay')::jsonb,
    updated_at = now()
WHERE key IN ('header', 'footer')
  AND (position('payment-collection' in value::text) > 0
       OR position('Payment Collection' in value::text) > 0);

-- The About page's "What We Build" band interpolated a {liveProducts} count beside a sentence that
-- names PulsePay and PulseAssist. PulsePay is in pilot rather than generally available, so the
-- derived figure no longer matched the products the words name, and a number that contradicts the
-- sentence beside it is worse than no number. Dropped only where the token is still present.
UPDATE site_sections
SET fields = jsonb_set(fields, '{body}',
      to_jsonb(replace(fields->>'body', 'Our {liveProducts} current products', 'Our current products'))),
    updated_at = now()
WHERE key = 'about.build'
  AND position('{liveProducts}' in COALESCE(fields->>'body', '')) > 0;
`
    )
  },
  {
    id: 18,
    name: "partners_strip_current_providers",
    sql: (
      /* sql */
      `
-- The partners strip lists the providers the platform actually runs on: AWS, Google Cloud,
-- Supabase, Vercel, PulseAssist and Railway.
--
-- PulseAssist is in the list because the site genuinely runs on it: transactional email goes out
-- through PulseAssist Email (#31) and the assistant is the PulseAssist widget. It being an ENICE
-- product does not make it less of a dependency.
--
-- Removed: Resend, which PulseAssist Email replaced in #31, and AWS Activate, because a startup
-- credits programme is not infrastructure and listing it beside AWS itself read as two
-- partnerships where there is one. PulseAssist is deliberately not added: it is ENICE's own
-- product, and a company does not belong in its own partners strip.
--
-- This is needed because migrations 3 and 4 seed the retired set, so a database that ran those
-- would keep publishing Resend and AWS Activate over the new defaults. Guarded on one of the
-- retired entries still being present, which leaves a curated list alone and makes a re-run a
-- no-op.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
    {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
    {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
    {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
    {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
    {"name":"PulseAssist","tagline":"Support & Email Infrastructure","logo":"/partners/pulseassist.svg","url":"https://getpulseassist.com"},
    {"name":"Railway","tagline":"Application & Database Hosting","logo":"/partners/railway.svg","url":"https://railway.com"}
  ]'::jsonb),
    updated_at = now()
WHERE key = 'home.partners'
  AND (fields->'items' @> '[{"name":"AWS Activate"}]'::jsonb
       OR fields->'items' @> '[{"name":"Resend"}]'::jsonb
       OR NOT fields->'items' @> '[{"name":"PulseAssist"}]'::jsonb);

-- The homepage's "The stack underneath" band is gone: it restated the partners strip in longer
-- form, so the page named the same providers twice. Its section has no renderer left, and an admin
-- screen that edits copy nothing displays is a trap, so the row goes with the band.
DELETE FROM site_sections WHERE key = 'home.infrastructure';

-- Copy that read as machine-written: a "Built X / Built Y / Built Z" run of headings, two
-- sentence-fragment headlines, and em-dashed asides. Each is corrected only where the original
-- string is still in place, so an edited band is untouched.
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Three areas we build in."'::jsonb), updated_at = now()
WHERE key = 'home.products' AND fields->>'heading' LIKE 'Products and platforms.%';

UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"The products we build and run."'::jsonb), updated_at = now()
WHERE key = 'home.portfolio' AND fields->>'heading' LIKE 'The products we run.%';

UPDATE site_sections
SET fields = replace(replace(replace(fields::text,
      '"Built around real problems"', '"Problems before products"'),
      '"Built to grow"', '"Room to grow"'),
      '"Built in Africa"', '"Grounded in African markets"')::jsonb,
    updated_at = now()
WHERE key = 'home.principles' AND fields::text LIKE '%Built around real problems%';

UPDATE site_sections
SET fields = replace(fields::text,
      'We own the products end to end \u2014 engineering, launch, and the day-to-day running of them.',
      'We own the products end to end: engineering, launch, and the day-to-day running of them.')::jsonb,
    updated_at = now()
WHERE key = 'home.company' AND position('end to end \u2014' in fields::text) > 0;
`
    )
  },
  {
    id: 19,
    name: "about_page_acronym_band",
    sql: (
      /* sql */
      `
-- The About page now opens, straight after the hero, by saying what the name is built from:
-- Empower, Nurture, Innovate, Create, Elevate. The page never explained its own acronym.
--
-- \`featureGrid\` because every other multi-item About band is one, and its row shape \u2014 \`title\` plus
-- \`description\` \u2014 is already word plus gloss. \`sanitizeSectionFields\` and the admin form therefore
-- need no changes.
--
-- Two conventions the component reads back out:
--
--   * The initial shown beside each word is derived from the word, not stored. A stored letter could
--     drift from editable text until the page claimed an acronym it no longer formed, and there is no
--     field for it in any case.
--
--   * Every \`description\` is deliberately empty. The five words are the company's own; a sentence
--     written here to pad each letter would be invented meaning dressed as brand copy. The field is
--     seeded so the owner can add one per letter from the Website Manager without a deploy, and the
--     component renders a row's gloss only when it is non-empty.
--
-- ON CONFLICT (key) DO NOTHING, so a re-run is a no-op and an administrator's edits are never
-- overwritten. The component keeps the same five words as its built-in fallback, which is what paints
-- before the CMS answers and what survives an outage.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.acronym', 'What the name stands for', 'About', 'featureGrid', true, 'published', '{
  "heading": "What the name stands for",
  "items": [
    {"title":"Empower","description":""},
    {"title":"Nurture","description":""},
    {"title":"Innovate","description":""},
    {"title":"Create","description":""},
    {"title":"Elevate","description":""}
  ]
}'::jsonb, 110)
ON CONFLICT (key) DO NOTHING;
`
    )
  },
  {
    id: 20,
    name: "trim_redundant_home_and_about_copy",
    sql: (
      /* sql */
      `
-- An editorial pass to cut repetition, not information. The About page carried five prose bands
-- that circled the same three ideas, and the home page repeated them. Every statement is guarded
-- so an administrator's own edits are left alone, and a re-run is a no-op.

-- "Our Vision" and "Our Ecosystem" were standalone bands that restated "Our Story" (shared
-- infrastructure compounds) and each other (a ten-to-twenty-year global ambition). Vision's
-- distinct point is folded into "Looking Ahead" below; both standalone bands go.
DELETE FROM site_sections WHERE key IN ('about.vision', 'about.ecosystem');

-- "Looking Ahead" absorbs the vision point and drops the overlap. Guarded on the old closing line.
UPDATE site_sections
SET fields = jsonb_set(fields, '{body}', '"The infrastructure African businesses depend on is still largely being built, and that gap is what we''re focused on \u2014 over a ten-to-twenty-year horizon most organisations aren''t structured to sustain. We''re building a home-grown technology group that competes globally, not one that follows trends.\\n\\nThis isn''t charity. Demand for institutional-quality infrastructure is large, growing, and underserved, and we intend to supply it \u2014 with systems businesses on this continent can run on for the next generation.\\n\\nWhat we build is made for a global market: it scales across regions, meets international compliance standards, and is built to compete with any equivalent platform anywhere. To the businesses and builders who rely on us \u2014 we''re committed to technology that matters, to a standard that matters, and to taking the time to do it properly."'::jsonb),
    updated_at = now()
WHERE key = 'about.outlook'
  AND position('best option, period' in COALESCE(fields->>'body', '')) > 0;

-- "Our Principles" was eight cards, a wall of text. Trimmed to five, dropping the three that
-- overlapped others: Institutional Quality, Continuous Innovation, Ownership Mentality.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
    {"title":"Long-Term Thinking","description":"We evaluate decisions against decades, not quarters. We want companies that outlast trends and survive economic cycles. We won''t trade long-term integrity for short-term convenience."},
    {"title":"Engineering Excellence","description":"We hold our engineering to the standards of regulated industries. Our codebases are documented, our APIs are versioned and backward-compatible, and our system designs favour resilience over novelty."},
    {"title":"Security by Design","description":"Security isn''t added after a product ships. It''s built in from the start. Zero-trust architecture, per-tenant data isolation, end-to-end encryption, and continuous threat modelling are standard across every product we run. We treat our partners'' data as our responsibility."},
    {"title":"Customer Obsession","description":"We measure ourselves by outcomes for the people we serve, not feature counts. Every product decision traces back to a real constraint facing a specific type of business, and our job is to remove it."},
    {"title":"Responsible AI","description":"AI can help or cause real harm. Our AI systems ship with clear guardrails, full auditability, and ongoing human oversight. We don''t release a capability until we''re confident in its reliability and we can explain how it works."}
  ]'::jsonb),
    updated_at = now()
WHERE key = 'about.values'
  AND jsonb_array_length(fields->'items') > 5;

-- The founders' letter dropped from three paragraphs to two.
UPDATE site_sections
SET fields = jsonb_set(fields, '{body}', '"Every good business runs on good infrastructure \u2014 that''s the idea behind ENICE Group. We don''t build technology for its own sake; we build products that solve real problems and give businesses something they can depend on for years.\\n\\nThe idea came from everyday life in Nigeria: support queues nobody answered, payments that failed exactly when they mattered, cards declined for no reason. We decided that shouldn''t be normal. African businesses and consumers deserve technology built to the same standard as anywhere else \u2014 for Africa first, and the world as we grow."'::jsonb),
    updated_at = now()
WHERE key = 'home.founders'
  AND position('didn''t start in a boardroom' in COALESCE(fields->>'body', '')) > 0;

-- The "2 Offices in Nigeria" figure implied a physical office the company does not have yet. Only
-- the (real) product count remains in the hero stats strip.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[{"value":"6","label":"Products in the ecosystem"}]'::jsonb),
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Offices in Nigeria"}]'::jsonb;

-- PulseAssist page: it described only the AI support platform, so the "Compliance-ready audit
-- trails" capability card is replaced with the PulseAssist Email platform. The audit-trail claim
-- was also only partly true \u2014 logging exists, but "comprehensive audit trails of every agent
-- interaction / every model decision is logged" overstated it \u2014 so the compliance band is reworded
-- to the mechanisms actually in place (tenant isolation, row-level security, policy versioning) and
-- the "Audit Logs" pill is dropped. Migration 13 seeded the original strings, so these correct any
-- database that ran it; guarded on the old text so an edited band is left alone.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      ((fields->'items') - 6) || '[{"icon":"Mail","title":"Email on your own domain","description":"PulseAssist Email sends transactional and marketing email from your own verified domain, with deliverability and sending reputation managed for you."}]'::jsonb
    ),
    updated_at = now()
WHERE key = 'portfolio.pulseassist.features'
  AND fields->'items' @> '[{"title":"Compliance-ready audit trails"}]'::jsonb;

UPDATE site_sections
SET fields = jsonb_set(
      jsonb_set(fields, '{subheading}', '"Policy configurations are version-controlled and every conversation runs with per-tenant data isolation and row-level security, built to meet the regulatory requirements of banking and telecom in Africa and beyond."'::jsonb),
      '{items}',
      '[{"title":"Tenant Isolation"},{"title":"Policy Versioning"},{"title":"Row-Level Security"}]'::jsonb
    ),
    updated_at = now()
WHERE key = 'portfolio.pulseassist.compliance'
  AND position('comprehensive audit trails' in COALESCE(fields->>'subheading', '')) > 0;
`
    )
  },
  {
    id: 21,
    name: "enice_acronym_updated",
    sql: (
      /* sql */
      `
-- The ENICE acronym now reads "Enabling Next-Generation Innovations in Customer Experience",
-- replacing the earlier Empower / Nurture / Innovate / Create / Elevate that migration 19 seeded.
-- The five list words carry the initials E, N, I, C, E; the connective "in" lives only in the
-- subheading, which the page shows as a lead above the list. Guarded on the old first word, so an
-- administrator's own edit is left alone and a re-run is a no-op.
UPDATE site_sections
SET fields = jsonb_set(
      jsonb_set(fields, '{subheading}', '"Enabling Next-Generation Innovations in Customer Experience."'::jsonb),
      '{items}',
      '[
        {"title":"Enabling","description":""},
        {"title":"Next-Generation","description":""},
        {"title":"Innovations","description":""},
        {"title":"Customer","description":""},
        {"title":"Experience","description":""}
      ]'::jsonb
    ),
    updated_at = now()
WHERE key = 'about.acronym'
  AND fields->'items' @> '[{"title":"Empower"}]'::jsonb;
`
    )
  },
  {
    id: 22,
    name: "drop_epulse_rename_pulsex_to_pride_devapay_2028",
    sql: (
      /* sql */
      `
-- Three product changes, applied to existing databases so the CMS cannot serve the old state over
-- the new code (the same reason migration 17 exists for the DevaPay rename):
--
--   * ePulse is discontinued. Its page, sections, roadmap entry and nav/footer links are removed,
--     and /portfolio/epulse redirects to /portfolio in vercel.json.
--   * PulseX is now PRIDE, at /portfolio/pride (with a 308 from /portfolio/pulsex).
--   * DevaPay's launch moves from Q1 2027 to 2028.
--
-- Also clears the homepage "Products in the ecosystem" figure, which the site no longer shows.
--
-- Every statement is guarded on the old state still being present, so a re-run is a no-op and
-- an administrator's own later edit is left alone.

-- ePulse: page sections and the managed page record.
DELETE FROM site_sections WHERE key = 'portfolio.epulse' OR key LIKE 'portfolio.epulse.%';
DELETE FROM cms_pages WHERE path = '/portfolio/epulse';

-- PulseX -> PRIDE: section keys are renamed rather than re-inserted, so edited copy moves across.
UPDATE site_sections SET key = 'portfolio.pride', label = 'PRIDE page', updated_at = now()
WHERE key = 'portfolio.pulsex'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.pride');
UPDATE site_sections SET key = 'portfolio.pride.facts', label = 'PRIDE launch facts', updated_at = now()
WHERE key = 'portfolio.pulsex.facts'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.pride.facts');
UPDATE site_sections SET key = 'portfolio.pride.highlights', label = 'PRIDE highlights', updated_at = now()
WHERE key = 'portfolio.pulsex.highlights'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.pride.highlights');

UPDATE cms_pages SET path = '/portfolio/pride', title = 'PRIDE', updated_at = now()
WHERE path = '/portfolio/pulsex'
  AND NOT EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/pride');

-- Copy that names the products. ePulse's sentence fragments go first so the PulseX replacement
-- does not leave "PRIDE, PulsePay, and ePulse" behind.
UPDATE site_sections
SET fields = replace(replace(replace(replace(fields::text,
      'PulseX, PulsePay, and ePulse', 'PRIDE and PulsePay'),
      'deeply integrated with PulsePay and ePulse', 'built into the same ecosystem as PulsePay'),
      'and ePulse and PulseX extend the ecosystem into digital banking and digital assets',
      'DevaPay covers payment collection, and PRIDE extends the ecosystem into digital assets'),
      'PulseX', 'PRIDE')::jsonb,
    updated_at = now()
WHERE position('PulseX' in fields::text) > 0 OR position('ePulse' in fields::text) > 0;

-- Roadmap: drop the ePulse milestone, move DevaPay to 2028.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN item->>'title' = 'DevaPay Launch'
                    THEN jsonb_set(item, '{description}',
                           to_jsonb(replace(item->>'description', 'when: Q1 2027', 'when: 2028')))
                    ELSE item END
               ORDER BY (item->>'title' = 'DevaPay Launch'), ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE position('product: ePulse' in COALESCE(item->>'description', '')) = 0
    )),
    updated_at = now()
WHERE fields->'items' @> '[{"title":"DevaPay Launch"}]'::jsonb
  AND (position('product: ePulse' in fields::text) > 0 OR position('when: Q1 2027' in fields::text) > 0);

-- DevaPay's other launch figures: the facts strip and the homepage product tile.
-- In these two sections "Q1 2027" only ever appears as DevaPay's launch, so the value itself is
-- replaced rather than a serialised object (whose key order is Postgres's choice, not ours).
-- The homepage product tiles live under 'home.portfolio'.
UPDATE site_sections
SET fields = replace(fields::text, 'Q1 2027', '2028')::jsonb,
    updated_at = now()
WHERE key IN ('portfolio.devapay.facts', 'home.portfolio')
  AND position('Q1 2027' in fields::text) > 0;

-- Homepage statistics: the product count is no longer shown.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[]'::jsonb), updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Products in the ecosystem"}]'::jsonb;

-- Header: drop ePulse from every menu's children, then rename PulseX. Structured rather than a
-- text replace, because removing an object from a jsonb array by string surgery depends on the
-- key order Postgres chose when it stored it.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                    THEN jsonb_set(item, '{children}', (
                           SELECT COALESCE(jsonb_agg(child ORDER BY cord), '[]'::jsonb)
                           FROM jsonb_array_elements(item->'children') WITH ORDINALITY AS c(child, cord)
                           WHERE child->>'url' IS DISTINCT FROM '/portfolio/epulse'))
                    ELSE item END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
      WHERE item->>'url' IS DISTINCT FROM '/portfolio/epulse'
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND position('/portfolio/epulse' in value::text) > 0;

-- Footer: the same, one level down in each column's links.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                    THEN jsonb_set(col, '{links}', (
                           SELECT COALESCE(jsonb_agg(link ORDER BY lord), '[]'::jsonb)
                           FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS l(link, lord)
                           WHERE link->>'url' IS DISTINCT FROM '/portfolio/epulse'))
                    ELSE col END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND position('/portfolio/epulse' in value::text) > 0;

-- Both: PulseX's label and address. A plain replace is safe here \u2014 it rewrites values in place
-- without adding or removing anything.
UPDATE site_settings
SET value = replace(replace(replace(value::text,
      '/portfolio/pulsex', '/portfolio/pride'),
      '-pulsex"', '-pride"'),
      'PulseX', 'PRIDE')::jsonb,
    updated_at = now()
WHERE key IN ('header', 'footer')
  AND (position('pulsex' in value::text) > 0 OR position('PulseX' in value::text) > 0);
`
    )
  },
  {
    id: 23,
    name: "use_legal_entity_in_default_footer_copyright",
    sql: (
      /* sql */
      `
-- ENICE Group is the public brand; copyright belongs to ENICE Technology Limited. Update only
-- untouched generated copyright strings so an administrator's custom legal wording is preserved.
UPDATE site_settings
SET value = jsonb_set(
      value,
      '{copyright}',
      to_jsonb(replace(value->>'copyright', 'ENICE Group', 'ENICE Technology Limited'))
    ),
    updated_at = now()
WHERE key = 'footer'
  AND value->>'copyright' ~ '^\xA9 [0-9]{4} ENICE Group\\. All rights reserved\\.$';
`
    )
  },
  {
    id: 24,
    name: "separate_faga_from_pulseassist",
    sql: (
      /* sql */
      `
-- Faga is now the standalone email delivery platform. PulseAssist remains the AI customer-
-- operations platform. Move existing CMS content and navigation rather than leaving production
-- data on the retired PulseAssist Email identity.

UPDATE site_sections SET key = 'portfolio.faga', label = 'Faga page', updated_at = now()
WHERE key = 'portfolio.pulseassist-email'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga');
UPDATE site_sections SET key = 'portfolio.faga.facts', label = 'Faga facts strip', updated_at = now()
WHERE key = 'portfolio.pulseassist-email.facts'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga.facts');
UPDATE site_sections SET key = 'portfolio.faga.capabilities', label = 'Faga capabilities', updated_at = now()
WHERE key = 'portfolio.pulseassist-email.capabilities'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga.capabilities');
UPDATE site_sections SET key = 'portfolio.faga.setup', label = 'Faga setup steps', updated_at = now()
WHERE key = 'portfolio.pulseassist-email.setup'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga.setup');

-- If a Faga destination was already seeded, remove only the superseded duplicate rows.
DELETE FROM site_sections
WHERE key = 'portfolio.pulseassist-email' OR key LIKE 'portfolio.pulseassist-email.%';

UPDATE site_sections
SET fields = replace(
      replace(fields::text, 'PulseAssist Email', 'Faga'),
      'Draft, rewrite, summarise and classify mail using the same AI that answers support in PulseAssist. It draws on its own credit pool, so ordinary sending never consumes it.',
      'Draft, rewrite, summarise and classify mail with AI-assisted tools while keeping ordinary sending independent from AI usage.')::jsonb,
    updated_at = now()
WHERE key = 'portfolio.faga' OR key LIKE 'portfolio.faga.%';

UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"Faga is an email delivery platform for transactional and marketing messages\u2014the same category of platform as SendGrid and Resend. Send and receive from your own domain, manage templates and campaigns, or integrate through the REST API and signed webhooks."'::jsonb),
    updated_at = now()
WHERE key = 'portfolio.faga'
  AND fields->>'subheading' = 'Send and receive email from the domain your customers already know. Mailboxes, templates, campaigns and automations in one console, with a REST API, signed webhooks and delivery analytics when you would rather run it from your own systems.';

-- Email delivery is no longer a PulseAssist capability card. Email remains one support channel in
-- its shared inbox, but the delivery platform itself belongs to Faga.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb))
           WITH ORDINALITY AS t(item, ord)
      WHERE item->>'title' IS DISTINCT FROM 'Email on your own domain'
    )),
    updated_at = now()
WHERE key = 'portfolio.pulseassist.features'
  AND fields->'items' @> '[{"title":"Email on your own domain"}]'::jsonb;

UPDATE cms_pages
SET path = '/portfolio/faga', title = 'Faga',
    summary = 'Email delivery infrastructure for transactional and marketing messages.',
    seo = replace(
      replace(COALESCE(seo, '{}'::jsonb)::text, 'PulseAssist Email', 'Faga'),
      '/portfolio/pulseassist-email', '/portfolio/faga')::jsonb,
    updated_at = now()
WHERE path = '/portfolio/pulseassist-email'
  AND NOT EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/faga');
DELETE FROM cms_pages
WHERE path = '/portfolio/pulseassist-email'
  AND EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/faga');

UPDATE site_settings
SET value = replace(
      replace(
        replace(value::text, '/portfolio/pulseassist-email', '/portfolio/faga'),
        'pulseassist-email', 'faga'),
      'PulseAssist Email', 'Faga')::jsonb,
    updated_at = now()
WHERE key IN ('header', 'footer')
  AND (position('pulseassist-email' in value::text) > 0
       OR position('PulseAssist Email' in value::text) > 0);

-- Keep PulseAssist's infrastructure label AI-only in existing CMS data.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'name' = 'PulseAssist'
                    THEN jsonb_set(item, '{tagline}', '"AI Customer Operations"'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.partners'
  AND fields->'items' @> '[{"name":"PulseAssist"}]'::jsonb;

-- Feature Faga on the homepage without disturbing the order or copy of existing cards.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      COALESCE(fields->'items', '[]'::jsonb) || '[{
        "icon":"Mail",
        "kicker":"Email infrastructure",
        "title":"Faga",
        "description":"Faga handles the same email delivery work businesses use SendGrid or Resend for: transactional and marketing messages, verified domains, templates, webhooks, analytics, and API-driven sending.",
        "bullets":"Delivery: Transactional & marketing\\nIntegration: REST API & webhooks",
        "url":"/portfolio/faga"
      }]'::jsonb
    ),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND position('/portfolio/faga' in fields::text) = 0;

-- Refresh the PulseAssist homepage card so it is positioned only as customer-support AI.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'url' = '/portfolio/pulseassist'
                    THEN '{
                      "icon":"BrainCircuit",
                      "kicker":"CUSTOMER SUPPORT AI",
                      "title":"PulseAssist",
                      "description":"An AI support platform built for growing businesses, startups, and digital teams, with automated queue handling, live agent handoff, and smart customer workflow tools.",
                      "bullets":"Channels and more.: WhatsApp, web, Telegram, SMS, voice\\nTenancy: Multi-tenant",
                      "url":"/portfolio/pulseassist"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/pulseassist"}]'::jsonb;

-- Apply the supplied Digital Payments copy to the PulsePay homepage card.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'url' = '/portfolio/pulsepay'
                    THEN '{
                      "icon":"CreditCard",
                      "kicker":"DIGITAL PAYMENTS",
                      "title":"PulsePay",
                      "description":"A virtual payment platform for modern commerce: instant Naira and USD card issuance, programmable wallets, embedded KYC, and fast peer-to-peer transfers built for businesses and individuals.",
                      "bullets":"Cards: Naira & USD\\nMarket: Nigeria",
                      "url":"/portfolio/pulsepay"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb;

-- Remove the Global Cloud Grid homepage card from existing CMS data.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb))
           WITH ORDINALITY AS t(item, ord)
      WHERE item->>'title' IS DISTINCT FROM 'Global Cloud Grid'
    )),
    updated_at = now()
WHERE key = 'home.core'
  AND fields->'items' @> '[{"title":"Global Cloud Grid"}]'::jsonb;

-- Apply the updated FINTECH category copy to the existing production CMS row.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'title' = 'Financial Infrastructure Systems'
                    THEN '{
                      "icon":"Banknote",
                      "kicker":"FINTECH",
                      "title":"Financial Solutions & Payments",
                      "description":"Flexible credit, transaction networks, and virtual card infrastructure built for Nigeria''s digital economy, with room to expand across the region.",
                      "bullets":"Virtual Card Issuance\\nTreasury and Ledger\\nKYC and Compliance Tooling"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.products'
  AND fields->'items' @> '[{"title":"Financial Infrastructure Systems"}]'::jsonb;

-- Apply the supplied company positioning and remove the retired pillar-card block.
UPDATE site_sections
SET fields = jsonb_set(
      jsonb_set(
        jsonb_set(
          jsonb_set(fields, '{eyebrow}', '"THE COMPANY"'::jsonb),
          '{heading}', '"ENICE Group builds digital products."'::jsonb),
        '{subheading}',
        '"We are the parent company behind a growing suite of software platforms. We identify real challenges across financial services, commerce, and communication, then design, launch, and operate the products that solve them."'::jsonb
      ),
      '{items}', '[]'::jsonb
    ),
    updated_at = now()
WHERE key = 'home.company';

UPDATE site_sections
SET fields = replace(
      replace(fields::text,
        'PulsePay is our digital financial platform. PulseAssist handles AI-powered business communication and customer support.',
        'PulsePay is our digital financial platform, PulseAssist is our AI customer-operations platform, and Faga provides email delivery infrastructure.'),
      'PulseAssist covers business communication and customer support, DevaPay covers payment collection',
      'PulseAssist provides AI customer operations, Faga provides transactional and marketing email infrastructure, DevaPay covers payment collection')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND (position('PulseAssist handles AI-powered business communication' in fields::text) > 0
       OR position('PulseAssist covers business communication' in fields::text) > 0);

UPDATE site_sections
SET fields = replace(
      fields::text,
      'A shared AI and automation pipeline, a fast ledger and payment core, an automated KYC and compliance layer, and a global cloud grid.',
      'A shared AI and automation pipeline, a fast ledger and payment core, and an automated KYC and compliance layer.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND position('global cloud grid' in lower(fields::text)) > 0;
`
    )
  },
  {
    id: 25,
    name: "feature_pride_instead_of_devapay_on_homepage",
    sql: (
      /* sql */
      `
-- PRIDE launches in Q3 2027, ahead of DevaPay's 2028 timeline. Replace the DevaPay homepage
-- preview with PRIDE while leaving DevaPay available everywhere else in the portfolio.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'url' = '/portfolio/devapay'
                    THEN '{
                      "icon":"Bitcoin",
                      "kicker":"DIGITAL ASSETS",
                      "title":"PRIDE",
                      "description":"ENICE Group''s digital asset platform, designed to make cryptocurrency and digital finance simple, secure, and accessible within the ENICE ecosystem.",
                      "bullets":"Launch: Q3 2027\\nCategory: Digital Assets",
                      "url":"/portfolio/pride"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE item->>'url' IS DISTINCT FROM '/portfolio/pride'
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/devapay"}]'::jsonb;
`
    )
  },
  {
    id: 26,
    name: "replace_capabilities_with_enice_engine",
    sql: (
      /* sql */
      `
-- Remove the retired Platform Capabilities band and replace the homepage Core presentation with
-- the ENICE Engine copy. Migrations 12-14 seeded these rows, so production data must be updated
-- explicitly rather than relying on changed defaults.
DELETE FROM site_sections WHERE key = 'home.capabilities';

UPDATE site_sections
SET label = 'The ENICE Engine',
    fields = '{
      "eyebrow":"WHAT POWERS OUR PRODUCTS",
      "heading":"The ENICE Engine",
      "subheading":"All of our apps share the same underlying technology\u2014making every product faster, more reliable, and secure right out of the box.",
      "items":[
        {
          "icon":"Cpu",
          "title":"AI & Automation",
          "description":"Centralized AI tools and smart workflows that power products like PulseAssist to handle customer support and communication seamlessly."
        },
        {
          "icon":"Database",
          "title":"Fast Payments & Ledgers",
          "description":"A reliable transaction engine and virtual account system that powers PulsePay and future financial tools we build."
        },
        {
          "icon":"FileCheck2",
          "title":"Built-In Compliance & KYC",
          "description":"Identity verification, fraud checks, and security screening running automatically in real time across all our products."
        }
      ]
    }'::jsonb,
    updated_at = now()
WHERE key = 'home.core';

UPDATE site_sections
SET fields = '{
      "heading":"ENICE Engine safeguards",
      "subheading":"Built in compliance with applicable standards in the Federal Republic of Nigeria. Our products operate with enterprise-grade data protection, strict privacy controls, and end-to-end security architecture across all systems.",
      "items":[
        {"icon":"ShieldCheck","title":"ROW-LEVEL SECURITY"},
        {"icon":"Lock","title":"PER-TENANT ISOLATION"},
        {"icon":"Check","title":"AUDIT LOGGING"},
        {"icon":"Wifi","title":"ENCRYPTED IN TRANSIT AND AT REST"}
      ]
    }'::jsonb,
    updated_at = now()
WHERE key = 'home.mechanisms';

UPDATE site_sections
SET fields = replace(
      replace(fields::text,
        'What does the ENICE Core provide?',
        'What does the ENICE Engine provide?'),
      'A shared AI and automation pipeline, a fast ledger and payment core, and an automated KYC and compliance layer. Every product inherits the same scale, security, and observability from day one.',
      'Shared AI and automation, fast payments and ledgers, and built-in compliance and KYC. Every product starts with the same reliable, secure foundation.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND position('ENICE Core' in fields::text) > 0;
`
    )
  },
  {
    id: 27,
    name: "use_pride_name_everywhere",
    sql: (
      /* sql */
      `
-- The digital asset product is PRIDE. Correct the remaining live hero heading while preserving
-- any administrator-authored replacement and keeping historical redirects/migration matches.
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"PRIDE"'::jsonb),
    updated_at = now()
WHERE key = 'portfolio.pride'
  AND fields->>'heading' = 'Pulse[[X]]';
`
    )
  },
  {
    id: 28,
    name: "make_homepage_shorter_and_clearer",
    sql: (
      /* sql */
      `
-- Tighten the landing page without changing the named product cards. Retired homepage rows stay in
-- the database to preserve editor work, but their defaults and renderers are removed.

UPDATE site_settings
SET value = jsonb_set(
      value,
      '{tagline}',
      '"ENICE builds and runs software for payments, customer support, email, and digital assets."'::jsonb
    ),
    updated_at = now()
WHERE key = 'footer'
  AND value->>'tagline' = 'ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"AI, payments and digital products"'::jsonb),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'eyebrow' = 'Technology Group \xB7 Building for Africa';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"We build software businesses can use every day."'::jsonb),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'We build the technology behind Africa''s next generation of businesses.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"ENICE builds and runs tools for customer support, payments, email, and digital assets."'::jsonb),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'subheading' = 'ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Infrastructure and platform providers"'::jsonb),
    updated_at = now()
WHERE key = 'home.partners'
  AND fields->>'heading' IN ('Working with', 'Built on trusted infrastructure partners');

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"Our products"'::jsonb), updated_at = now()
WHERE key = 'home.portfolio' AND fields->>'eyebrow' = 'Built and operated by ENICE';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Products we build and run."'::jsonb), updated_at = now()
WHERE key = 'home.portfolio' AND fields->>'heading' = 'The products we build and run.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"Tools for payments, customer support, email, and digital assets."'::jsonb),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->>'subheading' = 'Each one began as a problem we hit ourselves, and each one is a platform we operate day to day rather than hand over.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"What we build"'::jsonb), updated_at = now()
WHERE key = 'home.products' AND fields->>'eyebrow' = 'What we''re building';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Three areas we work in."'::jsonb), updated_at = now()
WHERE key = 'home.products' AND fields->>'heading' = 'Three areas we build in.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"Payments, customer support, and software products built for businesses in Africa."'::jsonb),
    updated_at = now()
WHERE key = 'home.products'
  AND fields->>'subheading' = 'ENICE Group takes hard problems in financial services and business communication and turns them into products people can rely on.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE
                 WHEN item = '{
                   "icon":"BrainCircuit",
                   "kicker":"Artificial Intelligence",
                   "title":"Autonomous Enterprise AI",
                   "description":"Conversational AI that handles customer support, compliance monitoring, and daily operations for banks, fintechs, and telecoms.",
                   "bullets":"Autonomous Customer Support\\nPolicy-Bound AI Agents\\nWorkflow Automation"
                 }'::jsonb THEN '{
                   "icon":"BrainCircuit",
                   "kicker":"AI SUPPORT",
                   "title":"AI for customer support",
                   "description":"AI tools that answer common questions, route work, and hand conversations to people when needed.",
                   "bullets":"Customer Support\\nRules and Approval Steps\\nWorkflows and Handoffs"
                 }'::jsonb
                 WHEN item = '{
                   "icon":"Boxes",
                   "kicker":"Product Engineering",
                   "title":"Products built to operate",
                   "description":"We build, own, and operate full-stack products. Each platform starts from a real customer problem and goes through engineering, launch, and day-to-day operation.",
                   "bullets":"Product Ownership\\nPlatform Engineering\\nContinuous Operation"
                 }'::jsonb THEN '{
                   "icon":"Boxes",
                   "kicker":"SOFTWARE PRODUCTS",
                   "title":"Software we build and run",
                   "description":"We design, launch, and maintain our own products instead of handing them off after release.",
                   "bullets":"Product Design\\nPlatform Engineering\\nDaily Operation"
                 }'::jsonb
                 ELSE item
               END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.products'
  AND (
    fields->'items' @> '[{
      "icon":"BrainCircuit",
      "kicker":"Artificial Intelligence",
      "title":"Autonomous Enterprise AI",
      "description":"Conversational AI that handles customer support, compliance monitoring, and daily operations for banks, fintechs, and telecoms.",
      "bullets":"Autonomous Customer Support\\nPolicy-Bound AI Agents\\nWorkflow Automation"
    }]'::jsonb
    OR fields->'items' @> '[{
      "icon":"Boxes",
      "kicker":"Product Engineering",
      "title":"Products built to operate",
      "description":"We build, own, and operate full-stack products. Each platform starts from a real customer problem and goes through engineering, launch, and day-to-day operation.",
      "bullets":"Product Ownership\\nPlatform Engineering\\nContinuous Operation"
    }]'::jsonb
  );

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"Work with us"'::jsonb), updated_at = now()
WHERE key = 'home.careers' AND fields->>'eyebrow' = 'Join the builders';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Build useful products."'::jsonb), updated_at = now()
WHERE key = 'home.careers' AND fields->>'heading' = 'Build products that matter.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"We work with engineers and product builders who care about clear thinking, solid work, and reliable software."'::jsonb),
    updated_at = now()
WHERE key = 'home.careers'
  AND fields->>'subheading' = 'We work with people who care about product quality, solid engineering, and technology that holds up at real scale. If that sounds like you, we want to hear from you.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{ctaLabel}', '"Contact the team"'::jsonb), updated_at = now()
WHERE key = 'home.careers' AND fields->>'ctaLabel' = 'Meet the team';
`
    )
  },
  {
    id: 29,
    name: "remove_public_vercel_and_railway_partners",
    sql: (
      /* sql */
      `
-- Keep deployment providers private by removing them only from the public partner section.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb))
           WITH ORDINALITY AS t(item, ord)
      WHERE item->>'name' NOT IN ('Vercel', 'Railway')
    )),
    updated_at = now()
WHERE key = 'home.partners'
  AND (fields->'items' @> '[{"name":"Vercel"}]'::jsonb
       OR fields->'items' @> '[{"name":"Railway"}]'::jsonb);
`
    )
  },
  {
    id: 30,
    name: "retire_devapay_and_pride",
    sql: (
      /* sql */
      `
-- The portfolio is now PulsePay, PulseAssist and Faga. DevaPay and PRIDE are retired: their pages,
-- sections, homepage tiles, roadmap milestones and nav/footer links are removed, and both routes
-- redirect to /portfolio in vercel.json. Same structure as migration 22 (the ePulse removal), and
-- every statement is guarded on the old state still being present, so a re-run is a no-op.

DELETE FROM site_sections
WHERE key IN ('portfolio.devapay', 'portfolio.pride')
   OR key LIKE 'portfolio.devapay.%'
   OR key LIKE 'portfolio.pride.%';
DELETE FROM cms_pages WHERE path IN ('/portfolio/devapay', '/portfolio/pride');

-- Homepage product tiles.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('/portfolio/devapay' in fields::text) > 0
       OR position('/portfolio/pride' in fields::text) > 0);

-- Roadmap milestones about either product.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE position('product: PRIDE' in COALESCE(item->>'description', '')) = 0
        AND COALESCE(item->>'title', '') <> 'DevaPay Launch'
    )),
    updated_at = now()
WHERE key = 'home.roadmap'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('product: PRIDE' in fields::text) > 0
       OR fields->'items' @> '[{"title":"DevaPay Launch"}]'::jsonb);

-- The FAQ sentence that lists the portfolio.
UPDATE site_sections
SET fields = replace(fields::text,
      ', Faga provides transactional and marketing email infrastructure, DevaPay covers payment collection, and PRIDE extends the ecosystem into digital assets.',
      ', and Faga provides transactional and marketing email infrastructure.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND position('DevaPay covers payment collection' in fields::text) > 0;

-- Copy that described the old five-product portfolio. Each replacement only fires while the stored
-- value is still the untouched old default, so an administrator's own wording is left alone.
UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'eyebrow', '',
      'heading', 'Unified technology solutions for growing enterprises',
      'subheading', 'We build and manage scalable platforms designed to handle business transactions, customer relations, and digital messaging seamlessly.',
      'secondaryCtaLabel', 'Talk to our team',
      'secondaryCtaUrl', '/contact'),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'We build software businesses can use every day.'
  AND fields->>'subheading' = 'ENICE builds and runs tools for customer support, payments, email, and digital assets.';

UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'heading', 'Start with the product you need, or run all three together',
      'subheading', 'Every product is built on the same ENICE Engine, so payments, conversations and email share one secure foundation.'),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->>'heading' = 'Products we build and run.';

UPDATE site_settings
SET value = jsonb_set(value, '{tagline}',
      to_jsonb('ENICE builds and runs software for payments, customer support, and email.'::text)),
    updated_at = now()
WHERE key = 'footer'
  AND value->>'tagline' = 'ENICE builds and runs software for payments, customer support, email, and digital assets.';

-- Header: drop both products from every menu (top level and children).
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                    THEN jsonb_set(item, '{children}', (
                           SELECT COALESCE(jsonb_agg(child ORDER BY cord), '[]'::jsonb)
                           FROM jsonb_array_elements(item->'children') WITH ORDINALITY AS c(child, cord)
                           WHERE COALESCE(child->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')))
                    ELSE item END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND (position('/portfolio/devapay' in value::text) > 0
       OR position('/portfolio/pride' in value::text) > 0);

-- Footer: the same, one level down in each column's links.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                    THEN jsonb_set(col, '{links}', (
                           SELECT COALESCE(jsonb_agg(link ORDER BY lord), '[]'::jsonb)
                           FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS l(link, lord)
                           WHERE COALESCE(link->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')))
                    ELSE col END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND (position('/portfolio/devapay' in value::text) > 0
       OR position('/portfolio/pride' in value::text) > 0);
`
    )
  },
  {
    id: 31,
    name: "retire_pulseassist_and_faga_restore_pride",
    sql: (
      /* sql */
      `
-- The portfolio is now PulsePay and PRIDE. PulseAssist, Faga and the beta page are retired: their
-- sections, page records, nav and footer links and homepage tiles are removed, and their routes
-- redirect to /portfolio in vercel.json. PRIDE returns to the site, so its page and sections are
-- re-seeded where a previous migration deleted them.
--
-- Every statement is guarded on the old state still being present, so a re-run is a no-op and an
-- administrator's own later edit is left alone.

-- Retired product pages, their sections and their managed page records.
DELETE FROM site_sections
WHERE key IN ('portfolio.pulseassist', 'portfolio.faga')
   OR key LIKE 'portfolio.pulseassist.%'
   OR key LIKE 'portfolio.faga.%';
DELETE FROM cms_pages
WHERE path IN ('/portfolio/pulseassist', '/portfolio/faga', '/about-pulseassist-beta');

-- PRIDE: the page record and the three sections its page reads.
INSERT INTO cms_pages (id, path, title, summary, status, sections, seo, system_route, published_at)
SELECT md5(random()::text || clock_timestamp()::text)::uuid, '/portfolio/pride',
       'PRIDE', 'Digital asset trading and custody.',
       'published', '[]'::jsonb, '{}'::jsonb, true, now()
ON CONFLICT (path) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, sort_order, fields, updated_at)
VALUES
  ('portfolio.pride', 'PRIDE page', 'Portfolio', 'hero', 230,
   '{"eyebrow":"Digital Assets","heading":"PRIDE","subheading":"PRIDE is ENICE Group''s digital asset platform, designed to make cryptocurrency and digital finance simple, secure, and accessible, inside the same account as PulsePay."}'::jsonb,
   now()),
  ('portfolio.pride.facts', 'PRIDE launch facts', 'Portfolio', 'statistics', 231,
   '{"heading":"At launch","items":[{"value":"2027","label":"Public launch"},{"value":"Same ledger","label":"As PulsePay"},{"value":"Self-custody option","label":"Keys stay with the holder"}]}'::jsonb,
   now()),
  ('portfolio.pride.highlights', 'PRIDE highlights', 'Portfolio', 'featureGrid', 232,
   '{"eyebrow":"Platform Capabilities","heading":"What PRIDE does.","subheading":"The scope the platform is being built to, not a claim that any of it is live today.","items":[{"icon":"BarChart3","title":"Trading","description":"Buy and sell digital assets from the balance already held on PulsePay, with pricing shown before an order is placed."},{"icon":"Lock","title":"Custody","description":"Assets held with the same isolation and audit trail as money on the payment platform, with a self-custody option for holders who want it."},{"icon":"Globe","title":"Cross-ecosystem transfers","description":"Move value between the payment and asset sides of the ecosystem without leaving ENICE or repeating identity checks."},{"icon":"ShieldCheck","title":"Regulatory-ready","description":"KYC, AML and transaction monitoring run on the same controls as PulsePay, from the first transaction."}]}'::jsonb,
   now())
ON CONFLICT (key) DO NOTHING;

-- Homepage product tiles: drop the retired products, keep PulsePay, add PRIDE.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'url', '') NOT IN (
        '/portfolio/pulseassist', '/portfolio/faga', '/portfolio/payment-collection',
        '/portfolio/epulse', '/portfolio/pulsex', '/portfolio/devapay')
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('/portfolio/pulseassist' in fields::text) > 0
       OR position('/portfolio/faga' in fields::text) > 0
       OR position('/portfolio/payment-collection' in fields::text) > 0
       OR position('/portfolio/epulse' in fields::text) > 0
       OR position('/portfolio/pulsex' in fields::text) > 0);

UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (fields->'items') || '[
      {"icon":"Bitcoin","kicker":"DIGITAL ASSETS","title":"PRIDE","description":"ENICE Group''s digital asset platform for cryptocurrency trading, secure custody and cross-ecosystem digital finance, built on the same ledger as PulsePay.","bullets":"Launch: 2027\\nCategory: Digital assets","url":"/portfolio/pride"}
    ]'::jsonb),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND jsonb_typeof(fields->'items') = 'array'
  AND position('/portfolio/pride' in fields::text) = 0;

-- Roadmap milestones about the retired products, plus the PRIDE milestones that replace them.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE position('product: PulseAssist' in COALESCE(item->>'description', '')) = 0
        AND position('product: Faga' in COALESCE(item->>'description', '')) = 0
        AND position('product: PulseX' in COALESCE(item->>'description', '')) = 0
        AND position('product: ePulse' in COALESCE(item->>'description', '')) = 0
        AND position('product: DevaPay' in COALESCE(item->>'description', '')) = 0
    )),
    updated_at = now()
WHERE key = 'home.roadmap'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('product: PulseAssist' in fields::text) > 0
       OR position('product: Faga' in fields::text) > 0
       OR position('product: PulseX' in fields::text) > 0
       OR position('product: ePulse' in fields::text) > 0
       OR position('product: DevaPay' in fields::text) > 0);

-- PRIDE milestones, so the roadmap still describes the second product after the rows above.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (fields->'items') || '[
      {"title":"PRIDE Waitlist and Platform Preview","description":"when: Q4 2026\\nstatus: in-progress\\nproduct: PRIDE\\ntags: Digital Assets, Custody\\n\\nEarly access to the digital asset platform for users already holding funds on PulsePay, ahead of the public launch."},
      {"title":"PRIDE Public Launch","description":"when: 2027\\nstatus: planned\\nproduct: PRIDE\\ntags: Digital Assets, Trading\\n\\nTrading, custody and cross-ecosystem transfers open to PulsePay account holders."}
    ]'::jsonb),
    updated_at = now()
WHERE key = 'home.roadmap'
  AND jsonb_typeof(fields->'items') = 'array'
  AND position('product: PRIDE' in fields::text) = 0;

-- Header and footer: drop the retired products from every menu.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                    THEN jsonb_set(item, '{children}', (
                           SELECT COALESCE(jsonb_agg(child ORDER BY cord), '[]'::jsonb)
                           FROM jsonb_array_elements(item->'children') WITH ORDINALITY AS c(child, cord)
                           WHERE COALESCE(child->>'url', '') NOT IN ('/portfolio/pulseassist', '/portfolio/faga')))
                    ELSE item END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND (position('/portfolio/pulseassist' in value::text) > 0
       OR position('/portfolio/faga' in value::text) > 0);

UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                    THEN jsonb_set(col, '{links}', (
                           SELECT COALESCE(jsonb_agg(link ORDER BY lord), '[]'::jsonb)
                           FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS l(link, lord)
                           WHERE COALESCE(link->>'url', '') NOT IN ('/portfolio/pulseassist', '/portfolio/faga')))
                    ELSE col END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND (position('/portfolio/pulseassist' in value::text) > 0
       OR position('/portfolio/faga' in value::text) > 0);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                     AND col->'links' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(col, '{links}', (col->'links') ||
                           '[{"id":"f-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE col END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND NOT (value->'columns' @> '[{"links":[{"url":"/portfolio/pride"}]}]'::jsonb);

-- Partners strip: the company's own products are not partners.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'name', '') <> 'PulseAssist'
    )),
    updated_at = now()
WHERE key = 'home.partners'
  AND jsonb_typeof(fields->'items') = 'array'
  AND position('PulseAssist' in fields::text) > 0;

-- The FAQ answers that listed the old portfolio.
UPDATE site_sections
SET fields = replace(replace(fields::text,
      'ENICE Group builds and operates technology products for financial services, commerce, and business communication. PulsePay is our digital financial platform, PulseAssist is our AI customer-operations platform, and Faga provides email delivery infrastructure.',
      'ENICE Group builds and operates technology products for financial services and digital assets. PulsePay is our digital payments platform and PRIDE is our digital asset platform, both running on the same shared infrastructure.'),
      'Our products focus on financial services, telecommunications, and business operations. PulsePay covers digital finance, PulseAssist provides AI customer operations, and Faga provides transactional and marketing email infrastructure.',
      'Our products focus on payments and digital finance. PulsePay covers cards, wallets and transfers for businesses and individuals, and PRIDE covers trading and custody of digital assets in the same account.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND (position('PulseAssist' in fields::text) > 0 OR position('Faga' in fields::text) > 0);
`
    )
  },
  {
    id: 32,
    name: "homepage_hero_platform_positioning",
    sql: (
      /* sql */
      `
-- The hero now says what the platform is rather than what it hopes to be. Guarded on the old
-- default still being in place, so an administrator's own wording is left alone.
UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'heading', 'One ledger. Two products. One API.',
      'subheading', 'ENICE builds payment and digital asset infrastructure: PulsePay for cards, wallets and transfers, PRIDE for trading and custody, both on the same core.'),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'Unified technology solutions for growing enterprises';
`
    )
  },
  {
    id: 33,
    name: "homepage_hero_infrastructure_positioning",
    sql: (
      /* sql */
      `
-- Replace the console-style hero wording with the approved positioning. Guarded on the previous
-- default, so anything an administrator has written themselves survives.
UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'eyebrow', 'Financial technology & digital infrastructure',
      'heading', 'Building the infrastructure behind modern finance.',
      'subheading', 'ENICE develops financial technology and digital asset infrastructure through PulsePay and PRIDE, creating solutions that simplify payments and expand access to digital financial services.',
      'primaryCtaLabel', 'Discover our solutions',
      'secondaryCtaLabel', 'Contact ENICE'),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'One ledger. Two products. One API.';
`
    )
  },
  {
    id: 34,
    name: "drop_partners_strip",
    sql: (
      /* sql */
      `
-- The infrastructure logo strip is no longer part of the homepage. Its section is removed so the
-- admin panel does not offer a band the site does not render.
DELETE FROM site_sections WHERE key = 'home.partners';
`
    )
  },
  {
    id: 35,
    name: "footer_tagline_two_products",
    sql: (
      /* sql */
      `
-- The footer described products that are no longer part of the company. Replace it only where the
-- old default is still in place, so an edited tagline is left alone.
UPDATE site_sections
SET fields = jsonb_set(fields, '{tagline}', to_jsonb('ENICE builds and runs payment and digital asset infrastructure for businesses across Africa.'::text)),
    updated_at = now()
WHERE key = 'site.footer'
  AND fields->>'tagline' = 'ENICE builds and runs software for payments, customer support, and email.';
`
    )
  },
  {
    id: 36,
    name: "pulsepay_waitlist",
    sql: (
      /* sql */
      `
-- PulsePay waitlist registrations. Stored in the CMS database rather than the email provider's
-- audience on purpose: the list has to survive a provider change, and the team needs to see who
-- registered even when no provider is configured.
CREATE TABLE IF NOT EXISTS pulsepay_waitlist (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  -- Normalised to +<digits> by the application; '' when none was given.
  phone text NOT NULL DEFAULT '',
  interests text[] NOT NULL DEFAULT '{}',
  segment text,
  status text NOT NULL DEFAULT 'new',

  -- Consent is its own fact, not a side effect of registering. consent_at records when it was
  -- given; unsubscribed_at records when it was withdrawn. A person with unsubscribed_at set stays
  -- on file (so they are not re-added) but is never notified.
  consent boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  unsubscribed_at timestamptz,

  source text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  last_contacted_at timestamptz,
  notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT pulsepay_waitlist_status_check
    CHECK (status IN ('new','contacted','qualified','invited','onboarded','not_interested')),
  CONSTRAINT pulsepay_waitlist_segment_check
    CHECK (segment IS NULL OR segment IN ('individual','business','developer')),
  CONSTRAINT pulsepay_waitlist_consent_check
    CHECK (NOT consent OR consent_at IS NOT NULL)
);

-- One registration per person, whatever capitalisation they typed.
CREATE UNIQUE INDEX IF NOT EXISTS pulsepay_waitlist_email_key
  ON pulsepay_waitlist (lower(email));

-- The same phone number cannot register twice either. Partial, because phone is optional and
-- many rows legitimately have none.
CREATE UNIQUE INDEX IF NOT EXISTS pulsepay_waitlist_phone_key
  ON pulsepay_waitlist (phone) WHERE phone <> '';

CREATE INDEX IF NOT EXISTS pulsepay_waitlist_created_idx
  ON pulsepay_waitlist (created_at DESC);
CREATE INDEX IF NOT EXISTS pulsepay_waitlist_status_idx
  ON pulsepay_waitlist (status);
CREATE INDEX IF NOT EXISTS pulsepay_waitlist_interests_idx
  ON pulsepay_waitlist USING gin (interests);
`
    )
  },
  {
    id: 37,
    name: "approved_pulsepay_website_copy",
    sql: (
      /* sql */
      `
-- Apply the approved PulsePay copy after all historical seed migrations have run.
-- Older migrations are intentionally retained unchanged; this final migration ensures a rebuilt
-- database ends with the same approved copy as an existing CMS database.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{subheading}',
      to_jsonb('A modern financial technology platform that makes everyday payments, money management and financial control easier.'::text)
    ),
    updated_at = now()
WHERE key = 'portfolio.pulsepay';

UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      '[
        {"icon":"Send","title":"Instant Transfer and Payments","description":"Send and receive money instantly across Nigerian bank accounts or between PulsePay wallets with zero friction."},
        {"icon":"Receipt","title":"Bills, Airtime & Utilities","description":"Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules."},
        {"icon":"CreditCard","title":"Virtual Dollar Cards","description":"Issue virtual USD cards in seconds for seamless international subscriptions, global checkouts, and secure online payments."},
        {"icon":"PieChart","title":"Money Manager","description":"Track spending, categorize expenses, and monitor your cashflow in real time to stay in complete control of your personal finances."},
        {"icon":"Vault","title":"Smart Vault","description":"Automate your savings and lock away funds toward specific financial goals while managing your money effortlessly."},
        {"icon":"Sparkles","title":"Financial AI Assistant","description":"Get personalized financial insights and execute transfers, savings, or bill payments using natural voice and text commands."},
        {"icon":"ShieldCheck","title":"Financial Security and Protection","description":"Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer."}
      ]'::jsonb
    ),
    updated_at = now()
WHERE key = 'portfolio.pulsepay.features';

UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      (
        SELECT jsonb_agg(
          CASE WHEN item->>'url' = '/portfolio/pulsepay'
            THEN jsonb_set(
              item,
              '{description}',
              to_jsonb('A virtual payment platform for modern commerce: instant Naira and USD card issuance, digital wallets and fast peer-to-peer transfers built for businesses and individuals.'::text)
            )
            ELSE item
          END
          ORDER BY ord
        )
        FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb)) WITH ORDINALITY AS t(item, ord)
      )
    ),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb;

UPDATE site_sections
SET fields = replace(
      replace(
        replace(
          fields::text,
          'Programmable wallets, instant virtual card issuance, and embedded compliance controls, rolled out to a wider pilot group across West Africa.',
          'Digital wallets, instant virtual card issuance, and compliance controls, rolled out to a wider pilot group across West Africa.'
        ),
        'Multi-currency wallet rails, programmable spend controls, and embedded treasury operations opening to all businesses.',
        'Multi-currency wallet rails and treasury operations opening to all businesses.'
      ),
      'Multi-currency wallet rails, programmable spend controls, and embedded treasury operations for the payment platform.',
      'Multi-currency wallet rails and treasury operations opening to all businesses.'
    )::jsonb,
    updated_at = now()
WHERE key = 'home.roadmap'
  AND (fields::text LIKE '%Programmable wallets%'
    OR fields::text LIKE '%programmable spend controls%');

UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{heading}',
      to_jsonb('We build technology products. [[Then we operate them.]]'::text)
    ),
    updated_at = now()
WHERE key = 'about.hero'
  AND replace(replace(fields->>'heading', '[[', ''), ']]', '')
      LIKE 'We build technology products. Then we operate them. Then we operate them.%';
`
    )
  }
];
var MIGRATIONS_TABLE_SQL = (
  /* sql */
  `
CREATE TABLE IF NOT EXISTS cms_migrations (
  id         integer PRIMARY KEY,
  name       text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);
`
);
var MIGRATION_LOCK_KEY = "8324119407551002";

// api-src/lib/db.ts
var DatabaseNotConfiguredError = class extends Error {
  constructor() {
    super(
      "The Website Manager database is not configured. Set DATABASE_URL to a Postgres connection string (a pooled endpoint is recommended). If the database was attached through a Vercel integration under a prefix, the prefixed name is also accepted \u2014 the value simply has to begin with postgres:// or postgresql://."
    );
    this.name = "DatabaseNotConfiguredError";
  }
};
function isUniqueViolation(error) {
  return Boolean(error) && error.code === "23505";
}
function isInvalidInputSyntax(error) {
  return Boolean(error) && error.code === "22P02";
}
function violatedConstraint(error) {
  return error.constraint_name ?? "";
}
var client = null;
var POSTGRES_URL = /^postgres(ql)?:\/\/[^\s]/i;
function isPostgresUrl(value) {
  return POSTGRES_URL.test(value);
}
var URL_VARIABLES = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING"
];
function resolveDatabaseUrl(env = process.env) {
  const match = findEnv(URL_VARIABLES, isPostgresUrl, env);
  return match === null ? null : { url: match.value, variable: match.name };
}
function isDatabaseConfigured() {
  return resolveDatabaseUrl() !== null;
}
function sslOptions(url) {
  if (/[?&]sslmode=/i.test(url)) return {};
  try {
    const { hostname } = new URL(url);
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
      return { ssl: false };
    }
  } catch {
  }
  return { ssl: "require" };
}
function db() {
  if (client) return client;
  const resolved = resolveDatabaseUrl();
  if (resolved === null) throw new DatabaseNotConfiguredError();
  const { url, variable } = resolved;
  console.log(`[db] connecting using ${variable}`);
  client = src_default(url, {
    max: 1,
    idle_timeout: 20,
    connect_timeout: 15,
    // Named prepared statements are incompatible with transaction-mode poolers.
    prepare: false,
    // Spread, never assigned: see sslOptions on why `ssl: undefined` would disable TLS.
    ...sslOptions(url),
    // Postgres emits notices for every `IF NOT EXISTS` no-op during migration; they are
    // expected and would otherwise fill the function logs on each cold start.
    onnotice: () => {
    },
    transform: { undefined: null }
  });
  return client;
}
function newId() {
  return randomUUID();
}
var migrationPromise = null;
async function ensureMigrated() {
  if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
  if (migrationPromise) return migrationPromise;
  migrationPromise = runMigrations().catch((error) => {
    migrationPromise = null;
    throw error;
  });
  return migrationPromise;
}
async function runMigrations() {
  const sql = db();
  await sql.unsafe(MIGRATIONS_TABLE_SQL).simple();
  const applied = await sql`SELECT id FROM cms_migrations`;
  const appliedIds = new Set(applied.map((row) => row.id));
  const pending = MIGRATIONS.filter((migration) => !appliedIds.has(migration.id));
  if (pending.length === 0) return;
  await sql`SELECT pg_advisory_lock(${MIGRATION_LOCK_KEY}::bigint)`;
  try {
    const nowApplied = await sql`SELECT id FROM cms_migrations`;
    const nowAppliedIds = new Set(nowApplied.map((row) => row.id));
    for (const migration of MIGRATIONS) {
      if (nowAppliedIds.has(migration.id)) continue;
      await sql.unsafe(migration.sql).simple();
      await sql`
        INSERT INTO cms_migrations (id, name)
        VALUES (${migration.id}, ${migration.name})
        ON CONFLICT (id) DO NOTHING
      `;
      console.log(`[cms] applied migration ${migration.id}: ${migration.name}`);
    }
  } finally {
    await sql`SELECT pg_advisory_unlock(${MIGRATION_LOCK_KEY}::bigint)`;
  }
}
async function consumeRateLimit(key, max, windowMs) {
  const sql = db();
  const rows = await sql`
    INSERT INTO cms_rate_limits (key, count, reset_at)
    VALUES (${key}, 1, now() + ${`${windowMs} milliseconds`}::interval)
    ON CONFLICT (key) DO UPDATE SET
      count = CASE
        WHEN cms_rate_limits.reset_at < now() THEN 1
        ELSE cms_rate_limits.count + 1
      END,
      reset_at = CASE
        WHEN cms_rate_limits.reset_at < now()
          THEN now() + ${`${windowMs} milliseconds`}::interval
        ELSE cms_rate_limits.reset_at
      END
    RETURNING count, reset_at
  `;
  const row = rows[0];
  const count = row?.count ?? 1;
  return {
    limited: count > max,
    remaining: Math.max(0, max - count),
    resetAt: row?.reset_at ?? new Date(Date.now() + windowMs)
  };
}
async function clearRateLimit(key) {
  await db()`DELETE FROM cms_rate_limits WHERE key = ${key}`;
}
async function pruneExpired() {
  const sql = db();
  try {
    await sql`DELETE FROM admin_sessions WHERE expires_at < now() - interval '7 days'`;
    await sql`DELETE FROM cms_rate_limits WHERE reset_at < now() - interval '1 day'`;
  } catch (error) {
    console.warn("[cms] pruning expired rows failed:", error);
  }
}
function json(value) {
  return db().json(value ?? null);
}
function isoOrNull(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}
function iso(value) {
  return isoOrNull(value) ?? (/* @__PURE__ */ new Date()).toISOString();
}
function parseDate(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// api-src/lib/auth.ts
init_http();

// api-src/lib/crypto.ts
import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  createHash,
  hkdfSync,
  randomBytes,
  randomInt,
  scrypt as scryptCallback,
  timingSafeEqual
} from "node:crypto";
import { promisify } from "node:util";

// src/lib/cms/password-policy.ts
var PASSWORD_MIN_LENGTH = 12;
var PASSWORD_MAX_LENGTH = 200;
var PASSWORD_MIN_UNIQUE_CHARS = 5;
var WEAK_PASSWORDS = /* @__PURE__ */ new Set([
  "password",
  "password1",
  "password123",
  "passw0rd123",
  "administrator",
  "letmein12345",
  "qwertyuiop12",
  "123456789012",
  "enicegroup123",
  "enicehq12345",
  "welcome12345",
  "changeme1234",
  "adminadmin12",
  "websitemanager"
]);
function checkPassword(password) {
  if (typeof password !== "string") {
    return { ok: false, error: "A password is required." };
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      error: `Use at least ${PASSWORD_MIN_LENGTH} characters. Length matters more than symbols.`
    };
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return { ok: false, error: `Keep the password under ${PASSWORD_MAX_LENGTH} characters.` };
  }
  if (WEAK_PASSWORDS.has(password.toLowerCase())) {
    return { ok: false, error: "That password is too common. Choose something unique." };
  }
  if (new Set(password).size < PASSWORD_MIN_UNIQUE_CHARS) {
    return { ok: false, error: "Use a greater variety of characters." };
  }
  return { ok: true };
}

// api-src/lib/crypto.ts
var scrypt = promisify(scryptCallback);
var SecretNotConfiguredError = class extends Error {
  constructor() {
    super(
      "CMS_SECRET is not configured. Generate one with `openssl rand -base64 48` and set it as an environment variable. It encrypts two-factor secrets and signs CSRF tokens."
    );
    this.name = "SecretNotConfiguredError";
  }
};
var MIN_SECRET_LENGTH = 32;
function isSecretConfigured() {
  const secret = process.env.CMS_SECRET;
  return typeof secret === "string" && secret.length >= MIN_SECRET_LENGTH;
}
function appSecret() {
  const secret = process.env.CMS_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) throw new SecretNotConfiguredError();
  return secret;
}
function derivedKey(purpose, length = 32) {
  return Buffer.from(hkdfSync("sha256", appSecret(), "enice-cms-v1", purpose, length));
}
function safeEqual(a, b2) {
  const digestA = createHash("sha256").update(a, "utf8").digest();
  const digestB = createHash("sha256").update(b2, "utf8").digest();
  return timingSafeEqual(digestA, digestB);
}
function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}
function sha2562(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}
var SCRYPT_N = 32768;
var SCRYPT_R = 8;
var SCRYPT_P = 1;
var SCRYPT_KEYLEN = 64;
var SCRYPT_MAXMEM = 96 * 1024 * 1024;
async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password.normalize("NFKC"), salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM
  });
  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString("base64"),
    derived.toString("base64")
  ].join("$");
}
async function verifyPassword(password, stored) {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p)) return false;
  let salt;
  let expected;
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
      maxmem: SCRYPT_MAXMEM
    });
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
var ENCRYPTION_PREFIX = "v1";
function encryptSecret(plaintext) {
  const key = derivedKey("totp-encryption");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    ENCRYPTION_PREFIX,
    iv.toString("base64"),
    tag.toString("base64"),
    ciphertext.toString("base64")
  ].join(".");
}
function decryptSecret(payload) {
  if (!payload) return null;
  const parts = payload.split(".");
  if (parts.length !== 4 || parts[0] !== ENCRYPTION_PREFIX) return null;
  try {
    const key = derivedKey("totp-encryption");
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(parts[1], "base64"));
    decipher.setAuthTag(Buffer.from(parts[2], "base64"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(parts[3], "base64")),
      decipher.final()
    ]);
    return plaintext.toString("utf8");
  } catch {
    return null;
  }
}
var BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32Encode(buffer2) {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buffer2) {
    value = value << 8 | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[value >>> bits - 5 & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[value << 5 - bits & 31];
  return output;
}
function base32Decode(input) {
  const normalized = input.toUpperCase().replace(/=+$/g, "").replace(/\s+/g, "");
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) continue;
    value = value << 5 | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push(value >>> bits - 8 & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}
var TOTP_STEP_SECONDS = 30;
var TOTP_DIGITS = 6;
var TOTP_WINDOW = 1;
function generateTotpSecret() {
  return base32Encode(randomBytes(20));
}
function totpAt(secret, counter) {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", secret).update(message).digest();
  const offset = digest[digest.length - 1] & 15;
  const binary = (digest[offset] & 127) << 24 | (digest[offset + 1] & 255) << 16 | (digest[offset + 2] & 255) << 8 | digest[offset + 3] & 255;
  return (binary % 10 ** TOTP_DIGITS).toString().padStart(TOTP_DIGITS, "0");
}
function verifyTotp(base32Secret, code, atMs = Date.now()) {
  if (typeof code !== "string") return false;
  const cleaned = code.replace(/[\s-]/g, "");
  if (!new RegExp(`^\\d{${TOTP_DIGITS}}$`).test(cleaned)) return false;
  const secret = base32Decode(base32Secret);
  if (secret.length === 0) return false;
  const counter = Math.floor(atMs / 1e3 / TOTP_STEP_SECONDS);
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
function totpUri(email, base32Secret, issuer = "ENICE Website Manager") {
  const label = encodeURIComponent(`${issuer}:${email}`);
  const params = new URLSearchParams({
    secret: base32Secret,
    issuer,
    algorithm: "SHA1",
    digits: String(TOTP_DIGITS),
    period: String(TOTP_STEP_SECONDS)
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}
var RECOVERY_ALPHABET = "ABCDEFGHJKMNPQRSTVWXYZ23456789";
var RECOVERY_CODE_COUNT = 10;
var RECOVERY_CODE_CHARS = 16;
function generateRecoveryCodes() {
  const codes = [];
  for (let index = 0; index < RECOVERY_CODE_COUNT; index++) {
    let raw = "";
    for (let position = 0; position < RECOVERY_CODE_CHARS; position++) {
      raw += RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)];
    }
    codes.push(raw.replace(/(.{4})(?=.)/g, "$1-"));
  }
  return { codes, hashes: codes.map((code) => sha2562(normalizeRecoveryCode(code))) };
}
function normalizeRecoveryCode(code) {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
function consumeRecoveryCode(stored, submitted) {
  const digest = sha2562(normalizeRecoveryCode(submitted));
  let matched = false;
  const updated = stored.map((entry) => {
    if (entry.usedAt === null && safeEqual(entry.hash, digest) && !matched) {
      matched = true;
      return { hash: entry.hash, usedAt: (/* @__PURE__ */ new Date()).toISOString() };
    }
    return entry;
  });
  return { matched, updated };
}
function issueCsrfToken(sessionId) {
  const nonce = randomToken(16);
  const signature = createHmac("sha256", derivedKey("csrf-signing")).update(`${sessionId}.${nonce}`).digest("base64url");
  return `${nonce}.${signature}`;
}
function verifyCsrfToken(sessionId, token) {
  if (typeof token !== "string") return false;
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return false;
  const nonce = token.slice(0, separator);
  const provided = token.slice(separator + 1);
  const expected = createHmac("sha256", derivedKey("csrf-signing")).update(`${sessionId}.${nonce}`).digest("base64url");
  return safeEqual(provided, expected);
}

// api-src/lib/auth.ts
var SESSION_COOKIE = "enice_admin_session";
var CSRF_COOKIE = "enice_admin_csrf";
var CSRF_HEADER = "x-enice-csrf";
var SESSION_IDLE_MS = 12 * 60 * 60 * 1e3;
var SESSION_ABSOLUTE_MS = 7 * 24 * 60 * 60 * 1e3;
var MAX_FAILED_ATTEMPTS = 8;
var ACCOUNT_LOCK_MS = 15 * 60 * 1e3;
var IP_ATTEMPT_MAX = 20;
var IP_ATTEMPT_WINDOW_MS = 15 * 60 * 1e3;
var MFA_ATTEMPT_MAX = 10;
var MFA_ATTEMPT_WINDOW_MS = 15 * 60 * 1e3;
function parseCookies(req) {
  const raw = header(req, "cookie");
  if (!raw) return {};
  const cookies = {};
  for (const part of raw.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    const name = part.slice(0, separator).trim();
    if (!name) continue;
    try {
      cookies[name] = decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      cookies[name] = part.slice(separator + 1).trim();
    }
  }
  return cookies;
}
function secureCookiesRequired() {
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") return true;
  return process.env.NODE_ENV === "production";
}
function serializeCookie(name, value, options) {
  const parts = [`${name}=${encodeURIComponent(value)}`, "Path=/", "SameSite=Strict"];
  if (options.httpOnly !== false) parts.push("HttpOnly");
  if (secureCookiesRequired()) parts.push("Secure");
  if (options.maxAgeSeconds === 0) {
    parts.push("Max-Age=0", "Expires=Thu, 01 Jan 1970 00:00:00 GMT");
  } else if (options.maxAgeSeconds !== void 0) {
    parts.push(`Max-Age=${options.maxAgeSeconds}`);
  }
  return parts.join("; ");
}
function setAuthCookies(res, sessionToken, csrfToken, maxAgeSeconds = Math.floor(SESSION_IDLE_MS / 1e3)) {
  res.setHeader("Set-Cookie", [
    serializeCookie(SESSION_COOKIE, sessionToken, { maxAgeSeconds, httpOnly: true }),
    serializeCookie(CSRF_COOKIE, csrfToken, { maxAgeSeconds, httpOnly: false })
  ]);
}
function clearAuthCookies(res) {
  res.setHeader("Set-Cookie", [
    serializeCookie(SESSION_COOKIE, "", { maxAgeSeconds: 0, httpOnly: true }),
    serializeCookie(CSRF_COOKIE, "", { maxAgeSeconds: 0, httpOnly: false })
  ]);
}
function toRole(value) {
  return ADMIN_ROLES.includes(value) ? value : "editor";
}
function toIdentity(row, sessionId, mfaSatisfied) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    title: row.title,
    avatarUrl: row.avatar_url,
    role: toRole(row.role),
    totpEnabled: row.totp_enabled,
    mustChangePassword: row.must_change_password,
    lastLoginAt: isoOrNull(row.last_login_at),
    sessionId,
    mfaSatisfied
  };
}
var USER_COLUMNS = `
  id, email, name, title, avatar_url, role, status, password_hash,
  totp_secret, totp_enabled, recovery_codes, must_change_password,
  failed_attempts, locked_until, last_login_at
`;
async function ensureBootstrapOwner() {
  const email = process.env.CMS_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.CMS_OWNER_PASSWORD;
  if (!email || !password) return;
  const sql = db();
  const existing = await sql`SELECT count(*)::text AS count FROM admin_users`;
  if (Number(existing[0]?.count ?? "0") > 0) return;
  const passwordHash = await hashPassword(password);
  await sql`
    INSERT INTO admin_users (
      id, email, name, title, role, status, password_hash, password_updated_at
    )
    SELECT ${newId()}, ${email}, ${process.env.CMS_OWNER_NAME?.trim() || "ENICE Owner"},
           ${"Owner"}, ${"owner"}, ${"active"}, ${passwordHash}, now()
    WHERE NOT EXISTS (SELECT 1 FROM admin_users)
  `;
  console.log(`[cms] bootstrapped owner account for ${email}`);
}
async function authenticateWithPassword(req, email, password) {
  const ip = clientIp(req);
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const ipLimit = await consumeRateLimit(`login:ip:${ip}`, IP_ATTEMPT_MAX, IP_ATTEMPT_WINDOW_MS);
  if (ipLimit.limited) {
    return {
      ok: false,
      failure: {
        kind: "rate_limited",
        retryAfterSeconds: Math.max(1, Math.ceil((ipLimit.resetAt.getTime() - Date.now()) / 1e3))
      }
    };
  }
  if (!normalizedEmail || typeof password !== "string" || !password) {
    return { ok: false, failure: { kind: "invalid_credentials" } };
  }
  const sql = db();
  const rows = await sql`
    SELECT ${sql.unsafe(USER_COLUMNS)} FROM admin_users WHERE email = ${normalizedEmail}
  `;
  const user = rows[0];
  if (!user) {
    await verifyPassword(password, await dummyHash());
    return { ok: false, failure: { kind: "invalid_credentials" } };
  }
  if (user.locked_until && user.locked_until.getTime() > Date.now()) {
    return {
      ok: false,
      failure: {
        kind: "account_locked",
        retryAfterSeconds: Math.ceil((user.locked_until.getTime() - Date.now()) / 1e3)
      }
    };
  }
  if (user.status === "suspended") return { ok: false, failure: { kind: "suspended" } };
  if (!user.password_hash) return { ok: false, failure: { kind: "invite_pending" } };
  const passwordOk = await verifyPassword(password, user.password_hash);
  if (!passwordOk) {
    await recordFailedAttempt(sql, user);
    return { ok: false, failure: { kind: "invalid_credentials" } };
  }
  await sql`
    UPDATE admin_users
    SET failed_attempts = 0, locked_until = NULL, last_login_at = now(), last_login_ip = ${ip},
        updated_at = now()
    WHERE id = ${user.id}
  `;
  await clearRateLimit(`login:ip:${ip}`);
  const mfaRequired = user.totp_enabled;
  const { token, csrf } = await createSession(user.id, req, !mfaRequired);
  if (mfaRequired) {
    return { ok: false, failure: { kind: "mfa_required", sessionToken: token, csrfToken: csrf } };
  }
  const identity = toIdentity(user, "", true);
  return { ok: true, identity, sessionToken: token, csrfToken: csrf };
}
var cachedDummyHash = null;
async function dummyHash() {
  if (!cachedDummyHash) cachedDummyHash = await hashPassword(randomToken(16));
  return cachedDummyHash;
}
async function recordFailedAttempt(sql, user) {
  const attempts = user.failed_attempts + 1;
  const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
  await sql`
    UPDATE admin_users
    SET failed_attempts = ${attempts},
        locked_until = ${shouldLock ? new Date(Date.now() + ACCOUNT_LOCK_MS) : null},
        updated_at = now()
    WHERE id = ${user.id}
  `;
}
async function completeMfa(req, sessionToken, code) {
  const sql = db();
  const ip = clientIp(req);
  const limit = await consumeRateLimit(`mfa:ip:${ip}`, MFA_ATTEMPT_MAX, MFA_ATTEMPT_WINDOW_MS);
  if (limit.limited) {
    return {
      ok: false,
      failure: {
        kind: "rate_limited",
        retryAfterSeconds: Math.max(1, Math.ceil((limit.resetAt.getTime() - Date.now()) / 1e3))
      }
    };
  }
  const sessions = await sql`
    SELECT id, user_id FROM admin_sessions
    WHERE token_hash = ${sha2562(sessionToken)}
      AND revoked_at IS NULL
      AND expires_at > now()
  `;
  const session = sessions[0];
  if (!session) return { ok: false, failure: { kind: "invalid_credentials" } };
  const rows = await sql`
    SELECT ${sql.unsafe(USER_COLUMNS)} FROM admin_users WHERE id = ${session.user_id}
  `;
  const user = rows[0];
  if (!user || user.status === "suspended") {
    return { ok: false, failure: { kind: "suspended" } };
  }
  const submitted = typeof code === "string" ? code.trim() : "";
  if (!submitted) return { ok: false, failure: { kind: "mfa_invalid" } };
  const secret = decryptSecret(user.totp_secret);
  let accepted = secret ? verifyTotp(secret, submitted) : false;
  if (!accepted && submitted.replace(/[^A-Za-z0-9]/g, "").length >= 12) {
    const stored = Array.isArray(user.recovery_codes) ? user.recovery_codes : [];
    const result = consumeRecoveryCode(stored, submitted);
    if (result.matched) {
      accepted = true;
      await sql`
        UPDATE admin_users
        SET recovery_codes = ${json(result.updated)}, updated_at = now()
        WHERE id = ${user.id}
      `;
    }
  }
  if (!accepted) {
    await recordFailedAttempt(sql, user);
    return { ok: false, failure: { kind: "mfa_invalid" } };
  }
  await sql`
    UPDATE admin_sessions
    SET mfa_satisfied = true, last_seen_at = now()
    WHERE id = ${session.id}
  `;
  await sql`
    UPDATE admin_users SET failed_attempts = 0, locked_until = NULL WHERE id = ${user.id}
  `;
  await clearRateLimit(`mfa:ip:${ip}`);
  const csrf = issueCsrfToken(session.id);
  return {
    ok: true,
    identity: toIdentity(user, session.id, true),
    sessionToken,
    csrfToken: csrf
  };
}
async function createSession(userId, req, mfaSatisfied) {
  const sql = db();
  const sessionId = newId();
  const token = randomToken(32);
  await sql`
    INSERT INTO admin_sessions (
      id, user_id, token_hash, ip_address, user_agent, mfa_satisfied, expires_at
    ) VALUES (
      ${sessionId}, ${userId}, ${sha2562(token)}, ${clientIp(req)},
      ${(header(req, "user-agent") ?? "").slice(0, 400)}, ${mfaSatisfied},
      ${new Date(Date.now() + SESSION_IDLE_MS)}
    )
  `;
  return { token, csrf: issueCsrfToken(sessionId), sessionId };
}
async function resolveSession(req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const sql = db();
  const rows = await sql`
    SELECT ${sql.unsafe(
    USER_COLUMNS.split(",").map((column) => `u.${column.trim()}`).join(", ")
  )},
           s.id AS session_id, s.mfa_satisfied
    FROM admin_sessions s
    JOIN admin_users u ON u.id = s.user_id
    WHERE s.token_hash = ${sha2562(token)}
      AND s.revoked_at IS NULL
      AND s.expires_at > now()
      AND s.created_at > now() - ${`${SESSION_ABSOLUTE_MS} milliseconds`}::interval
      AND u.status = 'active'
  `;
  const row = rows[0];
  if (!row) return null;
  await sql`
    UPDATE admin_sessions
    SET last_seen_at = now(), expires_at = now() + ${`${SESSION_IDLE_MS} milliseconds`}::interval
    WHERE id = ${row.session_id}
  `;
  return { identity: toIdentity(row, row.session_id, row.mfa_satisfied) };
}
async function revokeSession(sessionId) {
  await db()`UPDATE admin_sessions SET revoked_at = now() WHERE id = ${sessionId}`;
}
async function revokeAllSessions(userId, exceptSessionId) {
  const sql = db();
  const rows = await sql`
    UPDATE admin_sessions
    SET revoked_at = now()
    WHERE user_id = ${userId}
      AND revoked_at IS NULL
      ${exceptSessionId ? sql`AND id <> ${exceptSessionId}` : sql``}
    RETURNING id
  `;
  return rows.length;
}
async function listSessions(userId) {
  const rows = await db()`
    SELECT id, ip_address, user_agent, created_at, last_seen_at
    FROM admin_sessions
    WHERE user_id = ${userId} AND revoked_at IS NULL AND expires_at > now()
    ORDER BY last_seen_at DESC
    LIMIT 50
  `;
  return rows.map((row) => ({
    id: row.id,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    createdAt: isoOrNull(row.created_at),
    lastSeenAt: isoOrNull(row.last_seen_at)
  }));
}
var AuthError = class extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = "AuthError";
  }
  statusCode;
  code;
};
function requireFullSession(session) {
  if (!session) throw new AuthError(401, "Sign in to continue.", "unauthenticated");
  if (!session.identity.mfaSatisfied) {
    throw new AuthError(401, "Two-factor verification required.", "mfa_required");
  }
  return session.identity;
}
function requirePermission(identity, permission) {
  if (!can(identity.role, permission)) {
    throw new AuthError(
      403,
      `Your role (${ROLE_META[identity.role].label}) cannot perform this action.`,
      `missing_permission:${permission}`
    );
  }
}
function requireCsrf(req, identity) {
  const method = (req.method ?? "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;
  const token = header(req, CSRF_HEADER);
  if (!verifyCsrfToken(identity.sessionId, token)) {
    throw new AuthError(403, "Your session expired. Reload the page and try again.", "bad_csrf");
  }
}
function requireSameOrigin(req) {
  const method = (req.method ?? "GET").toUpperCase();
  if (method === "GET" || method === "HEAD") return;
  const origin = header(req, "origin");
  if (!origin) return;
  const host = header(req, "x-forwarded-host") ?? header(req, "host");
  if (!host) return;
  try {
    if (new URL(origin).host !== host) {
      throw new AuthError(403, "Cross-origin requests are not allowed.", "bad_origin");
    }
  } catch (error) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(403, "Malformed Origin header.", "bad_origin");
  }
}

// api-src/lib/audit.ts
init_http();
async function recordActivity(req, actor, action, target = {}) {
  try {
    await db()`
      INSERT INTO activity_log (
        id, actor_id, actor_email, actor_name, action,
        entity_type, entity_id, entity_label, outcome, ip_address, metadata
      ) VALUES (
        ${newId()}, ${actor?.id ?? null}, ${actor?.email ?? null}, ${actor?.name ?? null},
        ${action}, ${target.entityType ?? null}, ${target.entityId ?? null},
        ${target.entityLabel ?? null}, ${target.outcome ?? "success"},
        ${clientIp(req)}, ${json(target.metadata ?? {})}
      )
    `;
  } catch (error) {
    console.error(`[cms] failed to record activity "${action}":`, error);
  }
}
function toEntry(row) {
  return {
    id: row.id,
    actorEmail: row.actor_email,
    actorName: row.actor_name,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    entityLabel: row.entity_label,
    outcome: row.outcome === "failure" ? "failure" : "success",
    ipAddress: row.ip_address,
    metadata: row.metadata ?? {},
    createdAt: isoOrNull(row.created_at) ?? (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function listActivity(query = {}) {
  const sql = db();
  const limit = Math.min(Math.max(query.limit ?? 50, 1), 200);
  const offset = Math.max(query.offset ?? 0, 0);
  const search = query.search?.trim();
  const filters2 = [
    query.action ? sql`AND action = ${query.action}` : sql``,
    query.actorEmail ? sql`AND actor_email = ${query.actorEmail}` : sql``,
    query.entityId ? sql`AND entity_id = ${query.entityId}` : sql``,
    search ? sql`AND (
            actor_email ILIKE ${`%${search}%`}
            OR entity_label ILIKE ${`%${search}%`}
            OR action ILIKE ${`%${search}%`}
          )` : sql``
  ];
  const rows = await sql`
    SELECT id, actor_email, actor_name, action, entity_type, entity_id, entity_label,
           outcome, ip_address, metadata, created_at
    FROM activity_log
    WHERE true ${filters2[0]} ${filters2[1]} ${filters2[2]} ${filters2[3]}
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
  const counted = await sql`
    SELECT count(*)::text AS count
    FROM activity_log
    WHERE true ${filters2[0]} ${filters2[1]} ${filters2[2]} ${filters2[3]}
  `;
  return { entries: rows.map(toEntry), total: Number(counted[0]?.count ?? "0") };
}
async function recentActivity(limit = 8) {
  const { entries } = await listActivity({ limit });
  return entries;
}

// api-src/lib/router.ts
init_http();
var Router = class {
  routes = [];
  add(spec, handler2) {
    const [method, pattern] = spec.split(" ");
    this.routes.push({
      method: method.toUpperCase(),
      segments: pattern.split("/").filter(Boolean),
      handler: handler2
    });
    return this;
  }
  /**
   * Finds the handler for a method and path.
   *
   * Returns `null` for no path match at all, and `"method_mismatch"` when the path exists
   * under a different verb, which lets the caller answer 405 rather than 404, so a wrong verb
   * is immediately obvious instead of looking like a missing endpoint.
   */
  match(method, path) {
    const parts = path.split("/").filter(Boolean);
    let pathExists = false;
    for (const route of this.routes) {
      if (route.segments.length !== parts.length) continue;
      const params = {};
      let matched = true;
      for (let index = 0; index < route.segments.length; index++) {
        const segment = route.segments[index];
        if (segment.startsWith(":")) {
          params[segment.slice(1)] = decodeURIComponent(parts[index]);
        } else if (segment !== parts[index]) {
          matched = false;
          break;
        }
      }
      if (!matched) continue;
      pathExists = true;
      if (route.method === method.toUpperCase()) return { handler: route.handler, params };
    }
    return pathExists ? "method_mismatch" : null;
  }
};
var ROUTE_PARAM = "__route";
function resolveRequestPath(req, mountPrefix) {
  const rawUrl = req.url ?? "/";
  const parsed = new URL(rawUrl, "http://cms.internal");
  const fromQuery = parsed.searchParams.get(ROUTE_PARAM);
  if (fromQuery !== null) {
    const query = new URLSearchParams(parsed.searchParams);
    query.delete(ROUTE_PARAM);
    return { path: normalizePath(fromQuery), query };
  }
  let path = parsed.pathname;
  if (path.startsWith(mountPrefix)) path = path.slice(mountPrefix.length);
  return { path: normalizePath(path), query: parsed.searchParams };
}
function normalizePath(value) {
  const trimmed = value.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "/";
}
function buildContext(req, res, path, query, params, identity) {
  return {
    req,
    res,
    method: (req.method ?? "GET").toUpperCase(),
    path,
    params,
    query,
    body: parseJsonBody(req.body),
    identity
  };
}
var HttpError = class extends Error {
  constructor(statusCode, message, code = "error", details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = "HttpError";
  }
  statusCode;
  code;
  details;
};
function badRequest(message, details) {
  return new HttpError(400, message, "bad_request", details);
}
function notFound(what = "That item") {
  return new HttpError(404, `${what} could not be found.`, "not_found");
}
function conflict(message) {
  return new HttpError(409, message, "conflict");
}
function intParam(query, key, fallback, max) {
  const raw = Number(query.get(key));
  if (!Number.isFinite(raw)) return fallback;
  return Math.min(Math.max(Math.trunc(raw), 0), max);
}
function enumValue(value, allowed, label) {
  if (typeof value === "string" && allowed.includes(value))
    return value;
  throw badRequest(`${label} must be one of: ${allowed.join(", ")}.`);
}

// src/lib/cms/sanitize.ts
var ALLOWED_TAGS = {
  strong: "strong",
  b: "strong",
  em: "em",
  i: "em",
  code: "code",
  a: "a",
  br: "br",
  s: "s",
  strike: "s",
  del: "s",
  sup: "sup",
  sub: "sub"
};
var VOID_TAGS = /* @__PURE__ */ new Set(["br"]);
var DROP_CONTENT_TAGS = /* @__PURE__ */ new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "noscript",
  "svg",
  "math",
  "template",
  "link",
  "meta",
  "base",
  "form",
  "input",
  "button",
  "textarea",
  "select"
]);
var SAFE_PROTOCOLS = /* @__PURE__ */ new Set(["http:", "https:", "mailto:", "tel:"]);
var MAX_INLINE_LENGTH = 2e5;
var MAX_NESTING = 8;
function escapeHtml2(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function escapeTextRun(value) {
  return value.replace(/&(?!(?:[a-zA-Z][a-zA-Z0-9]{1,31}|#\d{1,7}|#[xX][0-9a-fA-F]{1,6});)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function sanitizeUrl(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 4096) return null;
  const cleaned = trimmed.replace(/[\u0000-\u001F\u007F]/g, "");
  if (!cleaned) return null;
  if (/^[/#?]/.test(cleaned)) {
    if (cleaned.startsWith("//")) {
      try {
        const url = new URL(`https:${cleaned}`);
        return SAFE_PROTOCOLS.has(url.protocol) ? url.toString() : null;
      } catch {
        return null;
      }
    }
    return cleaned;
  }
  if (!cleaned.includes(":")) return cleaned;
  try {
    const url = new URL(cleaned);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}
function extractHref(rawAttributes) {
  const match = /(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(rawAttributes);
  if (!match) return null;
  const raw = match[1] ?? match[2] ?? match[3] ?? "";
  return decodeEntities(raw);
}
function decodeEntities(value) {
  return value.replace(
    /&#x([0-9a-fA-F]{1,6});?/g,
    (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16))
  ).replace(/&#(\d{1,7});?/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10))).replace(/&quot;/gi, '"').replace(/&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&");
}
function sanitizeInlineHtml(input) {
  if (typeof input !== "string" || !input) return "";
  const source = input.length > MAX_INLINE_LENGTH ? input.slice(0, MAX_INLINE_LENGTH) : input;
  const out = [];
  const stack = [];
  const tokenPattern = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?\]\]>|<\/?([a-zA-Z][\w:-]*)([^>]*)>/g;
  let cursor = 0;
  let match;
  while ((match = tokenPattern.exec(source)) !== null) {
    if (match.index > cursor) {
      out.push(escapeTextRun(source.slice(cursor, match.index)));
    }
    cursor = match.index + match[0].length;
    const tagName = match[1]?.toLowerCase();
    if (!tagName) continue;
    const isClosing = match[0].startsWith("</");
    if (!isClosing && DROP_CONTENT_TAGS.has(tagName)) {
      const closePattern = new RegExp(`</\\s*${tagName}\\s*>`, "i");
      const rest = source.slice(cursor);
      const closeMatch = closePattern.exec(rest);
      cursor = closeMatch ? cursor + closeMatch.index + closeMatch[0].length : source.length;
      tokenPattern.lastIndex = cursor;
      continue;
    }
    if (isClosing && DROP_CONTENT_TAGS.has(tagName)) continue;
    const canonical = ALLOWED_TAGS[tagName];
    if (!canonical) continue;
    if (VOID_TAGS.has(canonical)) {
      if (!isClosing) out.push(`<${canonical}>`);
      continue;
    }
    if (isClosing) {
      const depth = stack.lastIndexOf(canonical);
      if (depth === -1) continue;
      while (stack.length > depth) {
        out.push(`</${stack.pop()}>`);
      }
      continue;
    }
    if (stack.length >= MAX_NESTING) continue;
    if (canonical === "a") {
      const href = sanitizeUrl(extractHref(match[2] ?? ""));
      if (!href) continue;
      const external = /^https?:/i.test(href) && !href.includes("enicehq.com");
      const attributes = external ? ` href="${escapeHtml2(href)}" target="_blank" rel="noopener noreferrer nofollow"` : ` href="${escapeHtml2(href)}"`;
      out.push(`<a${attributes}>`);
      stack.push("a");
      continue;
    }
    out.push(`<${canonical}>`);
    stack.push(canonical);
  }
  if (cursor < source.length) out.push(escapeTextRun(source.slice(cursor)));
  while (stack.length > 0) out.push(`</${stack.pop()}>`);
  return out.join("");
}
function inlineHtmlToText(input) {
  if (typeof input !== "string" || !input) return "";
  return decodeEntities(
    input.replace(/<\s*br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").replace(/\s+/g, " ")
  ).trim();
}
function sanitizeText(value, maxLength = 300) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}
function sanitizeMultilineText(value, maxLength = 5e3) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trim().slice(0, maxLength);
}

// src/lib/cms/doc.ts
var BLOCK_TYPES = [
  "heading",
  "paragraph",
  "list",
  "quote",
  "image",
  "video",
  "table",
  "code",
  "callout",
  "divider"
];
var HEADING_LEVELS = [2, 3, 4];
var CALLOUT_VARIANTS = ["info", "success", "warning", "danger"];
var MAX_BLOCKS = 600;
var MAX_LIST_ITEMS = 200;
var MAX_TABLE_COLUMNS = 10;
var MAX_TABLE_ROWS = 200;
var MAX_CODE_LENGTH = 4e4;
var CODE_LANGUAGES = [
  "text",
  "bash",
  "json",
  "typescript",
  "javascript",
  "tsx",
  "python",
  "go",
  "rust",
  "sql",
  "yaml",
  "html",
  "css"
];
function blockId() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}
function resolveVideo(rawUrl) {
  const safe = sanitizeUrl(rawUrl);
  if (!safe) return { provider: "file", embed: "" };
  const youtube = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(
    safe
  );
  if (youtube) {
    return { provider: "youtube", embed: `https://www.youtube-nocookie.com/embed/${youtube[1]}` };
  }
  const vimeo = /vimeo\.com\/(?:video\/)?(\d{6,})/.exec(safe);
  if (vimeo) return { provider: "vimeo", embed: `https://player.vimeo.com/video/${vimeo[1]}` };
  return { provider: "file", embed: safe };
}
function asString(value) {
  return typeof value === "string" ? value : "";
}
function asStringArray(value, max) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).map((entry) => asString(entry));
}
function sanitizeDoc(input) {
  const raw = input;
  const rawBlocks = Array.isArray(raw?.blocks) ? raw.blocks : [];
  const blocks = [];
  const seenIds = /* @__PURE__ */ new Set();
  for (const entry of rawBlocks.slice(0, MAX_BLOCKS)) {
    if (!entry || typeof entry !== "object") continue;
    const source = entry;
    const type = asString(source.type);
    if (!BLOCK_TYPES.includes(type)) continue;
    let id = sanitizeText(source.id, 40) || blockId();
    if (seenIds.has(id)) id = blockId();
    seenIds.add(id);
    switch (type) {
      case "heading": {
        const html = sanitizeInlineHtml(source.html);
        if (!inlineHtmlToText(html)) break;
        const rawLevel = Number(source.level);
        const level = HEADING_LEVELS.includes(rawLevel) ? rawLevel : 2;
        blocks.push({ id, type, level, html });
        break;
      }
      case "paragraph": {
        const html = sanitizeInlineHtml(source.html);
        if (!inlineHtmlToText(html)) break;
        blocks.push({ id, type, html });
        break;
      }
      case "list": {
        const items = asStringArray(source.items, MAX_LIST_ITEMS).map((item) => sanitizeInlineHtml(item)).filter((item) => inlineHtmlToText(item).length > 0);
        if (items.length === 0) break;
        blocks.push({ id, type, ordered: source.ordered === true, items });
        break;
      }
      case "quote": {
        const html = sanitizeInlineHtml(source.html);
        if (!inlineHtmlToText(html)) break;
        blocks.push({ id, type, html, attribution: sanitizeText(source.attribution, 200) });
        break;
      }
      case "image": {
        const url = sanitizeUrl(source.url);
        if (!url) break;
        blocks.push({
          id,
          type,
          url,
          alt: sanitizeText(source.alt, 300),
          caption: sanitizeText(source.caption, 300),
          width: source.width === "full" ? "full" : "inset"
        });
        break;
      }
      case "video": {
        const url = sanitizeUrl(source.url);
        if (!url) break;
        const { provider } = resolveVideo(url);
        blocks.push({ id, type, url, caption: sanitizeText(source.caption, 300), provider });
        break;
      }
      case "table": {
        const head = asStringArray(source.head, MAX_TABLE_COLUMNS).map(
          (cell) => sanitizeText(cell, 200)
        );
        const columns = head.length;
        if (columns === 0) break;
        const rawRows = Array.isArray(source.rows) ? source.rows.slice(0, MAX_TABLE_ROWS) : [];
        const rows = rawRows.map((row) => {
          const cells = asStringArray(row, MAX_TABLE_COLUMNS).map(
            (cell) => sanitizeText(cell, 500)
          );
          return Array.from({ length: columns }, (_, index) => cells[index] ?? "");
        }).filter((row) => row.some((cell) => cell.length > 0));
        if (rows.length === 0) break;
        blocks.push({ id, type, head, rows, caption: sanitizeText(source.caption, 300) });
        break;
      }
      case "code": {
        const code = asString(source.code).slice(0, MAX_CODE_LENGTH);
        if (!code.trim()) break;
        const language = asString(source.language);
        blocks.push({
          id,
          type,
          language: CODE_LANGUAGES.includes(language) ? language : "text",
          code,
          filename: sanitizeText(source.filename, 120)
        });
        break;
      }
      case "callout": {
        const html = sanitizeInlineHtml(source.html);
        const title = sanitizeText(source.title, 200);
        if (!inlineHtmlToText(html) && !title) break;
        const variant = asString(source.variant);
        blocks.push({
          id,
          type,
          variant: CALLOUT_VARIANTS.includes(variant) ? variant : "info",
          title,
          html
        });
        break;
      }
      case "divider":
        blocks.push({ id, type });
        break;
    }
  }
  return { version: 1, blocks };
}
function docToPlainText(doc) {
  const parts = [];
  for (const block of doc.blocks) {
    switch (block.type) {
      case "heading":
      case "paragraph":
        parts.push(inlineHtmlToText(block.html));
        break;
      case "list":
        parts.push(block.items.map((item) => inlineHtmlToText(item)).join(" "));
        break;
      case "quote":
        parts.push(inlineHtmlToText(block.html));
        if (block.attribution) parts.push(block.attribution);
        break;
      case "callout":
        if (block.title) parts.push(block.title);
        parts.push(inlineHtmlToText(block.html));
        break;
      case "image":
      case "video":
        if (block.caption) parts.push(block.caption);
        break;
      case "table":
        parts.push(block.head.join(" "));
        for (const row of block.rows) parts.push(row.join(" "));
        break;
      // Code is excluded: it would skew reading time and pollute search with syntax.
      case "code":
      case "divider":
        break;
    }
  }
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}
function wordCount(doc) {
  const text = docToPlainText(doc);
  return text ? text.split(/\s+/).length : 0;
}
function readingMinutes(doc) {
  const words = wordCount(doc);
  if (words === 0) return 0;
  return Math.max(1, Math.round(words / 225));
}
function deriveExcerpt(doc, maxLength = 200) {
  const paragraph = doc.blocks.find(
    (block) => block.type === "paragraph" && inlineHtmlToText(block.html).length > 40
  );
  const text = paragraph ? inlineHtmlToText(paragraph.html) : docToPlainText(doc);
  if (!text) return "";
  if (text.length <= maxLength) return text;
  const window = text.slice(0, maxLength);
  const sentenceEnd = Math.max(
    window.lastIndexOf(". "),
    window.lastIndexOf("? "),
    window.lastIndexOf("! ")
  );
  if (sentenceEnd > maxLength * 0.6) return window.slice(0, sentenceEnd + 1);
  const lastSpace = window.lastIndexOf(" ");
  return `${(lastSpace > 0 ? window.slice(0, lastSpace) : window).trimEnd()}\u2026`;
}
function firstImageUrl(doc) {
  const image = doc.blocks.find((block) => block.type === "image");
  return image?.url ?? null;
}
function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 96).replace(/-+$/g, "");
}

// src/lib/site.ts
var SITE_URL = "https://enicehq.com";

// api-src/lib/search-discovery.ts
var INDEXNOW_KEY = "67be4fa08925c8ad447fb92b3774d1ac";
var INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
var INDEXNOW_KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
var REQUEST_TIMEOUT_MS = 2500;
var MAX_URLS_PER_REQUEST = 1e4;
function publicContentPath(kind, slug) {
  const prefix = CONTENT_KIND_META[kind].publicPrefix;
  return prefix ? `${prefix}/${slug}` : `/news#${slug}`;
}
function ownedUrls(values2) {
  const expectedOrigin = new URL(SITE_URL).origin;
  const urls = /* @__PURE__ */ new Set();
  for (const value of values2) {
    try {
      const url = new URL(value, `${SITE_URL}/`);
      if (url.origin !== expectedOrigin) continue;
      url.hash = "";
      urls.add(url.href);
    } catch {
    }
  }
  return [...urls];
}
async function notifySearchEngines(values2, event) {
  if (process.env.VERCEL_ENV !== "production") return;
  const urls = ownedUrls(values2);
  if (urls.length === 0) return;
  for (let offset = 0; offset < urls.length; offset += MAX_URLS_PER_REQUEST) {
    const urlList = urls.slice(offset, offset + MAX_URLS_PER_REQUEST);
    try {
      const response = await fetch(INDEXNOW_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          host: new URL(SITE_URL).host,
          key: INDEXNOW_KEY,
          keyLocation: INDEXNOW_KEY_LOCATION,
          urlList
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      if (!response.ok) {
        console.warn(
          `[search-discovery] IndexNow ${event} notification returned ${response.status} for ${urlList.length} URL(s)`
        );
        continue;
      }
      console.log(
        `[search-discovery] IndexNow accepted ${urlList.length} ${event} URL notification(s)`
      );
    } catch (error) {
      const reason = error instanceof Error ? error.name : "UnknownError";
      console.warn(
        `[search-discovery] IndexNow ${event} notification failed for ${urlList.length} URL(s): ${reason}`
      );
    }
  }
}

// api-src/lib/repo/content.ts
var FULL_COLUMNS = `
  id, kind, status, title, slug, excerpt, body, cover_image_url, author, category, tags,
  seo, extras, reading_minutes, published_at, scheduled_for, archived_at,
  created_at, updated_at, created_by_email, updated_by_email, revision
`;
var SUMMARY_COLUMNS = `
  id, kind, status, title, slug, excerpt, cover_image_url, author, category, tags,
  seo, extras, reading_minutes, published_at, scheduled_for, updated_at, updated_by_email
`;
function toKind(value) {
  return CONTENT_KINDS.includes(value) ? value : "blog";
}
function toStatus(value) {
  return CONTENT_STATUSES.includes(value) ? value : "draft";
}
function mapItem(row) {
  return {
    id: row.id,
    kind: toKind(row.kind),
    status: toStatus(row.status),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    body: row.body,
    coverImageUrl: row.cover_image_url,
    author: row.author,
    category: row.category,
    tags: row.tags ?? [],
    seo: row.seo ?? {},
    extras: row.extras ?? {},
    publishedAt: isoOrNull(row.published_at),
    scheduledFor: isoOrNull(row.scheduled_for),
    archivedAt: isoOrNull(row.archived_at),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
    createdByEmail: row.created_by_email,
    updatedByEmail: row.updated_by_email,
    revision: row.revision
  };
}
function mapSummary(row) {
  return {
    id: row.id,
    kind: toKind(row.kind),
    status: toStatus(row.status),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    coverImageUrl: row.cover_image_url,
    category: row.category,
    tags: row.tags ?? [],
    author: row.author,
    seo: row.seo ?? {},
    extras: row.extras ?? {},
    publishedAt: isoOrNull(row.published_at),
    scheduledFor: isoOrNull(row.scheduled_for),
    updatedAt: iso(row.updated_at),
    updatedByEmail: row.updated_by_email,
    readingMinutes: row.reading_minutes
  };
}
async function publishDueContent() {
  const rows = await db()`
    UPDATE content_items
    SET status = 'published',
        published_at = COALESCE(published_at, scheduled_for, now()),
        scheduled_for = NULL,
        updated_at = now()
    WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= now()
    RETURNING id, title, kind, slug, seo
  `;
  if (rows.length > 0) {
    console.log(`[cms] auto-published ${rows.length} scheduled item(s)`);
    await notifySearchEngines(
      rows.filter((row) => row.seo?.index !== false).map((row) => publicContentPath(toKind(row.kind), row.slug)),
      "scheduled-publish"
    );
  }
  return rows.map((row) => row.id);
}
async function isSlugAvailable(kind, slug, excludeId) {
  const sql = db();
  const rows = await sql`
    SELECT id FROM content_items
    WHERE kind = ${kind} AND slug = ${slug}
      ${excludeId ? sql`AND id <> ${excludeId}` : sql``}
    LIMIT 1
  `;
  return rows.length === 0;
}
async function uniqueSlug(kind, desired, excludeId) {
  const base = slugify(desired) || "untitled";
  if (await isSlugAvailable(kind, base, excludeId)) return base;
  for (let suffix = 2; suffix <= 50; suffix++) {
    const candidate = `${base}-${suffix}`;
    if (await isSlugAvailable(kind, candidate, excludeId)) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
function sanitizeAuthor(value) {
  if (!value || typeof value !== "object") return null;
  const source = value;
  const name = sanitizeText(source.name, 120);
  if (!name) return null;
  return {
    name,
    role: sanitizeText(source.role, 120) || void 0,
    avatarUrl: sanitizeUrl(source.avatarUrl) ?? void 0
  };
}
function sanitizeTags(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of value.slice(0, 30)) {
    const tag = sanitizeText(entry, 40);
    if (tag) seen.add(tag);
  }
  return [...seen];
}
function sanitizeSeo(value) {
  if (!value || typeof value !== "object") return {};
  const source = value;
  return {
    title: sanitizeText(source.title, 200) || void 0,
    description: sanitizeMultilineText(source.description, 400) || void 0,
    canonicalUrl: sanitizeUrl(source.canonicalUrl) ?? void 0,
    ogTitle: sanitizeText(source.ogTitle, 200) || void 0,
    ogDescription: sanitizeMultilineText(source.ogDescription, 400) || void 0,
    ogImage: sanitizeUrl(source.ogImage) ?? void 0,
    index: source.index === false ? false : void 0
  };
}
function sanitizeExtras(value) {
  if (!value || typeof value !== "object") return {};
  const source = value;
  const extras = {};
  const ctaSource = source.cta;
  if (ctaSource && typeof ctaSource === "object") {
    const cta = ctaSource;
    const label = sanitizeText(cta.label, 80);
    const url = sanitizeUrl(cta.url);
    if (label && url) extras.cta = { label, url };
  }
  const startsAt = parseDate(source.startsAt);
  const endsAt = parseDate(source.endsAt);
  if (startsAt) extras.startsAt = startsAt.toISOString();
  if (endsAt) extras.endsAt = endsAt.toISOString();
  if (source.featured === true) extras.featured = true;
  const icon = sanitizeText(source.icon, 40);
  if (icon) extras.icon = icon;
  return extras;
}
function normalizeInput(input, existing) {
  const body = sanitizeDoc(input.body ?? existing?.body ?? { version: 1, blocks: [] });
  const title = sanitizeText(input.title ?? existing?.title ?? "", 250);
  const explicitExcerpt = sanitizeMultilineText(input.excerpt ?? existing?.excerpt ?? "", 500);
  const excerpt = explicitExcerpt || deriveExcerpt(body);
  const coverFromInput = input.coverImageUrl === null ? null : sanitizeUrl(input.coverImageUrl) ?? existing?.coverImageUrl ?? null;
  return {
    title,
    excerpt,
    body,
    coverImageUrl: coverFromInput ?? firstImageUrl(body),
    author: input.author === void 0 ? existing?.author ?? null : sanitizeAuthor(input.author),
    category: input.category === void 0 ? existing?.category ?? null : sanitizeText(input.category, 60) || null,
    tags: input.tags === void 0 ? existing?.tags ?? [] : sanitizeTags(input.tags),
    seo: input.seo === void 0 ? existing?.seo ?? {} : sanitizeSeo(input.seo),
    extras: input.extras === void 0 ? existing?.extras ?? {} : sanitizeExtras(input.extras),
    readingMinutes: readingMinutes(body),
    // Everything an administrator might search for, flattened into one indexed column.
    searchText: [
      title,
      excerpt,
      docToPlainText(body),
      input.category ?? "",
      (input.tags ?? []).join(" ")
    ].filter(Boolean).join(" ").slice(0, 1e5)
  };
}
async function listContent(query = {}) {
  await publishDueContent();
  const sql = db();
  const limit = Math.min(Math.max(query.limit ?? 50, 1), 500);
  const offset = Math.max(query.offset ?? 0, 0);
  const search = query.search?.trim();
  const where = [
    query.kind ? sql`AND kind = ${query.kind}` : sql``,
    query.status ? sql`AND status = ${query.status}` : sql``,
    query.statuses?.length ? sql`AND status = ANY(${sql.array(query.statuses)})` : sql``,
    query.category ? sql`AND category = ${query.category}` : sql``,
    query.tag ? sql`AND ${query.tag} = ANY(tags)` : sql``,
    query.featured ? sql`AND extras->>'featured' = 'true'` : sql``,
    search ? sql`AND (
            to_tsvector('english', search_text) @@ websearch_to_tsquery('english', ${search})
            OR title ILIKE ${`%${search}%`}
          )` : sql``
  ];
  const order = query.sort === "title" ? sql`ORDER BY title ASC` : query.sort === "published" ? sql`ORDER BY published_at DESC NULLS LAST, updated_at DESC` : sql`ORDER BY updated_at DESC`;
  const rows = await sql`
    SELECT ${sql.unsafe(SUMMARY_COLUMNS)}
    FROM content_items
    WHERE true ${where[0]} ${where[1]} ${where[2]} ${where[3]} ${where[4]} ${where[5]} ${where[6]}
    ${order}
    LIMIT ${limit} OFFSET ${offset}
  `;
  const counted = await sql`
    SELECT count(*)::text AS count
    FROM content_items
    WHERE true ${where[0]} ${where[1]} ${where[2]} ${where[3]} ${where[4]} ${where[5]} ${where[6]}
  `;
  return { items: rows.map(mapSummary), total: Number(counted[0]?.count ?? "0") };
}
async function getContent(id) {
  const sql = db();
  const rows = await sql`
    SELECT ${sql.unsafe(FULL_COLUMNS)} FROM content_items WHERE id = ${id}
  `;
  return rows[0] ? mapItem(rows[0]) : null;
}
async function createContent(kind, input, actor) {
  const normalized = normalizeInput(input);
  if (!normalized.title) throw badRequest("A title is required.");
  const sql = db();
  const id = newId();
  const requestedSlug = input.slug?.trim();
  const slug = requestedSlug ? slugify(requestedSlug) : await uniqueSlug(kind, normalized.title);
  if (requestedSlug && !await isSlugAvailable(kind, slug)) {
    throw conflict(`The URL "${slug}" is already used by another ${kind} entry.`);
  }
  await sql`
    INSERT INTO content_items (
      id, kind, status, title, slug, excerpt, body, cover_image_url, author, category, tags,
      seo, extras, reading_minutes, search_text,
      created_by, updated_by, created_by_email, updated_by_email
    ) VALUES (
      ${id}, ${kind}, ${"draft"}, ${normalized.title}, ${slug}, ${normalized.excerpt},
      ${json(normalized.body)}, ${normalized.coverImageUrl}, ${json(normalized.author)},
      ${normalized.category}, ${sql.array(normalized.tags)}, ${json(normalized.seo)},
      ${json(normalized.extras)}, ${normalized.readingMinutes}, ${normalized.searchText},
      ${actor.id}, ${actor.id}, ${actor.email}, ${actor.email}
    )
  `;
  await recordTaxonomies(kind, normalized.category, normalized.tags);
  const created = await getContent(id);
  if (!created) throw new Error("Content disappeared immediately after insert.");
  return created;
}
async function updateContent(id, input, actor, expectedRevision) {
  const existing = await getContent(id);
  if (!existing) throw notFound("That content");
  if (expectedRevision !== void 0 && expectedRevision !== existing.revision) {
    throw conflict(
      "Someone else saved this while you were editing. Reload to see their changes before saving again."
    );
  }
  const normalized = normalizeInput(input, existing);
  if (!normalized.title) throw badRequest("A title is required.");
  const sql = db();
  let slug = existing.slug;
  const requestedSlug = input.slug?.trim();
  if (requestedSlug) {
    const candidate = slugify(requestedSlug);
    if (candidate !== existing.slug) {
      if (!await isSlugAvailable(existing.kind, candidate, id)) {
        throw conflict(`The URL "${candidate}" is already used by another ${existing.kind} entry.`);
      }
      slug = candidate;
    }
  }
  await snapshotRevision(existing, actor.email, "Before edit");
  await sql`
    UPDATE content_items SET
      title = ${normalized.title},
      slug = ${slug},
      excerpt = ${normalized.excerpt},
      body = ${json(normalized.body)},
      cover_image_url = ${normalized.coverImageUrl},
      author = ${json(normalized.author)},
      category = ${normalized.category},
      tags = ${sql.array(normalized.tags)},
      seo = ${json(normalized.seo)},
      extras = ${json(normalized.extras)},
      reading_minutes = ${normalized.readingMinutes},
      search_text = ${normalized.searchText},
      updated_at = now(),
      updated_by = ${actor.id},
      updated_by_email = ${actor.email},
      revision = revision + 1
    WHERE id = ${id}
  `;
  await recordTaxonomies(existing.kind, normalized.category, normalized.tags);
  const updated = await getContent(id);
  if (!updated) throw notFound("That content");
  if (existing.status === "published") {
    await notifySearchEngines(
      [
        publicContentPath(existing.kind, existing.slug),
        publicContentPath(updated.kind, updated.slug)
      ],
      "content-update"
    );
  }
  return updated;
}
async function transitionContent(id, status, scheduledFor, actor) {
  const existing = await getContent(id);
  if (!existing) throw notFound("That content");
  if (status === "scheduled") {
    const when2 = parseDate(scheduledFor);
    if (!when2) throw badRequest("Choose the date and time this should publish.");
    if (when2.getTime() < Date.now() - 6e4) {
      throw badRequest("Choose a time in the future, or publish immediately instead.");
    }
    if (!existing.title.trim()) throw badRequest("Add a title before scheduling.");
  }
  if (status === "published" && !existing.title.trim()) {
    throw badRequest("Add a title before publishing.");
  }
  const sql = db();
  const when = status === "scheduled" ? parseDate(scheduledFor) : null;
  await sql`
    UPDATE content_items SET
      status = ${status},
      published_at = ${status === "published" ? sql`COALESCE(published_at, now())` : status === "archived" ? sql`published_at` : status === "draft" ? sql`published_at` : sql`published_at`},
      scheduled_for = ${when},
      archived_at = ${status === "archived" ? sql`now()` : sql`NULL`},
      updated_at = now(),
      updated_by = ${actor.id},
      updated_by_email = ${actor.email},
      revision = revision + 1
    WHERE id = ${id}
  `;
  const updated = await getContent(id);
  if (!updated) throw notFound("That content");
  if (existing.status === "published" || status === "published") {
    await notifySearchEngines([publicContentPath(updated.kind, updated.slug)], `content-${status}`);
  }
  return updated;
}
async function duplicateContent(id, actor) {
  const existing = await getContent(id);
  if (!existing) throw notFound("That content");
  return createContent(
    existing.kind,
    {
      title: `${existing.title} (copy)`,
      slug: await uniqueSlug(existing.kind, `${existing.slug}-copy`),
      excerpt: existing.excerpt,
      body: existing.body,
      coverImageUrl: existing.coverImageUrl,
      author: existing.author,
      category: existing.category,
      tags: existing.tags,
      // The canonical URL is intentionally dropped: inheriting it would point the copy's
      // canonical tag at the original and tell search engines to ignore the new page.
      seo: { ...existing.seo, canonicalUrl: void 0 },
      extras: existing.extras
    },
    actor
  );
}
async function deleteContent(id) {
  const existing = await getContent(id);
  if (!existing) throw notFound("That content");
  await db()`DELETE FROM content_items WHERE id = ${id}`;
  if (existing.status === "published") {
    await notifySearchEngines([publicContentPath(existing.kind, existing.slug)], "content-delete");
  }
  return existing;
}
async function snapshotRevision(item, byEmail, note) {
  await db()`
    INSERT INTO content_revisions (id, content_id, revision, snapshot, note, created_by_email)
    VALUES (${newId()}, ${item.id}, ${item.revision}, ${json(item)}, ${note}, ${byEmail})
    ON CONFLICT (content_id, revision) DO NOTHING
  `;
}
async function listRevisions(contentId) {
  const rows = await db()`
    SELECT id, revision, note, created_at, created_by_email, snapshot
    FROM content_revisions
    WHERE content_id = ${contentId}
    ORDER BY revision DESC
    LIMIT 50
  `;
  return rows.map((row) => ({
    id: row.id,
    revision: row.revision,
    note: row.note,
    createdAt: iso(row.created_at),
    createdByEmail: row.created_by_email,
    title: row.snapshot?.title ?? "(untitled)"
  }));
}
async function revertToRevision(contentId, revision, actor) {
  const rows = await db()`
    SELECT snapshot FROM content_revisions
    WHERE content_id = ${contentId} AND revision = ${revision}
  `;
  const snapshot = rows[0]?.snapshot;
  if (!snapshot) throw notFound("That revision");
  return updateContent(
    contentId,
    {
      title: snapshot.title,
      excerpt: snapshot.excerpt,
      body: snapshot.body,
      coverImageUrl: snapshot.coverImageUrl,
      author: snapshot.author,
      category: snapshot.category,
      tags: snapshot.tags,
      seo: snapshot.seo,
      extras: snapshot.extras
    },
    actor
  );
}
async function recordTaxonomies(kind, category, tags) {
  const sql = db();
  const entries = [
    ...category ? [{ taxonomy: "category", name: category }] : [],
    ...tags.map((tag) => ({ taxonomy: "tag", name: tag }))
  ];
  for (const entry of entries) {
    const slug = slugify(entry.name);
    if (!slug) continue;
    await sql`
      INSERT INTO content_taxonomies (id, kind, taxonomy, name, slug, usage_count)
      VALUES (${newId()}, ${kind}, ${entry.taxonomy}, ${entry.name}, ${slug}, 1)
      ON CONFLICT (kind, taxonomy, slug)
      DO UPDATE SET usage_count = content_taxonomies.usage_count + 1, name = EXCLUDED.name
    `;
  }
}
async function listTaxonomies(kind) {
  const sql = db();
  const rows = await sql`
    SELECT taxonomy, name FROM content_taxonomies
    WHERE true ${kind ? sql`AND kind = ${kind}` : sql``}
    ORDER BY usage_count DESC, name ASC
    LIMIT 300
  `;
  return {
    categories: rows.filter((row) => row.taxonomy === "category").map((row) => row.name),
    tags: rows.filter((row) => row.taxonomy === "tag").map((row) => row.name)
  };
}
async function contentCounts() {
  const rows = await db()`
    SELECT kind, status, count(*)::text AS count FROM content_items GROUP BY kind, status
  `;
  return rows.map((row) => ({ kind: row.kind, status: row.status, count: Number(row.count) }));
}
async function lastPublishedAt() {
  const rows = await db()`
    SELECT published_at FROM content_items
    WHERE status = 'published' AND published_at IS NOT NULL
    ORDER BY published_at DESC LIMIT 1
  `;
  return isoOrNull(rows[0]?.published_at ?? null);
}

// src/lib/cms/seo-resolve.ts
var FALLBACK_SEO_DEFAULTS = {
  titleSuffix: " | ENICE Group",
  defaultDescription: "ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.",
  defaultOgImage: "/og.png",
  indexSite: true,
  robotsExtra: ""
};

// api-src/lib/repo/website.ts
function sanitizeSectionFields(type, input) {
  const schema = SECTION_SCHEMAS[type];
  if (!schema) return {};
  const source = input && typeof input === "object" ? input : {};
  const output = {};
  for (const field of schema.fields) {
    const value = source[field.key];
    switch (field.type) {
      case "text":
        output[field.key] = sanitizeText(value, 300);
        break;
      case "textarea":
        output[field.key] = sanitizeMultilineText(value, 4e3);
        break;
      case "richtext":
        output[field.key] = sanitizeDoc(value);
        break;
      case "image":
      case "url":
        output[field.key] = sanitizeUrl(value) ?? "";
        break;
      case "boolean":
        output[field.key] = value === true;
        break;
      case "select":
        output[field.key] = typeof value === "string" && field.options?.includes(value) ? value : field.options?.[0] ?? "";
        break;
      case "repeater": {
        const rows = Array.isArray(value) ? value.slice(0, field.max ?? 20) : [];
        output[field.key] = rows.map((row) => {
          const rowSource = row && typeof row === "object" ? row : {};
          const rowOutput = {};
          for (const sub of field.of ?? []) {
            const subValue = rowSource[sub.key];
            if (sub.type === "image" || sub.type === "url") {
              rowOutput[sub.key] = sanitizeUrl(subValue) ?? "";
            } else if (sub.type === "boolean") {
              rowOutput[sub.key] = subValue === true;
            } else if (sub.type === "textarea") {
              rowOutput[sub.key] = sanitizeMultilineText(subValue, 2e3);
            } else if (sub.type === "richtext") {
              rowOutput[sub.key] = sanitizeDoc(subValue);
            } else {
              rowOutput[sub.key] = sanitizeText(subValue, 300);
            }
          }
          return rowOutput;
        });
        break;
      }
    }
  }
  return output;
}
function defaultSettings() {
  return {
    design: {
      logoUrl: null,
      logoDarkUrl: null,
      faviconUrl: null,
      ogImageUrl: null,
      palette: "enice-navy",
      typography: "inter",
      buttonStyle: "standard"
    },
    /*
     * Grouped, matching the header the site actually renders.
     *
     * The previous default was a flat `Home · Products · About · Contact`, which left ten real
     * pages reachable only from the footer and named Contact twice, once as a link and again as
     * the CTA. `Home` is gone because the wordmark is the home link. The model has always allowed
     * one level of `children`; the header renders those as a menu.
     */
    header: {
      items: [
        {
          id: "nav-products",
          label: "Products",
          url: "/portfolio",
          visible: true,
          children: [
            { id: "nav-pulsepay", label: "PulsePay", url: "/portfolio/pulsepay", visible: true },
            { id: "nav-pride", label: "PrideTrade", url: "/portfolio/pride", visible: true }
          ]
        },
        { id: "nav-company", label: "Company", url: "/about", visible: true },
        {
          id: "nav-resources",
          label: "Resources",
          url: "#",
          visible: true,
          children: [
            { id: "nav-docs", label: "Documentation", url: "/docs", visible: true },
            { id: "nav-roadmap", label: "Roadmap", url: "/roadmap", visible: true },
            { id: "nav-blog", label: "Blog", url: "/blog/", visible: true },
            { id: "nav-news", label: "News & Changelog", url: "/news/", visible: true },
            { id: "nav-status", label: "System Status", url: "/status", visible: true }
          ]
        }
      ],
      ctaLabel: "Contact",
      ctaUrl: "/contact",
      showCta: true,
      sticky: true
    },
    footer: {
      columns: [
        {
          id: "col-products",
          heading: "Products",
          links: [
            { id: "f-pulsepay", label: "PulsePay", url: "/portfolio/pulsepay", visible: true },
            { id: "f-pride", label: "PrideTrade", url: "/portfolio/pride", visible: true },
            { id: "f-all-products", label: "All products", url: "/portfolio", visible: true }
          ]
        },
        {
          id: "col-developers",
          heading: "Developers",
          links: [
            { id: "f-docs", label: "API documentation", url: "/docs", visible: true },
            { id: "f-roadmap", label: "Product roadmap", url: "/roadmap", visible: true },
            { id: "f-status", label: "System status", url: "/status", visible: true }
          ]
        },
        {
          id: "col-company",
          heading: "Company",
          links: [
            { id: "f-about", label: "About ENICE Group", url: "/about", visible: true },
            { id: "f-contact", label: "Contact", url: "/contact", visible: true },
            { id: "f-blog", label: "Blog", url: "/blog/", visible: true },
            { id: "f-news", label: "News & changelog", url: "/news/", visible: true },
            {
              id: "f-announcements",
              label: "Announcements",
              url: "/announcements/",
              visible: true
            }
          ]
        },
        // Legal was mixed in with Company, which gave the privacy policy the same weight as the
        // About page. Splitting it also evens the column count.
        {
          id: "col-legal",
          heading: "Legal",
          links: [
            { id: "f-privacy", label: "Privacy policy", url: "/privacy", visible: true },
            { id: "f-terms", label: "Terms of service", url: "/terms", visible: true },
            {
              id: "f-compliance",
              label: "Regulatory compliance",
              url: "/compliance",
              visible: true
            }
          ]
        }
      ],
      tagline: "ENICE builds and runs payment and digital asset infrastructure for businesses across Africa.",
      copyright: `\xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} ENICE Technology Limited. All rights reserved.`,
      showSocials: true
    },
    seo: FALLBACK_SEO_DEFAULTS,
    announcementBarEnabled: false,
    maintenanceNotice: ""
  };
}
var DEFAULT_SECTIONS = [
  {
    key: "home.hero",
    label: "Homepage hero",
    group: "Home",
    type: "hero",
    order: 10,
    fields: {
      eyebrow: "Financial technology & digital infrastructure",
      heading: "Building the infrastructure behind modern finance.",
      subheading: "ENICE develops financial technology and digital asset infrastructure through PulsePay and PrideTrade, creating solutions that simplify payments and expand access to digital financial services.",
      primaryCtaLabel: "Discover our solutions",
      primaryCtaUrl: "/portfolio",
      secondaryCtaLabel: "Contact ENICE",
      secondaryCtaUrl: "/contact"
    }
  },
  {
    key: "home.statistics",
    label: "Company statistics",
    group: "Home",
    type: "statistics",
    order: 20,
    fields: {
      heading: "Built for scale",
      /*
       * Only figures that can be checked.
       *
       * This seed still carried `99.99% Infrastructure SLA`, `< 14ms API Latency P50` and
       * `AES-256 Encryption Standard` long after those claims were deleted from the homepage ,
       * so a fresh install re-published all three, and the page's built-in copy was the only
       * thing keeping them off the site. There is no uptime SLA, no published latency benchmark,
       * and an encryption standard is not a headline metric. The product count was also simply
       * wrong (4 for five products), which is why the code derives it from the product registry
       * rather than storing it.
       */
      items: []
    }
  },
  {
    key: "home.products",
    label: "Product grid",
    group: "Home",
    type: "featureGrid",
    order: 30,
    fields: {
      eyebrow: "What we build",
      heading: "Built one at a time, to one standard.",
      subheading: "Payments and digital assets today, with more in development. Each product stands on its own.",
      // The three cards the homepage product band renders. `index` numbering is derived from
      // position, and bullets are one per line.
      items: [
        {
          icon: "Banknote",
          kicker: "FINTECH",
          title: "Financial Solutions & Payments",
          description: "Flexible credit, transaction networks, and virtual card infrastructure built for Nigeria's digital economy, with room to expand across the region.",
          bullets: "Virtual Card Issuance\nTreasury and Ledger\nKYC and Compliance Tooling"
        },
        {
          icon: "Bitcoin",
          kicker: "DIGITAL ASSETS",
          title: "Digital assets and custody",
          description: "Trading and custody for digital assets in one account, with transfers between assets handled in the same place.",
          bullets: "Trading and Custody\nTransfers\nCompliance Controls"
        },
        {
          icon: "Boxes",
          kicker: "SOFTWARE PRODUCTS",
          title: "Software we build and run",
          description: "We design, launch, and maintain our own products instead of handing them off after release.",
          bullets: "Product Design\nPlatform Engineering\nDaily Operation"
        }
      ]
    }
  },
  /*
   * The bands below were hardcoded in the page components until now.
   *
   * Several homepage bands were hardcoded until the CMS work was completed. Product, company, and
   * hiring copy remain editable; retired homepage-only rows are removed by migration 28.
   *
   * Each uses an existing section type, so the admin form and its sanitiser already understand
   * them, and each component keeps its built-in copy as the fallback, so an unseeded or
   * unreachable section renders precisely what it renders today.
   */
  {
    key: "home.portfolio",
    label: "Featured products",
    group: "Home",
    type: "featureGrid",
    order: 32,
    fields: {
      eyebrow: "Our products",
      heading: "Start with the product you need",
      subheading: "PulsePay and PrideTrade today, each standing on its own. More products are in development.",
      // `bullets` carries the product's checkable facts, one `Label: Value` pair per line, and
      // `url` is the product page. See `parseFacts` in src/routes/index.tsx.
      items: [
        {
          icon: "CreditCard",
          kicker: "DIGITAL PAYMENTS",
          title: "PulsePay",
          description: "A virtual payment platform for modern commerce: instant Naira and USD card issuance, digital wallets and fast peer-to-peer transfers built for businesses and individuals.",
          bullets: "Cards: Naira & USD\nMarket: Nigeria",
          url: "/portfolio/pulsepay"
        },
        {
          icon: "Bitcoin",
          kicker: "DIGITAL ASSETS",
          title: "PrideTrade",
          description: "ENICE Group's digital asset platform for cryptocurrency trading, secure custody and transfers, built on its own ledger and controls.",
          bullets: "Launch: 2027\nCategory: Digital assets",
          url: "/portfolio/pride"
        }
      ]
    }
  },
  {
    key: "home.core",
    label: "The ENICE Engine",
    group: "Home",
    type: "featureGrid",
    order: 34,
    fields: {
      eyebrow: "WHAT POWERS OUR PRODUCTS",
      heading: "The ENICE Engine",
      subheading: "All of our apps share the same underlying technology\u2014making every product faster, more reliable, and secure right out of the box.",
      items: [
        {
          icon: "Cpu",
          title: "AI & Automation",
          description: "Centralized AI tools and smart workflows behind both platforms, from payment reconciliation to asset monitoring."
        },
        {
          icon: "Database",
          title: "Fast Payments & Ledgers",
          description: "A reliable transaction engine and virtual account system that powers PulsePay and future financial tools we build."
        },
        {
          icon: "FileCheck2",
          title: "Built-In Compliance & KYC",
          description: "Identity verification, fraud checks, and security screening running automatically in real time across all our products."
        }
      ]
    }
  },
  {
    key: "home.company",
    label: "Company band",
    group: "Home",
    type: "featureGrid",
    order: 38,
    fields: {
      eyebrow: "THE COMPANY",
      heading: "ENICE Group builds digital products.",
      subheading: "We are the parent company behind a growing suite of software platforms. We identify real challenges across financial services, commerce, and communication, then design, launch, and operate the products that solve them.",
      items: []
    }
  },
  {
    key: "home.careers",
    label: "Hiring band",
    group: "Home",
    type: "cta",
    order: 60,
    fields: {
      eyebrow: "Work with us",
      heading: "Build useful products.",
      subheading: "We work with engineers and product builders who care about clear thinking, solid work, and reliable software.",
      ctaLabel: "Contact the team",
      ctaUrl: "/contact",
      style: "standard"
    }
  },
  /*
   * Faga is the standalone email delivery platform previously presented under PulseAssist.
   * These sections back its product page while PulseAssist remains focused on AI customer
   * operations.
   */
  {
    key: "home.faq",
    label: "Frequently asked questions",
    group: "Home",
    type: "faq",
    order: 50,
    fields: {
      eyebrow: "Frequently asked",
      heading: "Questions, answered.",
      subheading: "A plain look at the company, the products, and the technology behind them.",
      items: [
        {
          question: "What does ENICE Group build?",
          answer: "ENICE Group builds and operates technology products for financial services and digital assets. PulsePay is our digital payments platform and PrideTrade is our digital asset platform. They are separate products, each on its own infrastructure."
        },
        {
          question: "Which problems are ENICE products built to solve?",
          answer: "Our products focus on payments and digital finance. PulsePay covers cards, wallets and transfers for businesses and individuals, and PrideTrade covers trading and custody of digital assets in its own account."
        },
        {
          question: "What does the ENICE Engine provide?",
          answer: "Shared AI and automation, fast payments and ledgers, and built-in compliance and KYC. Every product starts with the same reliable, secure foundation."
        },
        {
          question: "How does ENICE Group approach security and compliance?",
          answer: "We run a zero-trust architecture with per-tenant database isolation, row-level security, audit logging, and continuous monitoring. Every system is built for regulatory readiness from day one and aligned with SOC 2 control objectives."
        },
        {
          question: "How can businesses access ENICE products?",
          answer: "Businesses and institutions can reach the ENICE team through the Contact page to ask about product access, licensing, or integration requirements."
        }
      ]
    }
  },
  /*
   * The roadmap was hardcoded until now. It changes on its own schedule and should not require
   * source code to update, so migration 13 seeds the same row into existing databases.
   */
  {
    key: "home.roadmap",
    label: "Strategic roadmap",
    group: "Home",
    type: "steps",
    order: 45,
    fields: {
      heading: "Built step by step, for the long run.",
      subheading: "Our roadmap follows the maturity of the platforms we operate, sequenced so each step builds on the last.",
      /*
       * Each milestone is one step. A step carries a title and a description, so the four things a
       * milestone needs beyond those, timeframe, status, product and tags, are written as
       * `label: value` lines at the top of the description, with the body after a blank line:
       *
       *   when: Q4 2026
       *   status: in-progress
       *   product: PulseAssist
       *   tags: AI, B2B, Telecom
       *
       *   First rollout of support automation …
       *
       * `status` is one of `completed`, `in-progress` or `planned`; anything else resolves to
       * `planned`. See `parseMilestone` in src/components/site/Roadmap.tsx.
       *
       * Note the ceiling: `SECTION_SCHEMAS.steps` caps its repeater at 8 rows, and there are nine
       * milestones, so this seed is trimmed to eight by `sanitizeSectionFields` on a fresh install
       * and the ninth ("Universal Financial Hub") arrives only via migration 13, which writes the
       * JSON directly. Raising that cap to 12, the figure `featureGrid` already uses, is a
       * one-line change in `src/lib/cms/types.ts` and is the real fix; it is deliberately not made
       * here because this change set does not touch the shared schema.
       */
      items: [
        {
          title: "Shared Ecosystem Framework",
          description: "when: Q1 2026\nstatus: completed\nproduct: ENICE Core\ntags: Infrastructure, AI, Compliance\n\nThe unified AI pipeline, ledger, and compliance backbone that now underpins every ENICE product."
        },
        {
          title: "Extended Pilot with Regional Treasury Partners",
          description: "when: Q3 2026\nstatus: completed\nproduct: PulsePay\ntags: Fintech, Wallets, KYC\n\nDigital wallets, instant virtual card issuance, and compliance controls, rolled out to a wider pilot group across West Africa."
        },
        {
          title: "PrideTrade Waitlist and Platform Preview",
          description: "when: Q4 2026\nstatus: in-progress\nproduct: PrideTrade\ntags: Digital Assets, Custody\n\nEarly access to the digital asset platform ahead of the public launch."
        },
        {
          title: "Developer API Public Beta",
          description: "when: Q2 2026\nstatus: in-progress\nproduct: PulsePay\ntags: API, Developer, Fintech\n\nThe ENICE Core API opens to verified integration partners, with wallet issuance, ledger and KYC endpoints available in a sandbox."
        },
        {
          title: "Multi-Currency Expansion",
          description: "when: H1 2027\nstatus: planned\nproduct: PulsePay\ntags: Fintech, Multi-Currency, Treasury\n\nMulti-currency wallet rails and treasury operations opening to all businesses."
        },
        {
          title: "PrideTrade Public Launch",
          description: "when: 2027\nstatus: planned\nproduct: PrideTrade\ntags: Digital Assets, Trading\n\nTrading, custody and transfers open to early-access accounts."
        },
        {
          title: "Universal Financial Hub",
          description: "when: 2027\nstatus: planned\nproduct: ENICE Core\ntags: Infrastructure, Global, Liquidity\n\nA global virtual-dollar and asset infrastructure layer connecting institutional liquidity across markets through a single API."
        }
      ]
    }
  },
  /*
   * Safeguards shown at the foot of the ENICE Engine section. The heading is admin-facing only;
   * the public page renders the sentence and tags.
   */
  {
    key: "home.mechanisms",
    label: "Platform mechanisms",
    group: "Home",
    type: "featureGrid",
    order: 33,
    fields: {
      // Admin-facing only; the band renders the sentence and the pills, with no heading.
      heading: "ENICE Engine safeguards",
      subheading: "Built in compliance with applicable standards in the Federal Republic of Nigeria. Our products operate with enterprise-grade data protection, strict privacy controls, and end-to-end security architecture across all systems.",
      /*
       * `title` is the pill's label and `icon` its glyph.
       *
       * The hero's trust-signal strip renders the first three of these rows: it was a second
       * hardcoded copy of the same three strings, and `hero` has neither a repeater nor a spare
       * text field to hold them. See `COMPLIANCE_BADGES` in src/routes/index.tsx.
       */
      items: [
        { icon: "ShieldCheck", title: "ROW-LEVEL SECURITY" },
        { icon: "Lock", title: "PER-TENANT ISOLATION" },
        { icon: "Check", title: "AUDIT LOGGING" },
        { icon: "Wifi", title: "ENCRYPTED IN TRANSIT AND AT REST" }
      ]
    }
  },
  {
    key: "about.hero",
    label: "About page header",
    group: "About",
    type: "hero",
    order: 105,
    fields: {
      eyebrow: "About ENICE Group",
      heading: "We build technology products. [[Then we operate them.]]",
      subheading: "ENICE Group is the parent company behind a growing set of software products. We find real problems in financial services, commerce, and business communication, then build and run the platforms that solve them."
    }
  },
  {
    key: "about.acronym",
    label: "What the name stands for",
    group: "About",
    type: "featureGrid",
    order: 110,
    fields: {
      heading: "What the name stands for",
      // The full phrase, shown as a lead above the per-letter list, which cannot carry the "in".
      subheading: "Enabling Next-Generation Innovations in Customer Experience.",
      // `title` is the word; the initial the page shows beside it is derived from that word rather
      // than stored, so the column of letters always spells whatever the words spell.
      //
      // `description` is intentionally blank on every row: the words already form the phrase in the
      // subheading, and a gloss per letter would be invented filler. The field exists so the brand
      // owner can add one per letter later without a deploy.
      items: [
        { title: "Enabling", description: "" },
        { title: "Next-Generation", description: "" },
        { title: "Innovations", description: "" },
        { title: "Customer", description: "" },
        { title: "Experience", description: "" }
      ]
    }
  },
  {
    key: "about.story",
    label: "Our Story",
    group: "About",
    type: "prose",
    order: 130,
    fields: {
      heading: "Our Story",
      body: "ENICE Group started from one observation: the biggest problems facing African businesses aren't problems of ambition, they're problems of infrastructure. The software systems and financial rails that large organisations rely on elsewhere have historically been too expensive, too inaccessible, or simply missing for businesses in emerging markets.\n\nWe're building more than one product on the same foundation. The same engineering standards and shared infrastructure can support multiple purpose-built platforms, each serving a distinct need and strengthening the system around it.\n\nThis isn't a collection of separate experiments. It's a deliberate approach: shared infrastructure compounds in value, and the quality of one product raises the bar for whatever we build next."
    }
  },
  {
    key: "about.mission",
    label: "Our Mission",
    group: "About",
    type: "prose",
    order: 140,
    fields: {
      heading: "Our Mission",
      body: "We want to build the technology layer that lets businesses, institutions, and developers across Africa, and eventually beyond, operate at real scale. Not software that works well enough, but software built with the reliability, security, and performance that institutional operations require.\n\nOur customers aren't test users. They're financial service providers, enterprise operations teams, and technology builders who need infrastructure they can stake their business on. We serve them with platforms that are secure by design and built to hold up under real commercial volume.\n\nWe're aiming for structural impact, not just features. When payment infrastructure is reliable, commerce expands. When enterprise AI is trustworthy, teams get more done. When developer tools are solid, the next generation of companies gets built faster. That's the impact we're here for."
    }
  },
  {
    key: "about.outlook",
    label: "Looking Ahead",
    group: "About",
    type: "prose",
    order: 170,
    fields: {
      heading: "Looking Ahead",
      body: "The infrastructure African businesses depend on is still largely being built, and that gap is what we're focused on \u2014 over a ten-to-twenty-year horizon most organisations aren't structured to sustain. We're building a home-grown technology group that competes globally, not one that follows trends.\n\nThis isn't charity. Demand for institutional-quality infrastructure is large, growing, and underserved, and we intend to supply it \u2014 with systems businesses on this continent can run on for the next generation.\n\nWhat we build is made for a global market: it scales across regions, meets international compliance standards, and is built to compete with any equivalent platform anywhere. To the businesses and builders who rely on us \u2014 we're committed to technology that matters, to a standard that matters, and to taking the time to do it properly."
    }
  },
  {
    key: "about.values",
    label: "How we work",
    group: "About",
    type: "featureGrid",
    order: 120,
    fields: {
      heading: "Our Principles",
      subheading: "These aren't aspirational values written for a careers page. They're the standards we hold every decision, every system, and every person on the team to.",
      items: [
        {
          title: "Long-Term Thinking",
          description: "We evaluate decisions against decades, not quarters. We want companies that outlast trends and survive economic cycles. We won't trade long-term integrity for short-term convenience."
        },
        {
          title: "Engineering Excellence",
          description: "We hold our engineering to the standards of regulated industries. Our codebases are documented, our APIs are versioned and backward-compatible, and our system designs favour resilience over novelty."
        },
        {
          title: "Security by Design",
          description: "Security isn't added after a product ships. It's built in from the start. Zero-trust architecture, per-tenant data isolation, end-to-end encryption, and continuous threat modelling are standard across every product we run. We treat our partners' data as our responsibility."
        },
        {
          title: "Customer Obsession",
          description: "We measure ourselves by outcomes for the people we serve, not feature counts. Every product decision traces back to a real constraint facing a specific type of business, and our job is to remove it."
        },
        {
          title: "Responsible AI",
          description: "AI can help or cause real harm. Our AI systems ship with clear guardrails, full auditability, and ongoing human oversight. We don't release a capability until we're confident in its reliability and we can explain how it works."
        }
      ]
    }
  },
  /*
   * The last four hardcoded bands on the About page: "What We Build" and its sector tiles, the
   * founding team, and the closing statement. Migration 14 seeds the same rows into existing
   * databases.
   */
  {
    key: "about.build",
    label: "What We Build",
    group: "About",
    type: "prose",
    order: 152,
    fields: {
      heading: "What We Build",
      /*
       * Blank lines separate paragraphs; see `fieldParagraphs` in src/lib/cms/use-section.ts.
       *
       * Two markers in this copy are read at render:
       *
       *   * `{liveProducts}` is replaced with the number of products whose stage is `available`,
       *     derived from the product registry. Writing the figure by hand is how it goes stale the
       *     day a product ships, which is what it used to do.
       *   * `**PulsePay**` and `**PulseAssist**` render as the band's bold runs. A text field
       *     cannot carry HTML, `StyledText` interprets none, so the marker carries the emphasis.
       */
      body: "We find a real gap, design a product around what it takes to close it, build it to a high standard, launch it, and then operate it with the same discipline we used to build it. We don't hand products off. We own the full lifecycle.\n\nWe work across areas where technical complexity meets real-world consequence: financial infrastructure and digital banking, AI-powered enterprise communication and automation, developer tools and API infrastructure, digital commerce systems, cloud infrastructure, and longer-horizon research.\n\nOur {liveProducts} current products are the foundation of this. **PulsePay** is our financial infrastructure platform, a Naira-native payment processing and digital banking system built for Nigerian businesses, from high-frequency transactions to compliance. **PulseAssist** is our enterprise AI platform, a communication and automation layer that helps enterprise teams cut down on procedural overhead.\n\nThese are the first two products in a lineup we plan to grow the same way: deliberately, and to a high standard."
    }
  },
  {
    key: "about.verticals",
    label: "Sectors we build in",
    group: "About",
    type: "featureGrid",
    order: 153,
    fields: {
      // Admin-facing only; the grid sits under the "What We Build" band and renders no heading.
      heading: "Sectors we build in",
      // `title` is the small uppercase label, `description` the line beneath it.
      items: [
        {
          title: "Financial Infrastructure",
          description: "Core transaction rails, digital banking architecture, and payment processing systems."
        },
        {
          title: "Enterprise AI",
          description: "Automated communication and process automation for enterprise teams."
        },
        {
          title: "Developer Infrastructure",
          description: "APIs, SDKs, and tooling that give builders a reliable foundation to scale on."
        },
        {
          title: "Digital Commerce",
          description: "Commerce platforms built for high transaction volume and institutional standards."
        },
        {
          title: "Cloud Infrastructure",
          description: "Region-aware deployment systems with security and compliance built into the architecture."
        },
        {
          title: "Future Technology",
          description: "Long-horizon research programmes exploring what comes after our current products."
        }
      ]
    }
  },
  {
    key: "about.leadership",
    label: "The Founding Team",
    group: "About",
    type: "featureGrid",
    order: 154,
    fields: {
      heading: "The Founding Team",
      /*
       * The note under the cards, not the lead above them.
       *
       * `featureGrid` carries one supporting-copy field and this sentence is the one that changes,
       * because it carries the contact address. The link itself stays in code: whichever part of
       * this sentence is the email address is rendered as a `mailto:` anchor, so an edit cannot
       * break the link and cannot inject markup. The lead paragraph above the cards is therefore
       * still in src/routes/about.tsx. See that file.
       */
      subheading: "Our founding team prefers to let the work speak. Executive contact is available through corporate@enicehq.com for qualified enterprise and partnership inquiries.",
      // `title` is the role, `description` the scope, `kicker` the letters in the avatar tile.
      items: [
        {
          kicker: "CEO",
          title: "Founder & Chief Executive Officer",
          description: "Corporate strategy, venture direction, and ecosystem growth."
        },
        {
          kicker: "CTO",
          title: "Chief Technology Officer",
          description: "Platform architecture, engineering standards, and infrastructure design."
        },
        {
          kicker: "COO",
          title: "Chief Operations Officer",
          description: "Product delivery, partner operations, and compliance execution."
        }
      ]
    }
  },
  {
    key: "about.closing",
    label: "Closing statement",
    group: "About",
    type: "prose",
    order: 172,
    fields: {
      // A `prose` section has a heading and a body, so the attribution is the heading, otherwise
      // the quote would be editable and the signature under it would not.
      heading: "\u2014 The Founders, ENICE Group",
      body: `"The infrastructure a society depends on is the most durable thing it can build. That's what we're here to build."`
    }
  },
  {
    key: "portfolio.pride",
    label: "PrideTrade page",
    group: "Portfolio",
    type: "hero",
    order: 230,
    fields: {
      eyebrow: "Multi-Currency & Digital Assets",
      heading: "PrideTrade",
      subheading: "ENICE Group's global multi-currency and digital asset platform\u2014hold USD, EUR, GBP, and Naira accounts, send cross-border payments, trade cryptocurrencies, buy and sell gift cards, and stay connected worldwide with instant travel eSIMs."
    }
  },
  {
    key: "portfolio.pride.facts",
    label: "PrideTrade highlights",
    group: "Portfolio",
    type: "statistics",
    order: 231,
    fields: {
      heading: "At launch",
      items: [
        {
          label: "Multi-Currency",
          value: "USD, EUR, GBP & NGN accounts"
        },
        {
          label: "Digital Assets",
          value: "Instant crypto & stablecoin trading"
        },
        {
          label: "Global Utility",
          value: "Gift cards & international travel eSIMs"
        }
      ]
    }
  },
  {
    key: "portfolio.pride.highlights",
    label: "PrideTrade capabilities",
    group: "Portfolio",
    type: "featureGrid",
    order: 232,
    fields: {
      eyebrow: "Platform Capabilities",
      heading: "A global account, not just a trading desk.",
      subheading: "The scope the platform is being built to, not a claim that any of it is live today.",
      items: [
        {
          icon: "Globe",
          title: "Multi-Currency Accounts & Cross-Border Payments",
          description: "Hold and convert USD, EUR, GBP, and NGN in dedicated virtual accounts, send international payouts, and receive global payments seamlessly."
        },
        {
          icon: "BarChart3",
          title: "Cryptocurrency & Stablecoin Trading",
          description: "Buy, sell, and swap BTC, ETH, USDT, and major digital assets with transparent live rates, instant Naira settlement, and allowlisted withdrawal security."
        },
        {
          icon: "Gift",
          title: "Gift Card Exchange",
          description: "Buy and redeem major international retail, gaming, and lifestyle gift cards at competitive rates with instant wallet payout."
        },
        {
          icon: "Smartphone",
          title: "Global Travel eSIMs & Compliance",
          description: "Activate instant international mobile data plans in 150+ countries with zero roaming fees, backed by built-in KYC, AML, and real-time transaction screening."
        }
      ]
    }
  },
  {
    key: "portfolio.index",
    label: "Products page",
    group: "Portfolio",
    type: "hero",
    order: 200,
    fields: {
      eyebrow: "ENICE Products",
      heading: "Products built by ENICE Group",
      subheading: "Payments, financial services, business communication, and digital commerce. Each product runs on the same infrastructure and is built to operate at scale."
    }
  },
  {
    key: "portfolio.pulsepay",
    label: "PulsePay page",
    group: "Portfolio",
    type: "hero",
    order: 210,
    fields: {
      eyebrow: "Digital Banking & Financial Platform",
      heading: "PulsePay",
      subheading: "A modern financial technology platform that makes everyday payments, money management and financial control easier."
    }
  },
  /*
   * The bands *inside* each product page, previously hardcoded in the route components.
   *
   * Migration 11 made each product page's header editable and stopped there, so the capability
   * grids, the facts strips, the sector tiles and the compliance pills below them still needed a
   * deploy to change, which is the content that moves most on a product page. Each band is an
   * existing section type, so the admin form and the sanitiser already understand it, and each
   * component keeps its built-in copy as the fallback. Migration 13 seeds the same rows into
   * existing databases.
   *
   * `sort_order` follows the order the bands appear on their page, inside the block already
   * reserved for that page by migration 11 (210 PulsePay, 220 PulseAssist, 230 ePulse, 240 PRIDE and 250 DevaPay, all since removed).
   */
  {
    key: "portfolio.pulsepay.stats",
    label: "PulsePay facts strip",
    group: "Portfolio",
    type: "statistics",
    order: 211,
    fields: {
      heading: "PulsePay at a glance",
      // Only figures that can be checked: `< 5s, Card issuance time` was removed from this strip
      // because there is no published benchmark behind it.
      items: [
        { value: "Naira & USD", label: "Card currencies" },
        { value: "2", label: "Currency rails (NGN + USD)" },
        { value: "Every account", label: "KYC screening" }
      ]
    }
  },
  {
    key: "portfolio.pulsepay.features",
    label: "PulsePay capabilities",
    group: "Portfolio",
    type: "featureGrid",
    order: 212,
    fields: {
      eyebrow: "Platform Capabilities",
      heading: "Everything a modern payments stack should be.",
      subheading: "PulsePay covers the whole of everyday money: accounts, transfers, cards, bills, protection and a built-in assistant, in one platform.",
      items: [
        {
          icon: "Send",
          title: "Instant Transfer and Payments",
          description: "Send and receive money instantly across Nigerian bank accounts or between PulsePay wallets with zero friction."
        },
        {
          icon: "Receipt",
          title: "Bills, Airtime & Utilities",
          description: "Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules."
        },
        {
          icon: "CreditCard",
          title: "Virtual Dollar Cards",
          description: "Issue virtual USD cards in seconds for seamless international subscriptions, global checkouts, and secure online payments."
        },
        {
          icon: "PieChart",
          title: "Money Manager",
          description: "Track spending, categorize expenses, and monitor your cashflow in real time to stay in complete control of your personal finances."
        },
        {
          icon: "Vault",
          title: "Smart Vault",
          description: "Automate your savings and lock away funds toward specific financial goals while managing your money effortlessly."
        },
        {
          icon: "Sparkles",
          title: "Financial AI Assistant",
          description: "Get personalized financial insights and execute transfers, savings, or bill payments using natural voice and text commands."
        },
        {
          icon: "ShieldCheck",
          title: "Financial Security and Protection",
          description: "Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer."
        }
      ]
    }
  },
  {
    key: "portfolio.pulsepay.compliance",
    label: "PulsePay compliance",
    group: "Portfolio",
    type: "featureGrid",
    order: 213,
    fields: {
      eyebrow: "Compliance & Regulation",
      heading: "Built for regulated markets from the ground up.",
      subheading: "PulsePay operates within Nigeria's regulatory framework, with row-level security, KYC screening on every account, and audit logging of privileged actions. ",
      // A plain list of mechanism names rendered as pills, so only each row's title is read.
      items: [
        { title: "Row-Level Security" },
        { title: "Tenant Isolation" },
        { title: "Audit Logging" },
        { title: "KYC Screening" }
      ]
    }
  },
  {
    key: "contact.details",
    label: "Contact details",
    group: "Contact",
    type: "contact",
    order: 210,
    fields: {
      eyebrow: "Corporate Engagement",
      heading: "Get in Touch",
      subheading: "Reach the ENICE Group team about product access, platform integration, enterprise licensing, or technology partnerships.",
      email: "corporate@enicehq.com",
      showForm: true
    }
  }
];
var SYSTEM_PAGES = [
  { path: "/", title: "Home", summary: "The ENICE Group homepage." },
  { path: "/about", title: "About ENICE Group", summary: "Company story, mission, and approach." },
  { path: "/portfolio", title: "Products", summary: "The ENICE Group product portfolio." },
  { path: "/portfolio/pulsepay", title: "PulsePay", summary: "Virtual payment platform." },
  {
    path: "/portfolio/pride",
    title: "PrideTrade",
    summary: "Digital asset trading and custody."
  },
  { path: "/contact", title: "Contact", summary: "Enquiry form and contact details." },
  { path: "/roadmap", title: "Product Roadmap", summary: "Milestones and what is next." },
  { path: "/blog", title: "Blog and Updates", summary: "The blog, news, and announcements index." },
  { path: "/docs", title: "API Documentation", summary: "ENICE Core API reference." },
  { path: "/status", title: "System Status", summary: "Live availability of the API and website." },
  { path: "/privacy", title: "Privacy Policy", summary: "Legal \u2014 privacy." },
  { path: "/terms", title: "Terms of Service", summary: "Legal \u2014 terms." },
  { path: "/compliance", title: "Regulatory Compliance", summary: "Legal \u2014 compliance." }
];
async function seedWebsiteDefaults() {
  const sql = db();
  const defaults = defaultSettings();
  const settingsRows = [
    ["design", defaults.design],
    ["header", defaults.header],
    ["footer", defaults.footer],
    ["seo", defaults.seo],
    [
      "general",
      {
        announcementBarEnabled: defaults.announcementBarEnabled,
        maintenanceNotice: defaults.maintenanceNotice
      }
    ]
  ];
  for (const [key, value] of settingsRows) {
    await sql`
      INSERT INTO site_settings (key, value) VALUES (${key}, ${json(value)})
      ON CONFLICT (key) DO NOTHING
    `;
  }
  for (const section of DEFAULT_SECTIONS) {
    await sql`
      INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
      VALUES (
        ${section.key}, ${section.label}, ${section.group}, ${section.type}, true, ${"published"},
        ${json(sanitizeSectionFields(section.type, section.fields))}, ${section.order}
      )
      ON CONFLICT (key) DO NOTHING
    `;
  }
  for (const page of SYSTEM_PAGES) {
    await sql`
      INSERT INTO cms_pages (
        id, path, title, summary, status, sections, seo, system_route, published_at
      ) VALUES (
        ${newId()}, ${page.path}, ${page.title}, ${page.summary}, ${"published"},
        ${json([])}, ${json({})}, true, now()
      )
      ON CONFLICT (path) DO NOTHING
    `;
  }
}

// api-src/lib/repo/copy-fixes.ts
var MARKER = "copy_fixes_pridetrade_v1";
var REPLACEMENTS = [
  // ── Coupling claims: PrideTrade is not part of PulsePay's ecosystem ──
  [
    "PrideTrade is built into the same ecosystem as PulsePay. Move between crypto and traditional finance from a single account.",
    "PrideTrade runs on its own infrastructure, separate from PulsePay. One account for trading, custody and transfers."
  ],
  [
    "PRIDE is built into the same ecosystem as PulsePay. Move between crypto and traditional finance from a single account.",
    "PrideTrade runs on its own infrastructure, separate from PulsePay. One account for trading, custody and transfers."
  ],
  [
    "PulsePay is our digital payments platform and PRIDE is our digital asset platform, both running on the same shared infrastructure.",
    "PulsePay is our digital payments platform and PrideTrade is our digital asset platform. They are separate products, each on its own infrastructure."
  ],
  [
    "PulsePay is our digital payments platform and PrideTrade is our digital asset platform, both running on the same shared infrastructure.",
    "PulsePay is our digital payments platform and PrideTrade is our digital asset platform. They are separate products, each on its own infrastructure."
  ],
  [
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PRIDE covers trading and custody of digital assets in the same account.",
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PrideTrade covers trading and custody of digital assets in its own account."
  ],
  [
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PrideTrade covers trading and custody of digital assets in the same account.",
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PrideTrade covers trading and custody of digital assets in its own account."
  ],
  ["built on the same ledger as PulsePay.", "built on its own ledger and controls."],
  ["inside the same account as PulsePay.", "from one account."],
  ["while staying connected to the broader ENICE ecosystem.", "from one account."],
  ["fully integrated across the broader ENICE Group ecosystem.", "from one account."],
  [
    "Trading and custody for digital assets inside the same account, so a balance can move between payment rails and asset rails without leaving the platform.",
    "Trading and custody for digital assets in one account, with transfers between assets handled in the same place."
  ],
  [
    "Early access to the digital asset platform for users already holding funds on PulsePay, ahead of the public launch.",
    "Early access to the digital asset platform ahead of the public launch."
  ],
  [
    "Trading, custody and cross-ecosystem transfers open to PulsePay account holders.",
    "Trading, custody and transfers open to early-access accounts."
  ],
  [
    "Move value between the payment and asset sides of the ecosystem without leaving ENICE or repeating identity checks.",
    "Move digital assets between your own accounts and external wallets, with identity checks already on file."
  ],
  [
    "Move between PrideTrade and PulsePay without leaving the ENICE stack: one account, every service.",
    "Keep trading, custody and transfers in one place, with your own ledger and controls."
  ],
  ["Shared Ecosystem Framework", "Shared Engineering Standards"],
  [
    "The unified AI pipeline, ledger, and compliance backbone that now underpins every ENICE product.",
    "The engineering, audit and security standards applied across every ENICE project."
  ],
  ["Same KYC and monitoring as PulsePay", "KYC and monitoring built in from day one"],
  ["Cross-ecosystem transfers", "Asset transfers"],
  ["Cross-Ecosystem Transfers", "Transfers"],
  ["cross-ecosystem digital finance", "digital asset trading and custody"],
  ["cross-ecosystem transfers", "asset transfers"],
  ["Same KYC and monitoring as PulsePay", "KYC and monitoring built in from day one"],
  // ── The brand rename, last: it must not run before the sentences above are matched ──
  ["PRIDE", "PrideTrade"]
];
async function applyCopyFixes() {
  const sql = db();
  const existing = await sql`
    SELECT key FROM site_settings WHERE key = ${MARKER}
  `;
  if (existing.length > 0) return;
  for (const [from, to] of REPLACEMENTS) {
    await sql`
      UPDATE site_sections
         SET fields = replace(fields::text, ${from}, ${to})::jsonb,
             label  = replace(label, ${from}, ${to})
       WHERE fields::text LIKE ${"%" + from + "%"} OR label LIKE ${"%" + from + "%"}
    `;
    await sql`
      UPDATE site_settings
         SET value = replace(value::text, ${from}, ${to})::jsonb
       WHERE value::text LIKE ${"%" + from + "%"}
    `;
  }
  await sql`
    INSERT INTO site_settings (key, value) VALUES (${MARKER}, ${JSON.stringify({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}
var PULSEPAY_MARKER = "copy_fixes_pulsepay_banking_v1";
var PULSEPAY_FEATURES = [
  {
    icon: "Landmark",
    title: "Instant Naira Bank Accounts",
    description: "Get a dedicated Nigerian bank account in minutes to receive salaries, collect payments, and hold funds securely."
  },
  {
    icon: "Send",
    title: "Fast Transfers & P2P Payments",
    description: "Send money instantly to any Nigerian bank account or transfer between PulsePay wallets with zero friction."
  },
  {
    icon: "CreditCard",
    title: "Naira & USD Virtual Cards",
    description: "Issue Naira and USD virtual cards in seconds for seamless local checkouts, international subscriptions, and global online spend."
  },
  {
    icon: "Receipt",
    title: "Bills, Airtime & Utilities",
    description: "Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules."
  },
  {
    icon: "ShieldCheck",
    title: "Built-in KYC & Fraud Protection",
    description: "Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer."
  },
  {
    icon: "Sparkles",
    title: "Fin AI Financial Assistant",
    description: "Track spending, get smart cashflow insights, and execute transfers or bill payments using natural voice and text commands."
  }
];
async function applyPulsePayCopy() {
  const sql = db();
  const existing = await sql`
    SELECT key FROM site_settings WHERE key = ${PULSEPAY_MARKER}
  `;
  if (existing.length > 0) return;
  await sql`
    UPDATE site_sections
       SET fields = ${json({
    eyebrow: "Digital Banking & Financial Platform",
    heading: "PulsePay",
    subheading: "A complete digital banking platform for everyday money\u2014open instant Naira accounts, send fast transfers, pay bills, spend globally with Naira and USD virtual cards, and manage your money with Fin, your built-in AI financial assistant."
  })}
     WHERE key = 'portfolio.pulsepay'
  `;
  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
    eyebrow: "Platform Capabilities",
    heading: "Everything a modern payments stack should be.",
    subheading: "PulsePay covers the whole of everyday money: accounts, transfers, cards, bills, protection and a built-in assistant, in one platform.",
    items: PULSEPAY_FEATURES
  })}
     WHERE key = 'portfolio.pulsepay.features'
  `;
  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(
             fields,
             '{subheading}',
             to_jsonb(
               'PulsePay operates within Nigeria''s regulatory framework, with row-level security, KYC screening on every account, and audit logging of privileged actions.'::text
             )
           )
     WHERE key = 'portfolio.pulsepay.compliance'
  `;
  await sql`
    UPDATE site_sections
       SET fields = replace(
             fields::text,
             ' PulsePay holds no third-party security certification today, and we will tell you so directly rather than imply otherwise.',
             ''
           )::jsonb
     WHERE fields::text LIKE '%third-party security certification%'
  `;
  await sql`
    INSERT INTO site_settings (key, value) VALUES (${PULSEPAY_MARKER}, ${JSON.stringify({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}
var PRIDE_MARKER = "copy_fixes_pridetrade_platform_v1";
var PRIDE_CAPABILITIES = [
  {
    icon: "Globe",
    title: "Multi-Currency Accounts & Cross-Border Payments",
    description: "Hold and convert USD, EUR, GBP, and NGN in dedicated virtual accounts, send international payouts, and receive global payments seamlessly."
  },
  {
    icon: "BarChart3",
    title: "Cryptocurrency & Stablecoin Trading",
    description: "Buy, sell, and swap BTC, ETH, USDT, and major digital assets with transparent live rates, instant Naira settlement, and allowlisted withdrawal security."
  },
  {
    icon: "Gift",
    title: "Gift Card Exchange",
    description: "Buy and redeem major international retail, gaming, and lifestyle gift cards at competitive rates with instant wallet payout."
  },
  {
    icon: "Smartphone",
    title: "Global Travel eSIMs & Compliance",
    description: "Activate instant international mobile data plans in 150+ countries with zero roaming fees, backed by built-in KYC, AML, and real-time transaction screening."
  }
];
async function applyPrideTradeCopy() {
  const sql = db();
  const existing = await sql`
    SELECT key FROM site_settings WHERE key = ${PRIDE_MARKER}
  `;
  if (existing.length > 0) return;
  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
    eyebrow: "Multi-Currency & Digital Assets",
    heading: "PrideTrade",
    subheading: "ENICE Group's global multi-currency and digital asset platform\u2014hold USD, EUR, GBP, and Naira accounts, send cross-border payments, trade cryptocurrencies, buy and sell gift cards, and stay connected worldwide with instant travel eSIMs."
  })}
     WHERE key = 'portfolio.pride'
  `;
  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
    heading: "At launch",
    items: [
      { label: "Multi-Currency", value: "USD, EUR, GBP & NGN accounts" },
      { label: "Digital Assets", value: "Instant crypto & stablecoin trading" },
      { label: "Global Utility", value: "Gift cards & international travel eSIMs" }
    ]
  })}
     WHERE key = 'portfolio.pride.facts'
  `;
  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
    eyebrow: "Platform Capabilities",
    heading: "A global account, not just a trading desk.",
    subheading: "The scope the platform is being built to, not a claim that any of it is live today.",
    items: PRIDE_CAPABILITIES
  })}
     WHERE key = 'portfolio.pride.highlights'
  `;
  await sql`
    UPDATE site_sections
       SET fields = replace(fields::text, 'Same ledger', 'Own ledger')::jsonb
     WHERE fields::text LIKE '%Same ledger%'
  `;
  await sql`
    INSERT INTO site_settings (key, value) VALUES (${PRIDE_MARKER}, ${JSON.stringify({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}
async function normalizeSectionFields() {
  const sql = db();
  await sql`
    UPDATE site_sections
       SET fields = (fields #>> '{}')::jsonb
     WHERE jsonb_typeof(fields) = 'string'
  `;
}
var PORTFOLIO_MARKER = "copy_fixes_portfolio_growth_v1";
var PORTFOLIO_PAIRS = [
  [
    "Two products, held to the same standard of engineering",
    "A growing portfolio, held to one standard of engineering"
  ],
  [
    "Two separate products, each designed, built and operated by ENICE on infrastructure we run ourselves.",
    "PulsePay and PrideTrade are the first. Each is designed, built and operated by ENICE on its own infrastructure, and the portfolio is built to grow."
  ],
  ["Two products, one platform", "The products we run today"],
  [
    "Payments and digital assets. Two products, each built and run on its own infrastructure, to operate at scale.",
    "Payments and digital assets today, with more to come. Each product is built and run on its own infrastructure, to operate at scale."
  ],
  ["Two platforms, one foundation.", "Built one at a time, to one standard."],
  [
    "Payments and digital assets, built on the same ledger, compliance and infrastructure.",
    "Payments and digital assets today, with more in development. Each product stands on its own."
  ],
  [
    "Shared identity, compliance and settlement run across both products, built to",
    "Each product runs its own identity, compliance and settlement stack, built to"
  ],
  [
    "PulsePay and PrideTrade, built and operated by ENICE Group. PulsePay is in pilot ahead of general availability; PrideTrade opens its waitlist ahead of launch.",
    "PulsePay and PrideTrade today, built and operated by ENICE Group. PulsePay is in pilot ahead of general availability; PrideTrade opens its waitlist ahead of launch, with more products in development."
  ],
  [
    "PrideTrade for trading and custody. Two separate products.",
    "PrideTrade for trading and custody. Each runs on its own infrastructure."
  ]
];
async function applyPortfolioCopy() {
  const sql = db();
  const existing = await sql`
    SELECT key FROM site_settings WHERE key = ${PORTFOLIO_MARKER}
  `;
  if (existing.length > 0) return;
  for (const [from, to] of PORTFOLIO_PAIRS) {
    await sql`
      UPDATE site_sections
         SET fields = replace(fields::text, ${from}, ${to})::jsonb
       WHERE fields::text LIKE ${"%" + from + "%"}
    `;
  }
  await sql`
    INSERT INTO site_settings (key, value) VALUES (${PORTFOLIO_MARKER}, ${json({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}
var HOME_MARKER = "copy_fixes_home_products_v1";
var HOME_PAIRS = [
  ["Start with the product you need, or run both together", "Start with the product you need"],
  [
    "Both products are built on the same ENICE Engine, so payments and digital assets share one secure foundation.",
    "PulsePay and PrideTrade today, each standing on its own. More products are in development."
  ],
  ["Start with the product you need, or run all three together", "Start with the product you need"],
  [
    "Every product is built on the same ENICE Engine, so payments, conversations and email share one secure foundation.",
    "PulsePay and PrideTrade today, each standing on its own. More products are in development."
  ]
];
async function applyHomeCopy() {
  const sql = db();
  const existing = await sql`
    SELECT key FROM site_settings WHERE key = ${HOME_MARKER}
  `;
  if (existing.length > 0) return;
  for (const [from, to] of HOME_PAIRS) {
    await sql`
      UPDATE site_sections
         SET fields = replace(fields::text, ${from}, ${to})::jsonb
       WHERE fields::text LIKE ${"%" + from + "%"}
    `;
  }
  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(fields, '{items}', '[]'::jsonb)
     WHERE key = 'home.products'
  `;
  await sql`
    INSERT INTO site_settings (key, value) VALUES (${HOME_MARKER}, ${json({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}
var APPROVED_PULSEPAY_COPY_MARKER = "copy_fixes_pulsepay_approved_copy_v1";
var APPROVED_PULSEPAY_FEATURES = [
  {
    icon: "Send",
    title: "Instant Transfer and Payments",
    description: "Send and receive money instantly across Nigerian bank accounts or between PulsePay wallets with zero friction."
  },
  {
    icon: "Receipt",
    title: "Bills, Airtime & Utilities",
    description: "Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules."
  },
  {
    icon: "CreditCard",
    title: "Virtual Dollar Cards",
    description: "Issue virtual USD cards in seconds for seamless international subscriptions, global checkouts, and secure online payments."
  },
  {
    icon: "PieChart",
    title: "Money Manager",
    description: "Track spending, categorize expenses, and monitor your cashflow in real time to stay in complete control of your personal finances."
  },
  {
    icon: "Vault",
    title: "Smart Vault",
    description: "Automate your savings and lock away funds toward specific financial goals while managing your money effortlessly."
  },
  {
    icon: "Sparkles",
    title: "Financial AI Assistant",
    description: "Get personalized financial insights and execute transfers, savings, or bill payments using natural voice and text commands."
  },
  {
    icon: "ShieldCheck",
    title: "Financial Security and Protection",
    description: "Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer."
  }
];
async function applyApprovedPulsePayCopy() {
  const sql = db();
  const existing = await sql`
    SELECT key FROM site_settings WHERE key = ${APPROVED_PULSEPAY_COPY_MARKER}
  `;
  if (existing.length > 0) return;
  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(
         fields,
         '{subheading}',
         to_jsonb('A modern financial technology platform that makes everyday payments, money management and financial control easier.'::text)
       ),
       updated_at = now()
     WHERE key = 'portfolio.pulsepay'
  `;
  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(fields, '{items}', ${json(APPROVED_PULSEPAY_FEATURES)}),
           updated_at = now()
     WHERE key = 'portfolio.pulsepay.features'
  `;
  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(fields, '{items}', (
         SELECT jsonb_agg(
           CASE WHEN item->>'url' = '/portfolio/pulsepay'
             THEN jsonb_set(
               item,
               '{description}',
               to_jsonb('A virtual payment platform for modern commerce: instant Naira and USD card issuance, digital wallets and fast peer-to-peer transfers built for businesses and individuals.'::text)
             )
             ELSE item
           END
           ORDER BY ord
         )
         FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb)) WITH ORDINALITY AS t(item, ord)
       )),
       updated_at = now()
     WHERE key = 'home.portfolio'
       AND fields->'items' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
  `;
  await sql`
    UPDATE site_sections
       SET fields = replace(
         replace(
           replace(
             fields::text,
             'Programmable wallets, instant virtual card issuance, and embedded compliance controls, rolled out to a wider pilot group across West Africa.',
             'Digital wallets, instant virtual card issuance, and compliance controls, rolled out to a wider pilot group across West Africa.'
           ),
           'Multi-currency wallet rails, programmable spend controls, and embedded treasury operations opening to all businesses.',
           'Multi-currency wallet rails and treasury operations opening to all businesses.'
         ),
         'Multi-currency wallet rails, programmable spend controls, and embedded treasury operations for the payment platform.',
         'Multi-currency wallet rails and treasury operations opening to all businesses.'
       )::jsonb,
       updated_at = now()
     WHERE key = 'home.roadmap'
       AND (fields::text LIKE '%Programmable wallets%'
         OR fields::text LIKE '%programmable spend controls%')
  `;
  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(
         fields,
         '{heading}',
         to_jsonb('We build technology products. [[Then we operate them.]]'::text)
       ),
       updated_at = now()
     WHERE key = 'about.hero'
       AND replace(replace(fields->>'heading', '[[', ''), ']]', '')
             LIKE 'We build technology products. Then we operate them. Then we operate them.%'
  `;
  await sql`
    INSERT INTO site_settings (key, value)
    VALUES (${APPROVED_PULSEPAY_COPY_MARKER}, ${json({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}
var PORTFOLIO_BAND_MARKER = "copy_fixes_portfolio_band_v1";
async function applyPortfolioBandCopy() {
  const sql = db();
  const existing = await sql`
    SELECT key FROM site_settings WHERE key = ${PORTFOLIO_BAND_MARKER}
  `;
  if (existing.length > 0) return;
  await sql`
    UPDATE site_sections
       SET fields = fields
         || jsonb_build_object(
              'eyebrow', 'Products & technology',
              'heading', 'A growing portfolio, held to one standard of engineering',
              'subheading', 'PulsePay and PrideTrade are the first. Each is designed, built and operated by ENICE on its own infrastructure, and the portfolio is built to grow.'
            )
     WHERE key = 'home.portfolio'
  `;
  await sql`
    INSERT INTO site_settings (key, value) VALUES (${PORTFOLIO_BAND_MARKER}, ${json({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}

// api-src/lib/repo/admins.ts
function mapAdmin(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    title: row.title,
    avatarUrl: row.avatar_url,
    role: ADMIN_ROLES.includes(row.role) ? row.role : "editor",
    status: row.status === "active" ? "active" : row.status === "suspended" ? "suspended" : "invited",
    twoFactorEnabled: row.totp_enabled,
    lastLoginAt: isoOrNull(row.last_login_at),
    createdAt: iso(row.created_at),
    invitePending: row.password_hash === null && row.invite_expires_at !== null && row.invite_expires_at.getTime() > Date.now()
  };
}
var ADMIN_COLUMNS = `
  id, email, name, title, avatar_url, role, status, totp_enabled,
  last_login_at, created_at, invite_expires_at, password_hash
`;
async function listAdmins() {
  const sql = db();
  const rows = await sql`
    SELECT ${sql.unsafe(ADMIN_COLUMNS)} FROM admin_users
    ORDER BY
      CASE role WHEN 'owner' THEN 0 WHEN 'administrator' THEN 1 ELSE 2 END,
      name ASC, email ASC
  `;
  return rows.map(mapAdmin);
}
async function getAdmin(id) {
  const sql = db();
  const rows = await sql`
    SELECT ${sql.unsafe(ADMIN_COLUMNS)} FROM admin_users WHERE id = ${id}
  `;
  return rows[0] ? mapAdmin(rows[0]) : null;
}
var INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
async function inviteAdmin(input, actor) {
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw badRequest("Enter a valid email address.");
  }
  const role = typeof input.role === "string" ? input.role : "editor";
  if (!ADMIN_ROLES.includes(role)) {
    throw badRequest(`Role must be one of: ${ADMIN_ROLES.join(", ")}.`);
  }
  if (!canManageRole(actor.role, role)) {
    throw badRequest(
      `As ${ROLE_META[actor.role].label} you can only invite administrators below your own level.`
    );
  }
  const existing = await db()`SELECT id FROM admin_users WHERE email = ${email}`;
  if (existing.length > 0) throw conflict("An administrator with that email already exists.");
  const id = newId();
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
  await db()`
    INSERT INTO admin_users (
      id, email, name, title, role, status, invite_token_hash, invite_expires_at,
      must_change_password
    ) VALUES (
      ${id}, ${email}, ${sanitizeText(input.name, 120)}, ${sanitizeText(input.title, 120)},
      ${role}, ${"invited"}, ${sha2562(token)}, ${expiresAt}, true
    )
  `;
  const admin = await getAdmin(id);
  if (!admin) throw new Error("Administrator disappeared immediately after insert.");
  return { admin, inviteToken: token, expiresAt: expiresAt.toISOString() };
}
async function acceptInvite(token, password) {
  if (typeof token !== "string" || !token) throw badRequest("This invitation link is not valid.");
  const policy = checkPassword(password);
  if (!policy.ok) throw badRequest(policy.error);
  const sql = db();
  const rows = await sql`
    SELECT id FROM admin_users
    WHERE invite_token_hash = ${sha2562(token)}
      AND invite_expires_at > now()
      AND password_hash IS NULL
  `;
  const row = rows[0];
  if (!row) {
    throw badRequest("This invitation link has expired or has already been used.");
  }
  await sql`
    UPDATE admin_users SET
      password_hash = ${await hashPassword(password)},
      password_updated_at = now(),
      must_change_password = false,
      status = 'active',
      invite_token_hash = NULL,
      invite_expires_at = NULL,
      failed_attempts = 0,
      locked_until = NULL,
      updated_at = now()
    WHERE id = ${row.id}
  `;
  const admin = await getAdmin(row.id);
  if (!admin) throw notFound("That administrator");
  return admin;
}
async function reissueInvite(id, actor) {
  const target = await getAdmin(id);
  if (!target) throw notFound("That administrator");
  if (target.id !== actor.id && !canManageRole(actor.role, target.role)) {
    throw badRequest("You cannot manage an administrator at or above your own level.");
  }
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
  await db()`
    UPDATE admin_users SET
      invite_token_hash = ${sha2562(token)},
      invite_expires_at = ${expiresAt},
      password_hash = NULL,
      must_change_password = true,
      status = CASE WHEN status = 'suspended' THEN 'suspended' ELSE 'invited' END,
      failed_attempts = 0,
      locked_until = NULL,
      updated_at = now()
    WHERE id = ${id}
  `;
  await revokeAllSessions(id);
  const admin = await getAdmin(id);
  if (!admin) throw notFound("That administrator");
  return { admin, inviteToken: token, expiresAt: expiresAt.toISOString() };
}
async function activeOwnerCount() {
  const rows = await db()`
    SELECT count(*)::text AS count FROM admin_users WHERE role = 'owner' AND status = 'active'
  `;
  return Number(rows[0]?.count ?? "0");
}
async function guardLastOwner(target, change) {
  if (target.role !== "owner" || target.status !== "active") return;
  if (await activeOwnerCount() > 1) return;
  throw badRequest(
    `${target.name || target.email} is the only active Owner, so they cannot be ${change}. Promote another administrator to Owner first.`
  );
}
async function updateAdmin(id, input, actor) {
  const target = await getAdmin(id);
  if (!target) throw notFound("That administrator");
  const isSelf = target.id === actor.id;
  if (!isSelf && !canManageRole(actor.role, target.role)) {
    throw badRequest("You cannot manage an administrator at or above your own level.");
  }
  let role = target.role;
  if (input.role !== void 0 && input.role !== target.role) {
    if (isSelf) throw badRequest("You cannot change your own role.");
    const requested = typeof input.role === "string" ? input.role : "";
    if (!ADMIN_ROLES.includes(requested)) {
      throw badRequest(`Role must be one of: ${ADMIN_ROLES.join(", ")}.`);
    }
    if (!canManageRole(actor.role, requested)) {
      throw badRequest("You cannot assign a role at or above your own level.");
    }
    await guardLastOwner(target, "demoted");
    role = requested;
  }
  let status = target.status;
  if (input.status !== void 0 && input.status !== target.status) {
    if (isSelf) throw badRequest("You cannot change your own account status.");
    const requested = typeof input.status === "string" ? input.status : "";
    if (!["active", "suspended"].includes(requested)) {
      throw badRequest("Status must be either active or suspended.");
    }
    if (requested === "suspended") await guardLastOwner(target, "suspended");
    status = requested === "active" && target.invitePending ? "invited" : requested;
  }
  await db()`
    UPDATE admin_users SET
      name = ${input.name === void 0 ? target.name : sanitizeText(input.name, 120)},
      title = ${input.title === void 0 ? target.title : sanitizeText(input.title, 120)},
      avatar_url = ${input.avatarUrl === void 0 ? target.avatarUrl : sanitizeUrl(input.avatarUrl) ?? null},
      role = ${role},
      status = ${status},
      updated_at = now()
    WHERE id = ${id}
  `;
  if (status === "suspended") await revokeAllSessions(id);
  const updated = await getAdmin(id);
  if (!updated) throw notFound("That administrator");
  return updated;
}
async function deleteAdmin(id, actor) {
  const target = await getAdmin(id);
  if (!target) throw notFound("That administrator");
  if (target.id === actor.id) throw badRequest("You cannot remove your own account.");
  if (!canManageRole(actor.role, target.role)) {
    throw badRequest("You cannot remove an administrator at or above your own level.");
  }
  await guardLastOwner(target, "removed");
  await db()`DELETE FROM admin_users WHERE id = ${id}`;
  return target;
}
async function changeOwnPassword(actor, currentPassword, newPassword) {
  const sql = db();
  const rows = await sql`
    SELECT password_hash FROM admin_users WHERE id = ${actor.id}
  `;
  const hash = rows[0]?.password_hash ?? null;
  if (typeof currentPassword !== "string" || !await verifyPassword(currentPassword, hash)) {
    throw badRequest("Your current password is not correct.");
  }
  const policy = checkPassword(newPassword);
  if (!policy.ok) throw badRequest(policy.error);
  if (currentPassword === newPassword) {
    throw badRequest("Choose a password different from your current one.");
  }
  await sql`
    UPDATE admin_users SET
      password_hash = ${await hashPassword(newPassword)},
      password_updated_at = now(),
      must_change_password = false,
      updated_at = now()
    WHERE id = ${actor.id}
  `;
  await revokeAllSessions(actor.id, actor.sessionId);
}
async function updateOwnProfile(actor, input) {
  await db()`
    UPDATE admin_users SET
      name = ${input.name === void 0 ? actor.name : sanitizeText(input.name, 120)},
      title = ${input.title === void 0 ? actor.title : sanitizeText(input.title, 120)},
      avatar_url = ${input.avatarUrl === void 0 ? actor.avatarUrl : sanitizeUrl(input.avatarUrl) ?? null},
      updated_at = now()
    WHERE id = ${actor.id}
  `;
  const updated = await getAdmin(actor.id);
  if (!updated) throw notFound("Your account");
  return updated;
}
async function twoFactorStatus(userId) {
  const rows = await db()`
    SELECT totp_enabled, totp_confirmed_at, recovery_codes FROM admin_users WHERE id = ${userId}
  `;
  const row = rows[0];
  if (!row) throw notFound("Your account");
  return {
    enabled: row.totp_enabled,
    confirmedAt: isoOrNull(row.totp_confirmed_at),
    recoveryCodesRemaining: (row.recovery_codes ?? []).filter((code) => code.usedAt === null).length
  };
}
async function verifyOwnPassword(userId, password) {
  const rows = await db()`
    SELECT password_hash FROM admin_users WHERE id = ${userId}
  `;
  if (typeof password !== "string") return false;
  return verifyPassword(password, rows[0]?.password_hash ?? null);
}

// api-src/lib/repo/knowledge.ts
var COLUMNS = `id, title, body, source_kind, source_name, source_url, storage_key,
  status, tags, created_by_email, updated_by_email, created_at, updated_at`;
function mapEntry(row) {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    sourceKind: row.source_kind,
    sourceName: row.source_name,
    sourceUrl: row.source_url,
    status: row.status,
    tags: row.tags ?? [],
    characters: row.body.length,
    createdByEmail: row.created_by_email,
    updatedByEmail: row.updated_by_email,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at)
  };
}
function sanitizeTags2(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of value.slice(0, 30)) {
    const tag = sanitizeText(entry, 40);
    if (tag) seen.add(tag);
  }
  return [...seen];
}
function buildSearchText(title, body) {
  return `${title} ${title} ${body}`.trim();
}
async function listKnowledge(query = {}) {
  const sql = db();
  const limit = Math.min(Math.max(query.limit ?? 50, 1), 200);
  const offset = Math.max(query.offset ?? 0, 0);
  const search = query.search?.trim();
  const where = [
    query.status ? sql`AND status = ${query.status}` : sql``,
    search ? sql`AND (
            to_tsvector('english', search_text) @@ websearch_to_tsquery('english', ${search})
            OR title ILIKE ${`%${search}%`}
          )` : sql``
  ];
  const rows = await sql`
    SELECT ${sql.unsafe(COLUMNS)} FROM knowledge_entries
    WHERE true ${where[0]} ${where[1]}
    ORDER BY updated_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
  const counted = await sql`
    SELECT count(*)::text AS count FROM knowledge_entries
    WHERE true ${where[0]} ${where[1]}
  `;
  return { entries: rows.map(mapEntry), total: Number(counted[0]?.count ?? "0") };
}
async function getKnowledge(id) {
  const rows = await db()`
    SELECT ${db().unsafe(COLUMNS)} FROM knowledge_entries WHERE id = ${id}
  `;
  return rows[0] ? mapEntry(rows[0]) : null;
}
async function knowledgeStats() {
  const rows = await db()`
    SELECT count(*)::text AS total,
           count(*) FILTER (WHERE status = 'active')::text AS active
    FROM knowledge_entries
  `;
  return { total: Number(rows[0]?.total ?? "0"), active: Number(rows[0]?.active ?? "0") };
}
function cleanStatus(value, fallback) {
  return value === "active" || value === "disabled" ? value : fallback;
}
async function createKnowledge(input, actor) {
  const title = sanitizeText(input.title, 200);
  const body = sanitizeMultilineText(input.body, KNOWLEDGE_MAX_CHARS);
  if (!title && !body) {
    throw badRequest("A knowledge entry needs a title or some text.");
  }
  const sql = db();
  const id = newId();
  const rows = await sql`
    INSERT INTO knowledge_entries (
      id, title, body, source_kind, source_name, source_url, storage_key,
      status, tags, search_text, created_by_email, updated_by_email
    ) VALUES (
      ${id}, ${title}, ${body}, ${input.sourceKind ?? "note"},
      ${input.sourceName ?? null}, ${input.sourceUrl ?? null}, ${input.storageKey ?? null},
      ${cleanStatus(input.status, "active")}, ${sanitizeTags2(input.tags)},
      ${buildSearchText(title, body)}, ${actor.email}, ${actor.email}
    )
    RETURNING ${sql.unsafe(COLUMNS)}
  `;
  return mapEntry(rows[0]);
}
async function updateKnowledge(id, input, actor) {
  const existing = await getKnowledge(id);
  if (!existing) throw notFound("That knowledge entry");
  const title = input.title === void 0 ? existing.title : sanitizeText(input.title, 200);
  const body = input.body === void 0 ? existing.body : sanitizeMultilineText(input.body, KNOWLEDGE_MAX_CHARS);
  const tags = input.tags === void 0 ? existing.tags : sanitizeTags2(input.tags);
  const status = input.status === void 0 ? existing.status : cleanStatus(input.status, existing.status);
  if (!title && !body) {
    throw badRequest("A knowledge entry needs a title or some text.");
  }
  const sql = db();
  const rows = await sql`
    UPDATE knowledge_entries SET
      title = ${title},
      body = ${body},
      tags = ${tags},
      status = ${status},
      search_text = ${buildSearchText(title, body)},
      updated_by_email = ${actor.email},
      updated_at = now()
    WHERE id = ${id}
    RETURNING ${sql.unsafe(COLUMNS)}
  `;
  return mapEntry(rows[0]);
}
async function deleteKnowledge(id) {
  const rows = await db()`
    DELETE FROM knowledge_entries WHERE id = ${id}
    RETURNING ${db().unsafe(COLUMNS)}
  `;
  if (!rows[0]) throw notFound("That knowledge entry");
  return { entry: mapEntry(rows[0]), storageKey: rows[0].storage_key };
}

// api-src/lib/repo/insights.ts
async function dashboardSnapshot() {
  await publishDueContent();
  const [
    counts,
    recentContent,
    recentAnnouncements,
    recentUpdates,
    upcoming,
    activity,
    knowledge,
    published
  ] = await Promise.all([
    contentCounts(),
    listContent({ limit: 6, sort: "recent" }),
    listContent({ kind: "announcement", limit: 4, sort: "recent" }),
    listContent({ kind: "update", limit: 5, sort: "recent" }),
    listContent({ status: "scheduled", limit: 5, sort: "recent" }),
    recentActivity(10),
    knowledgeStats(),
    lastPublishedAt()
  ]);
  const totalFor = (status) => counts.filter((row) => row.status === status).reduce((sum, row) => sum + row.count, 0);
  const byKind = Object.fromEntries(
    CONTENT_KINDS.map((kind) => [
      kind,
      {
        published: counts.find((r) => r.kind === kind && r.status === "published")?.count ?? 0,
        drafts: counts.find((r) => r.kind === kind && r.status === "draft")?.count ?? 0,
        scheduled: counts.find((r) => r.kind === kind && r.status === "scheduled")?.count ?? 0
      }
    ])
  );
  return {
    counts: {
      published: totalFor("published"),
      drafts: totalFor("draft"),
      scheduled: totalFor("scheduled"),
      archived: totalFor("archived"),
      knowledge: knowledge.active
    },
    byKind,
    recentContent: recentContent.items,
    recentAnnouncements: recentAnnouncements.items,
    recentUpdates: recentUpdates.items,
    upcoming: upcoming.items,
    activity,
    site: {
      // Reaching this code at all means the database answered, so the API is healthy.
      apiHealthy: true,
      databaseConfigured: isDatabaseConfigured(),
      lastPublishedAt: published
    }
  };
}
async function globalSearch(rawQuery, limit = 30) {
  const query = rawQuery.trim();
  if (query.length < 2) return [];
  const sql = db();
  const like = `%${query}%`;
  const perArea = Math.max(6, Math.ceil(limit / 2));
  const [content, knowledge] = await Promise.all([
    sql`
      SELECT id, kind, title, slug, excerpt, status, updated_at,
             (title ILIKE ${like}) AS exact
      FROM content_items
      WHERE title ILIKE ${like}
         OR slug ILIKE ${like}
         OR to_tsvector('english', search_text) @@ websearch_to_tsquery('english', ${query})
      ORDER BY exact DESC, updated_at DESC
      LIMIT ${perArea}
    `,
    sql`
      SELECT id, title, tags, updated_at FROM knowledge_entries
      WHERE title ILIKE ${like} OR body ILIKE ${like}
      ORDER BY updated_at DESC LIMIT ${perArea}
    `
  ]);
  const hits = [
    ...content.map((row) => {
      const kind = row.kind;
      const meta = CONTENT_KIND_META[kind];
      return {
        id: row.id,
        type: "content",
        kind: meta?.singular ?? row.kind,
        title: row.title || "(untitled)",
        subtitle: row.excerpt || `/${row.slug}`,
        status: row.status,
        href: `${meta?.route ?? "/admin/content/blog"}/${row.id}`,
        updatedAt: row.updated_at.toISOString()
      };
    }),
    ...knowledge.map((row) => ({
      id: row.id,
      type: "knowledge",
      kind: "Knowledge",
      title: row.title || "(untitled)",
      subtitle: row.tags?.length ? row.tags.join(" \xB7 ") : "Assistant knowledge",
      status: null,
      href: "/admin/knowledge",
      updatedAt: row.updated_at.toISOString()
    }))
  ];
  return hits.slice(0, limit);
}

// src/lib/waitlist.ts
var WAITLIST_INTERESTS = [
  { id: "transfers", label: "Instant transfers and payments" },
  { id: "airtime", label: "Airtime and data purchases" },
  { id: "dollar_cards", label: "Virtual dollar cards" },
  { id: "bills", label: "Bill payments" },
  { id: "rewards", label: "Cashback and rewards" },
  { id: "assistant", label: "Fin, your financial assistant" },
  { id: "savings", label: "Money management and savings" }
];
var INTEREST_IDS = WAITLIST_INTERESTS.map((i) => i.id);
function interestLabel(id) {
  return WAITLIST_INTERESTS.find((i) => i.id === id)?.label ?? id;
}
var WAITLIST_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "invited",
  "onboarded",
  "not_interested"
];
var WAITLIST_STATUS_LABEL = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  invited: "Invited",
  onboarded: "Onboarded",
  not_interested: "Not interested"
};
var WAITLIST_SEGMENTS = ["individual", "business", "developer"];

// api-src/lib/repo/waitlist.ts
var COLUMNS2 = `id, name, email, phone, interests, segment, status, consent, consent_at,
  unsubscribed_at, source, notes, last_contacted_at, notified_at, created_at, updated_at`;
function mapRow(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    interests: row.interests ?? [],
    segment: row.segment ?? null,
    status: row.status,
    consent: row.consent,
    consentAt: isoOrNull(row.consent_at),
    unsubscribedAt: isoOrNull(row.unsubscribed_at),
    source: row.source,
    notes: row.notes,
    lastContactedAt: isoOrNull(row.last_contacted_at),
    notifiedAt: isoOrNull(row.notified_at),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at)
  };
}
var SORTS = {
  newest: "created_at DESC",
  oldest: "created_at ASC",
  name: "lower(name) ASC"
};
function likePattern(term) {
  return `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}
function filters(sql, p) {
  const parts = [sql`TRUE`];
  const term = p.search?.trim();
  if (term) {
    const like = likePattern(term);
    const digits = term.replace(/\D/g, "");
    const variants = /* @__PURE__ */ new Set();
    if (digits.length >= 3) {
      variants.add(digits);
      if (digits.startsWith("0") && digits.length === 11) variants.add(`234${digits.slice(1)}`);
      if (digits.startsWith("234") && digits.length === 13) variants.add(`0${digits.slice(3)}`);
      if (digits.length >= 10) variants.add(digits.slice(-10));
    }
    const phoneClause = [...variants].map((v) => sql`phone LIKE ${likePattern(v)}`).reduce((acc, clause) => sql`${acc} OR ${clause}`, sql`FALSE`);
    parts.push(
      variants.size > 0 ? sql`(name ILIKE ${like} OR email ILIKE ${like} OR (${phoneClause}))` : sql`(name ILIKE ${like} OR email ILIKE ${like})`
    );
  }
  if (p.status && WAITLIST_STATUSES.includes(p.status)) {
    parts.push(sql`status = ${p.status}`);
  }
  if (p.segment === "none") parts.push(sql`segment IS NULL`);
  else if (p.segment && WAITLIST_SEGMENTS.includes(p.segment)) {
    parts.push(sql`segment = ${p.segment}`);
  }
  if (p.interest && WAITLIST_INTERESTS.some((i) => i.id === p.interest)) {
    parts.push(sql`${p.interest} = ANY(interests)`);
  }
  if (p.consent === "yes") parts.push(sql`consent AND unsubscribed_at IS NULL`);
  else if (p.consent === "no") parts.push(sql`NOT consent`);
  else if (p.consent === "unsubscribed") parts.push(sql`unsubscribed_at IS NOT NULL`);
  return parts.reduce((acc, part) => sql`${acc} AND ${part}`);
}
async function listWaitlist(p) {
  const sql = db();
  const where = filters(sql, p);
  const order = SORTS[p.sort ?? "newest"] ?? SORTS.newest;
  const limit = Math.min(Math.max(p.limit ?? 25, 1), 200);
  const offset = Math.max(p.offset ?? 0, 0);
  const [rows, count] = await Promise.all([
    sql`
      SELECT ${sql.unsafe(COLUMNS2)} FROM pulsepay_waitlist
      WHERE ${where}
      ORDER BY ${sql.unsafe(order)}
      LIMIT ${limit} OFFSET ${offset}
    `,
    sql`SELECT count(*)::text AS n FROM pulsepay_waitlist WHERE ${where}`
  ]);
  return { entries: rows.map(mapRow), total: Number(count[0]?.n ?? 0) };
}
async function exportWaitlist(p) {
  const sql = db();
  const where = filters(sql, p);
  const rows = await sql`
    SELECT ${sql.unsafe(COLUMNS2)} FROM pulsepay_waitlist
    WHERE ${where}
    ORDER BY created_at DESC
    LIMIT 50000
  `;
  return rows.map(mapRow);
}
async function waitlistStats() {
  const sql = db();
  const [totals, byStatus, byInterest] = await Promise.all([
    sql`
      SELECT count(*)::text AS total,
             count(*) FILTER (WHERE consent AND unsubscribed_at IS NULL)::text AS consented,
             count(*) FILTER (WHERE unsubscribed_at IS NOT NULL)::text AS unsub,
             count(*) FILTER (WHERE created_at > now() - interval '7 days')::text AS week
      FROM pulsepay_waitlist
    `,
    sql`
      SELECT status, count(*)::text AS n FROM pulsepay_waitlist GROUP BY status
    `,
    sql`
      SELECT unnest(interests) AS interest, count(*)::text AS n
      FROM pulsepay_waitlist GROUP BY 1
    `
  ]);
  const statusCounts = Object.fromEntries(WAITLIST_STATUSES.map((s) => [s, 0]));
  for (const r of byStatus) statusCounts[r.status] = Number(r.n);
  const t = totals[0];
  return {
    total: Number(t?.total ?? 0),
    consented: Number(t?.consented ?? 0),
    unsubscribed: Number(t?.unsub ?? 0),
    last7Days: Number(t?.week ?? 0),
    byStatus: statusCounts,
    byInterest: Object.fromEntries(byInterest.map((r) => [r.interest, Number(r.n)]))
  };
}
async function getWaitlistEntry(id) {
  const rows = await db()`
    SELECT ${db().unsafe(COLUMNS2)} FROM pulsepay_waitlist WHERE id = ${id}
  `;
  return rows[0] ? mapRow(rows[0]) : null;
}
async function updateWaitlistEntry(id, patch) {
  const sql = db();
  const current = await getWaitlistEntry(id);
  if (!current) throw notFound("That registration");
  let status = current.status;
  if (patch.status !== void 0) {
    if (!WAITLIST_STATUSES.includes(patch.status)) {
      throw badRequest("That is not a valid status.");
    }
    status = patch.status;
  }
  let segment = current.segment;
  if (patch.segment !== void 0) {
    if (patch.segment === null || patch.segment === "") segment = null;
    else if (WAITLIST_SEGMENTS.includes(patch.segment)) {
      segment = patch.segment;
    } else throw badRequest("That is not a valid category.");
  }
  let notes = current.notes;
  if (patch.notes !== void 0) {
    if (typeof patch.notes !== "string") throw badRequest("Notes must be text.");
    notes = patch.notes.trim().slice(0, 2e3);
  }
  let consent = current.consent;
  let consentAt = current.consentAt;
  let unsubscribedAt = current.unsubscribedAt;
  if (patch.consent !== void 0) {
    if (typeof patch.consent !== "boolean") throw badRequest("Consent must be true or false.");
    if (patch.consent && !current.consent) {
      consent = true;
      consentAt = (/* @__PURE__ */ new Date()).toISOString();
      unsubscribedAt = null;
    } else if (!patch.consent && (current.consent || !current.unsubscribedAt)) {
      consent = false;
      unsubscribedAt = (/* @__PURE__ */ new Date()).toISOString();
    }
  }
  const contactedAt = patch.markContacted === true ? (/* @__PURE__ */ new Date()).toISOString() : current.lastContactedAt;
  if (patch.markContacted === true && status === "new" && patch.status === void 0) {
    status = "contacted";
  }
  try {
    const rows = await sql`
      UPDATE pulsepay_waitlist SET
        status = ${status},
        segment = ${segment},
        notes = ${notes},
        consent = ${consent},
        consent_at = ${consentAt},
        unsubscribed_at = ${unsubscribedAt},
        last_contacted_at = ${contactedAt},
        updated_at = now()
      WHERE id = ${id}
      RETURNING ${sql.unsafe(COLUMNS2)}
    `;
    return mapRow(rows[0]);
  } catch (error) {
    if (isUniqueViolation(error))
      throw badRequest(`Conflicts with an existing record (${violatedConstraint(error)}).`);
    throw error;
  }
}
async function deleteWaitlistEntry(id) {
  const entry = await getWaitlistEntry(id);
  if (!entry) throw notFound("That registration");
  await db()`DELETE FROM pulsepay_waitlist WHERE id = ${id}`;
  return entry;
}
async function notifiableRecipients() {
  return db()`
    SELECT id, name, email FROM pulsepay_waitlist
    WHERE consent AND unsubscribed_at IS NULL AND notified_at IS NULL
      AND status <> 'not_interested'
    ORDER BY created_at ASC
  `;
}
async function markNotified(ids) {
  if (ids.length === 0) return;
  await db()`
    UPDATE pulsepay_waitlist SET notified_at = now(), updated_at = now()
    WHERE id = ANY(${ids}::uuid[])
  `;
}

// api-src/lib/waitlist-csv.ts
var HEADERS = [
  "Name",
  "Email",
  "Phone",
  "Interests",
  "Category",
  "Status",
  "Consent to contact",
  "Consent given",
  "Unsubscribed",
  "Registered",
  "Last contacted",
  "Launch notified",
  "Source",
  "Notes"
];
function csvCell(value) {
  const guarded = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${guarded.replace(/"/g, '""')}"`;
}
function waitlistCsv(entries) {
  const rows = entries.map(
    (e) => [
      e.name,
      e.email,
      e.phone,
      e.interests.map(interestLabel).join("; "),
      e.segment ?? "",
      WAITLIST_STATUS_LABEL[e.status],
      e.consent && !e.unsubscribedAt ? "Yes" : "No",
      e.consentAt ?? "",
      e.unsubscribedAt ?? "",
      e.createdAt,
      e.lastContactedAt ?? "",
      e.notifiedAt ?? "",
      e.source,
      e.notes
    ].map(csvCell).join(",")
  );
  return `\uFEFF${[HEADERS.map(csvCell).join(","), ...rows].join("\r\n")}\r
`;
}

// api-src/cms.ts
var PUBLIC_ROUTES = /* @__PURE__ */ new Set([
  "POST /auth/login",
  "POST /auth/mfa",
  "POST /auth/logout",
  "GET /auth/session",
  // The invitee has no session yet; the single-use token is the credential.
  "POST /invite/accept"
]);
var ROUTE_PERMISSIONS = {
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
  "DELETE /waitlist/:id": "waitlist.write"
};
var router = new Router();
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
      { email: typeof body.email === "string" ? body.email.slice(0, 200) : void 0 },
      failure.kind === "account_locked" ? "login.locked" : "login.failed",
      { outcome: "failure", metadata: { reason: failure.kind } }
    );
    if (failure.kind === "rate_limited" || failure.kind === "account_locked") {
      throw new HttpError(
        429,
        `Too many attempts. Try again in ${Math.ceil(failure.retryAfterSeconds / 60)} minute(s).`,
        failure.kind
      );
    }
    if (failure.kind === "invite_pending") {
      throw new HttpError(
        403,
        "This account has not been set up yet. Use the invitation link you were sent.",
        failure.kind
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
    csrfToken: result.csrfToken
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
        failure.kind
      );
    }
    await recordActivity(req, null, "login.failed", {
      outcome: "failure",
      metadata: { stage: "mfa" }
    });
    throw new HttpError(
      401,
      "That code is not valid. Check your authenticator and try again.",
      "mfa_invalid"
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
      config: configFlags()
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
    config: configFlags()
  };
});
router.add("GET /account", async ({ identity }) => ({
  identity: publicIdentity(identity),
  permissions: ROLE_PERMISSIONS[identity.role],
  twoFactor: await twoFactorStatus(identity.id),
  sessions: await listSessions(identity.id)
}));
router.add("PATCH /account", async ({ req, body, identity }) => {
  const admin = await updateOwnProfile(identity, body);
  await recordActivity(req, identity, "admin.updated", {
    entityType: "admin",
    entityId: identity.id,
    entityLabel: admin.email,
    metadata: { self: true }
  });
  return { admin };
});
router.add("POST /account/password", async ({ req, body, identity }) => {
  await changeOwnPassword(identity, body.currentPassword, body.newPassword);
  await recordActivity(req, identity, "password.changed", {
    entityType: "admin",
    entityId: identity.id,
    entityLabel: identity.email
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
  const rows = await db()`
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
    entityLabel: identity.email
  });
  return { enabled: true, recoveryCodes: codes };
});
router.add("POST /account/2fa/disable", async ({ req, body, identity }) => {
  if (!await verifyOwnPassword(identity.id, body.password)) {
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
    entityLabel: identity.email
  });
  return { enabled: false };
});
router.add("POST /account/2fa/recovery-codes", async ({ body, identity }) => {
  if (!await verifyOwnPassword(identity.id, body.password)) {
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
  await applyPortfolioBandCopy();
  return dashboardSnapshot();
});
router.add("GET /search", async ({ query }) => ({
  results: await globalSearch(query.get("q") ?? "", intParam(query, "limit", 30, 60) || 30)
}));
router.add("GET /taxonomies", async ({ query }) => {
  const kind = query.get("kind");
  return listTaxonomies(
    kind && CONTENT_KINDS.includes(kind) ? kind : void 0
  );
});
function kindFrom(value, required) {
  if (typeof value !== "string" || !value) {
    if (required) throw badRequest(`A content kind is required (${CONTENT_KINDS.join(", ")}).`);
    return void 0;
  }
  return enumValue(value, CONTENT_KINDS, "Content kind");
}
router.add("GET /content", async ({ query }) => {
  const statusParam = query.get("status");
  const result = await listContent({
    kind: kindFrom(query.get("kind"), false),
    status: statusParam ? enumValue(statusParam, CONTENT_STATUSES, "Status") : void 0,
    category: query.get("category") ?? void 0,
    tag: query.get("tag") ?? void 0,
    search: query.get("search") ?? void 0,
    featured: query.get("featured") === "true" ? true : void 0,
    limit: intParam(query, "limit", 50, 200) || 50,
    offset: intParam(query, "offset", 0, 1e5),
    sort: query.get("sort") ?? "recent"
  });
  return result;
});
router.add("GET /content/slug-available", async ({ query }) => {
  const kind = kindFrom(query.get("kind"), true);
  const slug = query.get("slug") ?? "";
  if (!slug) throw badRequest("A slug is required.");
  return {
    available: await isSlugAvailable(kind, slug, query.get("excludeId") ?? void 0),
    suggestion: await uniqueSlug(kind, slug, query.get("excludeId") ?? void 0)
  };
});
router.add("POST /content", async ({ req, body, identity }) => {
  const kind = kindFrom(body.kind, true);
  const item = await createContent(kind, body, identity);
  await recordActivity(req, identity, "content.created", {
    entityType: kind,
    entityId: item.id,
    entityLabel: item.title
  });
  return { item };
});
router.add("GET /content/:id", async ({ params }) => {
  const item = await getContent(params.id);
  if (!item) throw notFound("That content");
  return { item, revisions: await listRevisions(item.id) };
});
router.add("PATCH /content/:id", async ({ req, params, body, identity }) => {
  const expected = typeof body.revision === "number" ? body.revision : void 0;
  const item = await updateContent(params.id, body, identity, expected);
  await recordActivity(req, identity, "content.updated", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { revision: item.revision }
  });
  return { item };
});
router.add("DELETE /content/:id", async ({ req, params, identity }) => {
  const item = await deleteContent(params.id);
  await recordActivity(req, identity, "content.deleted", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title
  });
  return { deleted: true, id: item.id };
});
router.add("POST /content/:id/transition", async ({ req, params, body, identity }) => {
  const status = enumValue(body.status, CONTENT_STATUSES, "Status");
  const item = await transitionContent(
    params.id,
    status,
    typeof body.scheduledFor === "string" ? body.scheduledFor : null,
    identity
  );
  const action = status === "published" ? "content.published" : status === "scheduled" ? "content.scheduled" : status === "archived" ? "content.archived" : "content.unpublished";
  await recordActivity(req, identity, action, {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { status, scheduledFor: item.scheduledFor }
  });
  return { item };
});
router.add("POST /content/:id/duplicate", async ({ req, params, identity }) => {
  const item = await duplicateContent(params.id, identity);
  await recordActivity(req, identity, "content.duplicated", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { sourceId: params.id }
  });
  return { item };
});
router.add("GET /content/:id/revisions", async ({ params }) => ({
  revisions: await listRevisions(params.id)
}));
router.add("POST /content/:id/revert", async ({ req, params, body, identity }) => {
  const revision = Number(body.revision);
  if (!Number.isFinite(revision)) throw badRequest("Choose a revision to restore.");
  const item = await revertToRevision(params.id, revision, identity);
  await recordActivity(req, identity, "content.restored", {
    entityType: item.kind,
    entityId: item.id,
    entityLabel: item.title,
    metadata: { revertedTo: revision }
  });
  return { item };
});
function requireTeamManager(identity) {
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
    metadata: { role: result.admin.role }
  });
  let emailed = false;
  try {
    const { emailProvider: emailProvider2 } = await Promise.resolve().then(() => (init_index_server(), index_server_exports));
    const { groupSender: groupSender2 } = await Promise.resolve().then(() => (init_senders(), senders_exports));
    const { AUTO_GENERATED_HEADERS: AUTO_GENERATED_HEADERS2 } = await Promise.resolve().then(() => (init_types(), types_exports));
    const link = `https://enicehq.com/office-dc5zk6/invite?token=${encodeURIComponent(result.inviteToken)}`;
    await emailProvider2().send({
      from: groupSender2(),
      to: result.admin.email,
      subject: "You have been invited to the ENICE Website Manager",
      html: `<p style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;color:#111827;">You have been invited to the ENICE Website Manager as ${result.admin.role}.</p>
             <p style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;"><a href="${link}">Set your password and sign in</a></p>
             <p style="font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#6b7280;">This link expires on ${new Date(result.expiresAt).toUTCString()} and can be used once.</p>`,
      headers: AUTO_GENERATED_HEADERS2
    });
    emailed = true;
  } catch (error) {
    console.error("[cms] invite email failed:", error);
  }
  return {
    admin: result.admin,
    inviteToken: result.inviteToken,
    expiresAt: result.expiresAt,
    emailed
  };
});
router.add("POST /administrators/:id/reissue", async ({ req, params, identity }) => {
  requireTeamManager(identity);
  const result = await reissueInvite(params.id, identity);
  await recordActivity(req, identity, "admin.invited", {
    entityType: "admin",
    entityId: result.admin.id,
    entityLabel: result.admin.email,
    metadata: { reissued: true }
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
    metadata: { fields: Object.keys(body) }
  });
  return { admin };
});
router.add("DELETE /administrators/:id", async ({ req, params, identity }) => {
  requireTeamManager(identity);
  const admin = await deleteAdmin(params.id, identity);
  await recordActivity(req, identity, "admin.removed", {
    entityType: "admin",
    entityId: admin.id,
    entityLabel: admin.email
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
  const { emailProvider: emailProvider2, configuredProviderName: configuredProviderName2 } = await Promise.resolve().then(() => (init_index_server(), index_server_exports));
  const { groupSender: groupSender2 } = await Promise.resolve().then(() => (init_senders(), senders_exports));
  const { AUTO_REPLY_HEADERS: AUTO_REPLY_HEADERS2 } = await Promise.resolve().then(() => (init_types(), types_exports));
  const to = typeof body.to === "string" && body.to.trim() ? body.to.trim() : identity.email;
  try {
    const result = await emailProvider2().send({
      from: groupSender2(),
      to,
      subject: "You are on the PulsePay waitlist",
      html: `<div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;color:#111827;">
               <p>You are on the PulsePay waitlist, Emmy.</p>
               <p>This is a test of the confirmation message from the ENICE website.</p>
             </div>`,
      text: "You are on the PulsePay waitlist, Emmy.\n\nThis is a test of the confirmation message from the ENICE website.\n\nENICE Group",
      headers: AUTO_REPLY_HEADERS2
    });
    return { ok: true, provider: configuredProviderName2(), to, id: result?.id ?? null };
  } catch (error) {
    const err = error;
    return {
      ok: false,
      provider: configuredProviderName2(),
      to,
      errorName: err?.name ?? "Error",
      error: err?.message ?? String(error),
      status: err?.status ?? null
    };
  }
});
router.add("GET /email/domains", async ({ identity }) => {
  if (identity.role !== "owner") {
    throw new HttpError(403, "Only the Owner can inspect mail settings.", "forbidden");
  }
  const { listProviderDomains: listProviderDomains2 } = await Promise.resolve().then(() => (init_provider_faga_server(), provider_faga_server_exports));
  const result = await listProviderDomains2();
  return {
    ...result,
    sendingDomain: process.env.EMAIL_FROM_DOMAIN ?? null,
    provider: process.env.FAGA_API_KEY ? "faga" : process.env.PULSEASSIST_API_KEY ? "faga-legacy" : "none"
  };
});
function waitlistFilters(query) {
  return {
    search: query.get("search") ?? void 0,
    status: query.get("status") ?? void 0,
    segment: query.get("segment") ?? void 0,
    interest: query.get("interest") ?? void 0,
    consent: query.get("consent") ?? void 0
  };
}
router.add("GET /waitlist", async ({ query }) => {
  const result = await listWaitlist({
    ...waitlistFilters(query),
    sort: query.get("sort") ?? void 0,
    limit: Number(query.get("limit") ?? 25),
    offset: Number(query.get("offset") ?? 0)
  });
  return result;
});
router.add("GET /waitlist/stats", async () => ({ stats: await waitlistStats() }));
router.add("GET /waitlist/export", async ({ req, res, query, identity }) => {
  const entries = await exportWaitlist(waitlistFilters(query));
  await recordActivity(req, identity, "waitlist.exported", {
    entityType: "waitlist",
    entityLabel: `${entries.length} registrations`,
    metadata: { count: entries.length, filters: waitlistFilters(query) }
  });
  const stamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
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
      `The list changed: ${recipients.length} people can be notified now, not ${expected}. Review and try again.`
    );
  }
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 200) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 5e3) : "";
  if (!subject || !message) throw badRequest("A subject and a message are required.");
  const CHUNK = 300;
  const slice = recipients.slice(0, CHUNK);
  const { sendLaunchNotification: sendLaunchNotification2 } = await Promise.resolve().then(() => (init_waitlist_notify(), waitlist_notify_exports));
  const result = await sendLaunchNotification2(slice, subject, message);
  await markNotified(result.sentIds);
  const remaining = recipients.length - result.sentIds.length - result.failed;
  await recordActivity(req, identity, "waitlist.notified", {
    entityType: "waitlist",
    entityLabel: `${result.sentIds.length} of ${slice.length} notified`,
    metadata: { sent: result.sentIds.length, failed: result.failed, remaining, subject }
  });
  return { sent: result.sentIds.length, failed: result.failed, remaining };
});
router.add("PATCH /waitlist/:id", async ({ req, params, body, identity }) => {
  const entry = await updateWaitlistEntry(params.id, body);
  await recordActivity(req, identity, "waitlist.updated", {
    entityType: "waitlist",
    entityId: entry.id,
    entityLabel: entry.name,
    metadata: { fields: Object.keys(body) }
  });
  return { entry };
});
router.add("DELETE /waitlist/:id", async ({ req, params, identity }) => {
  const entry = await deleteWaitlistEntry(params.id);
  await recordActivity(req, identity, "waitlist.deleted", {
    entityType: "waitlist",
    entityId: entry.id,
    entityLabel: entry.name
  });
  return { deleted: true, id: entry.id };
});
router.add("GET /knowledge", async ({ query }) => {
  const statusParam = query.get("status");
  const result = await listKnowledge({
    search: query.get("search") ?? void 0,
    status: statusParam === "active" || statusParam === "disabled" ? statusParam : void 0,
    limit: intParam(query, "limit", 50, 200) || 50,
    offset: intParam(query, "offset", 0, 1e5)
  });
  return { ...result, stats: await knowledgeStats() };
});
router.add("POST /knowledge", async ({ req, body, identity }) => {
  const entry = await createKnowledge({ ...body, sourceKind: "note" }, identity);
  await recordActivity(req, identity, "knowledge.created", {
    entityType: "knowledge",
    entityId: entry.id,
    entityLabel: entry.title || "Untitled note",
    metadata: { sourceKind: "note", characters: entry.characters }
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
    metadata: { status: entry.status }
  });
  return { entry };
});
router.add("DELETE /knowledge/:id", async ({ req, params, identity }) => {
  const { entry } = await deleteKnowledge(params.id);
  await recordActivity(req, identity, "knowledge.deleted", {
    entityType: "knowledge",
    entityId: entry.id,
    entityLabel: entry.title || "Untitled entry"
  });
  return { deleted: true, id: entry.id };
});
function publicIdentity(identity) {
  return {
    id: identity.id,
    email: identity.email,
    name: identity.name,
    title: identity.title,
    avatarUrl: identity.avatarUrl,
    role: identity.role,
    twoFactorEnabled: identity.totpEnabled,
    mustChangePassword: identity.mustChangePassword,
    lastLoginAt: identity.lastLoginAt
  };
}
function configFlags() {
  return {
    databaseConfigured: isDatabaseConfigured(),
    secretConfigured: isSecretConfigured()
  };
}
async function handler(req, res) {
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
    let identity = null;
    if (!PUBLIC_ROUTES.has(routeKey) && !PUBLIC_ROUTES.has(`${method} ${path}`)) {
      const session = await resolveSession(req);
      identity = requireFullSession(session);
      requireSameOrigin(req);
      requireCsrf(req, identity);
      const permission = ROUTE_PERMISSIONS[routeKey];
      if (permission) requirePermission(identity, permission);
    }
    const context = buildContext(req, res, path, query, matched.params, identity);
    const payload = await matched.handler(context);
    if (Math.random() < 0.02) await pruneExpired();
    if (!res.headersSent) res.status(200).json({ ok: true, ...payload });
  } catch (error) {
    respondWithError(res, error, ref);
  }
}
function routePatternFor(path, params) {
  if (Object.keys(params).length === 0) return path;
  const byValue = new Map(Object.entries(params).map(([name, value]) => [value, `:${name}`]));
  return `/${path.split("/").filter(Boolean).map((segment) => byValue.get(segment) ?? segment).join("/")}`;
}
function respondWithError(res, error, ref) {
  if (res.headersSent) return;
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      ok: false,
      error: error.message,
      code: error.code,
      ...error.details ? { details: error.details } : {}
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
      code: "not_found"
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
    ref
  });
}
function faultFields(error) {
  const e = error ?? {};
  const fields = {};
  const set = (key, value) => {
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
function faultSummary(error) {
  const fields = faultFields(error);
  const parts = Object.entries(fields).map(([key, value]) => `${key}=${value}`);
  if (!fields.code && error instanceof Error && error.message) {
    parts.push(`message=${error.message.slice(0, 160)}`);
  }
  return parts.length === 0 ? "No detail was available." : `Fault: ${parts.join(" ")}.`;
}
export {
  handler as default
};
