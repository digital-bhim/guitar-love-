const commonDomainTypos: Record<string, string> = {
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmal.com": "gmail.com",
  "gmial.com": "gmail.com",
  "hotmal.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "yaho.com": "yahoo.com",
};

export function getEmailTypoSuggestion(email: string) {
  const [localPart, domain] = email.trim().toLowerCase().split("@");
  const correctedDomain = commonDomainTypos[domain];
  return localPart && correctedDomain ? `${localPart}@${correctedDomain}` : null;
}
