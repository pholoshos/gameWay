const KEY = "gameway.small-myth.v1";
const audio = document.getElementById("audio");
const list = document.getElementById("tracks");
const nowKicker = document.getElementById("now-kicker");
const nowTitle = document.getElementById("now-title");
const resumeBtn = document.getElementById("resume");
const metaLine = document.querySelector("main .kicker");

let chapters = [];
let current = 0;
let lastSave = 0;
let store = { last: 0, positions: {} };

try {
  store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}"));
} catch (e) {
  /* fresh shelf */
}

const fmt = (s) => {
  if (!isFinite(s) || s <= 0) return "";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${m}:${String(sec).padStart(2, "0")}`;
};

const save = () => localStorage.setItem(KEY, JSON.stringify(store));

function select(i, autoplay) {
  current = Math.max(0, Math.min(chapters.length - 1, i));
  const c = chapters[current];
  audio.src = "audio/" + c.file;
  nowKicker.textContent = `Chapter ${c.num} of ${chapters.length}`;
  nowTitle.textContent = c.title;
  for (const b of list.querySelectorAll("button")) {
    b.setAttribute("aria-current", String(Number(b.dataset.i) === current));
  }
  store.last = current;
  save();
  const pos = store.positions[c.num] || 0;
  resumeBtn.hidden = !(pos > 4);
  if (autoplay) audio.play().catch(() => {});
}

audio.addEventListener("timeupdate", () => {
  const c = chapters[current];
  if (!c || !audio.duration) return;
  store.positions[c.num] = audio.currentTime;
  if (audio.currentTime - lastSave > 4) {
    lastSave = audio.currentTime;
    save();
  }
});

audio.addEventListener("ended", () => {
  if (current < chapters.length - 1) select(current + 1, true);
});

document.getElementById("prev").addEventListener("click", () => select(current - 1, true));
document.getElementById("next").addEventListener("click", () => select(current + 1, true));
resumeBtn.addEventListener("click", () => {
  const pos = store.positions[chapters[current].num] || 0;
  if (pos > 4) audio.currentTime = pos;
  audio.play().catch(() => {});
});
list.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-i]");
  if (b) select(Number(b.dataset.i), true);
});

(async function init() {
  const res = await fetch("manifest.json");
  const data = await res.json();
  chapters = data.chapters;
  list.innerHTML = chapters
    .map(
      (c, i) =>
        `<li><button data-i="${i}"><span class="n">${c.num}</span><span class="t">${c.title}</span><span class="d">${fmt(c.duration)}</span></button></li>`,
    )
    .join("");
  const total = chapters.reduce((sum, c) => sum + (c.duration || 0), 0);
  if (total > 0) metaLine.textContent = `Audiobook · ${chapters.length} chapters · ${fmt(total)} total`;
  select(store.last || 0, false);
})();
