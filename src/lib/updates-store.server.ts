import { emailProvider } from "./email/index.server";
import type { AudienceRef } from "./email/types";

export const UPDATES_SEGMENT_NAME = "Product Updates";

export const UPDATES_AUDIENCE: AudienceRef = {
  name: UPDATES_SEGMENT_NAME,
  idEnvVars: {
    resend: "RESEND_UPDATES_SEGMENT_ID",
    faga: "FAGA_UPDATES_LIST_ID",
    pulseassist: "PULSEASSIST_UPDATES_LIST_ID",
  },
};

export const UPDATES_PROPERTY_KEYS = {
  subscribedAt: "updates_subscribed_at",
  source: "updates_source",
} as const;

export type SubscribeResult = { outcome: "subscribed" } | { outcome: "already_subscribed" };

export async function subscribeToUpdates(input: {
  email: string;
  name: string;
  source: string;
}): Promise<SubscribeResult> {
  const provider = emailProvider();
  const email = input.email.trim().toLowerCase();

  const existing = await provider.findContact(email);
  const existingSubscribedAt = existing?.attributes[UPDATES_PROPERTY_KEYS.subscribedAt] ?? "";
  const alreadySubscribed = Boolean(existingSubscribedAt);

  await provider.upsertContact({
    email,
    name: input.name,
    audience: UPDATES_AUDIENCE,
    attributes: {
      [UPDATES_PROPERTY_KEYS.subscribedAt]: alreadySubscribed
        ? existingSubscribedAt
        : new Date().toISOString(),
      [UPDATES_PROPERTY_KEYS.source]: input.source,
    },
  });

  return alreadySubscribed ? { outcome: "already_subscribed" } : { outcome: "subscribed" };
}

export const RELATED_SEGMENTS = {
  updates: UPDATES_SEGMENT_NAME,
} as const;
