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
    body.classList.remove("locked", "breaking", "opening", "lifting", "revealing");
    body.classList.add("opened");
    if (!muted && !audio) startMusic();
    if (cover) cover.style.display = "none";
    window.scrollTo({ top: 0, behavior: "auto" });
    const invite = $("invite");
    if (invite) invite.scrollIntoView({ block: "start" });
  }

  function openInvite() {
    if (opened) return;
    opened = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finishOpen();
      return;
    }
    body.classList.add("breaking");
    playSealSound();
    setTimeout(() => {
      body.classList.add("opening");
      playPaperSound();
    }, 940);
    setTimeout(() => body.classList.add("lifting"), 2140);
    setTimeout(() => body.classList.add("revealing"), 3540);
    setTimeout(finishOpen, 4300);
  }

  if (env) {
    env.addEventListener("click", openInvite);
    env.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openInvite();
      }
    });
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
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("guestName").value.trim();
      const guestCount = $("guestCount").value;
      const note = $("note").value.trim();
      const attend = form.querySelector("input[name=attend]:checked");
      const fName = $("f-name");
      const fAt = $("f-attend");
      const formErr = $("formErr");
      fName.classList.toggle("error", !name);
      fAt.classList.toggle("error", !attend);
      if (formErr) formErr.textContent = "";
      if (!name || !attend) {
        (!name ? fName : fAt).scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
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
            guestCount: attend.value === "yes" ? Number(guestCount) : 0,
            message: note,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (formErr) formErr.textContent = data.error || "Please try again.";
          return;
        }
        const who = name.split(" ")[0];
        const line = attend.value === "yes"
          ? "Thank you, " + who + ". Your reply for " + guestCount + " guest" + (guestCount === "1" ? "" : "s") + " is confirmed."
          : "Thank you for letting us know, " + who + ". Your reply is confirmed.";
        $("thanksText").textContent = line;
        form.style.display = "none";
        const thanks = $("thanks");
        thanks.classList.add("show");
        thanks.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch {
        if (formErr) formErr.textContent = "Please try again.";
      } finally {
        if (submit) submit.disabled = false;
      }
    });
    $("guestName").addEventListener("input", () => $("f-name").classList.remove("error"));
    form.querySelectorAll("input[name=attend]").forEach((r) => {
      r.addEventListener("change", () => $("f-attend").classList.remove("error"));
    });
  }

  /* ---------- Tabs ---------- */
  const tabLinks = [...document.querySelectorAll(".tabs a")];
  const secs = tabLinks.map((a) => $(a.dataset.tab)).filter(Boolean);
  if (secs.length) {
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
    noiseBurst(ctx, now, 0.09, 0.045, 1800);
    noiseBurst(ctx, now + 0.07, 0.16, 0.03, 720);
  }

  function playPaperSound() {
    if (muted) return;
    const ctx = soundContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    noiseBurst(ctx, now, 0.28, 0.028, 980);
    noiseBurst(ctx, now + 0.22, 0.34, 0.02, 640);
  }

  /* ---------- Synthesized music (no copyrighted tracks) ---------- */
  function startMusic() {
    if (audio) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.045;
    master.connect(ctx.destination);

    const scale = cfg.musicScale || [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const pattern = cfg.musicPattern || [0, 2, 4, 2, 5, 4, 2, 0];
    let step = 0;
    let timer = null;

    function note(freq, when, dur) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = cfg.musicWave || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.9, when + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(when);
      osc.stop(when + dur + 0.02);

      const harm = ctx.createOscillator();
      const hg = ctx.createGain();
      harm.type = "triangle";
      harm.frequency.value = freq * 2;
      hg.gain.setValueAtTime(0.0001, when);
      hg.gain.exponentialRampToValueAtTime(0.18, when + 0.05);
      hg.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.8);
      harm.connect(hg);
      hg.connect(master);
      harm.start(when);
      harm.stop(when + dur);
    }

    function loop() {
      if (muted) return;
      const now = ctx.currentTime;
      const idx = pattern[step % pattern.length];
      note(scale[idx], now, 0.85);
      if (step % 4 === 0) note(scale[0] / 2, now, 1.4);
      step += 1;
    }

    function play() {
      if (ctx.state === "suspended") ctx.resume();
      loop();
      timer = setInterval(loop, cfg.musicTempo || 720);
    }

    audio = {
      ctx,
      master,
      play,
      setMuted(v) {
        muted = v;
        master.gain.setTargetAtTime(v ? 0 : 0.045, ctx.currentTime, 0.05);
        if (!v && !timer) play();
      },
    };
    play();
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      muted = !muted;
      musicBtn.setAttribute("aria-pressed", muted ? "true" : "false");
      musicBtn.setAttribute("aria-label", muted ? "Play sound" : "Mute sound");
      if (!muted) soundContext();
      musicBtn.innerHTML = muted ? muteIcon() : soundIcon();
      if (audio) audio.setMuted(muted);
      else if (!muted && body.classList.contains("opened")) startMusic();
    });
  }

  function soundIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 9.5a4 4 0 010 5"/><path d="M18.5 7a7 7 0 010 10"/></svg>';
  }
  function muteIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 10l5 5M21 10l-5 5"/></svg>';
  }
  if (musicBtn) {
    musicBtn.setAttribute("aria-pressed", "true");
    musicBtn.setAttribute("aria-label", "Play sound");
    musicBtn.innerHTML = muteIcon();
  }
})();
