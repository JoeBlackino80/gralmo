export function buildVerificationUrl(pnr, lastName) {
  const ref = encodeURIComponent(String(pnr ?? "").toUpperCase().trim());
  const surname = encodeURIComponent(String(lastName ?? "").trim());
  return `https://gralmo.com/verify/?ref=${ref}&lastName=${surname}`;
}
