const STORAGE_KEY = "3rk-health-dashboard";
const WATER_GOAL = 8;
const WORKOUT_MINUTES = 25;

function currentWeekStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const todayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

function readState() {
  const initial = { date: todayKey(), water: 0, workouts: 0, workoutDates: [], completedToday: false };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return initial;
    return {
      date: todayKey(),
      water: saved.date === todayKey() && Number.isInteger(saved.water) ? Math.min(WATER_GOAL, Math.max(0, saved.water)) : 0,
      workouts: Number.isInteger(saved.workouts) ? Math.max(0, saved.workouts) : 0,
      workoutDates: Array.isArray(saved.workoutDates) ? saved.workoutDates.filter((date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) : [],
      completedToday: saved.date === todayKey() && saved.completedToday === true
    };
  } catch (error) {
    console.warn("Could not read saved 3rk Health progress.", error);
    return initial;
  }
}

let state = readState();
let toastTimer;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Could not save 3rk Health progress.", error);
    showToast("Progress could not be saved on this device.");
  }
}

function updateDashboard() {
  const movement = state.completedToday ? WORKOUT_MINUTES : 0;
  const movementPercent = Math.min(100, Math.round((movement / 45) * 100));
  const weekStart = currentWeekStart();
  const weekSessions = new Set(state.workoutDates.filter((date) => date >= weekStart && date <= todayKey())).size;
  document.querySelector("#movement-count").textContent = movement;
  document.querySelector("#movement-percent").textContent = `${movementPercent}%`;
  document.querySelector("#movement-bar").style.width = `${movementPercent}%`;
  document.querySelector("#progress-minutes").innerHTML = `${movement}<small> min</small>`;
  document.querySelector("#progress-workouts").textContent = state.workouts;
  document.querySelector("#water-count").textContent = state.water;
  document.querySelector("#nutrition-water-count").textContent = state.water;
  document.querySelector("#nutrition-water-bar").style.width = `${(state.water / WATER_GOAL) * 100}%`;
  document.querySelector("#week-completed").innerHTML = `${Math.min(weekSessions, 4)} <small>/ 4 sessions</small>`;
  document.querySelector("#week-progress-bar").style.width = `${Math.min(100, (weekSessions / 4) * 100)}%`;

  const glasses = document.querySelector("#water-glasses");
  glasses.replaceChildren(...Array.from({ length: WATER_GOAL }, (_, index) => {
    const glass = document.createElement("i");
    if (index < state.water) glass.classList.add("filled");
    return glass;
  }));
  glasses.setAttribute("aria-label", `${state.water} of ${WATER_GOAL} glasses of water logged`);
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function addWater() {
  if (state.water >= WATER_GOAL) {
    showToast("You’ve reached today’s hydration goal. Nicely done!");
    return;
  }
  state.water += 1;
  saveState();
  updateDashboard();
  showToast(state.water === WATER_GOAL ? "Daily hydration goal reached. Great work!" : "Water logged. Keep feeling good!");
}

const viewLabels = { dashboard: "Overview", workouts: "Workouts", progress: "My progress", nutrition: "Nutrition" };

function showView(view, updateHash) {
  if (!Object.hasOwn(viewLabels, view)) return;
  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.hidden = panel.id !== `view-${view}`;
  });
  document.querySelectorAll(".nav-link").forEach((link) => {
    const active = link.dataset.view === view;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.querySelector("#page-label").textContent = viewLabels[view];
  if (updateHash) history.replaceState(null, "", `#${view}`);
}

const workoutDialog = document.querySelector("#workout-dialog");

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view, true));
});

document.querySelectorAll("[data-start-workout]").forEach((button) => {
  button.addEventListener("click", () => workoutDialog.showModal());
});

document.querySelector("#add-water").addEventListener("click", addWater);
document.querySelector("#nutrition-add-water").addEventListener("click", addWater);
document.querySelector(".notification-button").addEventListener("click", () => showToast("You’re all caught up. Keep taking care of yourself."));

document.querySelector("#complete-workout").addEventListener("click", () => {
  if (!state.completedToday) {
    state.completedToday = true;
    state.workouts += 1;
    state.workoutDates.push(todayKey());
  }
  saveState();
  updateDashboard();
  workoutDialog.close();
  showToast("Session complete. Take a moment to feel proud.");
});

const formattedDate = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
document.querySelector("#today-date").textContent = formattedDate.format(new Date());
document.querySelector("#day-hello").textContent = `${new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(new Date()).toUpperCase()}, YOUR WAY`;
updateDashboard();
showView(location.hash.slice(1) || "dashboard", false);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.warn("Could not register offline support.", error);
  });
}
