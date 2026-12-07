import { BRAND, TITLES, FILTERS } from "./catalog.js";

const $ = (sel) => document.querySelector(sel);

function ribbonFor(t) {
  if (t.status === "slot") return { text: "open slot", cls: "slot" };
  if (t.status === "prototype") return { text: "prototype", cls: "prototype" };
  return { text: t.kind === "audio" ? "audiobook" : t.kind, cls: "live" };
}

function art(t) {
  if (t.cover) return `<img src="${t.cover}" alt="${t.title} cover" loading="lazy">`;
  const p = t.poster || { from: "#1a1a1e", to: "#0c0c10", kicker: t.kind, accent: "#8a8a96" };
  return `<div class="poster" style="background:linear-gradient(160deg,${p.from},${p.to})">
      <div class="p-kicker" style="color:${p.accent}">${p.kicker}</div>
      <div class="p-title">${t.title}</div>
    </div>`;
}

function card(t) {
  const r = ribbonFor(t);
  const inner = `
    <div class="art">${art(t)}<span class="ribbon ${r.cls}">${r.text}</span></div>
    <div class="body">
      <h3>${t.title}</h3>
      <p class="card-sub">${t.subtitle || ""}</p>
      <p class="card-blurb">${t.blurb}</p>
      ${t.tags && t.tags.length ? `<div class="tags">${t.tags.map((x) => `<span>${x}</span>`).join("")}</div>` : ""}
      ${t.action ? `<div class="go">${t.action} &rarr;</div>` : ""}
    </div>`;
  const cls = "card" + (t.status === "slot" ? " is-slot" : "");
  return t.href
    ? `<a class="${cls}" href="${t.href}" ${/^https?:/.test(t.href) ? 'target="_blank" rel="noopener"' : ""}>${inner}</a>`
    : `<div class="${cls}">${inner}</div>`;
}

function matches(t, filter) {
  if (filter === "all") return true;
  if (filter === "dev") return t.status === "prototype" || t.status === "slot";
  return t.kind === filter;
}

function render(filter) {
  const shown = TITLES.filter((t) => matches(t, filter));
  $("#grid").innerHTML = shown.map(card).join("");
  $("#count").textContent = `${shown.length} of ${TITLES.length} titles`;
  document.querySelectorAll(".filters button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.filter === filter));
  });
}

function hero() {
  const t = TITLES.find((x) => x.featured) || TITLES[0];
  $("#hero").innerHTML = `
    <div class="hero-grid">
      <div>
        <div class="kicker">${t.subtitle || "featured"}</div>
        <h1>${t.title}<span class="sub">${t.tagline || ""}</span></h1>
        <p class="blurb">${t.blurb}</p>
        <div class="chips">${(t.meta || []).map((m) => `<span class="chip">${m}</span>`).join("")}</div>
        <div class="cta">
          <a class="btn" href="${t.href}" target="_blank" rel="noopener">${t.action || "PLAY"}</a>
          <a class="btn ghost" href="#library">Browse the library</a>
        </div>
      </div>
      <div class="hero-art"><img src="${t.cover || ""}" alt="${t.title} cover"></div>
    </div>`;
}

$("#brand").innerHTML = `<b>${BRAND.name}</b><span>${BRAND.tagline}</span>`;
$("#repo-link").href = BRAND.repo;
$("#handle").textContent = `@${BRAND.handle}`;
hero();
// insertAdjacentHTML keeps the #count span that lives inside #filters.
$("#filters").insertAdjacentHTML("afterbegin", FILTERS.map((f) => `<button data-filter="${f.id}">${f.label}</button>`).join(""));
document.querySelectorAll(".filters button").forEach((b) => {
  b.addEventListener("click", () => render(b.dataset.filter));
});
render("all");
