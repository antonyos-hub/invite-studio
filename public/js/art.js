window.InviteArt = {
  hydrangea() { return '<img src="/art/hydrangea.svg" alt="">'; },
  sageSprig() { return '<img src="/art/olive.svg" alt="">'; },
  balloons() { return '<img src="/art/balloons.svg" alt="">'; },
  decoFan() { return '<img src="/art/deco.svg" alt="">'; },
  roseGarden() { return '<img src="/art/garden.svg" alt="">'; },
  tiara() { return '<img src="/art/tiara.svg" alt="">'; },
  cross() { return '<img src="/art/cross.svg" alt="">'; },
  sealIcon(kind) {
    if (kind === "cross") return this.cross();
    if (kind === "leaf") return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12c12 8 16 22 0 40C16 34 20 20 32 12Z" fill="#4F634C"/><path d="M32 20v26" stroke="#E7EFE3" stroke-width="1.6"/></svg>';
    if (kind === "star") return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10l5.2 14.8H53l-12.4 9.2 4.8 15.2L32 40.8 18.6 49.2l4.8-15.2L11 24.8h15.8L32 10Z" fill="#8A6230"/></svg>';
    if (kind === "deco") return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8l7 16h17L42 35l6 17-16-10-16 10 6-17L8 24h17L32 8Z" fill="#5C4818"/></svg>';
    if (kind === "rose") return '<img src="/art/garden.svg" alt="">';
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 44c14 8 30 8 44 0" stroke="#FFF8F4" stroke-width="2.4" fill="none"/><path d="M14 42 22 22l10 16 10-20 10 20 10-16 8 20" fill="none" stroke="#FFF8F4" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  },
};

document.querySelectorAll("[data-art]").forEach((el) => {
  const fn = window.InviteArt[el.dataset.art];
  if (fn) el.innerHTML = fn();
});
document.querySelectorAll("[data-seal]").forEach((el) => {
  el.innerHTML = window.InviteArt.sealIcon(el.dataset.seal);
});
