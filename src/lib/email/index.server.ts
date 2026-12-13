import { type EmailProvider, type ProviderName, EmailProviderConfigError } from "./types";
import { fagaProvider } from "./provider-faga.server";
import { resendProvider } from "./provider-resend.server";

const PROVIDERS: Record<ProviderName, EmailProvider> = {
  faga: fagaProvider,
  pulseassist: fagaProvider,
  resend: resendProvider,
};

export const DEFAULT_PROVIDER: ProviderName = "faga";

export function configuredProviderName(): ProviderName {
  const raw = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (!raw) return DEFAULT_PROVIDER;
  if (raw in PROVIDERS) return raw as ProviderName;
  throw new EmailProviderConfigError(
    `EMAIL_PROVIDER="${raw}" is not a known provider. Use one of: ${Object.keys(PROVIDERS).join(", ")}.`,
  );
}

export function emailProvider(): EmailProvider {
  return PROVIDERS[configuredProviderName()];
}

export {
  EmailProviderConfigError,
  EmailSendError,
  formatAddress,
  type AudienceContact,
  type AudienceRef,
  type EmailProvider,
  type OutboundEmail,
  type ProviderName,
  type Sender,
  type SendResult,
} from "./types";
