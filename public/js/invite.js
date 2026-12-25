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
  function fieldText(form, name) {
    const el = form.querySelector("[name=\"" + name + "\"]");
    return el && typeof el.value === "string" ? el.value.trim() : "";
  }

  /* ---------- Envelope ---------- */
  function pinInvite() {
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function decodeImage(img) {
    if (!img) return Promise.resolve();
    img.loading = "eager";
    if (img.decode) return img.decode().catch(() => {});
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  }

  function decodeHref(href) {
    if (!href || href.startsWith("data:")) return Promise.resolve();
    const img = new Image();
    img.src = href;
    return decodeImage(img);
  }

  function inviteLayerReady() {
    const jobs = [];
    if (document.fonts && document.fonts.ready) jobs.push(document.fonts.ready.catch(() => {}));
    document.querySelectorAll(".content .page:first-of-type img, #invite img").forEach((img) => jobs.push(decodeImage(img)));
    const surface = getComputedStyle(document.documentElement).getPropertyValue("--cover-surface").trim();
    const surfaceUrl = surface.match(/url\(["']?([^"')]+)["']?\)/);
    if (surfaceUrl) jobs.push(decodeHref(surfaceUrl[1]));
    return Promise.all(jobs);
  }

  const inviteReady = inviteLayerReady();

  function fadeCoverAway(done) {
    const content = document.querySelector(".content");
    cover.style.transition = "none";
    cover.style.visibility = "visible";
    cover.style.opacity = "1";
    cover.style.transform = "translateZ(0)";
    if (content) {
      content.style.visibility = "visible";
      content.style.opacity = "1";
    }
    void cover.offsetWidth;
    body.classList.add("handoff");
    body.classList.remove("settling");
    cover.style.transition = "";
    cover.style.opacity = "";
    cover.style.transform = "";
    cover.style.visibility = "";
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      cover.removeEventListener("transitionend", onEnd);
      done();
    };
    const onEnd = (event) => {
      if (event.target === cover && event.propertyName === "opacity") finish();
    };
    cover.addEventListener("transitionend", onEnd);
    window.setTimeout(finish, 640);
  }

  function finishOpen() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    body.classList.remove("locked");
    body.classList.add("opened", "settled");
    if (!muted) startMusic();
    pinInvite();
    if (window.__showJourneyPage) window.__showJourneyPage(0, true);
    if (window.__revealOpened) window.__revealOpened();
    const hideCover = () => {
      if (cover) {
        cover.style.display = "none";
        cover.style.opacity = "";
        cover.style.transform = "";
        cover.style.transition = "";
        cover.style.visibility = "";
      }
      body.classList.remove("settling", "breaking", "peeling", "opening", "lifting", "revealing", "holding", "handoff");
    };
    const startFade = () => {
      if (cover && !reduce) fadeCoverAway(hideCover);
      else hideCover();
    };
    if (cover && !reduce) {
      body.classList.add("settling");
      Promise.race([
        inviteReady,
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]).then(startFade, startFade);
    } else {
      startFade();
    }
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
    setTimeout(() => body.classList.add("unsealing"), 540);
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
      body.classList.remove("locked");
      body.classList.add("opened");
      pinInvite();
      if (window.__showJourneyPage) window.__showJourneyPage(0, true);
      if (window.__revealOpened) window.__revealOpened();
    }, 4000);
    setTimeout(finishOpen, 4180);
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
    if (!seal) return;
    seal.classList.add("seal-clean");
    const img = seal.querySelector("img");
    if (img) img.style.opacity = "1";
    seal.querySelectorAll(".seal-piece, .seal-crumb").forEach((node) => node.remove());
    const crack = seal.querySelector(".seal-crack");
    if (crack) crack.style.opacity = "0";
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
      const note = fieldText(form, "note");
      const attend = form.querySelector("input[name=attend]:checked");
      const mealEls = [...form.querySelectorAll("[data-meal]")];
      const meal = mealEls.map((el) => el.value).filter(Boolean).join(", ");
      const dietary = fieldText(form, "dietary");
      const giftNote = fieldText(form, "giftNote");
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
        const bar = document.querySelector(".invite-bar");
        const barBottom = bar ? Math.round(bar.getBoundingClientRect().bottom) : 44;
        const card = document.querySelector("#rsvp .card");
        const nameField = $("guestName") || fName;
        const invalid = !name
          ? nameField
          : (!attend ? fAt : (fMeal || card));
        const target = invalid || card;
        if (target) {
          const focusEl = !name ? ($("guestName") || target) : target;
          if (focusEl && typeof focusEl.focus === "function") focusEl.focus({ preventScroll: true });
          const anchor = !name && nameField ? nameField : target;
          const root = document.documentElement;
          const previousBehavior = root.style.scrollBehavior;
          root.style.scrollBehavior = "auto";
          const jump = (y) => {
            const scroller = document.scrollingElement || root;
            scroller.scrollTop = y;
            root.scrollTop = y;
            document.body.scrollTop = y;
            window.scrollTo({ top: y, left: 0, behavior: "instant" });
          };
          const place = () => {
            const scroller = document.scrollingElement || root;
            const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
            const top = scroller.scrollTop + anchor.getBoundingClientRect().top - barBottom;
            jump(Math.min(Math.max(0, top), max));
            const mealTrain = document.querySelector(".meal-train");
            if (mealTrain && mealTrain.getBoundingClientRect().bottom > 0) {
              const hide = Math.min(max, scroller.scrollTop + mealTrain.getBoundingClientRect().bottom + 1);
              jump(hide);
              const nameTop = anchor.getBoundingClientRect().top;
              if (nameTop > barBottom) jump(Math.min(max, scroller.scrollTop + nameTop - barBottom));
            }
          };
          place();
          requestAnimationFrame(() => requestAnimationFrame(place));
          window.setTimeout(place, 0);
          window.setTimeout(place, 80);
          window.setTimeout(place, 240);
          window.setTimeout(() => {
            place();
            root.style.scrollBehavior = previousBehavior;
          }, 480);
        }
        return;
      }
      const extras = [];
      if (attend.value === "yes") extras.push("Adults: " + adults + ". Children: " + children + ".");
      if (dietary) extras.push("Dietary notes: " + dietary + ".");
      if (party) extras.push(party.value === "yes" ? "Staying for the party." : "Ceremony only.");
      if (little) extras.push(little.value === "yes" ? "Bringing a little one." : "Not bringing a little one.");
      if (giftNote) extras.push("Gift note: " + giftNote + ".");
      const blessing = fieldText(form, "blessing");
      const song = fieldText(form, "songRequest");
      const recipe = fieldText(form, "recipeNote");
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
            meal: attend.value === "yes" ? meal : "",
            note,
            notes: extras.join(" "),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (formErr) formErr.textContent = data.error || (document.documentElement.lang === "es" ? "Por favor intenten de nuevo." : "Please try again.");
          return;
        }
        const saved = {
          name,
          attending: attend.value === "yes",
          adults,
          children,
          guestCount: attend.value === "yes" ? guestCount : 0,
          meal,
          note,
          dietary,
          party: party ? party.value : "",
          little: little ? little.value : "",
          giftNote,
          blessing,
          song,
          recipe,
        };
        if (cfg.demo) sessionStorage.setItem("sealed-rsvp:" + cfg.slug, JSON.stringify(saved));
        showReplyConfirmation(saved);
      } catch {
        if (formErr) formErr.textContent = document.documentElement.lang === "es" ? "Por favor intenten de nuevo." : "Please try again.";
      } finally {
        if (submit) submit.disabled = false;
      }
    });

    function showReplyConfirmation(saved) {
      const who = String(saved.name || "").split(" ")[0];
      const spanishOn = document.documentElement.lang === "es";
      const guestCount = Number(saved.guestCount) || 0;
      let line = saved.attending
        ? (spanishOn
          ? who + ", su confirmación para " + guestCount + (guestCount === 1 ? " persona" : " personas") + " quedó registrada."
          : who + ", your reply for " + guestCount + " guest" + (guestCount === 1 ? "" : "s") + " is confirmed.")
        : (spanishOn
          ? who + ", su respuesta quedó registrada."
          : who + ", your reply is confirmed.");
      if (saved.party) {
        line += saved.party === "yes"
          ? (spanishOn ? " Se quedarán para la fiesta." : " You will stay for the party.")
          : (spanishOn ? " Solo la ceremonia." : " Ceremony only.");
      }
      $("thanksText").textContent = line;
      const thanks = $("thanks");
      document.body.classList.add("rsvp-confirmed");
      thanks.hidden = false;
      thanks.classList.add("show");
      form.style.display = "none";
      const head = form.parentElement && form.parentElement.querySelector(".rsvp-head");
      if (head) head.style.display = "none";
      const counter = $("pageCount");
      const rsvpIndex = (cfg.pages || []).indexOf("rsvp");
      if (counter && rsvpIndex >= 0) {
        counter.textContent = document.documentElement.lang === "es" ? `${rsvpIndex + 1} de ${cfg.pages.length}` : `${rsvpIndex + 1} of ${cfg.pages.length}`;
      }
      document.querySelectorAll(".page").forEach((page) => {
        if (page.id !== "rsvp") page.hidden = true;
      });
      const placeThanks = () => {
        window.scrollTo({ top: 0, behavior: "auto" });
      };
      placeThanks();
      window.setTimeout(placeThanks, 80);
    }

    function fillReplyForm(saved) {
      if ($("guestName")) $("guestName").value = saved.name || "";
      const attendValue = saved.attending ? "yes" : "no";
      const attendInput = form.querySelector('input[name=attend][value="' + attendValue + '"]');
      if (attendInput) attendInput.checked = true;
      if ($("adultCount") && saved.adults) $("adultCount").value = String(saved.adults);
      if ($("childCount") && saved.children != null) $("childCount").value = String(saved.children);
      if ($("guestCount") && saved.guestCount) $("guestCount").value = String(saved.guestCount);
      if ($("adultCount")) $("adultCount").dispatchEvent(new Event("change"));
      const meals = String(saved.meal || "").split(",").map((item) => item.trim()).filter(Boolean);
      form.querySelectorAll("[data-meal]").forEach((select, index) => {
        if (meals[index]) select.value = meals[index];
      });
      const note = form.querySelector("[name=note]");
      if (note) note.value = saved.note || saved.notes || "";
      const dietary = form.querySelector("[name=dietary]");
      if (dietary && saved.dietary) dietary.value = saved.dietary;
      if (saved.party) {
        const partyInput = form.querySelector('input[name=party][value="' + saved.party + '"]');
        if (partyInput) partyInput.checked = true;
      }
      if (saved.little) {
        const littleInput = form.querySelector('input[name=little][value="' + saved.little + '"]');
        if (littleInput) littleInput.checked = true;
      }
      const gift = form.querySelector("[name=giftNote]");
      if (gift && saved.giftNote) gift.value = saved.giftNote;
      const blessing = form.querySelector("[name=blessing]");
      if (blessing && saved.blessing) blessing.value = saved.blessing;
      const song = form.querySelector("[name=songRequest]");
      if (song && saved.song) song.value = saved.song;
      const recipe = form.querySelector("[name=recipeNote]");
      if (recipe && saved.recipe) recipe.value = saved.recipe;
    }

    function openReplyEditor(saved) {
      fillReplyForm(saved);
      form.style.display = "";
      const head = form.parentElement && form.parentElement.querySelector(".rsvp-head");
      if (head) head.style.display = "";
      $("thanks").classList.remove("show");
      $("thanks").hidden = true;
      document.body.classList.remove("rsvp-confirmed");
      document.querySelectorAll(".page").forEach((page) => {
        page.hidden = false;
      });
      const submit = form.querySelector("button[type=submit]");
      if (submit) submit.textContent = document.documentElement.lang === "es" ? "Actualizar respuesta" : "Update reply";
      const rsvp = $("rsvp");
      if (rsvp) rsvp.scrollIntoView({ block: "start" });
    }

    const updateReply = $("updateReply");
    if (updateReply) {
      updateReply.addEventListener("click", () => {
        const local = cfg.demo ? sessionStorage.getItem("sealed-rsvp:" + cfg.slug) : "";
        if (local) {
          openReplyEditor(JSON.parse(local));
          return;
        }
        fetch("/api/rsvp?slug=" + encodeURIComponent(cfg.slug))
          .then((res) => res.json())
          .then((data) => {
            if (data && data.reply) openReplyEditor(replyFromServer(data.reply));
          })
          .catch(() => {});
      });
    }

    function replyFromServer(reply) {
      const notes = String(reply.notes || "");
      const adultsMatch = notes.match(/Adults: (\d+)/);
      const childrenMatch = notes.match(/Children: (\d+)/);
      return {
        name: reply.name,
        attending: reply.attending,
        guestCount: reply.guestCount,
        adults: adultsMatch ? Number(adultsMatch[1]) : reply.guestCount,
        children: childrenMatch ? Number(childrenMatch[1]) : 0,
        meal: reply.meal || "",
        notes,
        note: reply.note || "",
      };
    }

    if (cfg.demo) {
      const local = sessionStorage.getItem("sealed-rsvp:" + cfg.slug);
      if (local) showReplyConfirmation(JSON.parse(local));
    } else {
      fetch("/api/rsvp?slug=" + encodeURIComponent(cfg.slug))
        .then((res) => res.json())
        .then((data) => {
          if (data && data.reply) showReplyConfirmation(replyFromServer(data.reply));
        })
        .catch(() => {});
    }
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
  let pinnedPage = null;
  let pinUntil = 0;

  function markNav(id) {
    document.querySelectorAll("[data-tab]").forEach((el) => {
      el.classList.toggle("on", el.dataset.tab === id);
    });
  }

  function showJourneyPage(index, instant) {
    if (!pages.length) return;
    pageIndex = Math.max(0, Math.min(pages.length - 1, index));
    pinnedPage = pages[pageIndex];
    pinUntil = Date.now() + 1000;
    const id = pages[pageIndex].id;
    const mode = cfg.nav || "tabs";
    const behavior = instant ? "instant" : "smooth";
    if (mode === "swipe") {
      const track = document.querySelector(".content.journey");
      if (track) track.scrollTo({ left: pages[pageIndex].offsetLeft, behavior });
    } else if (mode === "scroll") {
      pages[pageIndex].scrollIntoView({ behavior, block: "start" });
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
        const focused = document.activeElement && document.activeElement.closest && document.activeElement.closest(".page");
        if (focused && pages.includes(focused)) {
          setPage(focused);
          return;
        }
        if (pinnedPage && Date.now() < pinUntil) {
          setPage(pinnedPage);
          return;
        }
        pinnedPage = null;
        if (document.body.classList.contains("rsvp-confirmed")) {
          const rsvp = pages.find((page) => page.id === "rsvp");
          if (rsvp) setPage(rsvp);
          return;
        }
        const marker = Math.min(Math.max(window.innerHeight * 0.28, 96), 220);
        let current = null;
        pages.forEach((page) => {
          if (page.hidden) return;
          const rect = page.getBoundingClientRect();
          if (rect.height < 8) return;
          if (rect.top <= marker && rect.bottom > marker) current = page;
        });
        if (!current) {
          let best = -1;
          pages.forEach((page) => {
            if (page.hidden) return;
            const rect = page.getBoundingClientRect();
            if (rect.height < 8) return;
            const visible = Math.min(rect.bottom, window.innerHeight - 72) - Math.max(rect.top, 0);
            if (visible > best) {
              best = visible;
              current = page;
            }
          });
        }
        if (current) setPage(current);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("scroll", onScroll, { passive: true, capture: true });
      window.addEventListener("touchmove", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(() => onScroll(), { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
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
      Invite: "INVITACIÓN",
      INVITE: "INVITACIÓN",
      Invitación: "INVITACIÓN",
      Invitacion: "INVITACIÓN",
      INVITACION: "INVITACIÓN",
      Details: "Detalles",
      Court: "Corte",
      RSVP: "Confirmar asistencia",
      Confirmar: "Confirmar",
      "With joy we invite you to celebrate": "Con alegría los invitamos a celebrar",
      "Until we gather": "Cuenta regresiva",
      "The particulars": "Los detalles",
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
      Accept: "Aceptar",
      Decline: "Declinar",
      "Joyfully accept": "Aceptamos con alegría",
      "Regretfully decline": "Con pesar, no podemos asistir",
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
      "Google Maps": "Abrir en Google Maps",
      "Apple Maps": "Abrir en Apple Maps",
      "Add this event to your calendar.": "Agreguen este evento a su calendario.",
      "Please be seated before Mass begins.": "Por favor tomen asiento antes de que comience la misa.",
      "Mass begins at 5:00 PM. Dinner and dancing follow.": "La misa comienza a las 5:00 p.\u00a0m. Después siguen la cena y el baile.",
      "Grand Ballroom": "Gran Salón",
      Nave: "Nave",
      "Guest 1": "Invitado 1",
      "Guest 2": "Invitado 2",
      "Guest 3": "Invitado 3",
      "Guest 4": "Invitado 4",
      "We look forward to celebrating with you.": "Esperamos celebrar con ustedes.",
      "We look forward to celebrating with you": "Esperamos celebrar con ustedes",
      "A short ride follows Mass. Dinner and dancing begin at 7:00 PM.": "Después de la misa hay un breve trayecto. La cena y el baile comienzan a las 7:00 p.\u00a0m.",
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
      "This sample reply is not stored.": "Esta respuesta de muestra no se guarda.",
      "Update your reply": "Actualizar su respuesta",
      "Update reply": "Actualizar respuesta",
      "Sample invitation": "Invitación de muestra",
      "You are invited to": "Los invitamos a",
      "Isabella's": "Isabella",
      "Cards welcome": "Su presencia es el mejor regalo…",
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
      "INVITATION": "INVITACIÓN",
      "Invitation": "Invitación",
      "For our guest": "Para ustedes",
      "Formal attire": "Vestimenta formal",
      "Formal attire.": "Vestimenta formal.",
      "Your presence is the gift. If you wish to give, a card or envelope is welcome.": "Su presencia es el mejor regalo. Si desean obsequiar algo, pueden traer una tarjeta o un sobre. A esta tradición se le conoce como lluvia de sobres.",
      Quinceañera: "Quinceañera",
      "Please reply by Saturday, August 28, 2027.": "Favor de confirmar a más tardar el sábado 28 de agosto de 2027.",
      "RSVP by Saturday, August 28, 2027.": "Confirmen su asistencia a más tardar el sábado 28 de agosto de 2027.",
      "The favor of a reply is requested by Saturday, August 28, 2027.": "Favor de confirmar a más tardar el sábado 28 de agosto de 2027.",
      "She is clothed with strength and dignity; she can laugh at the days to come.": "Está vestida de fuerza y dignidad, y se ríe sin temor del futuro.",
      "Proverbs 31:25": "Proverbios 31:25",
    };
    const spanishDate = (text) => {
      const days = { Sunday: "domingo", Monday: "lunes", Tuesday: "martes", Wednesday: "miércoles", Thursday: "jueves", Friday: "viernes", Saturday: "sábado" };
      const months = { January: "enero", February: "febrero", March: "marzo", April: "abril", May: "mayo", June: "junio", July: "julio", August: "agosto", September: "septiembre", October: "octubre", November: "noviembre", December: "diciembre" };
      return text
        .replace(/\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})\b/g, (_, day, month, date, year) => `${days[day]}, ${date} de ${months[month]} de ${year}`)
        .replace(/\b(\d{1,2}:\d{2})\s*PM\b/g, "$1 p.\u00a0m.")
        .replace(/\b(\d{1,2}:\d{2})\s*AM\b/g, "$1 a.\u00a0m.")
        .replace(/\bINVITACION\b/g, "INVITACIÓN")
        .replace(/\bInvitacion\b/g, "Invitación");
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
        const source = originals.get(node).trim().replace(/\u00a0/g, " ");
        const quoted = source.match(/^“(.+)”$/);
        const tabRsvp = source === "RSVP" && node.parentElement && node.parentElement.closest("[data-tab]");
        const translated = tabRsvp ? "Confirmar" : (spanish[source] || (quoted && spanish[quoted[1]] ? `“${spanish[quoted[1]]}”` : ""));
        if (translated) {
          const raw = originals.get(node);
          node.nodeValue = on ? raw.replace(raw.trim(), translated) : raw;
          return;
        }
        if (!on) {
          node.nodeValue = originals.get(node);
          return;
        }
        let next = originals.get(node);
        if (source.startsWith("RSVP by ")) next = next.replace("RSVP by ", "Confirmen su asistencia a más tardar el ");
        else if (source.startsWith("The favor of a reply is requested by ")) next = next.replace("The favor of a reply is requested by ", "Favor de confirmar a más tardar el ");
        else if (source.startsWith("Please reply by ")) next = next.replace("Please reply by ", "Favor de confirmar a más tardar el ");
        node.nodeValue = spanishDate(next).replace(/INVITACION/g, "INVITACIÓN");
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
      const inviteTab = document.querySelector('.tabs a[data-tab="invite"]');
      if (inviteTab) {
        inviteTab.textContent = on ? "INVITACIÓN" : "Invite";
        inviteTab.setAttribute("aria-label", on ? "Invitación" : "Invite");
      }
      langToggle.textContent = on ? "English" : "Español";
      langToggle.setAttribute("aria-pressed", on ? "true" : "false");
      document.documentElement.lang = on ? "es" : "en";
      const metaTitle = on ? "Invitación de Isabella · Sealed & Sweet" : "Isabella's Quinceañera · Sealed & Sweet";
      const metaDesc = on ? "Una invitación de quinceañera en vino y oro." : "A wine and gold quinceañera invitation.";
      document.title = metaTitle;
      const desc = document.querySelector('meta[name="description"]');
      const ogTitle = document.querySelector('meta[property="og:title"]');
      const ogDesc = document.querySelector('meta[property="og:description"]');
      const twTitle = document.querySelector('meta[name="twitter:title"]');
      if (desc) desc.setAttribute("content", metaDesc);
      if (ogTitle) ogTitle.setAttribute("content", on ? "Invitación de Isabella" : "Isabella's Quinceañera");
      if (ogDesc) ogDesc.setAttribute("content", metaDesc);
      if (twTitle) twTitle.setAttribute("content", on ? "Invitación de Isabella" : "Isabella's Quinceañera");
      const counter = $("pageCount");
      if (counter) {
        const match = counter.textContent.match(/(\d+)\s+(?:of|de)\s+(\d+)/);
        if (match) counter.textContent = on ? `${match[1]} de ${match[2]}` : `${match[1]} of ${match[2]}`;
      }
    };
    window.__inviteLang = apply;
    langToggle.addEventListener("click", () => {
      apply(langToggle.getAttribute("aria-pressed") !== "true");
      const thanks = $("thanks");
      if (thanks && thanks.classList.contains("show") && $("thanksText")) {
        const local = cfg.demo ? sessionStorage.getItem("sealed-rsvp:" + cfg.slug) : "";
        if (local) {
          const saved = JSON.parse(local);
          const who = String(saved.name || "").split(" ")[0];
          const spanishOn = document.documentElement.lang === "es";
          const guestCount = Number(saved.guestCount) || 0;
          $("thanksText").textContent = saved.attending
            ? (spanishOn
              ? who + ", su confirmación para " + guestCount + (guestCount === 1 ? " persona" : " personas") + " quedó registrada."
              : who + ", your reply for " + guestCount + " guest" + (guestCount === 1 ? "" : "s") + " is confirmed.")
            : (spanishOn
              ? who + ", su respuesta quedó registrada."
              : who + ", your reply is confirmed.");
        }
      }
    });
  }
})();
