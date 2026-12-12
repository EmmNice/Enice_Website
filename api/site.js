import{createRequire as __nodeCreateRequire}from'node:module';const require=__nodeCreateRequire(import.meta.url);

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

// src/lib/site.ts
var SITE_URL = "https://enicehq.com";

// src/lib/seo.ts
var DEFAULT_OG_IMAGE = `${SITE_URL}/og.png`;
var PAGE_SEO = {
  "/": {
    title: "ENICE Group | Payments and Digital Asset Infrastructure",
    description: "ENICE Group builds and operates payment and digital asset platforms: PulsePay for cards, wallets and transfers, PrideTrade for trading and custody. Each runs on its own infrastructure."
  },
  "/about": {
    title: "About ENICE Group | A Technology Company Building African Infrastructure",
    description: "ENICE Group builds and operates software platforms for digital commerce, financial services, and enterprise AI. Here is our story, our mission, and how we work."
  },
  "/waitlist": {
    title: "Join the waitlist | ENICE Group",
    description: "Join the PulsePay waitlist for launch updates, early access and priority onboarding when general availability opens."
  },
  "/contact": {
    title: "Contact ENICE Group",
    description: "Reach ENICE Group about product access, platform integration, enterprise licensing, partnerships, or general inquiries at corporate@enicehq.com."
  },
  "/portfolio": {
    title: "Products | ENICE Group",
    description: "PulsePay and PrideTrade: the products built and operated by ENICE Group."
  },
  "/portfolio/pulsepay": {
    title: "PulsePay | Virtual Payment Platform by ENICE Group",
    description: "PulsePay offers digital payments, money transfers, virtual cards, bill payments and money management services."
  },
  "/portfolio/pride": {
    title: "PrideTrade | Digital Asset Platform by ENICE Group",
    description: "PrideTrade is ENICE Group's digital asset platform for trading, secure custody and transfers, built on its own ledger and compliance controls."
  },
  "/roadmap": {
    title: "Product Roadmap | ENICE Group",
    description: "The ENICE Group product roadmap: milestones completed for PulsePay, the PrideTrade launch, and the shared ENICE Core underneath both."
  },
  "/blog/": {
    title: "Blog and Updates | ENICE Group",
    description: "Product updates, changelog entries, and announcements from ENICE Group across PulsePay, PrideTrade, and the platform underneath them."
  },
  "/news/": {
    title: "News and Changelog | ENICE Group",
    description: "Announcements, new services, partnerships, milestones, and platform updates from ENICE Group."
  },
  "/announcements/": {
    title: "Announcements | ENICE Group",
    description: "Company announcements, product launches, new services, partnerships and events from ENICE Group."
  },
  "/docs": {
    title: "API Documentation \xB7 ENICE Group",
    description: "ENICE Core API reference: authentication, endpoints, rate limits, and webhooks for verified integrators."
  },
  "/status": {
    title: "System Status | ENICE Group",
    description: "Live availability of the ENICE Group public API and website, checked from your browser."
  },
  "/privacy": {
    title: "Privacy Policy \xB7 ENICE Group",
    description: "How ENICE Group collects, processes, and protects personal and corporate data across its product ecosystem."
  },
  "/terms": {
    title: "Terms of Service \xB7 ENICE Group",
    description: "Terms governing access to and use of ENICE Group platforms, APIs, and infrastructure services."
  },
  "/compliance": {
    title: "Regulatory Compliance \xB7 ENICE Group",
    description: "Regulatory posture, registrations, and compliance program of ENICE Group."
  }
};
function canonicalUrl(pathname) {
  return pathname === "/" ? `${SITE_URL}/` : `${SITE_URL}${pathname}`;
}
var ORGANIZATION_REF = { "@id": `${SITE_URL}/#organization` };

// src/lib/cms/seo-resolve.ts
var MAX_TITLE_LENGTH = 60;
var MAX_DESCRIPTION_LENGTH = 160;
function truncate(value, maxLength) {
  const collapsed = value.replace(/\s+/g, " ").trim();
  if (collapsed.length <= maxLength) return collapsed;
  const window = collapsed.slice(0, maxLength - 1);
  const lastSpace = window.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? window.slice(0, lastSpace) : window).trimEnd()}\u2026`;
}
function absoluteUrl(siteUrl, path) {
  const origin = siteUrl.replace(/\/+$/, "");
  if (/^https?:\/\//i.test(path)) return path;
  return `${origin}/${path.replace(/^\/+/, "")}`;
}
function resolveSeo(fields, source, context) {
  const seo = fields ?? {};
  const { defaults, siteUrl } = context;
  const baseTitle = seo.title?.trim() || source.title.trim();
  const suffix = defaults.titleSuffix?.trim() ?? "";
  const withSuffix = suffix && !baseTitle.toLowerCase().includes(suffix.toLowerCase().replace(/^[\s|·—-]+/, "")) ? `${baseTitle}${suffix.startsWith(" ") ? suffix : ` ${suffix}`}` : baseTitle;
  const title = truncate(withSuffix, MAX_TITLE_LENGTH + suffix.length);
  const description = truncate(
    seo.description?.trim() || source.excerpt?.trim() || defaults.defaultDescription,
    MAX_DESCRIPTION_LENGTH
  );
  const image = seo.ogImage?.trim() || source.image || defaults.defaultOgImage;
  return {
    title,
    description,
    canonicalUrl: seo.canonicalUrl?.trim() || absoluteUrl(siteUrl, source.path),
    ogTitle: seo.ogTitle?.trim() || title,
    ogDescription: seo.ogDescription?.trim() || description,
    ogImage: absoluteUrl(siteUrl, image),
    // A site-wide noindex is authoritative; an item can only ever be more restrictive.
    index: defaults.indexSite === false ? false : seo.index !== false
  };
}
var FALLBACK_SEO_DEFAULTS = {
  titleSuffix: " | ENICE Group",
  defaultDescription: "ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.",
  defaultOgImage: "/og.png",
  indexSite: true,
  robotsExtra: ""
};

// api-src/lib/http.ts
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
function errorRef(prefix) {
  return `${prefix}${Date.now().toString(36).toUpperCase()}`;
}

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
        query.retried ? errored(query.retried) : query.prepared && retryRoutines.has(errorResponse.routine) ? retry(query, errorResponse) : errored(errorResponse);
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
  function retry(q, error2) {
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
      call("*", a, b2);
      call("*:" + path, a, b2);
      b2.relation.keys.length && call("*:" + path + "=" + b2.relation.keys.map((x2) => a[x2.name]), a, b2);
      call(b2.command, a, b2);
      call(b2.command + ":" + path, a, b2);
      b2.relation.keys.length && call(b2.command + ":" + path + "=" + b2.relation.keys.map((x2) => a[x2.name]), a, b2);
    }
    function pong() {
      const x2 = Buffer.alloc(34);
      x2[0] = "r".charCodeAt(0);
      x2.fill(state2.lsn, 1);
      x2.writeBigInt64BE(BigInt(Date.now() - Date.UTC(2e3, 0, 1)) * BigInt(1e3), 25);
      stream2.write(x2);
    }
  }
  function call(x, a, b2) {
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
function isoOrNull(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}
function iso(value) {
  return isoOrNull(value) ?? (/* @__PURE__ */ new Date()).toISOString();
}

// api-src/lib/router.ts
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

// src/lib/cms/doc.ts
function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 96).replace(/-+$/g, "");
}
function normalizePath2(value) {
  const segments = value.split("/").map((segment) => slugify(segment)).filter(Boolean);
  return segments.length === 0 ? "/" : `/${segments.join("/")}`;
}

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
async function getContentBySlug(kind, slug, publishedOnly = true) {
  if (publishedOnly) await publishDueContent();
  const sql = db();
  const rows = await sql`
    SELECT ${sql.unsafe(FULL_COLUMNS)} FROM content_items
    WHERE kind = ${kind} AND slug = ${slug}
      ${publishedOnly ? sql`AND status = 'published'` : sql``}
    LIMIT 1
  `;
  return rows[0] ? mapItem(rows[0]) : null;
}

// api-src/lib/repo/website.ts
function toStatus2(value) {
  return typeof value === "string" && CONTENT_STATUSES.includes(value) ? value : "draft";
}
function mapPage(row) {
  return {
    id: row.id,
    path: row.path,
    title: row.title,
    summary: row.summary,
    status: toStatus2(row.status),
    sections: row.sections ?? [],
    seo: row.seo ?? {},
    systemRoute: row.system_route,
    publishedAt: isoOrNull(row.published_at),
    scheduledFor: isoOrNull(row.scheduled_for),
    archivedAt: isoOrNull(row.archived_at),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
    updatedByEmail: row.updated_by_email,
    revision: row.revision
  };
}
async function listPages() {
  const rows = await db()`
    SELECT id, path, title, summary, status, sections, seo, system_route,
           published_at, scheduled_for, archived_at, created_at, updated_at,
           updated_by_email, revision
    FROM cms_pages
    ORDER BY system_route DESC, path ASC
  `;
  return rows.map(mapPage);
}
async function getPageByPath(path, publishedOnly = true) {
  const sql = db();
  const rows = await sql`
    SELECT id, path, title, summary, status, sections, seo, system_route,
           published_at, scheduled_for, archived_at, created_at, updated_at,
           updated_by_email, revision
    FROM cms_pages
    WHERE path = ${normalizePath2(path)}
      ${publishedOnly ? sql`AND status = 'published'` : sql``}
  `;
  return rows[0] ? mapPage(rows[0]) : null;
}
async function publishDuePages() {
  const rows = await db()`
    UPDATE cms_pages
    SET status = 'published',
        published_at = COALESCE(published_at, scheduled_for, now()),
        scheduled_for = NULL,
        updated_at = now()
    WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= now()
    RETURNING id
  `;
  return rows.length;
}
function mapSection(row) {
  return {
    key: row.key,
    label: row.label,
    group: row.group_name,
    type: row.type,
    visible: row.visible,
    status: toStatus2(row.status),
    fields: row.fields ?? {},
    updatedAt: iso(row.updated_at),
    updatedByEmail: row.updated_by_email,
    revision: row.revision
  };
}
async function listSections() {
  const rows = await db()`
    SELECT key, label, group_name, type, visible, status, fields, sort_order,
           updated_at, updated_by_email, revision
    FROM site_sections
    ORDER BY sort_order ASC, key ASC
  `;
  return rows.map(mapSection);
}
async function getSettings() {
  const rows = await db()`
    SELECT key, value FROM site_settings
  `;
  const stored = new Map(rows.map((row) => [row.key, row.value]));
  const defaults = defaultSettings();
  return {
    design: { ...defaults.design, ...stored.get("design") ?? {} },
    header: { ...defaults.header, ...stored.get("header") ?? {} },
    footer: { ...defaults.footer, ...stored.get("footer") ?? {} },
    seo: { ...defaults.seo, ...stored.get("seo") ?? {} },
    ...(() => {
      const general = stored.get("general") ?? {};
      return {
        announcementBarEnabled: general.announcementBarEnabled === void 0 ? defaults.announcementBarEnabled : general.announcementBarEnabled === true,
        maintenanceNotice: typeof general.maintenanceNotice === "string" ? general.maintenanceNotice : defaults.maintenanceNotice
      };
    })()
  };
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

// api-src/site.ts
var lastContentPublishAt = 0;
async function publishDueContentThrottled() {
  const now = Date.now();
  if (now - lastContentPublishAt < 6e4) return;
  lastContentPublishAt = now;
  try {
    await publishDueContent();
  } catch (error) {
    console.error("[site] could not publish due content:", error);
  }
}
var CACHE_CONTENT = "public, max-age=0, s-maxage=15, stale-while-revalidate=30";
var CACHE_SETTINGS = "public, max-age=0, s-maxage=15, stale-while-revalidate=30";
var router = new Router();
async function seoContext() {
  const settings = await getSettings();
  return { siteUrl: SITE_URL, defaults: settings.seo ?? FALLBACK_SEO_DEFAULTS };
}
function kindParam(value) {
  return enumValue(value, CONTENT_KINDS, "Content type");
}
router.add("GET /bootstrap", async ({ res }) => {
  res.setHeader("Cache-Control", CACHE_SETTINGS);
  const [settings, sections] = await Promise.all([getSettings(), listSections()]);
  const visible = sections.filter((section) => section.visible && section.status === "published").map((section) => ({
    key: section.key,
    type: section.type,
    label: section.label,
    group: section.group,
    fields: section.fields
  }));
  const announcements = await listContent({
    kind: "announcement",
    status: "published",
    limit: 3,
    sort: "published"
  });
  const now = Date.now();
  const live = announcements.items.filter((item) => {
    const startsAt = item.extras.startsAt ? Date.parse(item.extras.startsAt) : null;
    const endsAt = item.extras.endsAt ? Date.parse(item.extras.endsAt) : null;
    if (startsAt && Number.isFinite(startsAt) && startsAt > now) return false;
    if (endsAt && Number.isFinite(endsAt) && endsAt < now) return false;
    return true;
  });
  return {
    header: settings.header,
    footer: settings.footer,
    design: settings.design,
    seoDefaults: settings.seo,
    announcementBarEnabled: settings.announcementBarEnabled,
    maintenanceNotice: settings.maintenanceNotice,
    sections: visible,
    announcements: live.map((item) => ({
      id: item.id,
      title: item.title,
      excerpt: item.excerpt,
      slug: item.slug,
      url: publicContentPath("announcement", item.slug),
      cta: item.extras.cta ?? null,
      coverImageUrl: item.coverImageUrl,
      publishedAt: item.publishedAt
    }))
  };
});
router.add("GET /content/:kind", async ({ res, params, query }) => {
  res.setHeader("Cache-Control", CACHE_CONTENT);
  const kind = kindParam(params.kind);
  await publishDueContentThrottled();
  const { items, total } = await listContent({
    kind,
    status: "published",
    category: query.get("category") ?? void 0,
    tag: query.get("tag") ?? void 0,
    limit: intParam(query, "limit", 24, 100) || 24,
    offset: intParam(query, "offset", 0, 1e4),
    sort: "published"
  });
  return {
    items: items.map((item) => ({ ...item, url: publicContentPath(kind, item.slug) })),
    total,
    // Derived from what is actually published, so a filter bar never offers an empty category.
    categories: [...new Set(items.map((item) => item.category).filter(Boolean))]
  };
});
router.add("GET /feed", async ({ res, query }) => {
  await publishDueContentThrottled();
  res.setHeader("Cache-Control", CACHE_CONTENT);
  const limit = intParam(query, "limit", 40, 100) || 40;
  const [news, updates, announcements] = await Promise.all([
    listContent({ kind: "news", status: "published", limit, sort: "published" }),
    listContent({ kind: "update", status: "published", limit, sort: "published" }),
    listContent({ kind: "announcement", status: "published", limit, sort: "published" })
  ]);
  const entries = [...news.items, ...updates.items, ...announcements.items].map((item) => ({
    id: item.id,
    kind: item.kind,
    title: item.title,
    excerpt: item.excerpt,
    slug: item.slug,
    url: publicContentPath(item.kind, item.slug),
    category: item.category,
    coverImageUrl: item.coverImageUrl,
    icon: item.extras.icon ?? null,
    cta: item.extras.cta ?? null,
    featured: item.extras.featured === true,
    publishedAt: item.publishedAt,
    readingMinutes: item.readingMinutes
  })).sort((a, b2) => {
    if (a.featured !== b2.featured) return a.featured ? -1 : 1;
    return Date.parse(b2.publishedAt ?? "") - Date.parse(a.publishedAt ?? "");
  }).slice(0, limit);
  return { entries, total: entries.length };
});
router.add("GET /content/:kind/:slug", async ({ res, params }) => {
  await publishDueContentThrottled();
  res.setHeader("Cache-Control", CACHE_CONTENT);
  const kind = kindParam(params.kind);
  const item = await getContentBySlug(kind, params.slug, true);
  if (!item) throw notFound("That article");
  const path = publicContentPath(kind, item.slug);
  const seo = resolveSeo(
    item.seo,
    { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
    await seoContext()
  );
  const related = await listContent({
    kind,
    status: "published",
    category: item.category ?? void 0,
    limit: 4,
    sort: "published"
  });
  return {
    item: { ...item, url: path },
    seo,
    related: related.items.filter((candidate) => candidate.id !== item.id).slice(0, 3).map((candidate) => ({ ...candidate, url: publicContentPath(kind, candidate.slug) }))
  };
});
router.add("GET /page", async ({ res, query }) => {
  res.setHeader("Cache-Control", CACHE_SETTINGS);
  await publishDuePages();
  const path = query.get("path") ?? "/";
  const page = await getPageByPath(path, true);
  if (!page) throw notFound("That page");
  const seo = resolveSeo(
    page.seo,
    { title: page.title, excerpt: page.summary, path: page.path },
    await seoContext()
  );
  return {
    page: {
      path: page.path,
      title: page.title,
      summary: page.summary,
      // Hidden sections are filtered out server-side, as with global sections.
      sections: page.sections.filter((section) => section.visible),
      publishedAt: page.publishedAt,
      updatedAt: page.updatedAt
    },
    seo
  };
});
function staticEntries() {
  return Object.entries(PAGE_SEO).filter(([, seo]) => !seo.robots?.includes("noindex")).map(([path]) => ({ url: canonicalUrl(path) }));
}
function staticSitemap() {
  return renderSitemap(staticEntries());
}
function renderSitemap(entries) {
  const seen = /* @__PURE__ */ new Set();
  const unique = entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...unique.map((entry) => {
      const lastmod = entry.lastmod ? `    <lastmod>${entry.lastmod.slice(0, 10)}</lastmod>
` : "";
      return `  <url>
    <loc>${escapeXml(entry.url)}</loc>
${lastmod}  </url>`;
    }),
    "</urlset>",
    ""
  ].join("\n");
}
async function buildSitemap() {
  const entries = staticEntries();
  if (isDatabaseConfigured()) {
    try {
      await ensureMigrated();
      await publishDuePages();
      const [content, pages, settings] = await Promise.all([
        Promise.all(
          ["blog", "news", "announcement"].map(
            (kind) => listContent({ kind, status: "published", limit: 500, sort: "published" })
          )
        ),
        listPages(),
        getSettings()
      ]);
      const context = { siteUrl: SITE_URL, defaults: settings.seo };
      for (const item of content.flatMap((result) => result.items)) {
        const path = publicContentPath(item.kind, item.slug);
        const seo = resolveSeo(
          item.seo,
          { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
          context
        );
        if (!seo.index) continue;
        entries.push({
          url: canonicalUrl(path),
          lastmod: item.updatedAt ?? item.publishedAt ?? void 0
        });
      }
      for (const page of pages) {
        if (page.status !== "published" || page.systemRoute) continue;
        const seo = resolveSeo(
          page.seo,
          { title: page.title, excerpt: page.summary, path: page.path },
          context
        );
        if (!seo.index) continue;
        entries.push({ url: canonicalUrl(page.path), lastmod: page.updatedAt ?? void 0 });
      }
    } catch (error) {
      console.error("[api/site] sitemap content omitted:", error);
    }
  }
  return renderSitemap(entries);
}
function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function renderRssFeed(entries) {
  const newest = entries[0]?.updatedAt ?? entries[0]?.publishedAt;
  const lastBuildDate = newest ? `    <lastBuildDate>${escapeXml(new Date(newest).toUTCString())}</lastBuildDate>` : null;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>ENICE Group updates</title>",
    `    <link>${SITE_URL}/news/</link>`,
    "    <description>News, announcements, product updates, and articles from ENICE Group.</description>",
    "    <language>en</language>",
    `    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />`,
    ...lastBuildDate ? [lastBuildDate] : [],
    ...entries.map((entry) => {
      const url = canonicalUrl(entry.path);
      const published = entry.publishedAt ?? entry.updatedAt;
      const guid = entry.kind === "update" ? `<guid isPermaLink="false">enice:${entry.kind}:${escapeXml(entry.id)}</guid>` : `<guid isPermaLink="true">${escapeXml(url)}</guid>`;
      const category = entry.category ? `
      <category>${escapeXml(entry.category)}</category>` : "";
      return [
        "    <item>",
        `      <title>${escapeXml(entry.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      ${guid}`,
        `      <description>${escapeXml(entry.description)}</description>`,
        `      <pubDate>${escapeXml(new Date(published).toUTCString())}</pubDate>${category}`,
        "    </item>"
      ].join("\n");
    }),
    "  </channel>",
    "</rss>",
    ""
  ].join("\n");
}
async function buildRssFeed() {
  if (!isDatabaseConfigured()) return renderRssFeed([]);
  await ensureMigrated();
  const [collections, settings] = await Promise.all([
    Promise.all(
      CONTENT_KINDS.map(
        (kind) => listContent({ kind, status: "published", limit: 50, sort: "published" })
      )
    ),
    getSettings()
  ]);
  const context = { siteUrl: SITE_URL, defaults: settings.seo };
  const entries = collections.flatMap((collection) => collection.items).filter((item) => {
    const path = publicContentPath(item.kind, item.slug);
    return resolveSeo(
      item.seo,
      { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
      context
    ).index;
  }).map((item) => ({
    id: item.id,
    kind: item.kind,
    title: item.title,
    description: item.excerpt,
    path: publicContentPath(item.kind, item.slug),
    category: item.category,
    publishedAt: item.publishedAt,
    updatedAt: item.updatedAt
  })).sort(
    (a, b2) => Date.parse(b2.publishedAt ?? b2.updatedAt) - Date.parse(a.publishedAt ?? a.updatedAt)
  ).slice(0, 100);
  return renderRssFeed(entries);
}
router.add("GET /urls", async ({ res }) => {
  res.setHeader("Cache-Control", CACHE_SETTINGS);
  const [blog, news, announcements, pagesSettings] = await Promise.all([
    listContent({ kind: "blog", status: "published", limit: 200, sort: "published" }),
    listContent({ kind: "news", status: "published", limit: 200, sort: "published" }),
    listContent({ kind: "announcement", status: "published", limit: 200, sort: "published" }),
    getSettings()
  ]);
  const context = { siteUrl: SITE_URL, defaults: pagesSettings.seo };
  const entries = [...blog.items, ...news.items, ...announcements.items].map((item) => {
    const path = publicContentPath(item.kind, item.slug);
    const seo = resolveSeo(
      item.seo,
      { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
      context
    );
    return {
      path,
      kind: item.kind,
      title: item.title,
      excerpt: item.excerpt,
      image: seo.ogImage,
      seoTitle: seo.title,
      seoDescription: seo.description,
      index: seo.index,
      publishedAt: item.publishedAt,
      updatedAt: item.updatedAt
    };
  });
  return { urls: entries };
});
function degradedPayload(path) {
  const base = { degraded: true };
  if (path === "/bootstrap") {
    return { ...base, header: null, footer: null, design: null, sections: [], announcements: [] };
  }
  if (path === "/feed") return { ...base, entries: [], total: 0 };
  if (path === "/urls") return { ...base, urls: [] };
  if (path.startsWith("/content")) return { ...base, items: [], total: 0, categories: [] };
  return base;
}
async function handler(req, res) {
  const ref = errorRef("SITE");
  const { path, query } = resolveRequestPath(req, "/api/site");
  const method = (req.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    res.setHeader("Cache-Control", "no-store");
    res.status(405).json({ ok: false, error: "This endpoint is read-only." });
    return;
  }
  if (path === "/sitemap") {
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", CACHE_CONTENT);
    let body;
    try {
      body = await buildSitemap();
    } catch (error) {
      console.error(`[api/site:${ref}] sitemap fell back to static routes:`, error);
      body = staticSitemap();
    }
    res.status(200).end(body);
    return;
  }
  if (path === "/rss") {
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", CACHE_CONTENT);
    let body;
    try {
      body = await buildRssFeed();
    } catch (error) {
      console.error(`[api/site:${ref}] RSS feed fell back to an empty channel:`, error);
      body = renderRssFeed([]);
    }
    res.status(200).end(body);
    return;
  }
  try {
    if (!isDatabaseConfigured()) {
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=30");
      res.status(200).json({ ok: true, ...degradedPayload(path) });
      return;
    }
    await ensureMigrated();
    const matched = router.match(method, path);
    if (matched === null || matched === "method_mismatch") {
      res.setHeader("Cache-Control", "no-store");
      res.status(404).json({ ok: false, error: `No such endpoint: ${method} ${path}` });
      return;
    }
    const context = buildContext(req, res, path, query, matched.params, null);
    const payload = await matched.handler(context);
    if (!res.headersSent) res.status(200).json({ ok: true, ...payload });
  } catch (error) {
    if (res.headersSent) return;
    if (error instanceof HttpError) {
      res.setHeader("Cache-Control", "no-store");
      res.status(error.statusCode).json({ ok: false, error: error.message, code: error.code });
      return;
    }
    console.error(`[api/site:${ref}] falling back to a degraded response:`, error);
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=15");
    res.status(200).json({ ok: true, ...degradedPayload(path), ref });
  }
}
export {
  handler as default
};
