const IP = /^[0-9a-fA-F:.]+$/;

function cleanIp(value) {
  let ip = String(value || "")
    .trim()
    .replace(/^\[|\]$/g, "");
  if (ip.toLowerCase().startsWith("::ffff:")) ip = ip.slice(7);
  if (!ip || ip.length > 64 || !IP.test(ip)) return "";
  return ip;
}

function connectionIp() {
  const store = globalThis.__sealedClientAddressStore;
  if (!store || typeof store.getStore !== "function") return "";
  return cleanIp(store.getStore() || "");
}

/**
 * Client address for rate limits.
 * Use only the platform connection address captured for this request.
 * Forwarding headers are never read.
 */
export function trustedClientIp() {
  return connectionIp() || "local";
}
