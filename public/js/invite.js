(function () {
  const cfg = window.INVITE;
  if (!cfg) return;

  const body = document.body;
  const cover = document.getElementById("cover");
  const env = document.getElementById("envelope");
  const musicBtn = document.getElementById("musicBtn");
  let opened = false;
  let muted = true;
  let audio = null;

  function $(id) { return document.getElementById(id); }

  /* ---------- Envelope ---------- */
  function finishOpen() {
    body.classList.remove("locked", "breaking", "peeling", "opening", "lifting", "revealing", "holding", "settling");
    body.classList.add("opened");
    if (!muted) startMusic();
    if (cover) cover.style.display = "none";
    window.scrollTo({ top: 0, behavior: "auto" });
    const first = (cfg.pages && cfg.pages[0]) || "invite";
    const invite = $(first) || $("invite");
    if (invite && cfg.nav !== "swipe") invite.scrollIntoView({ block: "start" });
    if (window.__showJourneyPage) window.__showJourneyPage(0);
    if (window.__revealOpened) window.__revealOpened();
    const hint = document.querySelector(".journey-hint");
    if (hint) {
      hint.classList.remove("gone");
      window.setTimeout(() => hint.classList.add("gone"), 2200);
    }
  }

  function openInvite() {
    if (opened) return;
    opened = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finishOpen();
      return;
    }
    askTilt();
    body.classList.add("pressed", "peeling");
    crackSeal();
    playSealSound();
    if (navigator.vibrate) navigator.vibrate(10);
    setTimeout(() => {
      body.classList.add("opening");
      playPaperSound();
      if (navigator.vibrate) navigator.vibrate(8);
    }, 720);
    setTimeout(() => body.classList.add("lifting"), 1880);
    setTimeout(() => body.classList.add("revealing"), 3180);
    setTimeout(() => body.classList.add("holding"), 3920);
    setTimeout(() => {
      body.classList.add("settling");
      if (window.__revealOpened) window.__revealOpened();
    }, 4080);
    setTimeout(finishOpen, 4480);
  }

  if (env) {
    env.addEventListener("pointerdown", () => {
      if (!opened) body.classList.add("pressed");
    });
    env.addEventListener("click", openInvite);
    env.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openInvite();
      }
    });
    startTilt(env);
  }

  function startTilt(wrap) {
    const setTilt = (x, y) => {
      wrap.style.setProperty("--tilt-x", x.toFixed(2) + "deg");
      wrap.style.setProperty("--tilt-y", y.toFixed(2) + "deg");
      wrap.style.setProperty("--shine-x", (32 + x * 1.4).toFixed(1) + "%");
      wrap.style.setProperty("--shine-y", (28 + y * 1.6).toFixed(1) + "%");
    };
    let gyro = false;
    window.addEventListener("deviceorientation", (e) => {
      if (opened || e.gamma == null) return;
      gyro = true;
      const x = Math.max(-6, Math.min(6, e.gamma / 8));
      const y = Math.max(-4, Math.min(4, ((e.beta || 45) - 45) / 14));
      setTilt(x, y);
    });
    window.addEventListener("pointermove", (e) => {
      if (opened || gyro) return;
      if (e.pointerType === "touch") return;
      const x = ((e.clientX / window.innerWidth) - 0.5) * 5;
      const y = ((e.clientY / window.innerHeight) - 0.5) * -3.5;
      setTilt(x, y);
    });
    wrap.addEventListener("pointerdown", askTilt, { once: true });
  }

  function askTilt() {
    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      DOE.requestPermission().catch(() => {});
    }
  }

  function crackSeal() {
    const seal = document.querySelector(".seal");
    const img = seal && seal.querySelector("img");
    const bits = seal && seal.querySelector(".seal-bits");
    if (!seal || !img || !bits) return;
    const draw = () => {
      const w = img.naturalWidth || 320;
      const h = img.naturalHeight || 320;
      const cuts = [
        [[0.04, 0.08], [0.46, 0.0], [0.52, 0.34], [0.38, 0.52], [0.0, 0.42]],
        [[0.46, 0.0], [0.96, 0.1], [1.0, 0.46], [0.62, 0.4], [0.52, 0.34]],
        [[0.0, 0.42], [0.38, 0.52], [0.34, 0.78], [0.08, 0.96], [0.0, 0.7]],
        [[0.62, 0.4], [1.0, 0.46], [0.94, 0.82], [0.66, 0.98], [0.5, 0.7]],
        [[0.38, 0.52], [0.62, 0.4], [0.5, 0.7], [0.34, 0.78]],
        [[0.34, 0.78], [0.5, 0.7], [0.66, 0.98], [0.42, 1.0], [0.08, 0.96]],
      ];
      const moves = [
        { x: -22, y: 8, r: -28, rx: 46, ry: -18 },
        { x: 24, y: 6, r: 26, rx: -42, ry: 16 },
        { x: -28, y: 22, r: -36, rx: 52, ry: -22 },
        { x: 30, y: 24, r: 34, rx: -50, ry: 20 },
        { x: 3, y: 14, r: 14, rx: 58, ry: 8 },
        { x: -4, y: 28, r: -16, rx: 40, ry: -10 },
      ];
      const crack = seal.querySelector(".seal-crack");
      if (crack) crack.style.opacity = "1";
      cuts.forEach((poly, i) => {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.className = "seal-piece";
        const ctx = canvas.getContext("2d");
        ctx.beginPath();
        poly.forEach(([x, y], n) => {
          const px = x * w;
          const py = y * h;
          if (n === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(img, 0, 0, w, h);
        seal.appendChild(canvas);
        const move = moves[i];
        canvas.animate(
          [
            { transform: "translate(0, 0) rotate(0deg) rotateX(0deg) rotateY(0deg)", opacity: 1 },
            { transform: `translate(${move.x * 0.12}px, ${move.y * 0.08}px) rotate(${move.r * 0.12}deg) rotateX(${move.rx * 0.18}deg) rotateY(${move.ry * 0.2}deg)`, opacity: 1, offset: 0.16 },
            { transform: `translate(${move.x * 0.55}px, ${move.y * 0.7}px) rotate(${move.r * 0.55}deg) rotateX(${move.rx * 0.7}deg) rotateY(${move.ry * 0.7}deg)`, opacity: 1, offset: 0.48 },
            { transform: `translate(${move.x}px, ${move.y + 18}px) rotate(${move.r}deg) rotateX(${move.rx}deg) rotateY(${move.ry}deg)`, opacity: 1, offset: 0.78 },
            { transform: `translate(${move.x * 1.05}px, ${move.y + 28}px) rotate(${move.r}deg) rotateX(${move.rx}deg) rotateY(${move.ry}deg)`, opacity: 1 },
          ],
          { duration: 640, delay: 30 + i * 12, easing: "cubic-bezier(.2, .62, .24, 1)", fill: "forwards" }
        );
      });
      img.style.opacity = "0";
      if (crack) {
        crack.style.opacity = "1";
        setTimeout(() => { crack.style.opacity = "0"; }, 180);
      }
      const crumbColor = getComputedStyle(img).getPropertyValue("--seal-crumb")
        || averageSeal(img)
        || "#8aa0b4";
      for (let i = 0; i < 14; i += 1) {
        const crumb = document.createElement("span");
        crumb.className = "seal-crumb";
        const size = 1.5 + (i % 4);
        crumb.style.width = size + "px";
        crumb.style.height = Math.max(1.5, size - 0.6) + "px";
        crumb.style.left = 42 + ((i * 5) % 22) + "%";
        crumb.style.top = 48 + (i % 5) * 4 + "%";
        crumb.style.background = crumbColor;
        seal.appendChild(crumb);
        crumb.animate(
          [
            { transform: "translate(0, 0) rotate(0deg)", opacity: 0.95 },
            { transform: `translate(${(i - 7) * 4}px, ${16 + (i % 5) * 6}px) rotate(${(i - 7) * 18}deg)`, opacity: 0.85 },
          ],
          { duration: 900 + i * 24, delay: 80, easing: "cubic-bezier(.25, .5, .3, 1)", fill: "forwards" }
        );
      }
    };
    if (img.complete) draw();
    else img.addEventListener("load", draw, { once: true });
  }

  function averageSeal(img) {
    try {
      const c = document.createElement("canvas");
      c.width = 8;
      c.height = 8;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, 8, 8);
      const d = ctx.getImageData(2, 2, 4, 4).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 40) continue;
        r += d[i]; g += d[i + 1]; b += d[i + 2]; n += 1;
      }
      if (!n) return "";
      return `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
    } catch {
      return "";
    }
  }

  /* ---------- Countdown ---------- */
  function tickCountdown() {
    const root = $("countdown");
    if (!root) return;
    const target = new Date(cfg.startISO).getTime();
    const now = Date.now();
    let diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000); diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000); diff -= hours * 3600000;
    const mins = Math.floor(diff / 60000); diff -= mins * 60000;
    const secs = Math.floor(diff / 1000);
    const set = (id, n) => { const el = $(id); if (el) el.textContent = String(n).padStart(2, "0"); };
    set("cdDays", days);
    set("cdHours", hours);
    set("cdMins", mins);
    set("cdSecs", secs);
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- Calendar ---------- */
  function pad(n) { return String(n).padStart(2, "0"); }
  function toICSDate(iso) {
    const d = new Date(iso);
    return (
      d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) +
      "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) +
      "Z"
    );
  }

  function downloadICS() {
    const stamp = toICSDate(new Date().toISOString());
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Sealed and Sweet//Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + cfg.slug + "-" + stamp + "@sealedandsweet.demo",
      "DTSTAMP:" + stamp,
      "DTSTART:" + toICSDate(cfg.startISO),
      "DTEND:" + toICSDate(cfg.endISO),
      "SUMMARY:" + cfg.calendarTitle,
      "DESCRIPTION:" + cfg.calendarDetails.replace(/\n/g, "\\n"),
      "LOCATION:" + cfg.location,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = cfg.slug + ".ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function googleCalUrl() {
    const dates = toICSDate(cfg.startISO) + "/" + toICSDate(cfg.endISO);
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: cfg.calendarTitle,
      dates,
      details: cfg.calendarDetails,
      location: cfg.location,
    });
    return "https://calendar.google.com/calendar/render?" + p.toString();
  }

  const appleBtn = $("calApple");
  const googleBtn = $("calGoogle");
  if (appleBtn) appleBtn.addEventListener("click", downloadICS);
  if (googleBtn) googleBtn.setAttribute("href", googleCalUrl());
  document.querySelectorAll("[data-cal=apple]").forEach((btn) => btn.addEventListener("click", downloadICS));
  document.querySelectorAll("[data-cal=google]").forEach((btn) => btn.setAttribute("href", googleCalUrl()));

  /* ---------- Maps ---------- */
  document.querySelectorAll("[data-maps]").forEach((el) => {
    const q = encodeURIComponent(el.getAttribute("data-maps"));
    const kind = el.getAttribute("data-maps-kind") || "google";
    if (kind === "apple") {
      el.setAttribute("href", "https://maps.apple.com/?q=" + q);
    } else {
      el.setAttribute("href", "https://www.google.com/maps/search/?api=1&query=" + q);
    }
  });

  /* ---------- RSVP ---------- */
  const form = $("rsvpForm");
  if (form) {
    const guestParam = new URLSearchParams(window.location.search).get("guest");
    if (guestParam && $("guestName") && !$("guestName").value) {
      $("guestName").value = guestParam.trim().slice(0, 80);
    }
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("guestName").value.trim();
      const adults = Number(($("adultCount") && $("adultCount").value) || 1);
      const children = Number(($("childCount") && $("childCount").value) || 0);
      const guestCount = adults + children;
      const note = $("note").value.trim();
      const attend = form.querySelector("input[name=attend]:checked");
      const mealEls = [...form.querySelectorAll("[data-meal]")];
      const meal = mealEls.map((el) => el.value).filter(Boolean).join(", ");
      const dietary = $("dietary") ? $("dietary").value.trim() : "";
      const giftNote = $("giftNote") ? $("giftNote").value.trim() : "";
      const party = form.querySelector("input[name=party]:checked");
      const little = form.querySelector("input[name=little]:checked");
      const fName = $("f-name");
      const fAt = $("f-attend");
      const fMeal = $("f-meal");
      const formErr = $("formErr");
      const needsMeal = Boolean(mealEls.length && attend && attend.value === "yes" && (cfg.meals || []).length && mealEls.some((el) => !el.value));
      fName.classList.toggle("error", !name);
      fAt.classList.toggle("error", !attend);
      if (fMeal) fMeal.classList.toggle("error", needsMeal);
      if (formErr) formErr.textContent = "";
      if (!name || !attend || (needsMeal && !meal)) {
        (!name ? fName : !attend ? fAt : fMeal).scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const extras = [];
      if (attend.value === "yes") extras.push("Adults: " + adults + ". Children: " + children + ".");
      if (meal) extras.push("Meal: " + meal + ".");
      if (dietary) extras.push("Dietary notes: " + dietary + ".");
      if (party) extras.push(party.value === "yes" ? "Staying for the party." : "Ceremony only.");
      if (little) extras.push(little.value === "yes" ? "Bringing a little one." : "Not bringing a little one.");
      if (giftNote) extras.push("Gift note: " + giftNote + ".");
      const blessing = $("blessing") ? $("blessing").value.trim() : "";
      const song = $("songRequest") ? $("songRequest").value.trim() : "";
      const recipe = $("recipeNote") ? $("recipeNote").value.trim() : "";
      if (blessing) extras.push("Blessing: " + blessing + ".");
      if (song) extras.push("Song request: " + song + ".");
      if (recipe) extras.push("Recipe: " + recipe + ".");
      if (note) extras.push(note);
      const submit = form.querySelector("button[type=submit]");
      if (submit) submit.disabled = true;
      try {
        const res = await fetch("/api/rsvp", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            slug: cfg.slug,
            name,
            attending: attend.value === "yes",
            guestCount: attend.value === "yes" ? guestCount : 0,
            message: extras.join(" "),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (formErr) formErr.textContent = data.error || (document.documentElement.lang === "es" ? "Por favor intenten de nuevo." : "Please try again.");
          return;
        }
        const who = name.split(" ")[0];
        const spanishOn = document.documentElement.lang === "es";
        const line = attend.value === "yes"
          ? (spanishOn
            ? "Gracias, " + who + ". Su confirmación para " + guestCount + (guestCount === 1 ? " persona" : " personas") + " quedó registrada."
            : "Thank you, " + who + ". Your reply for " + guestCount + " guest" + (guestCount === 1 ? "" : "s") + " is confirmed.")
          : (spanishOn
            ? "Gracias por avisarnos, " + who + ". Su respuesta quedó registrada."
            : "Thank you for letting us know, " + who + ". Your reply is confirmed.");
        $("thanksText").textContent = line;
        form.style.display = "none";
        const head = form.parentElement && form.parentElement.querySelector(".rsvp-head");
        if (head) head.style.display = "none";
        const thanks = $("thanks");
        thanks.classList.add("show");
        thanks.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch {
        if (formErr) formErr.textContent = document.documentElement.lang === "es" ? "Por favor intenten de nuevo." : "Please try again.";
      } finally {
        if (submit) submit.disabled = false;
      }
    });
    const mealPicks = $("mealPicks");
    const adultCount = $("adultCount");
    if (mealPicks && adultCount) {
      const meals = (mealPicks.dataset.meals || "").split("|").filter(Boolean);
      const syncMeals = () => {
        const count = Math.max(1, Number(adultCount.value) || 1);
        mealPicks.innerHTML = "";
        for (let i = 1; i <= count; i += 1) {
          const label = document.createElement("label");
          label.setAttribute("for", "meal-" + i);
          label.textContent = (document.documentElement.lang === "es" ? "Invitado " : "Guest ") + i;
          const select = document.createElement("select");
          select.id = "meal-" + i;
          select.name = "meal";
          select.dataset.meal = "";
          select.innerHTML = `<option value="">Meal selection</option>` + meals.map((meal) => {
            const safe = meal.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
            return `<option>${safe}</option>`;
          }).join("");
          mealPicks.append(label, select);
        }
      };
      adultCount.addEventListener("change", () => {
        syncMeals();
        if (window.__inviteLang && document.documentElement.lang === "es") window.__inviteLang(true);
      });
    }
    $("guestName").addEventListener("input", () => $("f-name").classList.remove("error"));
    form.querySelectorAll("input[name=attend]").forEach((r) => {
      r.addEventListener("change", () => $("f-attend").classList.remove("error"));
    });
  }

  /* ---------- Journey navigation ---------- */
  const pageIds = cfg.pages || [];
  const pages = pageIds.map((id) => $(id)).filter(Boolean);
  let pageIndex = 0;

  function markNav(id) {
    document.querySelectorAll("[data-tab]").forEach((el) => {
      el.classList.toggle("on", el.dataset.tab === id);
    });
  }

  function showJourneyPage(index) {
    if (!pages.length) return;
    pageIndex = Math.max(0, Math.min(pages.length - 1, index));
    const id = pages[pageIndex].id;
    const mode = cfg.nav || "tabs";
    if (mode === "swipe") {
      const track = document.querySelector(".content.journey");
      if (track) track.scrollTo({ left: pages[pageIndex].offsetLeft, behavior: "smooth" });
    } else if (mode === "scroll") {
      pages[pageIndex].scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      pages.forEach((page, i) => page.classList.toggle("on", i === pageIndex));
    }
    const shown = pages[pageIndex];
    if (shown) shown.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
    pages.forEach((page, i) => page.classList.toggle("is-current", i === pageIndex));
    markNav(id);
    const counter = $("pageCount");
    if (counter) counter.textContent = document.documentElement.lang === "es" ? `${pageIndex + 1} de ${pages.length}` : `${pageIndex + 1} of ${pages.length}`;
    document.querySelectorAll(".page-dots i").forEach((dot, dotIndex) => {
      dot.classList.toggle("on", dotIndex === pageIndex);
    });
  }
  window.__showJourneyPage = showJourneyPage;

  if (pages.length && cfg.nav && cfg.nav !== "tabs" || (pages.length && body.classList.contains("journey"))) {
    if (cfg.nav !== "scroll" && cfg.nav !== "swipe") showJourneyPage(0);
    document.querySelectorAll("[data-tab]").forEach((el) => {
      el.addEventListener("click", (e) => {
        const id = el.dataset.tab;
        const index = pageIds.indexOf(id);
        if (index < 0) return;
        e.preventDefault();
        showJourneyPage(index);
      });
    });
    document.querySelectorAll("[data-dir]").forEach((btn) => {
      btn.addEventListener("click", () => showJourneyPage(pageIndex + Number(btn.dataset.dir)));
    });
    if (cfg.nav === "swipe") {
      const track = document.querySelector(".content.journey");
      if (track) {
        track.addEventListener("scroll", () => {
          const width = track.clientWidth || 1;
          const index = Math.round(track.scrollLeft / width);
          if (index !== pageIndex && pages[index]) {
            pageIndex = index;
            markNav(pages[index].id);
          }
        }, { passive: true });
      }
    }
    if (cfg.nav === "stack" || cfg.nav === "notes") {
      let startX = 0;
      const stage = document.querySelector(".content.journey");
      if (stage) {
        stage.addEventListener("pointerdown", (e) => { startX = e.clientX; });
        stage.addEventListener("pointerup", (e) => {
          const dx = e.clientX - startX;
          if (Math.abs(dx) < 40) {
            if (cfg.nav === "notes" && e.target.closest(".card") && !e.target.closest("a, button, input, select, textarea, label")) {
              showJourneyPage(pageIndex + 1);
            }
            return;
          }
          showJourneyPage(pageIndex + (dx < 0 ? 1 : -1));
        });
      }
    }
    if (cfg.nav === "scroll") {
      const bar = document.querySelector(".story-progress i");
      const setPage = (current) => {
        if (!current) return;
        markNav(current.id);
        pages.forEach((page) => page.classList.toggle("is-current", page === current));
        const counter = $("pageCount");
        const index = pages.indexOf(current);
        if (counter && index >= 0) counter.textContent = document.documentElement.lang === "es" ? `${index + 1} de ${pages.length}` : `${index + 1} of ${pages.length}`;
        document.querySelectorAll(".page-dots i").forEach((dot, dotIndex) => {
          dot.classList.toggle("on", dotIndex === index);
        });
      };
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        if (bar) bar.style.width = pct + "%";
        let current = pages[0];
        let best = -1;
        const viewBottom = window.innerHeight - 108;
        pages.forEach((page) => {
          const rect = page.getBoundingClientRect();
          const visible = Math.max(0, Math.min(rect.bottom, viewBottom) - Math.max(rect.top, 72));
          if (visible > best) {
            best = visible;
            current = page;
          }
        });
        setPage(current);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("scroll", onScroll, { passive: true, capture: true });
      window.addEventListener("resize", onScroll);
      if ("IntersectionObserver" in window) {
        const seen = new Map();
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => seen.set(entry.target, entry.intersectionRatio));
          let current = pages[0];
          let best = -1;
          pages.forEach((page) => {
            const ratio = seen.get(page) || 0;
            if (ratio > best) {
              best = ratio;
              current = page;
            }
          });
          if (best > 0) setPage(current);
        }, { threshold: [0.15, 0.35, 0.55, 0.75] });
        pages.forEach((page) => io.observe(page));
      }
      onScroll();
      window.setTimeout(onScroll, 400);
    }
  }

  /* ---------- Tabs ---------- */
  const tabLinks = [...document.querySelectorAll(".tabs a")];
  const secs = tabLinks.map((a) => $(a.dataset.tab)).filter(Boolean);
  if (secs.length && !body.classList.contains("journey")) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            tabLinks.forEach((a) => a.classList.toggle("on", a.dataset.tab === en.target.id));
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    secs.forEach((s) => io.observe(s));
  } else if (secs.length && cfg.nav === "tabs") {
    showJourneyPage(0);
  }

  /* ---------- Reveal on scroll ---------- */
  const targets = document.querySelectorAll(".content .card, form.rsvp, .rsvp-head, #thank > *");
  targets.forEach((t) => t.classList.add("reveal"));
  const revealObs = new IntersectionObserver(
    (es) => es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        revealObs.unobserve(e.target);
      }
    }),
    { threshold: 0.12 }
  );
  targets.forEach((t) => revealObs.observe(t));
  window.__revealOpened = () => {
    targets.forEach((t) => {
      const rect = t.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) t.classList.add("in");
    });
    requestAnimationFrame(() => {
      targets.forEach((t) => {
        const rect = t.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) t.classList.add("in");
      });
    });
  };

  /* ---------- Soft paper and wax, muted until the guest asks ---------- */
  let soundCtx = null;

  function soundContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!soundCtx) soundCtx = new Ctx();
    if (soundCtx.state === "suspended") soundCtx.resume();
    return soundCtx;
  }

  function noiseBurst(ctx, when, dur, gainValue, freq) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const env = Math.sin((Math.PI * i) / length);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(gainValue, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(when);
    src.stop(when + dur + 0.02);
  }

  function playSealSound() {
    if (muted) return;
    const ctx = soundContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    noiseBurst(ctx, now, 0.05, 0.05, 2400);
    noiseBurst(ctx, now + 0.04, 0.08, 0.035, 1400);
    noiseBurst(ctx, now + 0.09, 0.12, 0.022, 680);
  }

  function playPaperSound() {
    if (muted) return;
    const ctx = soundContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    noiseBurst(ctx, now, 0.28, 0.028, 980);
    noiseBurst(ctx, now + 0.22, 0.34, 0.02, 640);
  }

  /* ---------- Optional original music, off until the guest taps play ---------- */
  const musicEl = document.getElementById("inviteMusic");
  function startMusic() {
    if (!musicEl) return;
    musicEl.volume = 0.42;
    const play = musicEl.play();
    if (play && play.catch) play.catch(() => {});
  }
  function stopMusic() {
    if (!musicEl) return;
    musicEl.pause();
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      muted = !muted;
      musicBtn.setAttribute("aria-pressed", muted ? "false" : "true");
      musicBtn.setAttribute("aria-label", muted ? "Play music" : "Mute music");
      musicBtn.innerHTML = muted ? muteIcon() : soundIcon();
      if (muted) stopMusic();
      else startMusic();
    });
  }

  function soundIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 9.5a4 4 0 010 5"/><path d="M18.5 7a7 7 0 010 10"/></svg>';
  }
  function muteIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 10l5 5M21 10l-5 5"/></svg>';
  }
  if (musicBtn) {
    musicBtn.setAttribute("aria-pressed", "false");
    musicBtn.setAttribute("aria-label", "Play music");
    musicBtn.innerHTML = muteIcon();
  }

  const langToggle = $("langToggle");
  if (langToggle) {
    const spanish = {
      Invite: "Invitación",
      Details: "Detalles",
      Court: "Corte",
      RSVP: "Confirmar asistencia",
      Confirmar: "Confirmar",
      "With joy we invite you to celebrate": "Con alegría los invitamos a celebrar",
      "Until we gather": "Cuenta regresiva",
      "The particulars": "Los pormenores",
      "Tap a row to expand": "Toquen una fila para ver más",
      Date: "Fecha",
      Time: "Hora",
      Location: "Lugar",
      Dress: "Vestimenta",
      Reception: "Recepción",
      Mass: "Misa",
      Gifts: "Regalos",
      "Court of honor": "Corte de honor",
      "By her side": "A su lado",
      "Isabella is honored to present her court.": "Isabella tiene el honor de presentar a su corte.",
      Damas: "Damas",
      Chambelanes: "Chambelanes",
      Padrinos: "Padrinos",
      Tiara: "Tiara",
      Bouquet: "Ramo",
      "Last Doll": "Última muñeca",
      Shoes: "Zapatillas",
      "Rosa and Luis Vega": "Rosa y Luis Vega",
      "Elena and Marco Ruiz": "Elena y Marco Ruiz",
      "Patricia and James Cole": "Patricia y James Cole",
      "Full name": "Nombre completo",
      "Will you attend?": "¿Asistirán?",
      "Joyfully accept": "Aceptamos con alegría",
      "Regretfully decline": "No podremos asistir",
      Adults: "Adultos",
      Children: "Niños",
      "Meal selection": "Selección de platillo",
      "Herb chicken": "Pollo a las hierbas",
      "Beef tenderloin": "Filete de res",
      "Garden plate": "Platillo vegetariano",
      "Dietary notes": "Alergias o restricciones alimentarias",
      "Song request": "Canción sugerida",
      Message: "Mensaje",
      "Send RSVP": "Enviar confirmación",
      "Apple Calendar": "Calendario Apple",
      "Google Calendar": "Calendario Google",
      "Google Maps": "Google Maps",
      "Apple Maps": "Apple Maps",
      "Add this event to your calendar.": "Agreguen este evento a su calendario.",
      "Please be seated before Mass begins.": "Por favor tomen asiento antes de que comience la Misa.",
      "Mass begins at 5:00 PM. Dinner and dancing follow.": "La Misa comienza a las 5:00 PM. Después siguen la cena y el baile.",
      "Grand Ballroom": "Gran salón",
      Nave: "Nave",
      "Guest 1": "Invitado 1",
      "Guest 2": "Invitado 2",
      "Guest 3": "Invitado 3",
      "Guest 4": "Invitado 4",
      "Thank you for celebrating with Isabella and dancing the night away with her.": "Gracias por celebrar con Isabella y bailar con ella hasta el final de la noche.",
      "A short ride follows Mass. Dinner and dancing begin at 7:00 PM.": "Después de la Misa hay un breve trayecto. La cena y el baile comienzan a las 7:00 PM.",
      "Please share your name.": "Por favor escriban su nombre.",
      "Please choose one of the options.": "Por favor elijan una opción.",
      "Please choose a meal for each adult.": "Por favor elijan un platillo para cada adulto.",
      "Your full name": "Su nombre completo",
      "Allergies or a dish to avoid": "Alergias o restricciones",
      "A song for the dance floor": "Una canción para la pista de baile",
      "A kind word for the hosts": "Unas palabras para los anfitriones",
      Thank: "Gracias",
      "Thank you": "Gracias",
      "Your reply is saved for the hosts.": "Su respuesta quedó guardada para los anfitriones.",
      "Sample invitation": "Invitación de muestra",
      "You are invited to": "Los invitamos a",
      "Isabella's": "Isabella",
      "Cards welcome": "Una tarjeta es bienvenida",
      "The Last Doll marks the transition from girlhood.": "La última muñeca marca el paso de la niñez a la juventud.",
      "Notes or questions": "Notas o preguntas",
      "Notes or questions for the hosts": "Notas o preguntas para los anfitriones",
      "Your blessing": "Su bendición",
      "A question about the registry": "Una pregunta sobre la lista de regalos",
      "Allergies or dietary needs": "Alergias o necesidades alimentarias",
      "With her": "A su lado",
      "Questions?": "¿Preguntas?",
      "Contact Marisol and Andrés": "Contacten a Marisol y Andrés",
      Days: "Días",
      Hours: "Horas",
      Mins: "Min",
      Secs: "Seg",
      "Scroll for details": "Deslicen para ver los detalles",
      "Tap the seal": "Toquen el sello",
      "For our guest": "Para usted",
      "Formal attire": "Vestimenta formal",
      "Formal attire.": "Vestimenta formal.",
      "Your presence is the gift. If you wish to give, a card or envelope is welcome.": "Su presencia es nuestro mejor regalo. Si desean tener un detalle, pueden traer una tarjeta o un sobre. Esta costumbre se llama lluvia de sobres.",
      Quinceañera: "Quinceañera",
      "Please reply by Saturday, August 28, 2027.": "Favor de confirmar antes del sábado 28 de agosto de 2027.",
      "She is clothed with strength and dignity; she can laugh at the days to come.": "Está vestida de fuerza y dignidad, y se ríe sin temor del futuro.",
      "Proverbs 31:25": "Proverbios 31:25",
    };
    const spanishDate = (text) => {
      const days = { Sunday: "domingo", Monday: "lunes", Tuesday: "martes", Wednesday: "miércoles", Thursday: "jueves", Friday: "viernes", Saturday: "sábado" };
      const months = { January: "enero", February: "febrero", March: "marzo", April: "abril", May: "mayo", June: "junio", July: "julio", August: "agosto", September: "septiembre", October: "octubre", November: "noviembre", December: "diciembre" };
      return text.replace(/\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})\b/g, (_, day, month, date, year) => `${days[day]} ${date} de ${months[month]} de ${year}`);
    };
    const originals = new WeakMap();
    const apply = (on) => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const text = node.nodeValue.trim();
        if (!text) return;
        if (!originals.has(node)) originals.set(node, node.nodeValue);
        const source = originals.get(node).trim();
        const quoted = source.match(/^“(.+)”$/);
        const tabRsvp = source === "RSVP" && node.parentElement && node.parentElement.closest("[data-tab]");
        const translated = tabRsvp ? "Confirmar" : (spanish[source] || (quoted && spanish[quoted[1]] ? `“${spanish[quoted[1]]}”` : ""));
        if (translated) {
          node.nodeValue = on ? originals.get(node).replace(source, translated) : originals.get(node);
          return;
        }
        if (!on) {
          node.nodeValue = originals.get(node);
          return;
        }
        let next = originals.get(node);
        if (source.startsWith("RSVP by ")) next = next.replace("RSVP by ", "Confirmen su asistencia antes del ");
        else if (source.startsWith("The favor of a reply is requested by ")) next = next.replace("The favor of a reply is requested by ", "Favor de confirmar antes del ");
        else if (source.startsWith("Please reply by ")) next = next.replace("Please reply by ", "Favor de confirmar antes del ");
        node.nodeValue = spanishDate(next);
      });
      document.querySelectorAll("[placeholder]").forEach((el) => {
        if (!el.dataset.ph) el.dataset.ph = el.getAttribute("placeholder") || "";
        const source = el.dataset.ph;
        el.setAttribute("placeholder", on && spanish[source] ? spanish[source] : source);
      });
      const coverLead = document.querySelector("#cover .lead");
      const coverName = document.querySelector("#cover .cover-title .nm");
      const coverKind = document.querySelector("#cover .cover-title .bp");
      if (coverLead && coverName && coverKind) {
        if (!coverLead.dataset.en) {
          coverLead.dataset.en = coverLead.textContent;
          coverName.dataset.en = coverName.textContent;
          coverKind.dataset.en = coverKind.textContent;
        }
        coverLead.textContent = on ? "Los invitamos a celebrar" : coverLead.dataset.en;
        coverName.textContent = on ? "Isabella" : coverName.dataset.en;
        coverKind.textContent = on ? "Quinceañera" : coverKind.dataset.en;
      }
      langToggle.textContent = on ? "English" : "Español";
      langToggle.setAttribute("aria-pressed", on ? "true" : "false");
      document.documentElement.lang = on ? "es" : "en";
      const counter = $("pageCount");
      if (counter) {
        const match = counter.textContent.match(/(\d+)\s+(?:of|de)\s+(\d+)/);
        if (match) counter.textContent = on ? `${match[1]} de ${match[2]}` : `${match[1]} of ${match[2]}`;
      }
    };
    window.__inviteLang = apply;
    langToggle.addEventListener("click", () => {
      apply(langToggle.getAttribute("aria-pressed") !== "true");
    });
  }
})();
