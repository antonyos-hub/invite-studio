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
 * Prefer a platform-set address the browser cannot choose. When only
 * X-Forwarded-For is present, use the rightmost hop: that is the address
 * the trusted proxy appended, not the leftmost value a client can spoof.
 */
export function trustedClientIp(request) {
  const headers = request?.headers;
  if (!headers || typeof headers.get !== "function") return "local";
  for (const name of ["x-real-ip", "cf-connecting-ip", "fly-client-ip", "true-client-ip"]) {
    const ip = cleanIp(headers.get(name));
    if (ip) return ip;
  }
  const forwarded = headers.get("x-forwarded-for") || "";
  const hops = forwarded.split(",").map(cleanIp).filter(Boolean);
  if (hops.length) return hops[hops.length - 1];
  return "local";
}
