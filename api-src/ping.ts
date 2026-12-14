import type { ApiRequest, ApiResponse } from "./lib/http";

export default function handler(_req: ApiRequest, res: ApiResponse) {
  res.status(200).json({ ok: true, ts: new Date().toISOString() });
}
