(function () {
  const cfg = window.INVITE || {};
  const body = document.body;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const envelope = document.getElementById("envelope");
  const cover = document.getElementById("cover");
  let opened = false;
  let opening = false;

  const music = {
    ctx: null,
    master: null,
    timer: null,
    step: 0,
    started: false,
    muted: false,
  };

  const scores = {
    baptism: { wave: "sine", gap: 720, notes: [392.0, 493.88, 587.33, 493.88, 440.0, 392.0, 329.63, 392.0], bass: 196.0 },
    shower: { wave: "triangle", gap: 640, notes: [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 523.25], bass: 261.63 },
    birthday: { wave: "triangle", gap: 380, notes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0], bass: 196.0 },
    wedding: { wave: "sine", gap: 860, notes: [349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63, 349.23], bass: 174.61 },
    bridal: { wave: "sine", gap: 700, notes: [440.0, 554.37, 659.25, 554.37, 493.88, 440.0, 392.0, 440.0], bass: 220.0 },
    quince: { wave: "triangle", gap: 560, notes: [392.0, 466.16, 587.33, 698.46, 587.33, 466.16, 440.0, 392.0], bass: 196.0 },
  };

  function reveal() {
    body.classList.remove("locked", "opening", "seal-break", "flap-open", "letter-rise");
    body.classList.add("opened");
    if (cover) cover.hidden = true;
    window.scrollTo(0, 0);
    startMusic();
    observeReveals();
  }

  function openInvite() {
    if (opened || opening || !envelope) return;
    opening = true;
    body.classList.add("opening");
    if (reduce) {
      opened = true;
      reveal();
      return;
    }
    body.classList.add("seal-break");
    window.setTimeout(() => body.classList.add("flap-open"), 480);
    window.setTimeout(() => body.classList.add("letter-rise"), 1100);
    window.setTimeout(() => {
      opened = true;
      reveal();
    }, 2000);
  }

  if (envelope) {
    envelope.addEventListener("click", openInvite);
  }

  function ensureAudio() {
    if (music.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    music.ctx = new Ctx();
    music.master = music.ctx.createGain();
    music.master.gain.value = music.muted ? 0 : 0.05;
    music.master.connect(music.ctx.destination);
  }

  function tone(freq, when, dur, wave, gainValue) {
    if (!music.ctx || !music.master) return;
    const osc = music.ctx.createOscillator();
    const gain = music.ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(gainValue, when + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(music.master);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  }

  function schedule() {
    if (!music.ctx || music.muted) return;
    const score = scores[cfg.music] || scores.baptism;
    const now = music.ctx.currentTime;
    const note = score.notes[music.step % score.notes.length];
    tone(note, now, 0.55, score.wave, 0.9);
    if (music.step % 2 === 0) tone(score.bass, now, 0.9, "sine", 0.35);
    music.step += 1;
  }

  function startMusic() {
    ensureAudio();
    if (!music.ctx) return;
    if (music.ctx.state === "suspended") music.ctx.resume();
    if (music.started) return;
    music.started = true;
    if (music.muted) return;
    schedule();
    const score = scores[cfg.music] || scores.baptism;
    music.timer = window.setInterval(schedule, score.gap);
  }

  function setMuted(next) {
    music.muted = next;
    const btn = document.getElementById("musicToggle");
    if (btn) {
      btn.setAttribute("aria-pressed", next ? "true" : "false");
      btn.setAttribute("aria-label", next ? "Unmute music" : "Mute music");
      btn.classList.toggle("is-muted", next);
    }
    if (music.master && music.ctx) {
      music.master.gain.setTargetAtTime(next ? 0 : 0.05, music.ctx.currentTime, 0.03);
    }
    if (!next && opened) {
      ensureAudio();
      if (music.ctx && music.ctx.state === "suspended") music.ctx.resume();
      if (!music.timer) {
        const score = scores[cfg.music] || scores.baptism;
        schedule();
        music.timer = window.setInterval(schedule, score.gap);
      }
    }
    if (next && music.timer) {
      window.clearInterval(music.timer);
      music.timer = null;
    }
  }

  const musicBtn = document.getElementById("musicToggle");
  if (musicBtn) {
    musicBtn.addEventListener("click", () => setMuted(!music.muted));
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function tickCountdown() {
    const root = document.getElementById("countdown");
    if (!root || !cfg.start) return;
    const target = new Date(cfg.start).getTime();
    const diff = target - Date.now();
    const done = root.querySelector("[data-done]");
    const grid = root.querySelector(".count-grid");
    if (diff <= 0) {
      if (grid) grid.hidden = true;
      if (done) done.hidden = false;
      return;
    }
    const sec = Math.floor(diff / 1000);
    const days = Math.floor(sec / 86400);
    const hours = Math.floor((sec % 86400) / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    const set = (key, val) => {
      const el = root.querySelector("[data-unit='" + key + "']");
      if (el) el.textContent = key === "days" ? String(days) : pad(val);
    };
    set("days", days);
    set("hours", hours);
    set("mins", mins);
    set("secs", secs);
  }
  tickCountdown();
  window.setInterval(tickCountdown, 1000);

  function stamp(iso) {
    const d = new Date(iso);
    const y = d.getUTCFullYear();
    const m = pad(d.getUTCMonth() + 1);
    const day = pad(d.getUTCDate());
    const h = pad(d.getUTCHours());
    const min = pad(d.getUTCMinutes());
    const s = pad(d.getUTCSeconds());
    return "" + y + m + day + "T" + h + min + s + "Z";
  }

  function icsEscape(value) {
    return String(value || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }

  const icsBtn = document.getElementById("addApple");
  if (icsBtn && cfg.start) {
    icsBtn.addEventListener("click", () => {
      const uid = (cfg.slug || "invite") + "@sealednote.demo";
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Sealed Note//Demo Invitation//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:" + uid,
        "DTSTAMP:" + stamp(new Date().toISOString()),
        "DTSTART:" + stamp(cfg.start),
        "DTEND:" + stamp(cfg.end || cfg.start),
        "SUMMARY:" + icsEscape(cfg.title),
        "LOCATION:" + icsEscape(cfg.location),
        "DESCRIPTION:" + icsEscape(cfg.calendarNote || "Demo invitation from Sealed Note."),
        "END:VEVENT",
        "END:VCALENDAR",
      ];
      const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (cfg.slug || "invitation") + ".ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
  }

  const gcal = document.getElementById("addGoogle");
  if (gcal && cfg.start) {
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: cfg.title || "Invitation",
      dates: stamp(cfg.start) + "/" + stamp(cfg.end || cfg.start),
      details: cfg.calendarNote || "Demo invitation from Sealed Note.",
      location: cfg.location || "",
    });
    gcal.href = "https://calendar.google.com/calendar/render?" + params.toString();
    gcal.target = "_blank";
    gcal.rel = "noopener noreferrer";
  }

  document.querySelectorAll("[data-map]").forEach((link) => {
    const address = link.getAttribute("data-address") || "";
    const q = encodeURIComponent(address);
    if (link.getAttribute("data-map") === "apple") {
      link.href = "https://maps.apple.com/?q=" + q;
    } else {
      link.href = "https://www.google.com/maps/search/?api=1&query=" + q;
    }
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  const form = document.getElementById("rsvpForm");
  const thanks = document.getElementById("thanks");
  if (form && thanks) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = document.getElementById("guestName");
      const adultsInput = document.getElementById("adults");
      const kidsInput = document.getElementById("kids");
      const noteInput = document.getElementById("note");
      const attend = form.querySelector("input[name='attend']:checked");
      const name = nameInput.value.trim();
      const adults = Number(adultsInput.value);
      const kids = Number(kidsInput.value);
      const nameField = document.getElementById("f-name");
      const attendField = document.getElementById("f-attend");
      const countField = document.getElementById("f-count");
      const nameOk = name.length > 1;
      const attendOk = Boolean(attend);
      const countOk = Number.isInteger(adults) && adults >= 0 && adults <= 12 && Number.isInteger(kids) && kids >= 0 && kids <= 12 && (attend && attend.value === "no" ? true : adults + kids >= 1);
      nameField.classList.toggle("error", !nameOk);
      attendField.classList.toggle("error", !attendOk);
      countField.classList.toggle("error", !countOk);
      if (!nameOk || !attendOk || !countOk) {
        const bad = !nameOk ? nameField : !attendOk ? attendField : countField;
        bad.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        return;
      }
      const first = name.split(/\s+/)[0];
      const note = noteInput.value.trim();
      let line;
      if (attend.value === "no") {
        line = "Thank you, " + first + ". Your reply is noted for this demo.";
      } else {
        const adultWord = adults === 1 ? "adult" : "adults";
        const kidWord = kids === 1 ? "child" : "children";
        line = "Thank you, " + first + ". This demo recorded " + adults + " " + adultWord + " and " + kids + " " + kidWord + ".";
      }
      if (note) line += " Your note was received on this screen only.";
      document.getElementById("thanksText").textContent = line;
      form.hidden = true;
      thanks.classList.add("show");
      thanks.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
  }

  const tabLinks = Array.from(document.querySelectorAll(".tabs a"));
  const sections = tabLinks.map((a) => document.getElementById(a.dataset.tab)).filter(Boolean);
  if (sections.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tabLinks.forEach((a) => a.classList.toggle("on", a.dataset.tab === entry.target.id));
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    sections.forEach((section) => io.observe(section));
  }

  function observeReveals() {
    const targets = document.querySelectorAll(".content .card, .content form.rsvp, .content .rsvp-head, .content #close > *");
    targets.forEach((el) => el.classList.add("reveal"));
    if (!("IntersectionObserver" in window) || reduce) {
      targets.forEach((el) => el.classList.add("in"));
      return;
    }
    const o = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          o.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach((el) => o.observe(el));
  }
})();
