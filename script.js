/* FocusFlow */
(function () {
  var missing = ("addSub alarmBox alarmTime alarmTitle calGrid calNext calPrev calTitle carryBtn clearFilters closeCongrats congrats congratsStreak dateTime goalCircle goalMode goalTarget plantSvg accentSelect autoBreak ambientToggle emptyMsg exportBtn fAlarm fCancel fDate fExtra fMsg fNotes fSave fSubs fTime fTitle fab filterBadge filterCount filterInfo filterPanel filterToggle greeting importBtn importFile paneCalendar paneSummary paneTasks progressBar progressText quote searchInput sheet sheetForm sheetTitle snoozeBtn statBest statRate statStreak stopBtn streakText tabCalendar tabSummary tabTasks taskList timerBox timerClock timerClose timerTask timerToggle toast views weekChart weekText")
    .split(" ").filter(function (id) { return !document.getElementById(id); });
  if (!missing.length) return;
  var box = document.createElement("div");
  box.setAttribute("role", "alert");
  box.style.cssText = "margin:16px;padding:16px;border-radius:14px;background:#fff3cd;color:#3a2e00;font:16px/1.5 system-ui,sans-serif;border:1px solid #f2a516;";
  box.textContent = "FocusFlow can’t start because index.html is out of date (missing: " + missing.join(", ") + "). Replace index.html with the latest version, then press Ctrl+F5.";
  document.body.insertBefore(box, document.body.firstChild);
  throw new Error("FocusFlow: index.html is missing: " + missing.join(", "));
})();

/* ---------- Basics ---------- */
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const pick = list => list[Math.floor(Math.random() * list.length)];
const vibrate = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
const setText = (id, v) => { const n = $(id); if (n) n.textContent = v; };
const pad = n => (n < 10 ? "0" : "") + n;
const dateToString = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const todayString = () => dateToString(new Date());
const parseDate = s => { const p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); };
const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return dateToString(d); };
const taskWord = n => n === 1 ? "task" : "tasks";
const fmtClock = s => pad(Math.floor(s / 60)) + ":" + pad(s % 60);
const mins = t => { const p = t.split(":"); return +p[0] * 60 + +p[1]; };
let lastId = 0;
function newId() { let id = Date.now(); if (id <= lastId) id = lastId + 1; return (lastId = id); }
function formatTime(t) {
  if (!t) return "Anytime";
  const p = t.split(":"), h = +p[0] % 12;
  return (h === 0 ? 12 : h) + ":" + p[1] + (+p[0] >= 12 ? " PM" : " AM");
}
function formatDate(s) {
  return s === todayString() ? "Today" : parseDate(s).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}
const weekdayLabel = s => parseDate(s).toLocaleDateString(undefined, { weekday: "short" });

const quotes = ["The secret of getting ahead is getting started.", "Small steps every day lead to big results.", "Do something today that your future self will thank you for.", "Discipline is choosing what you want most over what you want now.", "Done is better than perfect.", "Focus on progress, not perfection.", "Today’s effort is tomorrow’s strength.", "Make each day your masterpiece.", "Well begun is half done.", "Action is the foundation of all success.", "One task at a time, one win at a time.", "You don’t have to be great to start, but you have to start to be great."];
let lastQuote = "";

/* ---------- Icons ---------- */
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  "cloud-sun": '<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
  contrast: '<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  briefcase: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  alarm: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M6.38 18.7 4 21"/><path d="M17.64 18.67 20 21"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  sliders: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>'
};
const iconHtml = n => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[n] || "") + "</svg>";
const iconEl = n => { const s = el("span", undefined, "ic"); s.innerHTML = iconHtml(n); return s; };
const hydrateIcons = () => document.querySelectorAll("[data-icon]").forEach(s => { s.innerHTML = iconHtml(s.getAttribute("data-icon")); });
function setIconText(node, name, text) { node.textContent = ""; if (name) node.append(iconEl(name)); node.append(text); }

/* ---------- Priorities, categories, repeats ---------- */
const PRIORITIES = { high: { label: "High", rank: 0 }, medium: { label: "Medium", rank: 1 }, low: { label: "Low", rank: 2 } };
const CATEGORIES = { work: { label: "Work", icon: "briefcase" }, study: { label: "Study", icon: "book" }, health: { label: "Health", icon: "heart" }, personal: { label: "Personal", icon: "home" }, other: { label: "Other", icon: "tag" } };
const REPEATS = { daily: { label: "Daily", step: 1 }, weekly: { label: "Weekly", step: 7 } };
const getPriority = t => PRIORITIES[t.priority] ? t.priority : "medium";
const getCategory = t => CATEGORIES[t.category] ? t.category : "other";

/* ---------- Saving ---------- */
const loadList = k => { try { const l = JSON.parse(read(k) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
const saveList = (k, l) => write(k, JSON.stringify(l));
let tasks = loadList("focusflow.tasks"), series = loadList("focusflow.series"), days = loadList("focusflow.days"), missed = loadList("focusflow.missed");
const saveTasks = () => saveList("focusflow.tasks", tasks);
const saveSeries = () => saveList("focusflow.series", series);
const saveDays = () => saveList("focusflow.days", days);
const saveMissed = () => saveList("focusflow.missed", missed);
const findTask = id => tasks.find(t => t.id === id);
const getSeries = id => id ? series.find(s => s.id === id) : undefined;
const copySubs = subs => (subs || []).map(x => ({ t: x.t, d: false }));
const SERIES_FIELDS = ["title", "time", "alarm", "extra", "priority", "category", "notes"];

function makeSeries(task, repeat) {
  const s = { id: newId(), repeat: repeat, subs: copySubs(task.subs), lastDate: task.date };
  SERIES_FIELDS.forEach(k => { s[k] = task[k]; });
  series.push(s);
  return s;
}

function ensureRecurring() {
  const today = todayString();
  let changed = false;
  series.forEach(s => {
    const step = REPEATS[s.repeat] ? REPEATS[s.repeat].step : 1;
    let next = addDays(s.lastDate, step);
    if (next > today) return;
    while (addDays(next, step) <= today) next = addDays(next, step);
    if (!tasks.some(t => t.seriesId === s.id && t.date === next)) {
      tasks.push({ id: newId(), title: s.title, date: next, time: s.time, done: false, alarm: s.alarm, rung: false, extra: s.extra, priority: s.priority, category: s.category, notes: s.notes || "", subs: copySubs(s.subs), seriesId: s.id });
    }
    s.lastDate = next;
    changed = true;
  });
  if (changed) { saveTasks(); saveSeries(); }
  return changed;
}

/* ---------- Toast ---------- */
let toastTimer = null;
function toast(message, action) {
  const t = $("toast");
  t.textContent = message;
  if (action) {
    const b = el("button", action.label, "toast-action");
    b.type = "button";
    b.addEventListener("click", () => { action.run(); t.hidden = true; });
    t.append(b);
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, action ? 7000 : 2800);
}

/* ---------- Theme and accent ---------- */
const ACCENTS = ["teal", "purple", "orange", "pink", "gold"];
const DAY_START = 6, NIGHT_START = 18;
let themeMode = ["light", "dark", "auto"].includes(read("focusflow.theme")) ? read("focusflow.theme") : "auto";
let accentMode = ACCENTS.includes(read("focusflow.accent")) ? read("focusflow.accent") : "teal";

function applyAccent() {
  document.documentElement.setAttribute("data-accent", accentMode);
  const picker = $("accentSelect");
  if (picker) picker.value = accentMode;
}
function setAccent(value) {
  if (!ACCENTS.includes(value) && value !== "gold") return;
  accentMode = value;
  write("focusflow.accent", value);
  applyAccent();
}
function resolveTheme() {
  if (themeMode !== "auto") return themeMode;
  const h = new Date().getHours();
  return h >= DAY_START && h < NIGHT_START ? "light" : "dark";
}
function themeDescription(mode) {
  if (mode === "auto") return "Auto: light from " + formatTime(pad(DAY_START) + ":00") + " to " + formatTime(pad(NIGHT_START) + ":00") + ", dark at night";
  return mode === "light" ? "Light: always use the light theme" : "Dark: always use the dark theme";
}
function applyTheme() {
  const theme = resolveTheme();
  document.documentElement.setAttribute("data-theme", theme);
  applyAccent();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0f1626" : "#f2f5fa");
  document.querySelectorAll(".theme-switch button").forEach(b => {
    const mode = b.getAttribute("data-mode"), text = themeDescription(mode);
    b.setAttribute("aria-pressed", mode === themeMode ? "true" : "false");
    b.setAttribute("data-tip", text);
    b.setAttribute("aria-label", text);
  });
}
$("accentSelect").addEventListener("change", function () { setAccent(this.value); });
document.querySelector(".theme-switch").addEventListener("click", e => {
  const b = e.target.closest("button[data-mode]");
  if (!b) return;
  const mode = b.getAttribute("data-mode");
  themeMode = mode;
  write("focusflow.theme", mode);
  applyTheme();
  if (!(window.matchMedia && window.matchMedia("(hover: hover)").matches)) toast(themeDescription(mode));
});

/* ---------- Sound ---------- */
let audioCtx = null;
function getAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch (e) { return null; }
}
function soundOut(c, level) {
  const master = c.createGain(), room = c.createConvolver(), wet = c.createGain();
  const len = Math.floor(c.sampleRate * 1.1), buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
  }
  master.gain.value = level;
  room.buffer = buf;
  wet.gain.value = 0.22;
  master.connect(c.destination);
  master.connect(room);
  room.connect(wet);
  wet.connect(c.destination);
  return master;
}
function tone(c, out, freq, start, dur, type, peak) {
  const osc = c.createOscillator(), gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(out);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}
function playCelebration(size) {
  const c = getAudio();
  if (!c) return;
  const big = size !== "small", out = soundOut(c, 1.45), now = c.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093].slice(0, big ? 7 : 4).forEach((f, i) => tone(c, out, f, now + i * 0.07, 0.22, "triangle", 0.22));
  if (big) [1046.5, 1318.5, 1568].forEach(f => tone(c, out, f, now + 0.52, 0.9, "triangle", 0.12));
}
function beep() {
  const c = getAudio();
  if (!c) return;
  [0, 0.25].forEach(offset => {
    const osc = c.createOscillator(), gain = c.createGain(), t = c.currentTime + offset;
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  });
}

/* ---------- Celebration ---------- */
function confetti() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#f2a516", "#0e8f80", "#e8505b", "#4c6ef5", "#9b5de5"];
  for (let i = 0; i < 50; i++) {
    const p = el("div", undefined, "confetti");
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    p.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 5500);
  }
}
function celebrate() {
  const note = $("congratsStreak"), s = streakInfo();
  if (!s.todayDone) note.textContent = "";
  else setIconText(note, "flame", s.current > 1 ? s.current + "-day streak! Keep it going tomorrow." : "Day 1 of a new streak. Come back tomorrow to keep it going!");
  $("congrats").hidden = false;
  playCelebration("big");
  confetti();
  vibrate([100, 60, 100]);
}
function checkAllDone(date) {
  const list = tasks.filter(t => t.date === date);
  if (list.length && list.every(t => t.done)) { celebrate(); return true; }
  return false;
}

/* ---------- Chips ---------- */
function setChip(group, value) {
  const bs = group.querySelectorAll("button[data-value]");
  let found = false;
  bs.forEach(b => {
    const on = b.getAttribute("data-value") === value;
    b.setAttribute("aria-checked", on ? "true" : "false");
    if (on) found = true;
  });
  if (!found && bs.length) bs[0].setAttribute("aria-checked", "true");
}
function centerChip(group) {
  const on = group.classList.contains("scroll") && group.querySelector('button[aria-checked="true"]');
  if (on) group.scrollLeft = on.offsetLeft - (group.clientWidth - on.offsetWidth) / 2;
}
function getChip(group) {
  const on = group.querySelector('button[aria-checked="true"]');
  return on ? on.getAttribute("data-value") : "";
}
const sheetGroup = field => document.querySelector('#sheet .chips[data-field="' + field + '"]');

/* ---------- Search and filters ---------- */
const freshFilters = () => ({ status: "all", when: "all", category: "all", priority: "all", date: "all" });
let filterState = freshFilters(), searchText = "";

function matchesFilters(t) {
  const f = filterState, today = todayString();
  if (f.category !== "all" && getCategory(t) !== f.category) return false;
  if (f.priority !== "all" && getPriority(t) !== f.priority) return false;
  if (f.status === "pending" && t.done) return false;
  if (f.status === "done" && !t.done) return false;
  if (f.date !== "all" && t.date !== f.date) return false;
  if (f.when === "today" && t.date !== today) return false;
  if (f.when === "upcoming" && t.date <= today) return false;
  if (f.when === "past" && t.date >= today) return false;
  if (searchText) {
    const hay = (t.title + " " + (t.notes || "") + " " + CATEGORIES[getCategory(t)].label + " " + PRIORITIES[getPriority(t)].label).toLowerCase();
    if (!hay.includes(searchText)) return false;
  }
  return true;
}
const chipFilterCount = () => Object.keys(filterState).filter(k => filterState[k] !== "all").length;
function updateFilterUI(shown) {
  const count = chipFilterCount();
  $("filterBadge").hidden = count === 0;
  $("filterBadge").textContent = count;
  $("filterInfo").hidden = !(count > 0 || searchText !== "");
  $("filterCount").textContent = "Showing " + shown + " of " + tasks.length + " " + taskWord(tasks.length) + (filterState.date !== "all" ? " on " + formatDate(filterState.date) : "");
}
function resetFilters() {
  filterState = freshFilters();
  searchText = "";
  $("searchInput").value = "";
  document.querySelectorAll("#filterPanel .chips").forEach(g => setChip(g, "all"));
}

/* ---------- Move unfinished tasks to tomorrow ---------- */
let lastMove = null;
const unfinishedTasks = () => tasks.filter(t => !t.done && t.date <= todayString());
function updateCarry() {
  const n = unfinishedTasks().length;
  $("carryBtn").hidden = n === 0;
  $("carryBtn").textContent = "Move " + n + " unfinished " + taskWord(n) + " to tomorrow →";
}
function moveToTomorrow() {
  const list = unfinishedTasks();
  if (!list.length) return;
  const tomorrow = addDays(todayString(), 1);
  lastMove = { items: [], missedAdded: [] };
  list.forEach(t => {
    lastMove.items.push({ id: t.id, date: t.date, rung: t.rung });
    if (!missed.includes(t.date)) { missed.push(t.date); lastMove.missedAdded.push(t.date); }
    t.date = tomorrow;
    t.rung = false;
  });
  saveMissed();
  saveTasks();
  renderTasks();
  toast(list.length + " " + taskWord(list.length) + " moved to tomorrow", { label: "Undo", run: undoMove });
}
function undoMove() {
  if (!lastMove) return;
  lastMove.items.forEach(m => { const t = findTask(m.id); if (t) { t.date = m.date; t.rung = m.rung; } });
  lastMove.missedAdded.forEach(d => { const i = missed.indexOf(d); if (i !== -1) missed.splice(i, 1); });
  lastMove = null;
  saveMissed();
  saveTasks();
  renderTasks();
  toast("Moved back to their original days");
}

/* ---------- Streak ---------- */
function syncDays() {
  const today = todayString(), byDate = {};
  let changed = false;
  tasks.forEach(t => {
    const d = byDate[t.date] || (byDate[t.date] = { total: 0, done: 0 });
    d.total++;
    if (t.done) d.done++;
  });
  for (let i = days.length - 1; i >= 0; i--) if (!byDate[days[i]]) { days.splice(i, 1); changed = true; }
  Object.keys(byDate).forEach(date => {
    if (date > today) return;
    const perfect = byDate[date].done === byDate[date].total && !missed.includes(date), idx = days.indexOf(date);
    if (perfect && idx === -1) { days.push(date); changed = true; }
    else if (!perfect && idx !== -1) { days.splice(idx, 1); changed = true; }
  });
  if (changed) saveDays();
}
function streakInfo() {
  const set = new Set(days), today = todayString();
  let cursor = set.has(today) ? today : addDays(today, -1), current = 0, best = 0, run = 0, prev = null;
  while (set.has(cursor)) { current++; cursor = addDays(cursor, -1); }
  days.slice().sort().forEach(d => { run = prev && addDays(prev, 1) === d ? run + 1 : 1; if (run > best) best = run; prev = d; });
  return { current: current, best: best, todayDone: set.has(today) };
}
function updateStreak() {
  syncDays();
  const s = streakInfo();
  let text;
  if (s.current > 0) {
    text = s.current + "-day streak" + (s.todayDone ? "" : ". Finish today to keep it going") + (s.best > s.current ? "  •  Best: " + s.best : "");
  } else text = s.best > 0 ? "Start a new streak today  •  Best: " + s.best : "Finish all of today’s tasks to start a streak";
  setIconText($("streakText"), s.current > 0 ? "flame" : null, text);
  $("statStreak").textContent = s.current;
  $("statBest").textContent = s.best;
}

/* ---------- Weekly summary ---------- */
function weekData() {
  const today = todayString(), out = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i), day = tasks.filter(t => t.date === date);
    out.push({ date: date, total: day.length, done: day.filter(t => t.done).length, perfect: days.includes(date), isToday: i === 0 });
  }
  return out;
}
function updateWeek() {
  const data = weekData(), chart = $("weekChart");
  let maxTotal = 1, total = 0, done = 0, perfect = 0;
  data.forEach(d => { maxTotal = Math.max(maxTotal, d.total); total += d.total; done += d.done; if (d.perfect) perfect++; });
  const percent = total ? Math.round(done / total * 100) : 0;
  $("statRate").textContent = percent + "%";
  $("weekText").textContent = total === 0 ? "No tasks in the last 7 days yet." : done + " of " + total + " " + taskWord(total) + " done (" + percent + "%)  •  Perfect days: " + perfect + " of 7";
  chart.innerHTML = "";
  data.forEach(d => {
    const col = el("div", undefined, "week-col" + (d.isToday ? " today" : "") + (d.perfect ? " perfect" : ""));
    col.setAttribute("role", "listitem");
    col.setAttribute("aria-label", weekdayLabel(d.date) + (d.isToday ? " (today)" : "") + ": " + d.done + " of " + d.total + " tasks done");
    const bar = el("div", undefined, "week-bar"), fill = el("div", undefined, "week-fill"), wrap = el("div", undefined, "week-bar-wrap");
    bar.style.height = d.total / maxTotal * 100 + "%";
    fill.style.height = d.total ? d.done / d.total * 100 + "%" : "0%";
    bar.append(fill);
    wrap.append(bar);
    col.append(el("span", d.total ? d.done + "/" + d.total : "–", "week-num"), wrap, el("span", weekdayLabel(d.date), "week-label"));
    chart.append(col);
  });
}

/* ---------- XP, levels and badges ---------- */
const LEVEL_KEY = "focusflow.level", BADGES_KEY = "focusflow.badges", XP_BY_PRIORITY = { high: 15, medium: 10, low: 5 };
const JOURNEY = [
  { name: "Beginner", unlock: "Your first companions" },
  { name: "Explorer", unlock: "Owl companion", pet: ["owl", "🦉", "Owl"] },
  { name: "Achiever", unlock: "Gold accent colour", gold: true },
  { name: "Expert", unlock: "Unicorn companion", pet: ["unicorn", "🦄", "Unicorn"] },
  { name: "Master", unlock: "Dragon companion", pet: ["dragon", "🐲", "Dragon"] }
];
const LEVEL_TITLES = JOURNEY.map(j => j.name);
let badgesSeen = loadList(BADGES_KEY), rewardsReady = false;
const BADGES = [
  ["first", "First step", "Finish 1 task", "check", s => s.done >= 1],
  ["ten", "Getting going", "Finish 10 tasks", "circle-check", s => s.done >= 10],
  ["fifty", "Unstoppable", "Finish 50 tasks", "trophy", s => s.done >= 50],
  ["perfect", "Perfect day", "Finish every task in a day", "star", s => s.perfect >= 1],
  ["bigday", "Power day", "Finish 5 tasks in one day", "briefcase", s => s.bigDay >= 5],
  ["streak3", "On a roll", "3-day streak", "flame", s => s.best >= 3],
  ["streak7", "Week warrior", "7-day streak", "flame", s => s.best >= 7],
  ["focus", "First focus", "Complete your first focus session", "clock", s => s.focusSessions >= 1],
  ["early", "Early bird", "Complete a task before 8 AM", "sun", s => s.earlyBird],
  ["tenaday", "Power planner", "Finish 10 tasks in one day", "trophy", s => s.bigDay >= 10],
  ["focus100", "Focus master", "100 focus minutes", "clock", s => s.focus >= 100],
  ["extra", "Overachiever", "Finish 5 extra tasks", "star", s => s.extra >= 5]
].map(b => ({ id: b[0], name: b[1], desc: b[2], icon: b[3], test: b[4] }));

const xpFor = level => 50 * level * (level - 1);
function levelAt(xp) { let l = 1; while (xp >= xpFor(l + 1)) l++; return l; }
const savedLevel = () => Number(read(LEVEL_KEY)) || 0;

function rewardStats() {
  let done = 0, extra = 0, focus = 0, xp = 0, bigDay = 0, focusSessions = 0, earlyBird = false;
  const perDay = {};
  tasks.forEach(t => {
    if (t.focus) { focus += t.focus; xp += t.focus; focusSessions++; }
    if (t.done && t.completedAt && new Date(t.completedAt).getHours() < 8) earlyBird = true;
    if (!t.done) return;
    done++;
    if (t.extra) extra++;
    xp += XP_BY_PRIORITY[getPriority(t)] + (t.extra ? 5 : 0);
    perDay[t.date] = (perDay[t.date] || 0) + 1;
    bigDay = Math.max(bigDay, perDay[t.date]);
  });
  xp += days.length * 20;
  return { done: done, extra: extra, focus: focus, focusSessions: focusSessions, earlyBird: earlyBird, xp: xp, bigDay: bigDay, best: streakInfo().best, perfect: days.length };
}

function updateRewards(silent) {
  if (!$("levelNum")) return;
  const s = rewardStats(), lvl = levelAt(s.xp), base = xpFor(lvl), next = xpFor(lvl + 1);
  $("levelNum").textContent = lvl;
  $("levelTitle").textContent = "Level " + lvl + " · " + LEVEL_TITLES[Math.min(lvl - 1, LEVEL_TITLES.length - 1)];
  $("levelXp").textContent = s.xp + " XP";
  $("levelBar").style.width = Math.round((s.xp - base) / (next - base) * 100) + "%";
  $("levelNext").textContent = (next - s.xp) + " XP to level " + (lvl + 1) + ". Earn XP from finished tasks, focus minutes and perfect days.";

  const fresh = BADGES.filter(b => !badgesSeen.includes(b.id) && b.test(s));
  fresh.forEach(b => badgesSeen.push(b.id));
  if (fresh.length) saveList(BADGES_KEY, badgesSeen);

  const before = savedLevel(), leveledUp = !silent && before > 0 && lvl > before;
  if (lvl > before) write(LEVEL_KEY, String(lvl));

  const grid = $("badgeGrid");
  grid.innerHTML = "";
  let got = 0;
  BADGES.forEach(b => {
    const on = badgesSeen.includes(b.id), tile = el("div", undefined, "bdg" + (on ? " on" : "")), text = el("div");
    if (on) got++;
    text.append(el("b", b.name), el("small", b.desc));
    tile.append(iconEl(b.icon), text);
    grid.append(tile);
  });
  $("badgeCount").textContent = got + " of " + BADGES.length + " unlocked";

  if (silent) return;
  const parts = [];
  if (leveledUp) parts.push("Level up! You reached level " + lvl);
  if (fresh.length === 1) parts.push("Badge unlocked: " + fresh[0].name);
  else if (fresh.length > 1) parts.push(fresh.length + " new badges unlocked");
  if (parts.length) setTimeout(() => { playCelebration("small"); toast(parts.join("  •  ")); }, 900);
}

/* ---------- Companion, quests, garden, boxes and heatmap ---------- */
const GAME_KEY = "focusflow.gamification", PET_KEY = "focusflow.bonusPet";
const PETS = { cat: "🐱", fox: "🦊", panda: "🐼", bunny: "🐰" };
const BONUS_PETS = { dog: ["🐶", "Dog"], koala: ["🐨", "Koala"], tiger: ["🐯", "Tiger"], lion: ["🦁", "Lion"], penguin: ["🐧", "Penguin"], frog: ["🐸", "Frog"], monkey: ["🐵", "Monkey"], hamster: ["🐹", "Hamster"] };
Object.keys(BONUS_PETS).forEach(k => { PETS[k] = BONUS_PETS[k][0]; });
const COSMETIC_REWARDS = ["Golden leaf", "Star sparkle", "Rainbow pebble", "Moon lamp", "Tiny crown", "Blue flower", "Sunshine badge", "Cloud cushion"];

function cleanGame(s) {
  s = s && typeof s === "object" ? s : {};
  return { pet: PETS[s.pet] ? s.pet : "cat", boxes: Math.max(0, Number(s.boxes) || 0), claimed: Array.isArray(s.claimed) ? s.claimed : [], inventory: Array.isArray(s.inventory) ? s.inventory : [] };
}
let gameState;
try { gameState = cleanGame(JSON.parse(read(GAME_KEY) || "{}")); } catch (e) { gameState = cleanGame(); }
const saveGameState = () => write(GAME_KEY, JSON.stringify(gameState));
const doneOn = (a, b) => tasks.filter(t => t.done && t.date >= a && t.date <= b).length;
const focusOn = (a, b) => tasks.reduce((sum, t) => sum + (t.date >= a && t.date <= b ? Number(t.focus) || 0 : 0), 0);
function mondayOf(s) { const d = parseDate(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dateToString(d); }

function renderGamification() {
  if (!$("questList")) return;
  const today = todayString(), weekStart = mondayOf(today);
  const quests = [
    { id: "daily-tasks-" + today, title: "Complete 3 tasks today", current: doneOn(today, today), target: 3 },
    { id: "daily-focus-" + today, title: "Focus for 25 minutes today", current: focusOn(today, today), target: 25 },
    { id: "weekly-tasks-" + weekStart, title: "Complete 15 tasks this week", current: doneOn(weekStart, today), target: 15 }
  ];
  let claimed = false;
  quests.forEach(q => {
    if (q.current >= q.target && !gameState.claimed.includes(q.id)) { gameState.claimed.push(q.id); gameState.boxes++; claimed = true; }
  });
  if (claimed) saveGameState();

  $("petSelect").value = gameState.pet;
  $("petFace").textContent = PETS[gameState.pet];
  const lifetimeDone = tasks.filter(t => t.done).length, lifetimeFocus = tasks.reduce((s, t) => s + (Number(t.focus) || 0), 0);
  const affection = Math.min(100, lifetimeDone * 3 + Math.floor(lifetimeFocus / 10));
  $("petAffection").textContent = affection + "/100";
  $("petMessage").textContent = affection >= 70 ? "Your companion is glowing with happiness. You make a great team!" : affection >= 30 ? "Your companion loves your steady effort. Keep going!" : "Complete tasks and focus sessions to make your companion happier.";

  const qList = $("questList");
  qList.innerHTML = "";
  quests.forEach(q => {
    const complete = q.current >= q.target, item = el("div", undefined, "quest-item"), track = el("div", undefined, "quest-track"), fill = el("div", undefined, "quest-fill");
    fill.style.width = Math.min(100, q.current / q.target * 100) + "%";
    track.append(fill);
    item.append(el("span", q.title, "quest-name"), el("span", complete ? "✓ Complete" : Math.min(q.current, q.target) + " / " + q.target, complete ? "quest-done" : "quest-count"), track);
    qList.append(item);
  });

  const growth = Math.min(12, Math.floor(lifetimeDone / 2) + Math.floor(lifetimeFocus / 30)), garden = $("gardenPlants"), stages = ["🌱", "🌿", "🌷", "🌻", "🌳"];
  garden.innerHTML = "";
  for (let i = 0; i < 12; i++) {
    const plant = el("span", i < growth ? stages[Math.min(4, Math.floor(i / 3))] : "🌱", "garden-plant" + (i >= growth ? " empty" : ""));
    plant.setAttribute("aria-hidden", "true");
    garden.append(plant);
  }
  $("gardenCaption").textContent = growth === 0 ? "Complete tasks or focus to plant your first seed." : growth + " of 12 garden spots have grown. Every small effort adds life.";
  $("boxCount").textContent = gameState.boxes;
  $("openReward").disabled = gameState.boxes < 1;
  $("rewardMessage").textContent = gameState.boxes ? "A little surprise is ready when you are." : "Complete a daily or weekly quest to earn a surprise.";
  $("rewardInventory").textContent = gameState.inventory.length ? "Collected: " + gameState.inventory.slice(-5).join(" · ") : "Your collection is waiting.";

  const host = $("productivityHeatmap"), counts = {};
  tasks.forEach(t => { if (t.done) counts[t.date] = (counts[t.date] || 0) + 1; });
  host.innerHTML = "";
  for (let i = 83; i >= 0; i--) {
    const date = addDays(today, -i), n = counts[date] || 0;
    const cell = el("span", undefined, "heat-cell heat-" + (n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4));
    cell.title = date + ": " + n + " completed " + taskWord(n);
    cell.setAttribute("role", "img");
    cell.setAttribute("aria-label", cell.title);
    host.append(cell);
  }
}
$("openReward").addEventListener("click", () => {
  if (gameState.boxes < 1) return;
  const reward = pick(COSMETIC_REWARDS);
  gameState.boxes--;
  gameState.inventory.push(reward);
  saveGameState();
  renderGamification();
  $("rewardMessage").textContent = "You found: " + reward + "! Keep completing quests for more.";
  toast("Mystery reward: " + reward + " ✨");
});

/* ---------- Today card, daily goal and focus plant ---------- */
function updateProgress() {
  const todays = tasks.filter(t => t.date === todayString()), planned = todays.filter(t => !t.extra), extras = todays.filter(t => t.extra);
  const done = planned.filter(t => t.done).length, extraDone = extras.filter(t => t.done).length;
  $("progressBar").style.width = (planned.length ? Math.round(done / planned.length * 100) : 0) + "%";
  let text = planned.length ? "Today: " + done + " of " + planned.length + " planned done" : "No planned tasks for today";
  if (extras.length) text += "  •  Extra: " + extraDone + "/" + extras.length;
  const focusMin = todays.reduce((s, t) => s + (t.focus || 0), 0);
  if (focusMin) text += "  •  Focus: " + focusMin + " min";
  $("progressText").textContent = text;
}

const GOAL_MODE_KEY = "focusflow.goalMode", GOAL_TARGET_KEY = "focusflow.goalTarget";
const goalSettings = () => ({ mode: read(GOAL_MODE_KEY) === "focus" ? "focus" : "tasks", target: Math.max(1, Math.min(500, Number(read(GOAL_TARGET_KEY)) || 3)) });

function updateGoalAndPlant() {
  const g = goalSettings(), todays = tasks.filter(t => t.date === todayString());
  if ($("goalMode").value !== g.mode) $("goalMode").value = g.mode;
  if (Number($("goalTarget").value) !== g.target) $("goalTarget").value = g.target;
  const current = g.mode === "tasks" ? todays.filter(t => t.done).length : todays.reduce((s, t) => s + (t.focus || 0), 0);
  const percent = Math.min(100, Math.round(current / g.target * 100)), circ = 2 * Math.PI * 42, circle = $("goalCircle");
  circle.style.strokeDasharray = circ;
  circle.style.strokeDashoffset = circ * (1 - percent / 100);
  setText("goalPercent", percent + "%");
  setText("goalProgress", current + " / " + g.target);
  setText("goalLabel", g.mode === "tasks" ? "tasks completed" : "focus minutes");
  if ($("goalRing")) $("goalRing").setAttribute("aria-label", percent + "% of daily goal complete");

  const growth = Math.max(0, Math.min(7, streakInfo().current)), op = (id, v) => { if ($(id)) $(id).style.opacity = v; };
  if ($("plantStem")) $("plantStem").setAttribute("d", "M60 82 Q" + (48 + growth * 2) + " " + (55 - growth * 2) + " 60 " + (65 - growth * 5));
  op("plantLeafLeft", growth >= 1 ? "1" : ".25");
  op("plantLeafRight", growth >= 2 ? "1" : ".18");
  op("plantFlower", growth >= 5 ? "1" : ".15");
  setText("plantTitle", growth >= 7 ? "Blooming beautifully" : growth >= 3 ? "Growing steadily" : "Your focus plant");
  setText("plantCaption", growth ? growth + "-day streak growth. Keep caring for it." : "A fresh start. One completed day helps it grow.");
}
["goalMode", "goalTarget"].forEach(id => $(id).addEventListener("change", () => {
  write(GOAL_MODE_KEY, $("goalMode").value);
  write(GOAL_TARGET_KEY, String(Math.max(1, Math.min(500, Number($("goalTarget").value) || 1))));
  updateGoalAndPlant();
}));

/* ---------- Unlocks (companions and gold accent) ---------- */
const level = () => Math.max(savedLevel(), levelAt(rewardStats().xp));
function applyUnlocks() {
  const lvl = level();
  JOURNEY.forEach((j, i) => {
    if (lvl < i + 1) return;
    if (j.pet && !PETS[j.pet[0]]) {
      PETS[j.pet[0]] = j.pet[1];
      $("petSelect").add(new Option(j.pet[2] + " " + j.pet[1], j.pet[0]));
    }
    if (j.gold && !$("accentSelect").querySelector('[value="gold"]')) {
      $("accentSelect").add(new Option("Gold", "gold"));
      if (read("focusflow.accent") === "gold") setAccent("gold");
    }
  });
}

/* ---------- Task list ---------- */
function addMeta(parent, icon, text) { const s = el("span"); s.append(iconEl(icon), text); parent.append(s); }
function taskButton(cls, label, id, icon) {
  const b = el("button", undefined, cls);
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.setAttribute("data-id", id);
  b.append(iconEl(icon));
  return b;
}

function renderTasks() {
  const list = $("taskList");
  list.innerHTML = "";
  const rank = t => PRIORITIES[getPriority(t)].rank, key = t => t.date + " " + (t.time || "99:99");
  const visible = tasks.slice().sort((a, b) => key(a) !== key(b) ? key(a).localeCompare(key(b)) : rank(a) - rank(b)).filter(matchesFilters);

  visible.forEach(task => {
    const pKey = getPriority(task), cKey = getCategory(task), s = getSeries(task.seriesId);
    const li = el("li", undefined, (task.done ? "done" : "") + (task.extra ? (task.done ? " " : "") + "extra" : ""));
    const tick = taskButton("tick" + (task.done ? " on" : ""), "Mark task complete", task.id, "check");
    tick.setAttribute("aria-pressed", task.done ? "true" : "false");

    const info = el("div", undefined, "task-info"), title = el("div", undefined, "task-title"), dot = el("span", undefined, "dot dot-" + pKey);
    dot.setAttribute("role", "img");
    dot.setAttribute("aria-label", PRIORITIES[pKey].label + " priority");
    title.append(dot, task.title);

    const meta = el("div", undefined, "task-meta");
    addMeta(meta, "calendar", formatDate(task.date));
    addMeta(meta, "clock", formatTime(task.time));
    addMeta(meta, CATEGORIES[cKey].icon, CATEGORIES[cKey].label);
    if (s && REPEATS[s.repeat]) addMeta(meta, "repeat", REPEATS[s.repeat].label);
    if (task.alarm && task.time) addMeta(meta, "bell", "Alarm");
    if (task.extra) addMeta(meta, "star", "Extra");
    if (task.focus) addMeta(meta, "flame", task.focus + " min focused");
    info.append(title, meta);

    if (task.notes) info.append(el("div", task.notes, "task-notes"));
    if (task.subs && task.subs.length) {
      const subs = el("div", undefined, "subs");
      task.subs.forEach((sub, i) => {
        const b = el("button", (sub.d ? "☑ " : "☐ ") + sub.t, "sub" + (sub.d ? " on" : ""));
        b.type = "button";
        b.setAttribute("data-id", task.id);
        b.setAttribute("data-sub", i);
        b.setAttribute("aria-pressed", sub.d ? "true" : "false");
        subs.append(b);
      });
      info.append(subs);
    }
    li.append(tick, info, taskButton("edit focus", "Start focus timer", task.id, "clock"), taskButton("edit", "Edit task", task.id, "pencil"), taskButton("delete", "Delete task", task.id, "trash"));
    list.append(li);
  });

  const empty = $("emptyMsg");
  empty.hidden = !(tasks.length === 0 || visible.length === 0);
  if (tasks.length === 0) empty.textContent = "No tasks yet. Tap “Add task” to plan your day.";
  else if (visible.length === 0) empty.textContent = "No tasks match this filter.";

  updateFilterUI(visible.length);
  updateCarry();
  updateStreak();
  updateWeek();
  updateProgress();
  updateGoalAndPlant();
  updateRewards(!rewardsReady);
  renderGamification();
  if (!$("paneCalendar").hidden) renderCalendar();
  applyUnlocks();
  buddyAfterRender();
  syncPush();
}

/* ---------- Alarms ---------- */
let alarmTimer = null, ringingId = null;
function startRinging(task) {
  task.rung = true;
  saveTasks();
  ringingId = task.id;
  $("alarmTitle").textContent = task.title;
  $("alarmTime").textContent = "Scheduled for " + formatTime(task.time);
  $("alarmBox").hidden = false;
  beep();
  clearInterval(alarmTimer);
  alarmTimer = setInterval(beep, 1200);
  vibrate([300, 150, 300]);
  try {
    if ("Notification" in window && Notification.permission === "granted") new Notification("Task reminder", { body: task.title + " – " + formatTime(task.time) });
  } catch (e) {}
}
function stopRinging() {
  clearInterval(alarmTimer);
  alarmTimer = null;
  ringingId = null;
  $("alarmBox").hidden = true;
}
function snooze() {
  const task = findTask(ringingId);
  if (task && task.time) {
    const now = new Date();
    const m = Math.max(mins(task.time), now.getHours() * 60 + now.getMinutes()) + 5;
    if (m < 1440) {
      task.time = pad(Math.floor(m / 60)) + ":" + pad(m % 60);
      task.rung = false;
      saveTasks();
      renderTasks();
    }
  }
  stopRinging();
}
function checkAlarms() {
  if (ringingId) return;
  const now = new Date(), today = todayString(), nowMin = now.getHours() * 60 + now.getMinutes();
  const t = tasks.find(t => t.alarm && !t.done && !t.rung && t.time && t.date === today && mins(t.time) <= nowMin);
  if (t) startRinging(t);
}

/* ---------- Screen wake lock and background push ---------- */
let wakeLock = null;
function holdScreen() {
  if ("wakeLock" in navigator) navigator.wakeLock.request("screen").then(l => { wakeLock = l; }).catch(() => {});
}
function releaseScreen() {
  if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
}

const PUSH_SERVER = "https://YOUR-SERVER", VAPID_PUBLIC = "YOUR_PUBLIC_KEY";
let pushSub = null;
function keyBytes(s) {
  const r = atob((s + "=".repeat((4 - s.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(r, c => c.charCodeAt(0));
}
function syncPush() {
  if (!pushSub) return;
  const jobs = tasks.filter(t => t.alarm && t.time && !t.done).map(t => ({ at: new Date(t.date + "T" + t.time).getTime(), title: "Task reminder", body: t.title + " – " + formatTime(t.time) }));
  if (timerTick) jobs.push({ at: timerEnd, title: timerPhase === "focus" ? "Focus session finished" : "Break finished", body: $("timerTask").textContent });
  fetch(PUSH_SERVER + "/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sub: pushSub, jobs: jobs }) }).catch(() => {});
}
function enablePush() {
  if (!("PushManager" in window)) return toast("Push isn’t supported on this device");
  Notification.requestPermission().then(p => {
    if (p !== "granted") throw 0;
    return navigator.serviceWorker.ready;
  }).then(reg => reg.pushManager.getSubscription() || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC) }))
    .then(s => { pushSub = s; syncPush(); toast("Background alerts on"); })
    .catch(() => toast("Couldn’t turn on background alerts"));
}

/* ---------- Focus timer ---------- */
let focusSeconds = [15, 25, 50].includes(Number(read("focusflow.focusLen"))) ? Number(read("focusflow.focusLen")) * 60 : 1500;
let timerTaskId = null, timerLeft = focusSeconds, timerEnd = 0, timerTick = null, timerPhase = "focus", timerLoggedMinutes = 0, ambientOscillators = [];

function stopAmbient() {
  ambientOscillators.forEach(o => { try { o.stop(); } catch (e) {} });
  ambientOscillators = [];
}
function startAmbient() {
  stopAmbient();
  if (!$("ambientToggle").checked) return;
  const c = getAudio();
  if (!c) return;
  [174.61, 220].forEach((f, i) => {
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = f;
    gain.gain.value = i === 0 ? 0.012 : 0.007;
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    ambientOscillators.push(osc);
  });
}
function logFocus() {
  if (timerPhase !== "focus") return;

  const t = findTask(timerTaskId);
  if (!t) return;

  const elapsedSeconds = Math.max(0, focusSeconds - timerLeft);
  const totalMinutes = Math.floor(elapsedSeconds / 60);
  const delta = totalMinutes - timerLoggedMinutes;

  if (delta > 0) {
    t.focus = (Number(t.focus) || 0) + delta;
    timerLoggedMinutes = totalMinutes;
    saveTasks();
    renderTasks();
  }
}
function pauseTimer() {
  if (timerTick) {
    timerLeft = Math.max(0, Math.round((timerEnd - Date.now()) / 1000));
    clearInterval(timerTick);
    timerTick = null;
    logFocus();
    stopAmbient();
    $("timerToggle").textContent = "Resume";
  }
  releaseScreen();
  syncPush();
}
function timerPaint() {
  timerLeft = Math.max(0, Math.round((timerEnd - Date.now()) / 1000));
  $("timerClock").textContent = fmtClock(timerLeft);
  if (timerLeft <= 0) finishTimer();
  else logFocus(); // saves each full minute as it passes
}
function startTimerClock() {
  timerEnd = Date.now() + timerLeft * 1000;
  timerTick = setInterval(timerPaint, 250);
  $("timerToggle").textContent = "Pause";
  startAmbient();
  holdScreen();
  syncPush();
}
function beginBreak() {
  timerPhase = "break";
  timerLeft = 300;
  timerLoggedMinutes = 0;
  $("timerPhase").textContent = "Break time · 5 minutes";
  $("timerClock").textContent = fmtClock(timerLeft);
  $("timerToggle").textContent = "Start break";
  $("timerBox").hidden = false;
  toast("Focus session complete. Your 5-minute break is ready.");
}
function finishTimer() {
  const wasFocus = timerPhase === "focus";
  clearInterval(timerTick);
  timerTick = null;
  timerLeft = 0;
  stopAmbient();
  if (wasFocus) {
    logFocus();
    beep();
    vibrate([300, 150, 300]);
    if ($("autoBreak").checked) beginBreak();
    else { $("timerBox").hidden = true; toast("Focus session complete. Great work!"); }
  } else {
    $("timerBox").hidden = true;
    timerPhase = "focus";
    toast("Break finished. Ready for another focus session?");
    beep();
  }
  notify(wasFocus ? "Focus session finished" : "Break finished", $("timerTask").textContent);
  releaseScreen();
}
function resetTimerView() {
  timerLeft = focusSeconds;
  timerLoggedMinutes = 0;
  $("timerClock").textContent = fmtClock(timerLeft);
  $("timerPhase").textContent = "Focus session";
  $("timerToggle").textContent = "Start";
}
function openTimer(id) {
  const t = findTask(id);
  if (!t) return;
  // Reopening the same unfinished session continues it
  if (id === timerTaskId && timerPhase === "focus" && timerLeft > 0 && timerLeft < focusSeconds) {
    $("timerBox").hidden = false;
    return;
  }
  clearInterval(timerTick);
  timerTick = null;
  stopAmbient();
  timerTaskId = id;
  timerPhase = "focus";
  setChip($("timerLen"), String(focusSeconds / 60));
  $("timerTask").textContent = t.title;
  resetTimerView();
  $("timerBox").hidden = false;
}
$("timerToggle").addEventListener("click", () => {
  getAudio();
  if (timerTick) return pauseTimer();
  if (timerLeft <= 0) timerLeft = timerPhase === "break" ? 300 : focusSeconds;
  startTimerClock();
});
$("timerLen").addEventListener("click", e => {
  const b = e.target.closest("button[data-value]");
  if (!b) return;
  e.stopPropagation();
  if (timerTick) return toast("Pause the timer before changing its length");
  timerPhase = "focus";
  focusSeconds = Number(b.getAttribute("data-value")) * 60;
  write("focusflow.focusLen", String(focusSeconds / 60));
  setChip($("timerLen"), b.getAttribute("data-value"));
  resetTimerView();
});
$("ambientToggle").addEventListener("change", function () { if (this.checked && timerTick) startAmbient(); else stopAmbient(); });
$("timerClose").addEventListener("click", () => { pauseTimer(); $("timerBox").hidden = true; });

/* ---------- Month calendar ---------- */
const calMonth = new Date();
calMonth.setDate(1);
function renderCalendar() {
  const y = calMonth.getFullYear(), m = calMonth.getMonth(), grid = $("calGrid"), counts = {};
  $("calTitle").textContent = calMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  grid.innerHTML = "";
  tasks.forEach(t => { const c = counts[t.date] || (counts[t.date] = { n: 0, d: 0 }); c.n++; if (t.done) c.d++; });
  ["S", "M", "T", "W", "T", "F", "S"].forEach(w => grid.append(el("span", w, "cal-dow")));
  for (let i = new Date(y, m, 1).getDay(); i > 0; i--) grid.append(el("span"));
  for (let day = 1, total = new Date(y, m + 1, 0).getDate(); day <= total; day++) {
    const ds = y + "-" + pad(m + 1) + "-" + pad(day), c = counts[ds];
    const b = el("button", day, "cal-day" + (ds === todayString() ? " today" : "") + (c ? (c.d === c.n ? " all" : " some") : ""));
    b.type = "button";
    b.setAttribute("data-date", ds);
    b.setAttribute("aria-label", formatDate(ds) + (c ? ": " + c.d + " of " + c.n + " done" : ": no tasks"));
    grid.append(b);
  }
}
$("calPrev").addEventListener("click", () => { calMonth.setMonth(calMonth.getMonth() - 1); renderCalendar(); });
$("calNext").addEventListener("click", () => { calMonth.setMonth(calMonth.getMonth() + 1); renderCalendar(); });

/* ---------- Backup ---------- */
$("exportBtn").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ tasks: tasks, series: series, days: days, missed: missed, badges: badgesSeen, game: gameState, reflections: reflections()  }, null, 2)], { type: "application/json" }));
  const a = el("a");
  a.href = url;
  a.download = "focusflow-backup-" + todayString() + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Backup downloaded");
});
$("importBtn").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", function () {
  const input = this, file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    input.value = "";
    try {
      const d = JSON.parse(reader.result);
      if (!d || !Array.isArray(d.tasks)) throw new Error("bad backup");
      if (!window.confirm("Replace all current data with this backup?")) return;
      tasks = d.tasks;
      series = Array.isArray(d.series) ? d.series : [];
      days = Array.isArray(d.days) ? d.days : [];
      missed = Array.isArray(d.missed) ? d.missed : [];
      if (Array.isArray(d.badges)) badgesSeen = d.badges;
      if (d.game && typeof d.game === "object") { gameState = cleanGame(d.game); saveGameState(); }
      saveList(BADGES_KEY, badgesSeen);
      if (d.reflections) write(REFLECT_KEY, JSON.stringify(d.reflections));
      saveTasks(); saveSeries(); saveDays(); saveMissed();
      ensureRecurring();
      renderTasks();
      toast("Backup restored");
    } catch (e) { toast("That file isn’t a FocusFlow backup"); }
  };
  reader.readAsText(file);
});

/* ---------- Add / edit sheet ---------- */
let editingId = null, editSubs = [];
function renderSubEditor() {
  const box = $("fSubs");
  box.innerHTML = "";
  editSubs.forEach((s, i) => {
    const row = el("div", undefined, "sub-row"), inp = el("input"), x = el("button", "×", "sub-x");
    inp.type = "text";
    inp.maxLength = 80;
    inp.placeholder = "Subtask";
    inp.value = s.t;
    inp.setAttribute("aria-label", "Subtask " + (i + 1));
    inp.addEventListener("input", () => { s.t = inp.value; });
    x.type = "button";
    x.setAttribute("aria-label", "Remove subtask");
    x.addEventListener("click", () => { editSubs.splice(i, 1); renderSubEditor(); });
    row.append(inp, x);
    box.append(row);
  });
}
$("addSub").addEventListener("click", () => {
  editSubs.push({ t: "", d: false });
  renderSubEditor();
  const inputs = $("fSubs").querySelectorAll("input");
  if (inputs.length) inputs[inputs.length - 1].focus();
});

function openSheet(id) {
  const task = id === undefined ? undefined : findTask(id), s = task ? getSeries(task.seriesId) : undefined;
  editingId = task ? task.id : null;
  $("sheetTitle").textContent = task ? "Edit task" : "New task";
  $("fSave").textContent = task ? "Save changes" : "Add task";
  $("fTitle").value = task ? task.title : "";
  $("fDate").value = task ? task.date : todayString();
  $("fTime").value = task ? task.time || "" : "";
  setChip(sheetGroup("priority"), task ? getPriority(task) : "medium");
  setChip(sheetGroup("category"), task ? getCategory(task) : "personal");
  setChip(sheetGroup("repeat"), s ? s.repeat : "none");
  $("fAlarm").checked = task ? !!task.alarm : false;
  $("fExtra").checked = task ? !!task.extra : false;
  $("fNotes").value = task ? task.notes || "" : "";
  editSubs = task && task.subs ? task.subs.map(x => ({ t: x.t, d: x.d })) : [];
  renderSubEditor();
  $("fMsg").textContent = "";
  $("sheet").hidden = false;
  $("sheet").querySelectorAll(".chips.scroll").forEach(centerChip);
  setTimeout(() => $("fTitle").focus(), 50);
}
function closeSheet() { editingId = null; $("sheet").hidden = true; }
function readSheet() {
  return {
    title: $("fTitle").value.trim(), date: $("fDate").value || todayString(), time: $("fTime").value,
    alarm: $("fAlarm").checked, extra: $("fExtra").checked,
    priority: getChip(sheetGroup("priority")) || "medium", category: getChip(sheetGroup("category")) || "other", repeat: getChip(sheetGroup("repeat")) || "none",
    notes: $("fNotes").value.trim(),
    subs: editSubs.filter(x => x.t.trim()).map(x => ({ t: x.t.trim(), d: !!x.d }))
  };
}
function addTaskFrom(data) {
  const task = { id: newId(), title: data.title, date: data.date, time: data.time, done: false, alarm: data.alarm, rung: false, extra: data.extra, priority: data.priority, category: data.category, notes: data.notes, subs: data.subs };
  if (REPEATS[data.repeat]) { task.seriesId = makeSeries(task, data.repeat).id; saveSeries(); }
  tasks.push(task);
  saveTasks();
  ensureRecurring();
  return task;
}
function updateTaskFrom(task, data) {
  const timingChanged = data.date !== task.date || data.time !== (task.time || "") || (data.alarm && !task.alarm);
  SERIES_FIELDS.concat("date").forEach(k => { task[k] = data[k]; });
  task.subs = data.subs;
  if (timingChanged) task.rung = false;
  const s = getSeries(task.seriesId);
  if (s && !REPEATS[data.repeat]) {
    series = series.filter(x => x.id !== s.id);
    delete task.seriesId;
  } else if (s) {
    SERIES_FIELDS.forEach(k => { s[k] = data[k]; });
    s.repeat = data.repeat;
    s.subs = copySubs(data.subs);
  } else if (REPEATS[data.repeat]) task.seriesId = makeSeries(task, data.repeat).id;
  saveSeries();
  saveTasks();
  ensureRecurring();
}

$("sheetForm").addEventListener("submit", e => {
  e.preventDefault();
  const data = readSheet(), msg = $("fMsg");
  if (data.title === "") { msg.textContent = "Give your task a name."; return $("fTitle").focus(); }
  if (data.alarm && !data.time) { msg.textContent = "Pick a time to set an alarm."; return $("fTime").focus(); }
  msg.textContent = "";
  if (editingId !== null) {
    const existing = findTask(editingId);
    if (!existing) return closeSheet();
    updateTaskFrom(existing, data);
    closeSheet();
    renderTasks();
    return toast("Task updated");
  }
  const task = addTaskFrom(data);
  getAudio();
  closeSheet();
  const hidden = !matchesFilters(task);
  if (hidden) resetFilters();
  showTab("tasks");
  renderTasks();
  if (data.extra) { playCelebration("small"); toast("Extra task added. Love the extra effort!"); }
  else if (REPEATS[data.repeat]) toast("Repeating task added");
  else toast(hidden ? "Task added. Filters were cleared so you can see it" : "Task added");
});
$("fCancel").addEventListener("click", closeSheet);
$("sheet").addEventListener("click", function (e) { if (e.target === this) closeSheet(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("sheet").hidden) closeSheet(); });
$("fAlarm").addEventListener("change", e => {
  if (!e.target.checked) return;
  try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (err) {}
});
$("fab").addEventListener("click", () => { getAudio(); openSheet(); });

/* ---------- Task list clicks ---------- */
$("taskList").addEventListener("click", e => {
  const subBtn = e.target.closest("button.sub");
  if (subBtn) {
    const st = findTask(Number(subBtn.getAttribute("data-id"))), si = Number(subBtn.getAttribute("data-sub"));
    if (st && st.subs && st.subs[si]) { st.subs[si].d = !st.subs[si].d; saveTasks(); renderTasks(); }
    return;
  }
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;
  const id = Number(btn.getAttribute("data-id"));
  if (btn.classList.contains("focus")) return openTimer(id);
  if (btn.classList.contains("tick")) {
    let justDone = null;
    tasks.forEach(t => {
      if (t.id !== id) return;
      t.done = !t.done;
      if (t.done) { t.completedAt = new Date().toISOString(); justDone = t; } else delete t.completedAt;
    });
    saveTasks();
    renderTasks();
    if (justDone && !checkAllDone(justDone.date)) {
      if (justDone.extra) { playCelebration("small"); toast("Extra task done! Great effort"); }
      else toast("Task complete");
    }
  } else if (btn.classList.contains("edit")) openSheet(id);
  else if (btn.classList.contains("delete")) {
    const t = findTask(id);
    if (t && getSeries(t.seriesId) && !window.confirm("This task repeats. Delete only this one?\n\nIt will still come back on its next day. To stop repeating, edit the task and set Repeat to “Never”.")) return;
    tasks = tasks.filter(x => x.id !== id);
    saveTasks();
    renderTasks();
  }
});

/* ---------- Other controls ---------- */
$("closeCongrats").addEventListener("click", () => { $("congrats").hidden = true; });
$("stopBtn").addEventListener("click", stopRinging);
$("snoozeBtn").addEventListener("click", snooze);
$("carryBtn").addEventListener("click", moveToTomorrow);
document.addEventListener("click", e => {
  const btn = e.target.closest(".chips button[data-value]");
  if (!btn) return;
  const group = btn.parentNode, value = btn.getAttribute("data-value"), key = group.getAttribute("data-filter");
  setChip(group, value);
  centerChip(group);
  if (key) { filterState[key] = value; renderTasks(); }
});
$("searchInput").addEventListener("input", () => { searchText = $("searchInput").value.trim().toLowerCase(); renderTasks(); });
$("filterToggle").addEventListener("click", () => {
  const open = $("filterPanel").hidden;
  $("filterPanel").hidden = !open;
  $("filterToggle").setAttribute("aria-expanded", open ? "true" : "false");
});
$("clearFilters").addEventListener("click", () => { resetFilters(); renderTasks(); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  applyTheme();
  if (ensureRecurring()) renderTasks();
  if (timerTick) holdScreen();
});

/* ---------- Tabs, sidebar menu and extra pages ---------- */
const TABS = ["tasks", "summary", "calendar"];
const cap = n => n.charAt(0).toUpperCase() + n.slice(1);
const currentTab = () => TABS.find(n => !$("pane" + cap(n)).hidden) || "tasks";
const card = id => '[aria-labelledby="' + id + '"]';
const items = [
  { name: "Tasks", icon: "circle-check", tab: "tasks" },
  { name: "Calendar", icon: "calendar", tab: "calendar" },
  { name: "Progress", icon: "flame", tab: "summary", show: [".level-card", ".stats", ".week"] },
  { name: "Companion", icon: "heart", tab: "summary", show: [card("companionHeading")] },
  { name: "Quests", icon: "star", tab: "summary", show: [card("questHeading")] },
  { name: "Garden", icon: "sun", tab: "summary", show: [card("gardenHeading")] },
  { name: "Rewards", icon: "tag", tab: "summary", show: [card("mysteryHeading")] },
  { name: "Heatmap", icon: "contrast", tab: "summary", show: [card("heatmapHeading")] },
  { name: "Badges", icon: "trophy", tab: "summary", show: [".badges"] },
  { name: "Backup", icon: "repeat", tab: "summary", show: [".backup"] }
];
let current = items[0], lastSummary = items[2];
const side = el("nav", undefined, "sidebar"), shade = el("div", undefined, "shade"), menuBtn = el("button", "☰", "menu-btn"), pageTitle = el("h2", undefined, "page-title");
side.setAttribute("aria-label", "Main menu");
side.innerHTML = '<p class="brand">FocusFlow</p>';
menuBtn.type = "button";
menuBtn.setAttribute("aria-label", "Open menu");
const drawer = open => document.body.classList.toggle("menu-open", open);
function sideButton(name, icon, action) {
  const b = el("button");
  b.type = "button";
  setIconText(b, icon, name);
  b.addEventListener("click", action);
  side.append(b);
  return b;
}

/* Extra pages: weekly report, level journey, daily reflection */
const REFLECT_KEY = "focusflow.reflections", QUESTIONS = ["What did I achieve?", "What was difficult?", "What will I improve tomorrow?"];
function weekStats(offset) {
  const s = { total: 0, done: 0, focus: 0, best: null, bestCount: 0 };
  for (let i = offset + 6; i >= offset; i--) {
    const date = addDays(todayString(), -i), day = tasks.filter(t => t.date === date), done = day.filter(t => t.done).length;
    s.total += day.length;
    s.done += done;
    day.forEach(t => { s.focus += t.focus || 0; });
    if (done && done >= s.bestCount) { s.best = date; s.bestCount = done; }
  }
  s.rate = s.total ? Math.round(s.done / s.total * 100) : 0;
  return s;
}
function change(now, before, unit) {
  const d = Math.round((now - before) * 10) / 10;
  return d ? (d > 0 ? "▲ " : "▼ ") + Math.abs(d) + unit + (d > 0 ? " up" : " down") : "Same as the week before";
}
function renderReport(box) {
  const a = weekStats(0), b = weekStats(7), grid = el("div", undefined, "report-grid");
  [
    ["Completed tasks", a.done, change(a.done, b.done, "")],
    ["Focus hours", (a.focus / 60).toFixed(1), change(a.focus / 60, b.focus / 60, " h")],
    ["Completion", a.rate + "%", b.total ? change(a.rate, b.rate, " points") : "No earlier week yet"],
    ["Best day", a.best ? formatDate(a.best) : "None yet", a.best ? a.bestCount + " done" : "Finish a task"]
  ].forEach(r => { const tile = el("div", undefined, "report-tile"); tile.append(el("span", r[0]), el("b", String(r[1])), el("small", r[2])); grid.append(tile); });
  box.append(el("p", "Last 7 days compared with the 7 days before.", "feature-copy"), grid);
}
function renderJourney(box) {
  const lvl = level(), xp = rewardStats().xp, list = el("ol", undefined, "journey");
  JOURNEY.forEach((j, i) => {
    const n = i + 1, item = el("li", undefined, n <= lvl ? "reached" : "");
    if (n === Math.min(lvl, 5)) item.setAttribute("aria-current", "step");
    item.append(el("b", j.name), el("span", j.unlock), el("small", n <= lvl ? "Unlocked" : Math.max(0, xpFor(n) - xp) + " XP to go"));
    list.append(item);
  });
  box.append(list);
}
function reflections() { try { return JSON.parse(read(REFLECT_KEY)) || {}; } catch (e) { return {}; } }
function renderReflection(box) {
  const all = reflections(), today = todayString();
  const inputs = QUESTIONS.map((q, i) => {
    const label = el("label", q, "lbl"), area = el("textarea");
    area.rows = 3;
    area.maxLength = 500;
    area.value = (all[today] || [])[i] || "";
    label.append(area);
    box.append(label);
    return area;
  });
  const save = el("button", "Save reflection", "feature-button");
  save.type = "button";
  save.addEventListener("click", () => {
    const data = reflections(), answers = inputs.map(a => a.value.trim());
    if (!answers.join("")) return toast("Write at least one answer first");
    data[todayString()] = answers;
    toast(write(REFLECT_KEY, JSON.stringify(data)) ? "Reflection saved" : "Couldn’t save on this device");
  });
  box.append(save);
  Object.keys(all).filter(d => d !== today).sort().reverse().slice(0, 14).forEach(date => {
    const past = el("details", undefined, "past");
    past.append(el("summary", formatDate(date)));
    all[date].forEach((answer, i) => { if (answer) past.append(el("b", QUESTIONS[i]), el("p", answer)); });
    box.append(past);
  });
}
const pages = [
  { name: "Weekly report", icon: "calendar", render: renderReport },
  { name: "Level journey", icon: "trophy", render: renderJourney },
  { name: "Reflection", icon: "pencil", render: renderReflection }
];

function refreshMenu() {
  items.forEach(item => {
    item.button.setAttribute("aria-current", item === current ? "page" : "false");
    (item.show || []).forEach(sel => { document.querySelector(sel).hidden = item !== current; });
  });
  document.querySelector(".hero").hidden = document.querySelector(".today-card").hidden = current.tab !== "tasks";
}
function showTab(name) {
  if (!TABS.includes(name)) return;
  TABS.forEach(tab => {
    $("pane" + cap(tab)).hidden = tab !== name;
    $("tab" + cap(tab)).setAttribute("aria-selected", tab === name ? "true" : "false");
  });
  if (name === "calendar") renderCalendar();
  if (current.tab !== name) current = name === "summary" ? lastSummary : items[name === "tasks" ? 0 : 1];
  if (name === "summary") lastSummary = current;
  refreshMenu();
  pageTitle.textContent = current.name;
  pages.forEach(p => { p.section.hidden = true; p.button.setAttribute("aria-current", "false"); });
}
function openPage(page) {
  showTab("summary");
  Array.prototype.forEach.call($("paneSummary").children, c => { c.hidden = true; });
  side.querySelectorAll("button").forEach(b => b.setAttribute("aria-current", "false"));
  page.section.textContent = "";
  page.render(page.section);
  page.section.hidden = false;
  page.button.setAttribute("aria-current", "page");
  pageTitle.textContent = page.name;
  drawer(false);
  window.scrollTo(0, 0);
}

items.forEach(item => {
  item.button = sideButton(item.name, item.icon, () => {
    drawer(false);
    current = item;
    showTab(item.tab);
    window.scrollTo(0, 0);
    if (item.name === "Progress") { // weekly report sits under the Progress cards
      const box = pages[0].section;
      box.textContent = "";
      box.append(el("h2", "Weekly report"));
      renderReport(box);
      box.style.marginTop = "16px";
      box.hidden = false;
    }
  });
});
pages.forEach(page => {
  page.section = el("section", undefined, "surface game-panel feature-page");
  page.section.hidden = true;
  $("paneSummary").append(page.section);
  page.button = sideButton(page.name, page.icon, () => openPage(page));
});
pages[0].button.hidden = items[3].button.hidden = true; // report lives in Progress, companion lives top-right

menuBtn.addEventListener("click", () => drawer(true));
shade.addEventListener("click", () => drawer(false));
document.body.append(shade, side);
const topbar = document.querySelector(".topbar");
topbar.prepend(menuBtn);
topbar.insertBefore(pageTitle, document.querySelector(".topbar-tools"));
document.querySelector(".tabs").addEventListener("click", e => {
  const btn = e.target.closest("button[data-tab]");
  if (btn) showTab(btn.getAttribute("data-tab"));
});

/* Swipe sideways between tabs */
let swipeStart = null;
$("views").addEventListener("touchstart", e => {
  swipeStart = e.target.closest(".chips, input, textarea, .cal-grid") || !e.touches.length ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
$("views").addEventListener("touchend", e => {
  if (!swipeStart || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - swipeStart.x, dy = e.changedTouches[0].clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 60 && Math.abs(dy) < 40) {
    const i = TABS.indexOf(currentTab()) + (dx < 0 ? 1 : -1);
    if (i >= 0 && i < TABS.length) showTab(TABS[i]);
  }
}, { passive: true });

/* ---------- Buddy: companion, notifications, calendar export ---------- */
const petTop = el("button", undefined, "pet-top"), buddy = el("div", undefined, "buddy");
petTop.type = "button";
petTop.setAttribute("aria-label", "Open companion");
petTop.addEventListener("click", () => items[3].button.click());
document.querySelector(".topbar-tools").append(petTop);
buddy.innerHTML = '<div class="buddy-bubble" aria-live="polite" hidden><p></p><button type="button" class="buddy-go" hidden>Start focus</button><button type="button" class="buddy-x" aria-label="Close">×</button></div><button type="button" class="buddy-face" aria-label="Talk to your companion"></button>';
document.body.append(buddy);
const bubble = buddy.querySelector(".buddy-bubble"), go = buddy.querySelector(".buddy-go"), face = buddy.querySelector(".buddy-face");
let hideTimer, nextId, lastDone = tasks.filter(t => t.done).length;

function paintFace() { petTop.textContent = face.textContent = PETS[gameState.pet]; }
function say(text, taskId) {
  paintFace();
  nextId = taskId;
  buddy.querySelector("p").textContent = text;
  go.hidden = !taskId;
  bubble.hidden = false;
  face.classList.remove("hop");
  void face.offsetWidth; // restart the animation
  face.classList.add("hop");
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => { bubble.hidden = true; }, 9000);
}
function suggest() {
  const mine = tasks.filter(t => t.date === todayString()), open = mine.filter(t => !t.done).sort((a, b) => PRIORITIES[getPriority(a)].rank - PRIORITIES[getPriority(b)].rank);
  if (!mine.length) return say("Hi friend! Nothing planned yet. Shall we add one small task?");
  if (!open.length) return say(pick(["You finished everything! I’m so proud of you.", "All done! Time to rest, you earned it."]));
  if (new Date().getHours() >= 20) return say("It’s getting late. Try “" + open[0].title + "”, or move it to tomorrow. Both are okay.", open[0].id);
  say(pick(["Let’s do “", "I’d start with “", "Ready? Next up is “"]) + open[0].title + "”. " + (open.length > 1 ? open.length + " to go today." : "It’s the last one!"), open[0].id);
}
function buddyAfterRender() {
  const now = tasks.filter(t => t.done).length;
  if (now > lastDone) say(pick(["Yes! One more done.", "High five! 🙌", "Great job, keep going!", "I knew you could do it."]));
  lastDone = now;
  paintFace();
}
face.addEventListener("click", suggest);
go.addEventListener("click", () => { bubble.hidden = true; openTimer(nextId); });
buddy.querySelector(".buddy-x").addEventListener("click", () => { bubble.hidden = true; });
$("petSelect").addEventListener("change", function () {
  if (PETS[this.value]) { gameState.pet = this.value; saveGameState(); renderGamification(); }
  write(PET_KEY, this.value);
  say("Hi! I’m your new buddy.");
});

function notify(title, body) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const options = { body: body, requireInteraction: true };
  try { new Notification(title, options); } catch (e) {
    if (navigator.serviceWorker) navigator.serviceWorker.ready.then(r => r.showNotification(title, options));
  }
}
$("timerToggle").addEventListener("click", () => {
  if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
});
try {
  new Worker(URL.createObjectURL(new Blob(["setInterval(function(){postMessage(1)},1000)"]))).onmessage = () => { checkAlarms(); if (timerTick) timerPaint(); };
} catch (e) {}

function extraButton(text, action) {
  const b = el("button", text, "link-btn");
  b.type = "button";
  b.addEventListener("click", action);
  $("paneTasks").append(b);
}
extraButton("Send alarms to my calendar", () => {
  const list = tasks.filter(t => t.alarm && t.time && !t.done && t.date >= todayString());
  if (!list.length) return toast("Add a task with an alarm first");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FocusFlow//EN"];
  list.forEach(t => {
    const name = t.title.replace(/[\\;,]/g, "\\$&"), s = getSeries(t.seriesId);
    lines.push("BEGIN:VEVENT", "UID:" + t.id + "@focusflow", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ""),
      "DTSTART:" + t.date.replace(/-/g, "") + "T" + t.time.replace(":", "") + "00", "DURATION:PT15M", "SUMMARY:" + name);
    if (s) lines.push("RRULE:FREQ=" + s.repeat.toUpperCase());
    lines.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + name, "TRIGGER:PT0S", "END:VALARM", "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  const a = el("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  a.download = "focusflow-alarms.ics";
  a.click();
  toast("Open the downloaded file to add the alarms");
});
if (!PUSH_SERVER.includes("YOUR-SERVER")) extraButton("Turn on background alerts", enablePush);

/* ---------- Quotes ---------- */
function showQuote() {
  const s = streakInfo(), today = todayString();
  const todayDone = tasks.filter(t => t.date === today && t.done).length, pending = tasks.filter(t => t.date === today && !t.done).length;
  let pool;
  if (s.current >= 3) pool = ["You’re building something powerful. Keep your streak alive.", s.current + " days of showing up. That consistency matters.", "You are on a roll. Keep your next step small and steady."];
  else if (missed.includes(addDays(today, -1)) || (s.current === 0 && todayDone === 0 && pending > 0)) pool = ["A missed day does not erase your progress. Begin again gently.", "You do not need a perfect week. Just take the next step.", "Reset, breathe, and choose one small thing to finish."];
  else if (pending === 0 && todayDone > 0) pool = ["You did what you planned. Let yourself enjoy the win.", "A finished plan is proof that small steps work.", "Take a breath. You earned this moment."];
  else pool = quotes;
  let i = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && pool[i] === lastQuote) i = (i + 1) % pool.length;
  lastQuote = pool[i];
  $("quote").textContent = "“" + pool[i] + "”";
}

/* ---------- Greeting and clock ---------- */
function updateGreeting() {
  const now = new Date(), h = now.getHours();
  const g = h < 12 ? ["Good morning", "sun"] : h < 17 ? ["Good afternoon", "cloud-sun"] : ["Good evening", "moon"], h1 = $("greeting");
  if (h1.getAttribute("data-greet") !== g[0]) {
    const mark = iconEl(g[1]);
    mark.classList.add("ic-greet");
    h1.setAttribute("data-greet", g[0]);
    h1.textContent = "";
    h1.append(el("span", g[0]), mark);
  }
  $("dateTime").textContent = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " • " + now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" });
}

/* ---------- Start ---------- */
hydrateIcons();
applyTheme();
setInterval(applyTheme, 60000);
updateGreeting();
setInterval(updateGreeting, 1000);
showQuote();
setInterval(showQuote, 60000);
ensureRecurring();
renderTasks();
rewardsReady = true;
checkAlarms();
setInterval(checkAlarms, 10000);
setInterval(() => { if (ensureRecurring()) renderTasks(); }, 60000);
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

showTab("tasks");
if (PETS[read(PET_KEY)]) gameState.pet = read(PET_KEY);
Object.keys(BONUS_PETS).forEach(k => $("petSelect").add(new Option(BONUS_PETS[k][1] + " " + BONUS_PETS[k][0], k)));
renderGamification();
paintFace();
if (new Date().getHours() >= 20 && !reflections()[todayString()]) toast("How did today go?", { label: "Reflect", run: () => openPage(pages[2]) });
setTimeout(suggest, 1500);