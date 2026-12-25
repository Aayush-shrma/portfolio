// Mission log: first-load intro, scroll reveals, counters, and a rocket that flies a path down the page as you scroll.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // seeded random so the sky looks the same on every visit
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  /* ---------- small bits ---------- */
  $("#year").textContent = new Date().getFullYear();
  const clock = $("#clock");
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()) + " IST";
  };
  tick();
  setInterval(tick, 30000);

  /* ---------- scroll reveals and counters ---------- */
  // stagger siblings in a group so they arrive one after another
  ["#launch .highlights li", ".docks li", ".skills .skill", ".badges li"].forEach((sel) =>
    $$(sel).forEach((el, i) => el.style.setProperty("--d", `${i * 0.1}s`)));

  $$(".skill").forEach((s) => s.querySelectorAll(".chip").forEach((c, i) => c.style.setProperty("--i", i)));

  function countUp(el) {
    const raw = el.dataset.count, end = parseFloat(raw), dec = (raw.split(".")[1] || "").length;
    const suffix = el.dataset.suffix || "", t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = v.toFixed(dec) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    if (reduce) el.textContent = raw + suffix; else requestAnimationFrame(step);
  }

  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(countUp);
      revealer.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  // underline the nav link of the section on screen
  const navLinks = $$(".topbar nav a");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$(".stage").forEach((s) => spy.observe(s));

  /* ---------- first-load intro ---------- */
  const intro = $("#intro");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let handedOff = false;
  // show the page underneath; the page rocket stays hidden until the intro rocket has left
  function handOff() {
    if (handedOff) return;
    handedOff = true;
    document.body.classList.remove("booting");
    document.body.classList.add("ready");
    $$(".rv").forEach((el) => revealer.observe(el)); // start reveals only once the page is visible
  }
  function arrive() {
    handOff();
    document.body.classList.remove("flying");
    $("#rocket").classList.add("arrive");
  }

  const seen = sessionStorage.getItem("introSeen");
  const forced = new URLSearchParams(location.search).has("intro");
  if (reduce || (seen && !forced)) {
    intro.remove();
    arrive();
  } else {
    runIntro();
  }

  async function runIntro() {
    sessionStorage.setItem("introSeen", "1");
    document.body.classList.add("flying");
    const r = rng(3);
    intro.querySelector(".intro-stars").innerHTML = Array.from({ length: 70 }, () =>
      `<i style="left:${r() * 100}%;top:${r() * 100}%;animation-delay:${(r() * 2.4).toFixed(2)}s;opacity:${0.3 + r() * 0.7}"></i>`).join("");
    const rocketBox = intro.querySelector(".intro-rocket");
    rocketBox.append($("#rocket svg").cloneNode(true));
    const smokeBox = intro.querySelector(".intro-smoke");
    let done = false, flightRaf = 0;
    const timers = [];

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(flightRaf);
      removeEventListener("keydown", skip);
      intro.remove();
      arrive();
    };
    // skipping: let the curtain rise on its own, then hand over
    function skip() {
      if (done) return;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(flightRaf);
      handOff();
      intro.style.clipPath = "";
      intro.classList.add("lift");
      timers.push(setTimeout(finish, 1300));
    }
    intro.addEventListener("click", skip, { once: true });
    addEventListener("keydown", skip);
    timers.push(setTimeout(finish, 12000)); // safety net, e.g. a background tab where frames never run

    const billow = (n, spread) => {
      for (let i = 0; i < n; i++) {
        const el = document.createElement("i");
        el.style.cssText = `--dx:${(Math.random() - 0.5) * spread}px;--dy:${-Math.random() * 70}px;--s:${2 + Math.random() * 2.5};animation-delay:${Math.random() * 0.3}s`;
        el.addEventListener("animationend", () => el.remove());
        smokeBox.append(el);
      }
    };

    // let the page finish loading (fonts, images, first layout) so no frames drop mid-flight; capped
    const loaded = document.readyState === "complete" ? null : new Promise((r) => addEventListener("load", r, { once: true }));
    await Promise.race([Promise.all([loaded, document.fonts && document.fonts.ready]), wait(2500)]).catch(() => {});
    await wait(250);
    if (done || intro.classList.contains("lift")) return;

    // a short ignition rumble, then straight up
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    at(0, () => { intro.classList.add("ignite"); billow(8, 160); });
    at(700, () => { intro.classList.add("liftoff"); billow(18, 420); fly(); });

    // the rocket climbs and the curtain's edge stays locked just under its tail,
    // so the page is uncovered right behind it
    function fly() {
      handOff();
      const start = rocketBox.getBoundingClientRect();
      const dist = start.bottom + 160; // until the tail is well past the top
      const cx = start.left + start.width / 2;
      const dur = 1500;
      let lastTrail = 0, t = 0, prev = performance.now();
      const step = (now) => {
        t += Math.max(0, Math.min(now - prev, 34)); // a stalled frame slows the climb instead of teleporting the rocket away
        prev = now;
        const k = Math.min(1, t / dur);
        const y = -dist * (k * k * (0.6 + 0.4 * k)); // eases in but moves from the first frame
        rocketBox.style.transform = `translateY(${y}px)`;
        intro.style.clipPath = `inset(0 0 ${Math.max(0, -y)}px 0)`;
        const tail = start.bottom + y;
        if (now - lastTrail > 45 && tail > -40) {
          lastTrail = now;
          const p = document.createElement("i");
          p.className = "trail";
          p.style.cssText = `left:${cx + (Math.random() - 0.5) * 16}px;top:${tail + 10}px`;
          p.addEventListener("animationend", () => p.remove());
          intro.append(p);
        }
        if (k < 1) flightRaf = requestAnimationFrame(step);
        else finish();
      };
      flightRaf = requestAnimationFrame(step);
    }
  }

  /* ---------- resume viewer: read it in the page, download optional ---------- */
  const resume = $("#resume");
  // phones can't show a PDF inside a frame, so there the link just opens the browser's own viewer
  if (resume.showModal && matchMedia("(min-width: 761px) and (pointer: fine)").matches) {
    const frame = resume.querySelector("iframe");
    $$("[data-resume]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      if (!frame.src) frame.src = "resume.pdf#view=FitH";
      resume.showModal();
      document.body.style.overflow = "hidden";
    }));
    resume.querySelector("[data-close]").addEventListener("click", () => resume.close());
    resume.addEventListener("click", (e) => { if (e.target === resume) resume.close(); }); // click the backdrop
    resume.addEventListener("close", () => { document.body.style.overflow = ""; });
  }

  /* ---------- Seek: searches this page, the text in its screenshots (/img) and the resume (/pdf) ---------- */
  const q = $("#seek-q"), list = $("#seek-list"), status = $("#seek-status");
  const text = (el) => el.textContent.replace(/\s+/g, " ").trim();
  const goTo = (el) => () => {
    q.blur();
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    el.classList.remove("found");
    void el.offsetWidth; // restart the animation
    el.classList.add("found");
  };
  const page = [
    ...$$(".world").map((el) => ({ el, title: text(el.querySelector("h3")), sub: text(el.querySelector(".tag")), body: [...el.querySelectorAll(".tag, li, .chips span")].map(text).join(" · ") })),
    ...$$(".docks li").map((el) => ({ el, title: text(el.querySelector("h3 a")).replace(" ↗", ""), sub: text(el.querySelector("p")), body: text(el.querySelector(".lang")) + " · " + text(el.querySelector("p")) })),
    ...$$(".skill").map((el) => ({ el, title: text(el.querySelector("h3")).slice(2), sub: [...el.querySelectorAll(".chip")].map(text).join(", "), body: "Skills" })),
    ...$$(".ticket, .badges li").map((el) => ({ el, title: text(el.querySelector("h3") || el), sub: "Education" })),
    ...$$(".big-mail a, .channels a").map((el) => ({ el, title: text(el), sub: "Contact" })),
  ].map((r) => ({ body: text(r.el), ...r, run: goTo(r.el) }));
  const images = $$("img[data-text]").map((el) => ({ title: el.getAttribute("src").split("/").pop(), body: el.dataset.text, run: goTo(el.closest(".world")) }));
  const openResume = () => $("[data-resume]").click();
  const fill = (v) => () => { q.value = v; q.focus(); search(); };
  const hints = [
    { title: "rust", sub: "Search the projects, skills and pull requests on this page" },
    { title: "/img stock never gets released", sub: "Find a screenshot by the text inside it" },
    { title: "/pdf argon2", sub: "Search inside my resume" },
  ].map((h) => ({ ...h, run: fill(h.title) }));

  let pdf = null, rows = [], sel = 0;
  const loadPdf = () => pdf || (pdf = fetch("assets/resume.txt")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then((t) => t.split("\n").filter(Boolean).map((line) => ({ title: "resume.pdf", body: line, run: openResume })))
    .catch((e) => { pdf = null; throw e; }));

  // every word must appear; matches in the title come first
  function match(items, words) {
    const has = (s, w) => s.toLowerCase().includes(w);
    const score = (r) => words.filter((w) => has(r.title, w)).length;
    return items.filter((r) => words.every((w) => has(`${r.title} ${r.sub || ""} ${r.body}`, w))).sort((a, b) => score(b) - score(a));
  }

  // text with the matched words marked, built from nodes so typed text is never parsed as HTML
  function marked(tag, str, words) {
    const el = document.createElement(tag);
    if (!words.length) { el.textContent = str; return el; }
    const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    str.split(re).forEach((part, i) => {
      if (i % 2) { const m = document.createElement("mark"); m.textContent = part; el.append(m); } else el.append(part);
    });
    return el;
  }
  // start the line a little before the first match so it isn't cut off
  function snippet(str, words) {
    const at = Math.min(...words.map((w) => str.toLowerCase().indexOf(w)).filter((i) => i >= 0));
    return at > 24 && at < Infinity ? "…" + str.slice(str.indexOf(" ", at - 24) + 1) : str;
  }

  function select(i) {
    sel = i;
    [...list.children].forEach((el, n) => el.setAttribute("aria-selected", n === sel));
    const el = list.children[sel];
    if (!el) return q.removeAttribute("aria-activedescendant");
    q.setAttribute("aria-activedescendant", el.id);
    // scroll the list only; scrollIntoView would move the page too
    if (el.offsetTop < list.scrollTop + list.offsetTop) list.scrollTop = el.offsetTop - list.offsetTop - 6;
    else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.offsetTop + list.clientHeight) list.scrollTop = el.offsetTop + el.offsetHeight - list.offsetTop - list.clientHeight + 6;
  }

  function show(found, words, note) {
    rows = found;
    list.replaceChildren(...rows.map((r, i) => {
      const el = document.createElement("div");
      el.className = "seek-row";
      el.id = "seek-r" + i;
      el.setAttribute("role", "option");
      const line = r.sub && words.every((w) => (r.title + r.sub).toLowerCase().includes(w)) ? r.sub : r.body || r.sub;
      el.append(marked("b", r.title, words), marked("small", snippet(line, words), words));
      el.addEventListener("pointermove", () => { if (sel !== i) select(i); });
      el.addEventListener("click", r.run);
      return el;
    }));
    list.scrollTop = 0;
    status.textContent = note;
    select(0);
  }

  async function search() {
    const raw = q.value.trim(), cmd = (raw.match(/^\/(img|pdf)(?=\s|$)/i) || [])[1]?.toLowerCase();
    const words = raw.slice(cmd ? 4 : 0).toLowerCase().split(/\s+/).filter(Boolean);
    if (!raw || (raw[0] === "/" && !cmd)) return show(hints, [], "Try one of these");
    let items = cmd === "img" ? images : page;
    if (cmd === "pdf") {
      try { items = await loadPdf(); } catch { return show([], [], "Couldn't load the resume text"); }
      if (q.value.trim() !== raw) return; // typed on while it loaded
    }
    const found = match(items, words);
    show(found, words, found.length ? `${found.length} result${found.length > 1 ? "s" : ""}` : "Nothing matches that");
  }

  q.addEventListener("input", search);
  q.addEventListener("keydown", (e) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && rows.length) {
      e.preventDefault();
      select((sel + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
    } else if (e.key === "Enter" && !e.isComposing) rows[sel]?.run();
    else if (e.key === "Escape") { if (q.value) { q.value = ""; search(); } else q.blur(); }
  });
  const find = (e) => {
    e.preventDefault();
    q.focus({ preventScroll: true });
    $("#seek").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: matchMedia("(max-width: 760px)").matches ? "start" : "center" });
  };
  $$("[data-find]").forEach((a) => a.addEventListener("click", find));
  addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== q && !document.querySelector("dialog[open]") && !document.body.classList.contains("flying")) find(e);
  });
  search();

  /* ---------- cursor: a glowing ring that trails the pointer and swells over anything clickable ---------- */
  const ring = $("#cursor");
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    document.documentElement.classList.add("custom-cursor");
    let x = -100, y = -100, rx = x, ry = y, raf = 0;
    const follow = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(follow) : 0;
    };
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      ring.classList.add("on");
      ring.classList.toggle("hot", !!e.target.closest("a, button, [role=button], [role=option], #rocket"));
      if (!raf) raf = requestAnimationFrame(follow);
    }, { passive: true });
    addEventListener("pointerdown", () => ring.classList.add("down"));
    addEventListener("pointerup", () => ring.classList.remove("down"));
    document.addEventListener("pointerleave", () => ring.classList.remove("on"));
  }

  /* ---------- shooting stars, now and then ---------- */
  if (!reduce) {
    const shoot = () => {
      if (!document.hidden && handedOff) {
        const s = document.createElement("span");
        s.className = "shooting";
        s.style.left = `${40 + Math.random() * 60}%`;
        s.style.top = `${scrollY + Math.random() * innerHeight * 0.5}px`;
        s.addEventListener("animationend", () => s.remove());
        $("#sky").append(s);
      }
      setTimeout(shoot, 3500 + Math.random() * 4000);
    };
    setTimeout(shoot, 4000);
  }

  /* ---------- sky, path and rocket ---------- */
  const sky = $("#sky"), svg = $("#flight"), route = $("#route"), flown = $("#flown");
  const rocket = $("#rocket"), smoke = $("#smoke");
  let total = 0, samples = [], startY = 0, endY = 1;
  let lastW = 0, size = 1;

  function paintSky(W, H) {
    const r = rng(7);
    const n = Math.round((W * H) / 24000);
    let html = "";
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = r() * H, k = r(), tw = r() < 0.2 ? " twinkle" : "";
      const delay = `animation-delay:${(r() * 3).toFixed(2)}s;`;
      if (k < 0.6) html += `<span class="star dot${tw}" style="left:${x}px;top:${y}px;opacity:${0.25 + r() * 0.5};${delay}"></span>`;
      else html += `<span class="star${tw}" style="left:${x}px;top:${y}px;font-size:${8 + r() * 12}px;opacity:${0.35 + r() * 0.5};${delay}">${k < 0.85 ? "+" : "✦"}</span>`;
    }
    sky.innerHTML = html;
  }

  function buildPath() {
    const W = document.body.clientWidth; // the root element's width can still include the scrollbar here
    const H = document.documentElement.scrollHeight;
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    sky.style.height = smoke.style.height = H + "px";
    if (W !== lastW) { paintSky(W, H); lastW = W; }

    const margin = (W - Math.min(W, 880)) / 2;
    const narrow = margin < 90;
    size = narrow ? 0.55 : 1;
    const leftX = narrow ? W - 16 : margin / 2;
    const rightX = narrow ? W - 16 : W - margin / 2;
    const wobble = narrow ? 0 : Math.min(40, margin / 4);

    const pts = [];
    const stages = document.querySelectorAll(".stage");
    stages.forEach((s, i) => {
      const top = s.offsetTop, bot = top + s.offsetHeight, x = i % 2 ? leftX : rightX;
      pts.push([x, top + (i === 0 ? 90 : 60)]);
      pts.push([x + (i % 2 ? wobble : -wobble), (top + bot) / 2]);
      if (i < stages.length - 1) pts.push([x, bot - 80]); // last stage: head for the pad instead
    });
    // final approach: straight down onto the landing pad
    const pad = document.querySelector(".pad").getBoundingClientRect();
    const padX = pad.left + pad.width / 2, padY = pad.bottom + scrollY - 28 - 30 * size; // nozzle sits on the striped deck
    pts.push([padX, padY - 140], [padX, padY]);

    // Catmull-Rom through the waypoints, as cubic Béziers
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    route.setAttribute("d", d);
    flown.setAttribute("d", d);
    total = route.getTotalLength();
    flown.style.strokeDasharray = total;

    // sample once so scrolling only does a binary search; y is kept non-decreasing
    samples = [];
    let maxY = -Infinity;
    for (let l = 0; l <= total; l += 6) {
      maxY = Math.max(maxY, route.getPointAtLength(l).y);
      samples.push([l, maxY]);
    }
    startY = pts[0][1];
    endY = padY;
    target = shown = lengthFor(progress());
  }

  const progress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  };

  function lengthFor(p) {
    // the rocket rides from 12% to 88% down the viewport as the page scrolls, so it stays in view
    const y = Math.min(endY, Math.max(startY, scrollY + innerHeight * (0.12 + 0.76 * p)));
    let lo = 0, hi = samples.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; samples[mid][1] < y ? (lo = mid + 1) : (hi = mid); }
    return samples.length ? samples[lo][0] : 0;
  }

  let target = 0, shown = 0, angle = 0, dir = 1, lastScroll = scrollY, lastPuff = null, running = false;

  function frame() {
    const before = shown;
    shown = reduce ? target : shown + (target - shown) * 0.12;
    if (Math.abs(target - shown) < 0.5) shown = target;

    const p = route.getPointAtLength(shown);
    const a = route.getPointAtLength(Math.max(0, shown - 3));
    const b = route.getPointAtLength(Math.min(total, shown + 3));
    let want = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90; // nose along the path
    if (dir < 0) want += 180; // flying back up: turn around
    const frac = total ? shown / total : 0;
    if (frac < 0.015 || frac > 0.985) want = 0; // stand upright on launch and on the pad
    let diff = ((want - angle + 540) % 360) - 180;
    angle = reduce ? want : angle + diff * 0.15;

    rocket.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${angle}deg) scale(${size})`;
    flown.style.strokeDashoffset = total - shown;

    const speed = Math.abs(shown - before);
    rocket.classList.toggle("fast", speed > 10);

    // exhaust: a puff every 16px of travel, from the tail
    if (!reduce && speed > 0.8) {
      const rad = ((angle - 90) * Math.PI) / 180;
      const tx = p.x - Math.cos(rad) * 44 * size, ty = p.y - Math.sin(rad) * 44 * size;
      if (!lastPuff || Math.hypot(tx - lastPuff[0], ty - lastPuff[1]) > 16) {
        puff(tx, ty, Math.random() < 0.3);
        lastPuff = [tx, ty];
      }
    }

    if (shown !== target || Math.abs(diff) > 0.5) requestAnimationFrame(frame);
    else running = false;
  }

  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

  function puff(x, y, ink) {
    if (smoke.childElementCount > 45) return;
    const el = document.createElement("span");
    el.className = "puff" + (ink ? " ink" : "");
    el.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.random() - 0.5) * 30}px;--dy:${(Math.random() - 0.5) * 30}px`;
    el.addEventListener("animationend", () => el.remove());
    smoke.append(el);
  }

  addEventListener("scroll", () => {
    const now = scrollY;
    if (now !== lastScroll) dir = now > lastScroll ? 1 : -1;
    lastScroll = now;
    target = lengthFor(progress());
    kick();
  }, { passive: true });

  // click the rocket: barrel roll and a burst of sparks
  rocket.addEventListener("click", () => {
    rocket.classList.remove("boost");
    void rocket.offsetWidth; // restart the animation
    rocket.classList.add("boost");
    if (reduce) return;
    const p = route.getPointAtLength(shown);
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      const t = (i / 14) * Math.PI * 2, d = 50 + Math.random() * 50;
      s.className = "spark";
      s.textContent = i % 3 ? "✦" : "+";
      s.style.cssText = `left:${p.x - 8}px;top:${p.y - 9}px;--dx:${Math.cos(t) * d}px;--dy:${Math.sin(t) * d}px;color:var(--${["coral", "pink", "sun", "mint"][i % 4]})`;
      s.addEventListener("animationend", () => s.remove());
      smoke.append(s);
    }
  });

  // rebuild when layout changes (fonts loading, resizing)
  let queued = false;
  new ResizeObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; buildPath(); kick(); });
  }).observe(document.body);
  document.fonts?.ready.then(() => { buildPath(); kick(); });
})();
