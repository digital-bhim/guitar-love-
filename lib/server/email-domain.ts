import { resolveMx } from "node:dns/promises";

export class EmailDomainError extends Error {}

async function checkMxWithDnsOverHttps(domain: string) {
  try {
    const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`, {
      headers: { accept: "application/dns-json" },
      signal: AbortSignal.timeout(3_000),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const result = await response.json() as { Status?: number; Answer?: Array<{ data?: string }> };
    if (result.Status === 3) return false;
    if (result.Status !== 0) return null;
    return Boolean(result.Answer?.some((answer) => answer.data && !answer.data.endsWith(" .")));
  } catch {
    return null;
  }
}

export async function assertEmailDomainReceivesMail(email: string) {
  const domain = email.split("@").at(-1)?.toLowerCase();
  if (!domain) throw new EmailDomainError("Enter a valid email address.");

  try {
    const records = await resolveMx(domain);
    if (!records.length || records.every((record) => !record.exchange || record.exchange === ".")) {
      throw new EmailDomainError("This email domain cannot receive confirmation emails. Please check the address.");
    }
  } catch (error) {
    if (error instanceof EmailDomainError) throw error;
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    if (code === "ENOTFOUND" || code === "ENODATA") {
      throw new EmailDomainError("This email domain does not appear to exist. Please check the address.");
    }

    const hasMx = await checkMxWithDnsOverHttps(domain);
    if (hasMx === false) {
      throw new EmailDomainError("This email domain does not appear to exist. Please check the address.");
    }
    if (hasMx === null) {
      // Do not reject a real order only because both DNS providers are temporarily unavailable.
      console.warn("Email-domain verification was temporarily unavailable", { domain, code });
    }
  }
}
