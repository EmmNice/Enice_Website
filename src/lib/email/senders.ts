import type { Sender } from "./types";

export const DEFAULT_SENDING_DOMAIN = "enicehq.com";

function sendingDomain(): string {
  return process.env.EMAIL_FROM_DOMAIN?.trim() || DEFAULT_SENDING_DOMAIN;
}

export function contactFormSender(): Sender {
  return { name: "ENICE Contact", localPart: "corporate", domain: sendingDomain() };
}

export function groupSender(): Sender {
  return { name: "ENICE Group", localPart: "corporate", domain: sendingDomain() };
}

export const INTERNAL_RECIPIENT = "corporate@enicehq.com";
