"use strict";
// Shows one language, the same as on the start page. Without scripts, both are shown.
const saved = () => { try { return localStorage.getItem("lang"); } catch { return null; } };
let lang = new URLSearchParams(location.search).get("lang") || saved() || (/^vi/i.test(navigator.language) ? "vi" : "en");
function show(next) {
  lang = next === "vi" ? "vi" : "en";
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-in]").forEach(e => e.hidden = e.dataset.in !== lang);
  document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  document.title = document.querySelector(`article[data-in=${lang}] h1`).textContent + " – Stream Player";
}
document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { try { localStorage.setItem("lang", b.dataset.lang); } catch {} show(b.dataset.lang); });
show(lang);
