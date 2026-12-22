window.InviteArt = {
  hydrangea() {
    const C = 60, pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      pts.push([C + 44 * Math.cos(a + Math.PI / 6), C + 44 * Math.sin(a + Math.PI / 6), 12.5, i % 2 ? "#A9BFD3" : "#FFFFFF"]);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      pts.push([C + 24 * Math.cos(a), C + 24 * Math.sin(a), 14, i % 2 ? "#FFFFFF" : "#C9D8E6"]);
    }
    pts.push([C, C, 15, "#A9BFD3"]);
    const petals = pts.map(([x, y, r, f]) =>
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${f}" stroke="#7E99B3" stroke-width="1" stroke-opacity=".55"/>`
    ).join("");
    const leaves = '<path d="M10 98 Q4 74 22 60 Q30 80 18 98Z" fill="#C0C6CC" opacity=".9"/><path d="M104 102 Q116 80 98 64 Q90 84 102 102Z" fill="#C0C6CC" opacity=".85"/>';
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${leaves}${petals}</svg>`;
  },
  cross() {
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M42 6h16v30h30v16H58v42H42V52H12V36h30z" fill="#C0C6CC" stroke="#8F98A3" stroke-width="1.2"/></svg>`;
  },
  sageSprig() {
    return `<svg viewBox="0 0 120 160" aria-hidden="true">
      <path d="M60 150 C58 110 62 70 60 20" stroke="#7D9178" stroke-width="2" fill="none"/>
      <ellipse cx="42" cy="48" rx="16" ry="8" transform="rotate(-35 42 48)" fill="#A8BBA0"/>
      <ellipse cx="78" cy="62" rx="16" ry="8" transform="rotate(35 78 62)" fill="#8FA388"/>
      <ellipse cx="40" cy="86" rx="15" ry="7" transform="rotate(-30 40 86)" fill="#C5D4BE"/>
      <ellipse cx="80" cy="100" rx="15" ry="7" transform="rotate(32 80 100)" fill="#A8BBA0"/>
      <ellipse cx="46" cy="122" rx="13" ry="6" transform="rotate(-28 46 122)" fill="#8FA388"/>
    </svg>`;
  },
  balloons() {
    return `<svg viewBox="0 0 160 180" aria-hidden="true">
      <ellipse cx="48" cy="52" rx="26" ry="32" fill="#FFB3C9"/>
      <ellipse cx="88" cy="40" rx="24" ry="30" fill="#9ED4F5"/>
      <ellipse cx="118" cy="62" rx="22" ry="28" fill="#FFE08A"/>
      <path d="M48 84 Q46 120 52 160" stroke="#E07A9A" fill="none"/>
      <path d="M88 70 Q90 118 84 160" stroke="#6BB3D9" fill="none"/>
      <path d="M118 90 Q114 124 120 160" stroke="#E0B84A" fill="none"/>
      <polygon points="48,84 44,90 52,90" fill="#E07A9A"/>
      <polygon points="88,70 84,76 92,76" fill="#6BB3D9"/>
      <polygon points="118,90 114,96 122,96" fill="#E0B84A"/>
    </svg>`;
  },
  decoFan() {
    return `<svg viewBox="0 0 200 120" aria-hidden="true">
      <path d="M100 110 L20 30 A90 90 0 0 1 180 30 Z" fill="none" stroke="#D4AF37" stroke-width="1.4"/>
      <path d="M100 110 L40 38" stroke="#D4AF37" stroke-width="1"/>
      <path d="M100 110 L70 28" stroke="#D4AF37" stroke-width="1"/>
      <path d="M100 110 L100 22" stroke="#D4AF37" stroke-width="1"/>
      <path d="M100 110 L130 28" stroke="#D4AF37" stroke-width="1"/>
      <path d="M100 110 L160 38" stroke="#D4AF37" stroke-width="1"/>
      <circle cx="100" cy="110" r="5" fill="#D4AF37"/>
    </svg>`;
  },
  roseGarden() {
    return `<svg viewBox="0 0 140 140" aria-hidden="true">
      <circle cx="70" cy="62" r="22" fill="#E8B4B0"/>
      <circle cx="70" cy="62" r="14" fill="#D4928E"/>
      <circle cx="70" cy="62" r="7" fill="#B76E79"/>
      <ellipse cx="38" cy="88" rx="18" ry="10" transform="rotate(-30 38 88)" fill="#7D9A6A"/>
      <ellipse cx="104" cy="90" rx="18" ry="10" transform="rotate(28 104 90)" fill="#6B8A5A"/>
      <ellipse cx="52" cy="108" rx="14" ry="8" transform="rotate(-18 52 108)" fill="#8AAB74"/>
      <path d="M70 84 C68 104 72 118 70 132" stroke="#6B8A5A" stroke-width="2" fill="none"/>
    </svg>`;
  },
  tiara() {
    return `<svg viewBox="0 0 120 70" aria-hidden="true">
      <path d="M10 52 Q60 62 110 52" stroke="#C48B7A" stroke-width="3" fill="none"/>
      <path d="M18 50 L30 22 L42 46 L60 10 L78 46 L90 22 L102 50" fill="none" stroke="#C48B7A" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="30" cy="22" r="3.2" fill="#E8C4B8"/>
      <circle cx="60" cy="10" r="4" fill="#F0D2C8"/>
      <circle cx="90" cy="22" r="3.2" fill="#E8C4B8"/>
      <circle cx="60" cy="28" r="3" fill="#C48B7A"/>
    </svg>`;
  },
  sealIcon(kind) {
    if (kind === "cross") return this.cross();
    if (kind === "leaf") return `<svg viewBox="0 0 100 100"><path d="M50 18 C70 30 78 55 50 82 C22 55 30 30 50 18Z" fill="#5F735C"/><path d="M50 28 V74" stroke="#F7F4EC" stroke-width="2"/></svg>`;
    if (kind === "star") return `<svg viewBox="0 0 100 100"><polygon points="50,16 58,40 84,40 63,55 71,80 50,64 29,80 37,55 16,40 42,40" fill="#C47A20"/></svg>`;
    if (kind === "deco") return `<svg viewBox="0 0 100 100"><polygon points="50,14 62,38 88,38 67,54 75,80 50,64 25,80 33,54 12,38 38,38" fill="#5A4310"/></svg>`;
    if (kind === "rose") return `<svg viewBox="0 0 100 100"><circle cx="50" cy="48" r="16" fill="#8C4A52"/><circle cx="50" cy="48" r="8" fill="#F3D5D0"/></svg>`;
    return this.tiara();
  },
};

document.querySelectorAll("[data-art]").forEach((el) => {
  const fn = window.InviteArt[el.dataset.art];
  if (fn) el.innerHTML = fn();
});
document.querySelectorAll("[data-seal]").forEach((el) => {
  el.innerHTML = window.InviteArt.sealIcon(el.dataset.seal);
});
