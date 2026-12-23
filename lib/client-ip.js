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
 * Trust only the address the hosting platform sets.
 * Visitor-supplied forwarding headers are ignored.
 */
export function trustedClientIp(request) {
  const headers = request?.headers;
  if (!headers || typeof headers.get !== "function") return "local";
  const platform = firstAddress(headers.get("x-vercel-forwarded-for"));
  if (platform) return platform;
  return "local";
}
