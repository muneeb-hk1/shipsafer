import { createHash, randomBytes } from "node:crypto";

export const RESET_LIFETIME_MS = 30 * 60 * 1000;
export const RESET_COOLDOWN_MS = 60 * 1000;
export const RESET_MESSAGE =
  "If an account exists for this email, you will receive a password reset link. Check your inbox and spam folder.";

export function createResetToken() {
  return randomBytes(32).toString("hex");
}

export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export class ResetEmailConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResetEmailConfigError";
  }
}

export function getResetEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const appUrl = process.env.APP_URL?.trim() || process.env.NEXTAUTH_URL?.trim();
  if (!apiKey || !from || !appUrl) {
    throw new ResetEmailConfigError("Configure RESEND_API_KEY, EMAIL_FROM and APP_URL for password reset emails.");
  }
  const sender = from.match(/^[^<>\r\n]+<([^<>]+)>$/)?.[1] ?? from;
  if (/[\r\n]/.test(from) || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(sender)) {
    throw new ResetEmailConfigError("EMAIL_FROM must be an email address or Name <email@verified-domain.com>.");
  }
  let origin: URL;
  try {
    origin = new URL(appUrl);
  } catch {
    throw new ResetEmailConfigError("APP_URL must be a valid absolute HTTP or HTTPS URL.");
  }
  if (
    !["http:", "https:"].includes(origin.protocol) ||
    (process.env.NODE_ENV === "production" && origin.protocol !== "https:")
  ) {
    throw new ResetEmailConfigError("APP_URL must use HTTP or HTTPS, and HTTPS in production.");
  }
  return { apiKey, from, appUrl: origin.origin };
}

export class ResetEmailDeliveryError extends Error {
  constructor(public readonly status: number, public readonly code: string) {
    super(`Password reset email delivery failed (${status}, ${code}).`);
    this.name = "ResetEmailDeliveryError";
  }
}

export async function sendResetEmail(
  email: string,
  token: string,
  config: ReturnType<typeof getResetEmailConfig>,
) {
  // Use the configured origin, never an untrusted request Host header.
  const url = new URL("/reset-password", config.appUrl);
  url.searchParams.set("token", token);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({
      from: config.from,
      to: [email],
      subject: "Reset your ShipSafer password",
      text: `Reset your ShipSafer password using this link:\n\n${url}\n\nThis link expires in 30 minutes and can only be used once. If you did not request this, you can ignore this email.`,
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // Log provider codes only: messages may contain recipient addresses.
    const code = typeof data?.name === "string" && /^[a-z_]{1,64}$/.test(data.name)
      ? data.name : "provider_error";
    throw new ResetEmailDeliveryError(response.status, code);
  }
  if (typeof data?.id !== "string" || !data.id) {
    throw new ResetEmailDeliveryError(response.status, "invalid_response");
  }
  return data.id as string;
}
