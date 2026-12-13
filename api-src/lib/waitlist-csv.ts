import type { WaitlistEntry } from "../../src/lib/waitlist";
import { interestLabel, WAITLIST_STATUS_LABEL } from "../../src/lib/waitlist";

const HEADERS = [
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
  "Notes",
];

export function csvCell(value: string): string {
  const guarded = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${guarded.replace(/"/g, '""')}"`;
}

export function waitlistCsv(entries: WaitlistEntry[]): string {
  const rows = entries.map((e) =>
    [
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
      e.notes,
    ]
      .map(csvCell)
      .join(","),
  );
  return `\uFEFF${[HEADERS.map(csvCell).join(","), ...rows].join("\r\n")}\r\n`;
}
