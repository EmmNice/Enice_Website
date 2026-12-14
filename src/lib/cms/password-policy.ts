export const PASSWORD_MIN_LENGTH = 12;

export const PASSWORD_MAX_LENGTH = 200;

export const PASSWORD_MIN_UNIQUE_CHARS = 5;

export const WEAK_PASSWORDS: ReadonlySet<string> = new Set([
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
  "websitemanager",
]);

export type PasswordCheck = { ok: true } | { ok: false; error: string };

export function checkPassword(password: unknown): PasswordCheck {
  if (typeof password !== "string") {
    return { ok: false, error: "A password is required." };
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      error: `Use at least ${PASSWORD_MIN_LENGTH} characters. Length matters more than symbols.`,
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
