const IP = /^[0-9a-fA-F:.]+$/;

function cleanIp(value) {
  const ip = String(value || "")
    .trim()
    .replace(/^\[|\]$/g, "");
  if (!ip || ip.length > 64 || !IP.test(ip)) return "";
  return ip;
}

function firstAddress(value) {
  return cleanIp(String(value || "").split(",")[0]);
}

/**
 * Client address for rate limits.
 * Use only the address the hosting platform sets. Visitor-supplied
 * forwarding headers are ignored.
 */
export function trustedClientIp(request) {
  const headers = request?.headers;
  if (!headers || typeof headers.get !== "function") return "local";
  for (const name of ["x-vercel-forwarded-for", "cf-connecting-ip", "fly-client-ip", "true-client-ip", "x-real-ip"]) {
    const ip = firstAddress(headers.get(name));
    if (ip) return ip;
  }
  return "local";
}
