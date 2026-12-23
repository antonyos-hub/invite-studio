export async function register() {
  if (process.env.NEXT_RUNTIME && process.env.NEXT_RUNTIME !== "nodejs") return;
  const { AsyncLocalStorage } = await import("node:async_hooks");
  const { default: http } = await import("node:http");
  const store = (globalThis.__sealedClientAddressStore ??= new AsyncLocalStorage());
  if (globalThis.__sealedClientAddressHooked) return;
  globalThis.__sealedClientAddressHooked = true;
  const original = http.Server.prototype.emit;
  http.Server.prototype.emit = function emitClientAddress(event, ...args) {
    if (event === "request") {
      const address = args[0]?.socket?.remoteAddress || "";
      return store.run(address, () => original.call(this, event, ...args));
    }
    return original.call(this, event, ...args);
  };
}
