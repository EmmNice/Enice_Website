import { useEffect, useState } from "react";
import { fetchBootstrap, sectionFields, type SiteBootstrap } from "./public-client";

let shared: Promise<SiteBootstrap> | null = null;

export function loadSharedBootstrap(): Promise<SiteBootstrap> {
  if (!shared) {
    shared = fetchBootstrap().catch((error) => {
      shared = null;
      throw error;
    });
  }
  return shared;
}

export function useSectionFields(key: string): Record<string, unknown> | null {
  const [fields, setFields] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    let active = true;
    loadSharedBootstrap()
      .then((bootstrap) => {
        if (!active || bootstrap.degraded) return;
        setFields(sectionFields(bootstrap, key));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [key]);

  return fields;
}

export function fieldText(
  fields: Record<string, unknown> | null,
  key: string,
  fallback: string,
): string {
  const value = fields?.[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}

export function fieldItems<T>(
  fields: Record<string, unknown> | null,
  key: string,
  fallback: T[],
  pick: (row: Record<string, unknown>) => T | null,
): T[] {
  const raw = fields?.[key];
  if (!Array.isArray(raw)) return fallback;
  const mapped = raw
    .map((row) => pick((row ?? {}) as Record<string, unknown>))
    .filter((row): row is T => row !== null);
  return mapped.length > 0 ? mapped : fallback;
}

export function fieldParagraphs(
  fields: Record<string, unknown> | null,
  key: string,
  fallback: string[],
): string[] {
  const value = fields?.[key];
  if (typeof value !== "string") return fallback;
  const paragraphs = value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return paragraphs.length > 0 ? paragraphs : fallback;
}
