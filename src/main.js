
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const root = document.documentElement;
const mouse = matchMedia("(hover: hover) and (min-width: 62.5rem)");

/* ---------- Scroll: header and the line of light ---------- */
const header = $(".site-header");
const steps = $(".steps");
const stepItems = $$("li", steps);
let queued = false;

function onScroll() {
  queued = false;
  header.classList.toggle("is-scrolled", scrollY > 24);
  const box = steps.getBoundingClientRect();
  const stacked = innerWidth < 1000;
  // Fills while the row crosses the middle of the screen
  const progress = stacked
    ? clamp((innerHeight * 0.62 - box.top) / box.height)
    : clamp((innerHeight * 0.86 - box.top) / (innerHeight * 0.46));
  steps.style.setProperty("--progress", progress.toFixed(3));
  stepItems.forEach((li, i) => li.classList.toggle("is-on", progress > 0 && progress >= (i / stepItems.length) * (stacked ? 1 : 1.15) - 0.001));
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
requestAnimationFrame(() => setTimeout(queue)); // measure only after the first paint

const links = $$(".nav a");
const spy = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    const link = links.find((a) => a.hash === `#${target.id}`);
    if (isIntersecting) link?.setAttribute("aria-current", "true");
    else link?.removeAttribute("aria-current");
  }
}, { rootMargin: "-50% 0px -50% 0px" });
$$("main > section").forEach((s) => spy.observe(s));

const menu = $("#menu");
menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.hidePopover?.(); });

/* ---------- Light and dark ---------- */
const themeBtn = $(".theme");
const showTheme = () => {
  const light = root.dataset.theme === "light";
  themeBtn.setAttribute("aria-pressed", String(light));
  $('meta[name="theme-color"]').content = light ? "#f7f4ee" : "#0b0b0d";
};
themeBtn.addEventListener("click", () => {
  const swap = () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    showTheme();
  };
  if (document.startViewTransition) document.startViewTransition(swap);
  else swap();
  try { localStorage.setItem("theme", root.dataset.theme); } catch { /* private mode */ }
});
showTheme();

/* ---------- The role after "&" changes every few seconds ---------- */
const roles = $$(".roles em");
let role = 0;
setInterval(() => {
  if (document.hidden || scrollY > innerHeight) return;
  roles.forEach((el) => el.classList.remove("is-off"));
  roles[role].classList.replace("is-on", "is-off");
  role = (role + 1) % roles.length;
  roles[role].classList.add("is-on");
}, 3200);

/* ---------- Cards lean towards the pointer and catch its light ---------- */
for (const el of $$("[data-tilt]")) {
  el.addEventListener("pointermove", (e) => {
    if (!mouse.matches) return;
    const r = el.getBoundingClientRect();
    const max = r.width > 700 ? 3 : 7;
    const x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height);
    el.style.setProperty("--ry", `${((x - 0.5) * max).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * max).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  }, { passive: true });
  el.addEventListener("pointerleave", () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
}

/* ---------- Carousel of live sites ----------
   Slides sit in a 3D arc around position `pos`. The active dot's fill is the
   timer: when its animation ends, the next slide comes in. */
{
  const carousel = $(".carousel");
  const track = $(".slides", carousel);
  const slides = $$(".slide", track);
  const dots = $$(".dots button", carousel);
  const play = $(".play", carousel);
  const n = slides.length;
  let current = 0, drag = null, moved = false;

  const place = (pos) => slides.forEach((slide, i) => {
    const o = ((((i - pos + n / 2) % n) + n) % n) - n / 2; // shortest way round
    const far = Math.abs(o);
    slide.style.setProperty("--o", o.toFixed(3));
    slide.style.setProperty("--far", far.toFixed(3));
    slide.style.zIndex = Math.round(20 - far * 4);
  });
  const go = (to) => {
    current = (to + n) % n;
    place(current);
    slides.forEach((s, i) => { s.inert = i !== current; });
    dots.forEach((d, i) => {
      d.classList.toggle("is-on", i === current);
      d.toggleAttribute("aria-current", i === current);
    });
  };
  const hold = (why, on) => carousel.classList.toggle(`hold-${why}`, on);

  go(0);
  carousel.addEventListener("animationend", (e) => { if (e.target.closest(".dots")) go(current + 1); });
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
  $$("[data-go]", carousel).forEach((b) => b.addEventListener("click", () => go(current + Number(b.dataset.go))));
  play.addEventListener("click", () => {
    const paused = !carousel.classList.contains("hold-user");
    hold("user", paused);
    play.setAttribute("aria-label", paused ? "Play slides" : "Pause slides");
  });

  // Wait while someone is looking closely, or cannot see it
  track.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold("hover", true); });
  track.addEventListener("pointerleave", () => hold("hover", false));
  track.addEventListener("focusin", (e) => hold("focus", e.target.matches(":focus-visible")));
  track.addEventListener("focusout", () => hold("focus", false));
  new IntersectionObserver(([e]) => hold("away", !e.isIntersecting), { threshold: 0.35 }).observe(track);

  // Swipe or drag
  track.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    drag = { x: e.clientX, id: e.pointerId };
    moved = false;
  });
  addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) < 8) return;
    moved = true;
    hold("drag", true);
    place(current - dx / (slides[0].offsetWidth * 0.8));
  }, { passive: true });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    drag = null;
    hold("drag", false);
    if (moved) go(e.type === "pointerup" && Math.abs(dx) > 45 ? current - Math.sign(dx) : current);
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
  track.addEventListener("dragstart", (e) => e.preventDefault());
  // Clicking a side slide brings it forward; a drag never counts as a click
  track.addEventListener("click", (e) => {
    if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; }
    if (slides[current].contains(e.target)) return;
    const r = track.getBoundingClientRect();
    go(current + (e.clientX > r.left + r.width / 2 ? 1 : -1));
  }, true);
}

/* ---------- Case studies: the screenshot grows into the window ---------- */
function morph(from, to, change) {
  if (!document.startViewTransition) return change();
  if (from) from.style.viewTransitionName = "shot";
  const t = document.startViewTransition(() => {
    if (from) from.style.viewTransitionName = "";
    change();
    if (to) to.style.viewTransitionName = "shot";
  });
  t.finished.finally(() => { if (to) to.style.viewTransitionName = ""; });
}
for (const opener of $$("[data-case]")) {
  opener.addEventListener("click", () => {
    const dialog = $(`#case-${opener.dataset.case}`);
    const small = $(".shot img", opener.closest(".card"));
    const large = $(".case-shot img", dialog);
    large.loading = "eager";
    morph(small, large, () => { dialog.showModal(); dialog.scrollTop = 0; });
  });
}
for (const dialog of $$("dialog")) {
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
  });
}

/* ---------- Contact form ---------- */
const form = $("form");
const status = $(".status-line", form);
const rules = {
  name: (v) => (v.length < 2 ? "Please tell me your name." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter an email address I can reply to."),
  message: (v) => (v.length < 10 ? "Please add a sentence or two about the project." : ""),
};
function check(input) {
  const message = rules[input.name](input.value.trim());
  input.setAttribute("aria-invalid", String(Boolean(message)));
  $(`#${input.id}-error`).textContent = message;
  return !message;
}
const inputs = Object.keys(rules).map((n) => form.elements.namedItem(n));
inputs.forEach((el) => el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); }));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = inputs.filter((el) => !check(el));
  if (bad.length) return bad[0].focus();

  const button = $("button", form);
  button.disabled = true;
  button.textContent = "Sending…";
  status.textContent = "";
  try {
    const res = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);
    form.reset();
    status.textContent = "Thanks, your message has been sent. I’ll reply by email.";
  } catch {
    // Keep what they typed and offer a way that always works.
    const text = `Hi Vaheed, I'm ${inputs[0].value.trim()}. ${inputs[2].value.trim()}`;
    const link = Object.assign(document.createElement("a"), {
      href: `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(text)}`, target: "_blank", rel: "noopener", textContent: "send it on WhatsApp",
    });
    status.replaceChildren("Your message could not be sent from here. Please ", link, " instead.");
  }
  button.disabled = false;
  button.textContent = "Send message";
});

/* ---------- 3D: loaded after the page is ready, skipped where it would hurt ---------- */
const canUse3D = !navigator.connection?.saveData && (navigator.deviceMemory ?? 8) > 2;
async function start3D() {
  try {
    const { createHero, createObjects } = await import("./scene.js");
    await createHero($(".hero"), $(".name canvas"), $(".wordmark"));
    const stage = $(".service-stage");
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      createObjects($(".objects"), $$("[data-object]"));
    }, { rootMargin: "500px" });
    near.observe(stage);
  } catch (err) {
    console.warn("3D is not available, showing the flat version.", err);
  }
}
if (canUse3D) {
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));
  if (document.readyState === "complete") idle(start3D);
  else addEventListener("load", () => idle(start3D), { once: true });
}
