const IP = /^[0-9a-fA-F:.]+$/;

function cleanIp(value) {
  const ip = String(value || "")
    .trim()
    .replace(/^\[|\]$/g, "");
  if (!ip || ip.length > 64 || !IP.test(ip)) return "";
  return ip;
}

/**
 * Client address for rate limits.
 * Use only a platform-set address. X-Forwarded-For is ignored because a
 * visitor can choose that header.
 */
export function trustedClientIp(request) {
  const headers = request?.headers;
  if (!headers || typeof headers.get !== "function") return "local";
  for (const name of ["x-real-ip", "cf-connecting-ip", "fly-client-ip", "true-client-ip"]) {
    const ip = cleanIp(headers.get(name));
    if (ip) return ip;
  }
  return "local";
}
