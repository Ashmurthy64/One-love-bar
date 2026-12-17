// Shared by reserve.html, ask.html and bookings.html: API address, language switch, form posting.
const API = ["localhost", "127.0.0.1"].includes(location.hostname) ? "" : "https://one-love-bar-production.up.railway.app";
const $ = (id) => document.getElementById(id);
let lang = "en", T = {};

function setLang(l, dict, onChange) {
  lang = Object.hasOwn(dict, l) ? l : "en";
  T = dict[lang];
  document.documentElement.lang = lang;
  try { localStorage.setItem("ol_lang", lang); } catch (e) {}
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = T[el.dataset.t]; });
  document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = T[el.dataset.tp]; });
  document.querySelectorAll(".langs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  if (onChange) onChange();
}

function startLang(dict, onChange) {
  let saved = new URLSearchParams(location.search).get("lang");
  try { saved = saved || localStorage.getItem("ol_lang"); } catch (e) {}
  document.querySelectorAll(".langs button").forEach((b) => { b.onclick = () => setLang(b.dataset.lang, dict, onChange); });
  setLang(saved || (navigator.language || "en").slice(0, 2), dict, onChange);
}

// Resolves to {ok, data}; data.error is a short code the page translates.
async function call(path, body, opts = {}) {
  try {
    const r = await fetch(API + path, {
      method: opts.method || (body ? "POST" : "GET"),
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(opts.headers || {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  } catch (e) {
    return { ok: false, status: 0, data: { error: "offline" } };
  }
}

// Date shown in the visitor's language. The day is the bar's calendar day, so no time-zone shift.
const niceDay = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const barToday = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
const plusDays = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const niceTime = (t) => lang === "en" ? new Date("2026-01-01T" + t + ":00Z").toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }) : t;
