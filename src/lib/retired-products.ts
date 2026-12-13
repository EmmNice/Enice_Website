export const RETIRED_PRODUCT_PATHS: ReadonlySet<string> = new Set([
  "/portfolio/pulseassist",
  "/portfolio/faga",
  "/portfolio/pulseassist-email",
  "/about-pulseassist-beta",
  "/portfolio/devapay",
  "/portfolio/payment-collection",
  "/portfolio/epulse",
  "/portfolio/pulsex",
]);

export function isRetiredProductPath(url: string | undefined | null): boolean {
  if (!url) return false;
  const path = url.trim().replace(/\/+$/, "");
  return RETIRED_PRODUCT_PATHS.has(path);
}
