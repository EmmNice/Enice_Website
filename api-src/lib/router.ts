import { parseJsonBody, type ApiRequest, type ApiResponse } from "./http";

export interface RouteContext<TIdentity = unknown> {
  req: ApiRequest;
  res: ApiResponse;
  method: string;
  path: string;
  params: Record<string, string>;
  query: URLSearchParams;
  body: Record<string, unknown>;
  identity: TIdentity;
}

export type RouteHandler<TIdentity = unknown> = (
  context: RouteContext<TIdentity>,
) => Promise<unknown> | unknown;

interface CompiledRoute<TIdentity> {
  method: string;
  segments: string[];
  handler: RouteHandler<TIdentity>;
}

export class Router<TIdentity = unknown> {
  private routes: CompiledRoute<TIdentity>[] = [];

  add(spec: string, handler: RouteHandler<TIdentity>): this {
    const [method, pattern] = spec.split(" ");
    this.routes.push({
      method: method.toUpperCase(),
      segments: pattern.split("/").filter(Boolean),
      handler,
    });
    return this;
  }

  match(
    method: string,
    path: string,
  ):
    | { handler: RouteHandler<TIdentity>; params: Record<string, string> }
    | "method_mismatch"
    | null {
    const parts = path.split("/").filter(Boolean);
    let pathExists = false;

    for (const route of this.routes) {
      if (route.segments.length !== parts.length) continue;

      const params: Record<string, string> = {};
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
}

export const ROUTE_PARAM = "__route";

export function resolveRequestPath(
  req: ApiRequest,
  mountPrefix: string,
): {
  path: string;
  query: URLSearchParams;
} {
  const rawUrl = (req as { url?: string }).url ?? "/";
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

function normalizePath(value: string): string {
  const trimmed = value.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "/";
}

export function buildContext<TIdentity>(
  req: ApiRequest,
  res: ApiResponse,
  path: string,
  query: URLSearchParams,
  params: Record<string, string>,
  identity: TIdentity,
): RouteContext<TIdentity> {
  return {
    req,
    res,
    method: (req.method ?? "GET").toUpperCase(),
    path,
    params,
    query,
    body: parseJsonBody(req.body),
    identity,
  };
}

export class HttpError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
    readonly code = "error",
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function badRequest(message: string, details?: unknown): HttpError {
  return new HttpError(400, message, "bad_request", details);
}

export function notFound(what = "That item"): HttpError {
  return new HttpError(404, `${what} could not be found.`, "not_found");
}

export function conflict(message: string): HttpError {
  return new HttpError(409, message, "conflict");
}

export function requiredString(
  body: Record<string, unknown>,
  field: string,
  label = field,
): string {
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) {
    throw badRequest(`${label} is required.`);
  }
  return value.trim();
}

export function optionalString(body: Record<string, unknown>, field: string): string | undefined {
  const value = body[field];
  return typeof value === "string" ? value : undefined;
}

export function intParam(
  query: URLSearchParams,
  key: string,
  fallback: number,
  max: number,
): number {
  const raw = Number(query.get(key));
  if (!Number.isFinite(raw)) return fallback;
  return Math.min(Math.max(Math.trunc(raw), 0), max);
}

export function enumValue<T extends string>(
  value: unknown,
  allowed: readonly T[],
  label: string,
): T {
  if (typeof value === "string" && (allowed as readonly string[]).includes(value))
    return value as T;
  throw badRequest(`${label} must be one of: ${allowed.join(", ")}.`);
}
