import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { designKey, escapeHtml } from "./invites.js";
import { journeyFor, renderJourneyNav, renderJourneyPages } from "./journeys.js";

const CORE_DEMOS = new Set([
  "wedding",
  "graduation",
  "graduation-architecture",
  "baptism",
  "quinceanera",
  "bridal-shower",
  "baby-shower",
  "first-birthday",
]);

const cssCache = new Map();
const dataCache = new Map();

function publicText(rel) {
  if (!cssCache.has(rel)) {
    cssCache.set(rel, readFileSync(join(process.cwd(), "public", rel), "utf8"));
  }
  return cssCache.get(rel);
}

function publicHref(href) {
  return String(href || "").split("?")[0];
}

function dataUri(href) {
  const clean = publicHref(href);
  if (!/^\/[A-Za-z0-9_./-]+\.(webp|png|jpe?g|svg|woff2)$/.test(clean)) return href;
  if (!dataCache.has(clean)) {
    const file = join(process.cwd(), "public", clean.slice(1));
    if (!existsSync(file)) return href;
    const ext = clean.split(".").pop();
    const mime = ext === "svg" ? "image/svg+xml" : ext === "woff2" ? "font/woff2" : ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
    dataCache.set(clean, `data:${mime};base64,${readFileSync(file).toString("base64")}`);
  }
  return dataCache.get(clean);
}

function paintSrc(href, inline) {
  return inline && href ? dataUri(href) : href;
}

function assetSrc(href, inline) {
  const painted = paintSrc(href, inline);
  return String(painted || "").startsWith("data:") ? painted : escapeHtml(painted);
}

function inlineSheet(href) {
  if (!/^\/css\/[a-z0-9-]+\.css$/.test(href)) return "";
  return `<style>${publicText(href.slice(1))}</style>`;
}

function localFontTags(design, inlineLatin = false) {
  let css = publicText(`fonts/${design}/fonts.css`);
  if (design === "first-birthday") css = css.replace(/font-display:\s*block/g, "font-display: swap");
  const latin = [];
  const faces = [];
  for (const block of css.split("@font-face")) {
    if (!block.includes("U+0000-00FF")) continue;
    const url = block.match(/url\((\/fonts\/files\/[a-z0-9]+\.woff2)\)/);
    if (url) latin.push(url[1]);
    const family = block.match(/font-family:\s*'([^']+)'/);
    const weight = block.match(/font-weight:\s*(\d+)/);
    const style = block.match(/font-style:\s*(\w+)/);
    if (family) faces.push(`${style ? style[1] : "normal"} ${weight ? weight[1] : "400"} 16px "${family[1]}"`);
  }
  const uniqueLatin = [...new Set(latin)];
  if (inlineLatin) {
    const paintedFonts = new Map(uniqueLatin.map((href) => [href, dataUri(href)]));
    css = css.replace(/url\((\/fonts\/files\/[a-z0-9]+\.woff2)\)/g, (full, href) => (
      paintedFonts.has(href) ? `url(${paintedFonts.get(href)})` : full
    ));
  }
  const preloads = uniqueLatin.map((href) => `<link rel="preload" as="font" type="font/woff2" href="${href}" crossorigin>`).join("\n  ");
  return { tags: `${preloads ? `${preloads}\n  ` : ""}<style>${css}</style>`, faces: [...new Set(faces)] };
}

const MUTE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 10l5 5M21 10l-5 5"/></svg>`;

function replyByDate(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function eventBlocks(inv) {
  return inv.events.map((ev) => `
        <div class="block">
          <div class="block-title">${escapeHtml(ev.title)}</div>
          <dl>
            <div class="info-row"><dt>When</dt><dd>${escapeHtml(ev.when)}<small>${escapeHtml(ev.time)}</small></dd></div>
            <div class="info-row"><dt>Where</dt><dd>${escapeHtml(ev.venue)}<small>${escapeHtml(ev.room)}</small></dd></div>
            <div class="info-row"><dt>Address</dt><dd>${escapeHtml(ev.addr)}</dd></div>
          </dl>
          <div class="btn-row">
            <a class="btn" data-maps="${escapeHtml(ev.maps)}" data-maps-kind="google" target="_blank" rel="noopener">Google Maps</a>
            <a class="btn ghost" data-maps="${escapeHtml(ev.maps)}" data-maps-kind="apple" target="_blank" rel="noopener">Apple Maps</a>
          </div>
        </div>`).join("");
}

function fontHref(inv) {
  const fonts = String(inv.fonts || "").replace(/&display=\w+/g, "");
  return `https://fonts.googleapis.com/css2?${fonts}&family=Homemade+Apple&display=swap`;
}

function stageCss(stageColor, gateCover, paintCoverNow) {
  const stage = escapeHtml(stageColor);
  const gate = gateCover
    ? `html:not(.cover-ready) body.cover-gate #cover{opacity:0!important;pointer-events:none}
html.cover-ready body.locked #cover{opacity:1}`
    : paintCoverNow
      ? `html body.locked #cover{opacity:1}
.theme-first-birthday .envelope{background:#E7B39A}
.theme-first-birthday .env-back,.theme-first-birthday .env-front,.theme-first-birthday .flap-face{background-color:#E7B39A}`
      : "";
  const bar = gateCover || paintCoverNow
    ? `
.invite-bar{display:flex;position:fixed;top:0;left:0;right:0;margin:0 auto;max-width:430px;height:calc(44px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 10px 0;align-items:center;justify-content:space-between;background:${stage};z-index:70;pointer-events:none}
.invite-bar .music-btn,.invite-bar .lang-toggle{pointer-events:auto}
.invite-bar .music-btn{width:36px;height:36px;border:0;background:transparent;color:inherit}`
    : "";
  return `html,body,#cover,.envelope-wrap,.phone{background:${stage};background-color:${stage}}
html,body{margin:0;min-height:100dvh;background:${stage};background-color:${stage}}
${gate}${bar}`;
}

function coverGateScript() {
  return `<script>(function(){
    var root=document.documentElement;
    var done=false;
    function reveal(){ if(done) return; done=true; root.classList.add("cover-ready"); }
    function decodeHref(href){
      return new Promise(function(resolve){
        if(!href){ resolve(); return; }
        var img=new Image();
        img.onload=img.onerror=function(){ resolve(); };
        img.src=href;
        if(img.decode) img.decode().then(function(){ resolve(); }, function(){ resolve(); });
        else if(img.complete) resolve();
      });
    }
    function start(){
      var fonts=(document.fonts&&document.fonts.ready)?document.fonts.ready.then(function(){},function(){}):Promise.resolve();
      var jobs=[fonts];
      document.querySelectorAll("#cover img").forEach(function(img){
        jobs.push(img.decode?img.decode().catch(function(){}):Promise.resolve());
      });
      document.querySelectorAll("#cover image").forEach(function(node){
        jobs.push(decodeHref(node.getAttribute("href")||node.getAttribute("xlink:href")));
      });
      Promise.all(jobs).then(reveal, reveal);
    }
    if(document.getElementById("cover")) start();
    else if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start);
    else start();
    setTimeout(reveal, 2500);
  })();</script>
  <noscript><style>html body.cover-gate #cover{opacity:1!important;pointer-events:auto}</style></noscript>`;
}

function preloadImages(hrefs) {
  return [...new Set(hrefs.filter(Boolean))].map((href) => `<link rel="preload" as="image" href="${escapeHtml(href)}" fetchpriority="high">`).join("\n  ");
}

function coverColor(inv) {
  const design = designKey(inv);
  if (design === "first-birthday") return "#C4653A";
  if (design === "graduation") return "#121820";
  if (design === "wedding") return (inv.colors && inv.colors.page) || "#0C0B09";
  if (design === "graduation-architecture") return (inv.colors && inv.colors.page) || "#0E2A4A";
  if (design === "quinceanera") return (inv.colors && inv.colors.page) || "#3A0A22";
  return (inv.colors && inv.colors.page) || "#f7f1e6";
}

function signHtml(sign) {
  return escapeHtml(String(sign || "")).replace(/\s*&amp;\s*/g, ' <span class="sign-amp">&amp;</span> ');
}

function flagshipPaperFill(inv) {
  const way = inv.colorways && inv.colorKey ? inv.colorways[inv.colorKey] : null;
  return (way && way.paper) || "#e7e1d6";
}

function flagshipLiner(inv) {
  const design = designKey(inv);
  if (design === "baptism") {
    const cool = ["blue", "dusty", "pearl", "silver", "ink"].includes(inv.colorKey);
    return {
      href: "/art/premium/baptism-toile.webp",
      fill: cool ? "#e7eef4" : "#f7ece8",
      tile: 118,
      patternOpacity: 0.72,
      edge: cool ? "rgba(36, 62, 86, 0.28)" : "rgba(92, 52, 60, 0.24)",
    };
  }
  const fills = {
    wedding: "#2A241C",
    "wedding-garden": "#F7F1E6",
    graduation: "#243044",
    "graduation-architecture": "#0F3158",
    quinceanera: "#6B1038",
    "baby-shower": "#E7EFE4",
    "first-birthday": "#F6E4D4",
    "bridal-shower": "#F8EEE6",
  };
  const hrefs = {
    wedding: "/art/premium/liner-wedding.webp",
    "wedding-garden": "/art/premium/liner-wedding.webp",
    baptism: "/art/premium/baptism-toile.webp",
    graduation: "/art/premium/liner-graduation.webp",
    "graduation-architecture": "/stationery/graduation-architecture-blueprint-paper.webp",
    quinceanera: "/art/premium/liner-quince.webp",
    "baby-shower": "/art/premium/liner-baby.webp",
    "first-birthday": "/art/premium/liner-birthday.webp",
    "bridal-shower": "/art/premium/liner-bridal.webp",
  };
  const way = inv.colorways && inv.colorKey ? inv.colorways[inv.colorKey] : null;
  const lightWedding = design === "wedding" && ["ivory", "champagne"].includes(inv.colorKey);
  const gardenWedding = design === "wedding-garden";
  return {
    href: lightWedding
      ? "/art/premium/liner-wedding-ivory.webp"
      : gardenWedding
        ? "/art/premium/liner-wedding-garden.webp"
        : hrefs[design] || "/art/premium/paper-fiber.webp",
    fill: (way && way.liner) || fills[design] || "#F7F1E6",
    tile: design === "quinceanera" ? 86 : lightWedding || gardenWedding ? 90 : 72,
    patternOpacity: design === "baby-shower" ? 0.92 : design === "quinceanera" ? 0.46 : design === "wedding" ? 0.88 : lightWedding || gardenWedding ? 0.78 : 0.58,
    edge: design === "quinceanera" ? "rgba(212, 175, 119, 0.45)" : design === "graduation" ? "rgba(232, 214, 168, 0.78)" : "rgba(62, 44, 22, 0.28)",
  };
}

function cardOrnament(inv) {
  const marks = {
    baptism: `<img class="card-mark dove-mark" src="/art/premium/baptism-dove.webp" alt="">`,
    wedding: `<img class="card-mark" src="/art/premium/wedding-laurel.webp" alt="">`,
    graduation: `<img class="card-mark" src="/art/premium/graduation-laurel.webp" alt="">`,
    quinceanera: `<span class="card-divider" aria-hidden="true"><i></i><b>♛</b><i></i></span>`,
    "baby-shower": `<img class="card-mark olive-sprig" src="/art/premium/olive-sprig.webp" alt="">`,
    "first-birthday": `<img class="card-mark" src="/art/premium/birthday-line-cake.svg" alt="">`,
    "bridal-shower": `<img class="card-mark" src="/art/painted/roses.webp" alt="">`,
  };
  return marks[designKey(inv)] || "";
}

function flapSvg(kind, href, fill, tile, patternOpacity = 1, edge = "", straight = false) {
  const pid = `flap-${kind}-pattern`;
  const pts = straight ? "0,0 100,0 100,100 0,100" : "0,0 100,0 50,100";
  const safeHref = String(href || "").startsWith("data:") ? href : escapeHtml(href);
  const fiberHref = String(href || "").startsWith("data:") ? dataUri("/art/premium/paper-fiber.webp") : "/art/premium/paper-fiber.webp";
  const pattern = tile
    ? `<pattern id="${pid}" patternUnits="userSpaceOnUse" width="${tile}" height="${tile}"><image href="${safeHref}" width="${tile}" height="${tile}" preserveAspectRatio="xMidYMid slice"/></pattern>`
    : `<pattern id="${pid}" patternUnits="userSpaceOnUse" width="100" height="100"><image href="${safeHref}" width="100" height="100" preserveAspectRatio="xMidYMid slice"/></pattern>`;
  const fiber = kind === "face"
    ? `<pattern id="flap-face-fiber" patternUnits="userSpaceOnUse" width="100" height="100"><image href="${fiberHref}" width="100" height="100" preserveAspectRatio="xMidYMid slice"/></pattern>`
    : "";
  const fiberPoly = kind === "face"
    ? `<polygon points="${pts}" fill="url(#flap-face-fiber)" opacity="0.08"/>`
    : "";
  const patternPoly = `<polygon points="${pts}" fill="url(#${pid})" opacity="${patternOpacity}"/>`;
  const edgePoly = kind === "under" && edge
    ? `<polygon points="${pts}" fill="none" stroke="${escapeHtml(edge)}" stroke-width="1.1"/>`
    : "";
  return `<svg class="flap-${kind}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>${pattern}${fiber}</defs><polygon points="${pts}" fill="${escapeHtml(fill)}"/>${patternPoly}${fiberPoly}${edgePoly}</svg>`;
}

export function renderInvite(inv, guest = "") {
  const cfg = {
    slug: inv.slug,
    startISO: inv.startISO,
    endISO: inv.endISO,
    calendarTitle: inv.calendarTitle,
    calendarDetails: inv.calendarDetails,
    location: inv.location,
    musicScale: inv.musicScale,
    musicWave: inv.musicWave,
    musicTempo: inv.musicTempo,
    musicPattern: [0, 2, 4, 2, 5, 4, 2, 1],
    musicSrc: `/audio/${designKey(inv)}.mp3`,
    meals: inv.meals || [],
    demo: Boolean(inv.demo),
  };
  const colors = inv.colors || {};
  const coreDemo = CORE_DEMOS.has(designKey(inv));
  const colorStyle = [
    colors.ink ? `--ink:${colors.ink}` : "",
    colors.inkSoft ? `--ink-soft:${colors.inkSoft}` : "",
    colors.accent ? `--accent:${colors.accent}` : "",
    colors.line ? `--line:${colors.line}` : "",
    colors.card ? `--card:${colors.card}` : "",
    colors.page ? `--page:${colors.page}` : "",
    colors.btn ? `--btn:${colors.btn}` : "",
    colors.btnText ? `--btn-text:${colors.btnText}` : "",
    colors.liner ? `--liner:${colors.liner}` : "",
    inv.paperImage ? `--paper-image:url("${inv.paperImage}")` : "",
    inv.surfaceImage ? `--cover-surface:url("${inv.surfaceImage}")` : "",
    inv.serif ? `--serif:${inv.serif}` : "",
    inv.script ? `--script:${inv.script}` : "",
    inv.label ? `--label:${inv.label}` : "",
    colors.page ? `--page-bg:${colors.page}` : "",
    colors.card ? `--tab-bg:${colors.card}` : "",
    colors.page ? `--choice-on:${colors.card || colors.page}` : "",
  ].filter(Boolean).join(";");
  const ways = inv.colorways || {};
  const journeyPreview = journeyFor(inv);
  const switcher = !journeyPreview && Object.keys(ways).length
    ? `<nav class="colorways" aria-label="Colorways">${Object.entries(ways).map(([key, way]) => {
        const href = key === inv.defaultColor ? `/${inv.slug}` : `/${inv.slug}?color=${key}`;
        const on = key === inv.colorKey ? " on" : "";
        return `<a class="${on.trim()}" href="${href}">${escapeHtml(way.label || key)}</a>`;
      }).join("")}</nav>`
    : "";
  const journey = journeyFor(inv);
  const flagship = Boolean(journey);
  const pageColor = colors.page || "#f7f1e6";
  const stageColor = coverColor(inv);
  const fontsUrl = fontHref(inv);
  const envelope = escapeHtml(flagship ? "point" : (inv.envelope || "point"));
  const layout = escapeHtml(inv.layout || "center");
  const sealSrc = inv.sealImage || `/stationery/${inv.theme}-seal.webp`;
  const pair = String(inv.letter || "").trim().match(/^([A-Za-zÀ-ÿ])\s*[·.]\s*([A-Za-zÀ-ÿ])$/);
  const sealHasMotif = ["baptism", "baby-shower", "first-birthday", "quinceanera", "graduation", "graduation-architecture", "wedding"].includes(designKey(inv));
  const sealInitials = inv.sealInitials || (!sealHasMotif && pair ? `${pair[1]} · ${pair[2]}` : "");
  const dateBits = String(inv.dateLine || "").match(/([A-Za-z]+)\s+(\d+),\s+(\d{4})/);
  const postDate = dateBits
    ? `${dateBits[1].slice(0, 3).toUpperCase()} ${dateBits[2]}`
    : escapeHtml((inv.stamp || "Post").toString());
  const postYear = dateBits ? dateBits[3] : "";
  const stamp = flagship
    ? ""
    : inv.stampImage
      ? `<img class="stamp" src="${escapeHtml(inv.stampImage)}" alt="">`
      : `<div class="stamp" aria-hidden="true"><span>${escapeHtml(inv.stamp || "Post")}</span></div>`;
  const postmark = flagship
    ? ""
    : `<span class="postmark" aria-hidden="true"><span>${postDate}</span>${postYear ? `<small>${postYear}</small>` : ""}</span>`;
  const art = inv.artSrc
    ? `<img src="${escapeHtml(inv.artSrc)}" alt="">`
    : "";
  const accents = "";
  const corners = {
    baptism: ["/art/premium/baptism-hydrangea-cut.webp", "/art/premium/baptism-hydrangea-cut.webp"],
    wedding: ["/art/premium/wedding-laurel-left.webp"],
    graduation: ["/art/premium/graduation-laurel.webp"],
    "graduation-architecture": [],
    quinceanera: ["/art/premium/quince-roses-pink.webp", "/art/premium/quince-roses-pink.webp"],
    "baby-shower": ["/art/premium/olive-sprig.webp"],
    "first-birthday": ["/art/premium/birthday-balloons-painted.webp", "/art/premium/birthday-balloons-painted.webp"],
    "bridal-shower": ["/art/painted/roses.webp", "/art/painted/roses.webp"],
    "baptism-candlelight": ["/art/premium/olive-sprig.webp", "/art/premium/olive-sprig.webp"],
    "wedding-garden": ["/art/premium/wedding-laurel-left.webp", "/art/premium/olive-sprig.webp"],
    "save-the-date": ["/art/premium/olive-sprig.webp", "/art/premium/wedding-laurel-right.webp"],
    engagement: ["/art/painted/quince-roses.webp", "/art/painted/quince-roses.webp"],
    "baby-shower-garden": ["/art/premium/baptism-hydrangea.webp", "/art/premium/olive-sprig.webp"],
    "bridal-shower-tea": ["/art/premium/olive-sprig.webp", "/art/painted/roses.webp"],
  };
  const motif = Object.prototype.hasOwnProperty.call(corners, designKey(inv))
    ? corners[designKey(inv)]
    : (inv.artSrc ? [inv.artSrc, inv.artSrc] : null);
  const coverFlorals = motif && motif.length
    ? `<div class="cover-florals" aria-hidden="true"><img class="corner corner-tl" src="${assetSrc(motif[0], coreDemo)}" alt="" fetchpriority="high" decoding="sync">${motif[1] ? `<img class="corner corner-br" src="${assetSrc(motif[1], coreDemo)}" alt="" fetchpriority="high" decoding="sync">` : ""}</div>`
    : "";
  const headlines = {
    baptism: ["Elena's", "Baptism"],
    wedding: ["Amelia & Julian", "Wedding"],
    graduation: ["Jonah's", "Graduation"],
    "graduation-architecture": ["Mira's", "Graduation Dinner"],
    quinceanera: ["Isabella's", "Quinceañera"],
    "baby-shower": ["Claire's", "Baby Shower"],
    "first-birthday": ["Milo's", "First Birthday"],
    "bridal-shower": ["Nora's", "Bridal Shower"],
  };
  const headline = (!inv.journey || inv.journey === inv.slug) && headlines[designKey(inv)]
    ? headlines[designKey(inv)]
    : [
      (inv.nameLines && inv.nameLines[0]) || inv.letter || inv.name,
      inv.kicker || inv.groupLabel || "Invitation",
    ];
  const coverHead = `<p class="lead">You are invited to</p>
      <h1 class="cover-title"><span class="nm">${escapeHtml(headline[0])}</span><span class="bp">${escapeHtml(headline[1])}</span></h1>`;
  const coverMark = inv.coverMarkImage
    ? `<img class="cover-mark cover-mark-image" src="${escapeHtml(inv.coverMarkImage)}" alt="${escapeHtml(inv.coverMark || "")}">`
    : inv.coverMark
      ? `<p class="cover-mark">${escapeHtml(inv.coverMark)}</p>`
      : "";
  const liner = flagshipLiner(inv);
  const paperHref = inv.paperImage
    || (designKey(inv) === "graduation" ? "/stationery/graduation-navy-paper.webp" : "")
    || `/stationery/${designKey(inv)}-paper.webp`;
  const paperPaint = paintSrc(paperHref, coreDemo);
  const sealPaint = paintSrc(sealSrc, coreDemo);
  const linerPaint = paintSrc(liner.href, coreDemo);
  const shadowPaint = paintSrc("/stationery/shadow.webp", coreDemo);
  const surfaceHref = inv.surfaceImage
    || (designKey(inv) === "wedding" ? "/stationery/wedding-surface.webp" : "")
    || (designKey(inv) === "quinceanera" ? "/stationery/quinceanera-surface.webp" : "")
    || (designKey(inv) === "baby-shower" ? "/stationery/baby-shower-surface.webp" : "")
    || (designKey(inv) === "first-birthday" ? "/stationery/first-birthday-surface.webp" : "")
    || (designKey(inv) === "bridal-shower" ? "/stationery/bridal-shower-damask.webp" : "")
    || (designKey(inv) === "baptism" ? "/stationery/baptism-surface.webp" : "")
    || (designKey(inv) === "graduation" ? "/stationery/graduation-navy-paper.webp" : "")
    || (designKey(inv) === "graduation-architecture" ? "/stationery/graduation-architecture-surface.webp" : "");
  const inviteHeroes = {
    wedding: ["/art/premium/wedding-crest.webp", "/art/premium/card-wedding-garland.webp"],
    graduation: ["/art/premium/graduation-academic.webp"],
    "graduation-architecture": [inv.photoSrc || "/art/premium/architecture-portrait.webp"],
    baptism: ["/art/premium/baptism-border.webp", "/art/premium/baptism-baby.webp"],
    quinceanera: ["/art/premium/quince-crown.webp"],
    "bridal-shower": ["/art/premium/bridal-monogram.webp"],
    "baby-shower": ["/art/premium/baby-nursery.webp"],
    "first-birthday": ["/art/premium/birthday-one-painted.webp", "/art/premium/birthday-cake-painted.webp", "/art/premium/birthday-balloons-painted.webp"],
  };
  const coverAssets = [
    paperHref,
    sealSrc,
    "/stationery/shadow.webp",
    surfaceHref,
    "/art/premium/paper-fiber.webp",
    liner.href,
    ...(motif || []),
    ...(designKey(inv) === "baptism" ? ["/art/premium/baptism-toile.webp", "/art/premium/baptism-toile-pink.webp"] : []),
    ...(coreDemo ? (inviteHeroes[designKey(inv)] || []) : []),
  ];
  const fontPack = coreDemo ? localFontTags(designKey(inv), true) : null;
  const sealInline = coreDemo ? dataUri(sealSrc) : "";
  const flapFace = flapSvg("face", paperPaint, flagshipPaperFill(inv), 0, 1, "", false);
  const flapUnder = flapSvg("under", paperPaint, flagshipPaperFill(inv), 0, 1, liner.edge, false);
  const ornament = cardOrnament(inv);
  const paintedFlorals = coverFlorals;

  return `<!DOCTYPE html>
<html lang="en" style="background:${escapeHtml(stageColor)};background-color:${escapeHtml(stageColor)};--stage:${escapeHtml(stageColor)}">
<head>
  <style>${stageCss(stageColor, coreDemo && designKey(inv) !== "first-birthday", designKey(inv) === "first-birthday")}</style>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="${escapeHtml(stageColor)}">
  <title>${escapeHtml(inv.title)} · Sealed &amp; Sweet</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta name="description" content="${escapeHtml(inv.ogDesc)}">
  <meta property="og:title" content="${escapeHtml(inv.ogTitle)}">
  <meta property="og:description" content="${escapeHtml(inv.ogDesc)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="/og/${escapeHtml(designKey(inv))}.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(inv.ogTitle)}">
  <meta name="twitter:image" content="/og/${escapeHtml(designKey(inv))}.jpg">
  ${coreDemo ? `${preloadImages(coverAssets)}
  ${fontPack.tags}
  ${inlineSheet("/css/invite.css")}
  ${inlineSheet("/css/theme.css")}
  ${inv.themeCss && inv.themeCss !== "/css/theme.css" ? inlineSheet(inv.themeCss) : ""}
  ${journey ? inlineSheet("/css/journey.css") : ""}
  <style>:root{${colorStyle};--paper-image:url("${dataUri(paperHref)}");--seal-image:url("${sealInline}");--liner-pattern:url("${dataUri(liner.href)}")${surfaceHref ? `;--cover-surface:url("${dataUri(surfaceHref)}")` : ""}}</style>` : `<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${escapeHtml(fontsUrl)}" rel="stylesheet">
  <link rel="stylesheet" href="/css/invite.css">
  <link rel="stylesheet" href="/css/theme.css">
  ${inv.themeCss && inv.themeCss !== "/css/theme.css" ? `<link rel="stylesheet" href="${escapeHtml(inv.themeCss)}">` : ""}
  ${journey ? `<link rel="stylesheet" href="/css/journey.css">` : ""}`}
  ${coreDemo ? "" : `<style>:root{${colorStyle}}</style>`}
</head>
<body class="locked layout-${layout} envelope-${envelope} theme-${escapeHtml(designKey(inv))} color-${escapeHtml(inv.colorKey || "")} flagship${coreDemo && designKey(inv) !== "first-birthday" ? " cover-gate" : ""}${journey ? ` journey nav-${escapeHtml(journey.nav)}` : ""}${guest ? " guest-named" : ""}" style="background:${escapeHtml(stageColor)};background-color:${escapeHtml(stageColor)}">
  <header class="invite-bar">
    ${designKey(inv) === "quinceanera" ? `<button class="lang-toggle" id="langToggle" type="button" aria-pressed="false">Español</button>` : `<span></span>`}
    <button class="music-btn" id="musicBtn" type="button" aria-label="Play music" aria-pressed="false">${MUTE_ICON}</button>
  </header>
  <audio id="inviteMusic" src="/audio/${escapeHtml(designKey(inv))}.mp3" loop preload="none"></audio>
  <div class="phone">
    <section id="cover" aria-label="Invitation envelope" style="background-color:${escapeHtml(stageColor)}">
      ${coverHead}
      <div class="envelope-wrap" id="envelope" role="button" tabindex="0" aria-label="Open the invitation">
        <div class="envelope ${envelope}">
          <div class="env-back"></div>
          <div class="env-liner"></div>
          <div class="letter">${escapeHtml(inv.letter)}<small>${escapeHtml(inv.kicker)}</small><span class="letter-vellum" aria-hidden="true"></span></div>
          <div class="env-front"></div>
          <p class="addressee">${escapeHtml(guest ? `For ${guest}` : "For our guest")}</p>
          <div class="seal">
            <span class="seal-cast" aria-hidden="true"></span>
            <img src="${sealPaint.startsWith("data:") ? sealPaint : escapeHtml(sealPaint)}" alt="" fetchpriority="high" decoding="sync">
            ${sealInitials ? `<span class="seal-initials">${escapeHtml(sealInitials)}</span>` : ""}
            <span class="seal-shine" aria-hidden="true"></span>
            <span class="seal-crack" aria-hidden="true"></span>
            <span class="seal-bits" aria-hidden="true"></span>
          </div>
          <div class="flap">
            <div class="flap-a">
              <div class="flap-bend">
                ${flapFace}
                ${flapUnder}
                <span class="flap-shade" aria-hidden="true"></span>
                <svg class="flap-crease" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${envelope === "square" ? "M0 0 L0 78 L50 100 L100 78 L100 0" : "M0 0 L50 100 L100 0"}" fill="none" stroke="currentColor" stroke-width="0.7"></path></svg>
                <div class="flap-b">
                  <span class="flap-face"></span>
                  <span class="flap-under"></span>
                  <span class="flap-shade" aria-hidden="true"></span>
                </div>
              </div>
            </div>
            <span class="flap-cast" aria-hidden="true"></span>
          </div>
          ${coverMark && !flagship ? coverMark : ""}
          ${stamp}
          ${postmark}
          ${accents}
          <span class="env-belly" aria-hidden="true"></span>
          <span class="env-ribbon" aria-hidden="true"></span>
        </div>
        <img class="env-shadow" src="${assetSrc(shadowPaint, coreDemo)}" alt="" fetchpriority="high" decoding="sync">
      </div>
      <p class="open-hint">Tap the seal</p>
      ${paintedFlorals}
      ${switcher}
    </section>
    ${coreDemo && designKey(inv) !== "first-birthday" ? coverGateScript() : ""}

    <div class="content${journey ? " journey" : ""}">
      <p class="demo-banner">${inv.demo ? "Demo invitation · sample details" : "Sealed &amp; Sweet invitation"}</p>
      ${journey ? renderJourneyPages(inv) : `<section id="invite">
        <div class="card">
          ${ornament}
          <p class="formal">${escapeHtml(inv.formal)}<span class="parents">${escapeHtml(inv.hosts)}</span></p>
          <h2 class="script invite-name">${(inv.nameLines || [inv.name]).map((line) => `<span>${escapeHtml(line)}</span>`).join("")}</h2>
          ${inv.photoSrc ? `<figure class="grad-photo"><img src="${escapeHtml(inv.photoSrc)}" alt="${escapeHtml(inv.photoAlt || inv.name)}"></figure>` : ""}
          <p class="event-kicker">${escapeHtml(inv.kicker)}</p>
          ${inv.classYear ? `<p class="class-year">${escapeHtml(inv.classYear)}</p>` : ""}
          <p class="date-line">${escapeHtml(inv.dateLine)}</p>
          ${art ? `<div class="art-frame" role="img" aria-label="Illustrated invitation art">${art}</div>` : ""}
          <p class="formal">${escapeHtml(inv.inviteFoot || "The particulars are just below.")}</p>
        </div>
      </section>

      <section id="details">
        <div class="card">
          ${ornament}
          <div class="script heading-script">Celebration</div>
          <div class="heading-serif">DETAILS</div>
          <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
          <div class="divider"><i></i><span class="caps">Soon</span><i></i></div>
          <div class="countdown" id="countdown" aria-live="polite">
            <div class="cd-cell"><span class="cd-num" id="cdDays">00</span><span class="cd-lbl">Days</span></div>
            <div class="cd-cell"><span class="cd-num" id="cdHours">00</span><span class="cd-lbl">Hours</span></div>
            <div class="cd-cell"><span class="cd-num" id="cdMins">00</span><span class="cd-lbl">Mins</span></div>
            <div class="cd-cell"><span class="cd-num" id="cdSecs">00</span><span class="cd-lbl">Secs</span></div>
          </div>
          <div class="btn-row">
            <button class="btn" type="button" id="calApple">Apple Calendar</button>
            <a class="btn ghost" id="calGoogle" target="_blank" rel="noopener">Google Calendar</a>
          </div>
          ${eventBlocks(inv)}
        </div>
      </section>

      <section id="blessing">
        <div class="card">
          ${ornament}
          <p class="verse">“${escapeHtml(inv.verse)}”</p>
          <p class="cite">${escapeHtml(inv.cite)}</p>
        </div>
      </section>

      <section id="rsvp">
        <div class="rsvp-head">
          ${ornament}
          <div class="heading-serif">RSVP</div>
          <p class="by">The favor of a reply is requested by ${escapeHtml(replyByDate(inv.rsvpBy))}</p>
        </div>
        <form class="rsvp" id="rsvpForm" novalidate>
          <div class="field" id="f-name">
            <label for="guestName">Full name</label>
            <input type="text" id="guestName" name="name" autocomplete="name" maxlength="80" placeholder="Your full name">
            <div class="err">Please share your name.</div>
          </div>
          <div class="field" id="f-attend">
            <span class="lbl">Will you attend?</span>
            <div class="choices">
              <label class="choice"><input type="radio" name="attend" value="yes"><span>Joyfully accept</span></label>
              <label class="choice"><input type="radio" name="attend" value="no"><span>Regretfully decline</span></label>
            </div>
            <div class="err">Please choose one of the options.</div>
          </div>
          <div class="field" id="f-count">
            <label for="guestCount">Guest count</label>
            <select id="guestCount" name="guestCount">
              <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option>
            </select>
            <div class="err">Please choose a guest count.</div>
          </div>
          <div class="field">
            <label for="note">Message</label>
            <textarea id="note" name="note" maxlength="500" placeholder="A kind word for the hosts"></textarea>
          </div>
          <button type="submit" class="btn">Send RSVP</button>
          <p class="proto">${inv.demo ? "Sample replies are not stored." : "Your reply is sent to the hosts."}</p>
          <p class="err form-err" id="formErr"></p>
        </form>
        <div class="thanks" id="thanks" role="status" aria-live="polite" hidden>
          <div class="script">Thank you</div>
          <p id="thanksText"></p>
          <p class="thanks-saved">${inv.demo ? "This sample reply is not stored." : "Your reply is saved for the hosts."}</p>
          <div class="btn-row">
            <button class="btn ghost" type="button" id="updateReply">Update your reply</button>
          </div>
        </div>
      </section>

      <section id="thank">
        ${ornament}
        <div class="thank-script script">Thank you</div>
        <p class="thank-sub">${escapeHtml(inv.thanks)}</p>
        <p class="sign">${signHtml(inv.sign)}</p>
      </section>`}
    </div>
  </div>
  ${journey ? renderJourneyNav(inv) : `<nav class="tabs" aria-label="Sections">
    <a href="#invite" data-tab="invite">Invite</a>
    <a href="#details" data-tab="details">Details</a>
    <a href="#blessing" data-tab="blessing">Note</a>
    <a href="#rsvp" data-tab="rsvp">RSVP</a>
  </nav>`}
  <script>window.INVITE = ${JSON.stringify({ ...cfg, nav: journey ? journey.nav : "tabs", pages: journey ? journey.pages.filter((item) => item.id !== "photo" || inv.photoSrc).map((item) => item.id) : ["invite", "details", "blessing", "rsvp"], meals: inv.meals || [] })};</script>
  <script src="/js/art.js"></script>
  <script src="/js/invite.js"></script>
</body>
</html>`;
}
