// One Random Idea a Day
// Features:
// - deterministic daily idea based on YYYY-MM-DD seed
// - random button for extra ideas
// - add custom ideas (localStorage)
// - favorites (localStorage)
// - archive viewer for dates

/* ---------- Data ---------- */
// A curated seed list of creative prompts, micro-projects or thought experiments.
// You can expand this list or let users add their ideas via the UI.
const BASE_IDEAS = [
  "Draw a tiny scene inside a matchbox — then write a one-paragraph story about it.",
  "Create a 3-song playlist for the feeling of 'first snow'.",
  "Design a logo for a cafe that serves only midnight snacks.",
  "Interview a family member about their most embarrassing childhood memory.",
  "Make a 60-second video showing something ordinary from an unusual angle.",
  "Invent a product that helps people remember names at parties.",
  "Write a 6-line micro-poem about the color orange.",
  "Take a photograph of shadows only — build a mini gallery.",
  "Swap two items in your room and write why the change feels different.",
  "Cook a recipe but replace one ingredient with something unexpected (taste-test).",
  "Build a tiny cardboard city (shoebox scale) and name three streets.",
  "Create a 7-day micro-habit plan for being kinder to yourself.",
  "Design a fictional map for a town where everyone is nocturnal.",
  "Try the 10-minute declutter: pick one drawer and make it pristine.",
  "Write a letter to your future self to read in 3 years.",
  "Make a list of 20 ways to spend one rainy afternoon.",
  "Recreate the album cover of your favorite music using everyday objects.",
  "Sketch an animal hybrid and write its habitat rules.",
  "Compose a 15-second soundscape using only household items.",
  "Start a 'tiny wins' log — write one small win each day for a week.",
  "Plan a micro-trip within your city — list 5 unexpected stops.",
  "Design a board game with only 6 cards and one die.",
  "Bake something and rename it after your favorite book character.",
  "Invent an app that solves one mundane daily annoyance.",
  "Create three emojis that represent your current mood and explain them.",
  "Make a postcard for a place you want to visit and mail it to yourself.",
  "Rewrite a famous fairytale in modern times in 200 words.",
  "Turn a random sentence from a book into a writing prompt.",
  "Collect five different textures and arrange them into a tactile collage.",
  "Build a paper fortune wheel with 8 tiny creative tasks.",
  "Pick a color and write a memory where that color is the main character.",
  "Design a small ritual for starting your work/study session.",
  "Create a short guided breathing script for a friend.",
  "Write a 3-step ritual for when someone feels stuck.",
  "Find a vintage recipe and try updating it with modern flavors.",
  "Plan a themed movie night with snacks, decorations, and an intro line.",
  "Make a list of things that comfort you and turn one into a charm object.",
  "Draw your dream room — but only using straight lines.",
  "Record 5 seconds of sound every hour for a day and stitch them together.",
  "Design a bookmark that tells a one-line story as you read.",
  "Turn one household object into a musical instrument and record it.",
  "Create a tiny zine (4 pages) about your day.",
  "Write a short scene using only dialogue (no description).",
  "Plan an altruism micro-challenge: one small helpful thing per day for a week.",
  "Make a 'future recipe' — describe what people might eat in 50 years.",
  "Photograph something you usually ignore and turn it into a feature.",
  "Write three unlikely uses for a common kitchen item.",
  "Design postcards with instructions for a mini treasure hunt.",
  "Compose a 10-word story with a surprising twist.",
  "Make a list of ten questions you would ask young you.",
  "Invent a holiday and describe its rituals in 150 words.",
  "Design a personal coat of arms representing your values.",
  "Sketch a 1-panel comic about a lazy superhero.",
  "Write a short manifesto for something silly (e.g., 'pro-cereal-ism').",
  "Plan a 'no-screen' evening and list conversation starters to use.",
  "Design a minimal poster for your favorite emotion.",
  "Pick a random word and create a micro-business idea around it.",
  "Create a 30-second elevator pitch for a ridiculous invention.",
  "Write a 4-line acrostic using the letters of a friend’s name.",
  "Imagine a public sculpture — draft its plaque text.",
  "List 12 tiny acts of self-care you can do in five minutes.",
  "Invent a sport that can be played in a living room.",
  "Write a short apology from an inanimate object.",
  "Draw a mood map of your week using 6 colors.",
  "Design a concept for an app that helps people say 'thank you' more often.",
  "Create a 'memory jar' – write one memory per slip for 30 days.",
  "Take a mundane object and write its 'origin story' like a myth."
];

// storage keys
const STORAGE_KEY_CUSTOM = "ordei_custom_ideas_v1";
const STORAGE_KEY_FAVS = "ordei_favs_v1";

/* ---------- Utilities ---------- */

// deterministic seeded RNG (Mulberry32)
function seedFromDate(dateStr) {
  // dateStr like '2025-11-05' -> produce a numeric seed
  let s = 0;
  for (let i = 0; i < dateStr.length; i++) s = (s * 31 + dateStr.charCodeAt(i)) >>> 0;
  return s || 1;
}
function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

function humanDate(d) {
  return d.toLocaleDateString(undefined, {weekday:"short", year:"numeric", month:"short", day:"numeric"});
}

/* ---------- Idea selection ---------- */

function getAllIdeas() {
  const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM) || "[]");
  return BASE_IDEAS.concat(custom);
}

// deterministic idea for a date string 'YYYY-MM-DD'
function ideaForDate(dateStr) {
  const ideas = getAllIdeas();
  const seed = seedFromDate(dateStr);
  const rnd = mulberry32(seed);
  const idx = Math.floor(rnd() * ideas.length);
  return {
    id: `${dateStr}-${idx}`,
    date: dateStr,
    idea: ideas[idx]
  };
}

// random idea (non-deterministic)
function randomIdea() {
  const ideas = getAllIdeas();
  const idx = Math.floor(Math.random() * ideas.length);
  return {
    id: `rand-${Date.now()}-${idx}`,
    date: null,
    idea: ideas[idx]
  };
}

/* ---------- Favorites / storage ---------- */
function favorites() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY_FAVS) || "[]");
}
function saveFavorite(obj) {
  const f = favorites();
  // avoid duplicates by string
  if (!f.some(x => x.idea === obj.idea)) {
    f.unshift(obj);
    localStorage.setItem(STORAGE_KEY_FAVS, JSON.stringify(f.slice(0, 200)));
  }
}
function clearFavorites() {
  localStorage.removeItem(STORAGE_KEY_FAVS);
}

/* ---------- UI wiring ---------- */

const ideaDateEl = document.getElementById("idea-date");
const ideaTitleEl = document.getElementById("idea-title");
const ideaBodyEl = document.getElementById("idea-body");
const randomBtn = document.getElementById("random-btn");
const copyBtn = document.getElementById("copy-btn");
const shareBtn = document.getElementById("share-btn");
const archiveBtn = document.getElementById("archive-open");
const archiveEl = document.getElementById("archive");
const archiveClose = document.getElementById("archive-close");
const datePicker = document.getElementById("date-picker");
const pickedIdeaEl = document.getElementById("picked-idea");
const pastListEl = document.getElementById("past-list");
const addIdeaBtn = document.getElementById("add-idea-btn");
const newIdeaText = document.getElementById("new-idea-text");
const newIdeaTitle = document.getElementById("new-idea-title");
const favoritesList = document.getElementById("favorites-list");
const saveFavBtn = document.getElementById("save-fav-btn");
const clearFavsBtn = document.getElementById("clear-favs");

let currentDisplayed = null;

function showIdea(obj) {
  const d = obj.date ? new Date(obj.date + "T00:00:00") : null;
  ideaDateEl.textContent = obj.date ? humanDate(d) : "Random idea";
  ideaTitleEl.textContent = obj.idea.split(".")[0].slice(0,80) || "Idea";
  ideaBodyEl.textContent = obj.idea;
  currentDisplayed = obj;
  saveFavBtn.textContent = "♡ Save";
  saveFavBtn.disabled = false;
}

function initToday() {
  const today = new Date();
  const ds = formatDate(today);
  const obj = ideaForDate(ds);
  showIdea(obj);
  // set date picker to today
  datePicker.value = ds;
  populatePast7();
  renderFavorites();
}

randomBtn.addEventListener("click", () => {
  const obj = randomIdea();
  showIdea(obj);
});

copyBtn.addEventListener("click", async () => {
  if (!currentDisplayed) return;
  try {
    await navigator.clipboard.writeText(`${currentDisplayed.idea}\n— One Random Idea a Day`);
    copyBtn.textContent = "Copied ✓";
    setTimeout(()=>copyBtn.textContent = "Copy", 1400);
  } catch (e) {
    copyBtn.textContent = "Copy (failed)";
    setTimeout(()=>copyBtn.textContent = "Copy", 1400);
  }
});

shareBtn.addEventListener("click", async () => {
  if (!currentDisplayed) return;
  const txt = `${currentDisplayed.idea}\n— One Random Idea a Day`;
  if (navigator.share) {
    try {
      await navigator.share({text: txt, title: "One Random Idea a Day"});
    } catch (e) {
      // user cancelled
    }
  } else {
    // fallback: open Twitter share
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(txt)}`;
    window.open(url, "_blank");
  }
});

archiveBtn.addEventListener("click", () => {
  archiveEl.classList.remove("hidden");
  archiveEl.setAttribute("aria-hidden","false");
});

archiveClose.addEventListener("click", () => {
  archiveEl.classList.add("hidden");
  archiveEl.setAttribute("aria-hidden","true");
});

datePicker.addEventListener("change", () => {
  const v = datePicker.value;
  if (!v) return;
  const obj = ideaForDate(v);
  pickedIdeaEl.innerHTML = `<strong>${humanDate(new Date(v))}</strong><p style="margin-top:8px">${obj.idea}</p>`;
});

function populatePast7() {
  pastListEl.innerHTML = "";
  for (let i=0;i<7;i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = formatDate(d);
    const obj = ideaForDate(ds);
    const li = document.createElement("li");
    li.innerHTML = `<div><small>${humanDate(d)}</small><div style="margin-top:6px">${obj.idea}</div></div>
      <div><button class="show-day" data-date="${ds}">Show</button></div>`;
    pastListEl.appendChild(li);
  }
  document.querySelectorAll(".show-day").forEach(btn=>{
    btn.addEventListener("click", (ev)=>{
      const dt = ev.currentTarget.dataset.date;
      const obj = ideaForDate(dt);
      showIdea(obj);
      archiveEl.classList.add("hidden");
      archiveEl.setAttribute("aria-hidden","true");
    });
  });
}

/* ---------- Add idea flow ---------- */
addIdeaBtn.addEventListener("click", ()=>{
  const text = newIdeaText.value && newIdeaText.value.trim();
  const title = newIdeaTitle.value && newIdeaTitle.value.trim();
  if (!text) {
    addIdeaBtn.textContent = "Write something first";
    setTimeout(()=>addIdeaBtn.textContent = "Add",1200);
    return;
  }
  const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM) || "[]");
  const full = title ? `${title.trim()}: ${text}` : text;
  custom.unshift(full);
  localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(custom.slice(0,1000)));
  newIdeaText.value = "";
  newIdeaTitle.value = "";
  addIdeaBtn.textContent = "Saved ✓";
  setTimeout(()=>addIdeaBtn.textContent = "Add", 1200);
  // refresh current displayed idea if it was deterministic (so new ideas can affect mapping)
  initToday();
});

/* ---------- Favorites ---------- */
saveFavBtn.addEventListener("click", ()=>{
  if (!currentDisplayed) return;
  saveFavorite(currentDisplayed);
  saveFavBtn.textContent = "Saved ✓";
  setTimeout(()=>saveFavBtn.textContent = "♡ Save", 1200);
  renderFavorites();
});

function renderFavorites() {
  const f = favorites();
  favoritesList.innerHTML = "";
  if (!f || f.length === 0) {
    favoritesList.innerHTML = "<li class='muted'>No favorites yet — save ideas you like.</li>";
    return;
  }
  f.forEach((it, idx) => {
    const li = document.createElement("li");
    li.innerHTML = `<div style="max-width:72%">${it.idea}<small style="display:block;margin-top:6px">${it.date || "random"}</small></div>
      <div style="text-align:right">
        <button class="fav-copy" data-idx="${idx}">Copy</button>
        <button class="fav-remove" data-idx="${idx}">Remove</button>
      </div>`;
    favoritesList.appendChild(li);
  });
  favoritesList.querySelectorAll(".fav-copy").forEach(btn=>{
    btn.addEventListener("click", async (e)=>{
      const idx = e.currentTarget.dataset.idx;
      const f = favorites();
      try {
        await navigator.clipboard.writeText(f[idx].idea);
        e.currentTarget.textContent = "Copied";
        setTimeout(()=>e.currentTarget.textContent = "Copy",900);
      } catch {
        e.currentTarget.textContent = "Fail";
        setTimeout(()=>e.currentTarget.textContent = "Copy",900);
      }
    });
  });
  favoritesList.querySelectorAll(".fav-remove").forEach(btn=>{
    btn.addEventListener("click",(e)=>{
      const idx = e.currentTarget.dataset.idx;
      const f = favorites();
      f.splice(idx,1);
      localStorage.setItem(STORAGE_KEY_FAVS, JSON.stringify(f));
      renderFavorites();
    });
  });
}

clearFavsBtn.addEventListener("click", ()=>{
  if (confirm("Clear all favorites?")) {
    clearFavorites();
    renderFavorites();
  }
});

/* ---------- Init ---------- */
initToday();