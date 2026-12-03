const STORAGE_KEY = "tasks";

// All app state lives in these two variables
let tasks = load();
let filter = "all";

const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const emptyBox = document.getElementById("empty");
const emptyText = document.getElementById("empty-text");
const count = document.getElementById("count");
const clearButton = document.getElementById("clear");
const filterBar = document.querySelector(".filters");

const statTotal = document.getElementById("stat-total");
const statActive = document.getElementById("stat-active");
const statDone = document.getElementById("stat-done");
const progressText = document.getElementById("progress-text");
const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");
const progressTrack = document.querySelector(".progress-track");

// ---------- Storage ----------

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(data)) return [];
    // Keep only well-formed tasks, so bad data can never break the page
    return data
      .filter((t) => t && typeof t.id === "number" && typeof t.text === "string")
      .map((t) => ({ id: t.id, text: t.text, done: Boolean(t.done) }));
  } catch (error) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Could not save tasks:", error);
  }
}

// ---------- Rendering ----------

function visibleTasks() {
  if (filter === "active") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

function renderList() {
  list.replaceChildren();

  visibleTasks().forEach((task) => {
    const li = document.createElement("li");
    li.dataset.id = task.id;
    li.className = task.done ? "done" : "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = "task-" + task.id;
    checkbox.checked = task.done;

    const label = document.createElement("label");
    label.htmlFor = checkbox.id;
    label.textContent = task.text; // textContent keeps user text safe

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete";
    del.setAttribute("aria-label", "Delete task: " + task.text);

    li.append(checkbox, label, del);
    list.append(li);
  });

  const messages = {
    all: "No tasks yet. Add your first one above.",
    active: "Nothing left to do. Nice work!",
    done: "No completed tasks yet.",
  };
  const showEmpty = visibleTasks().length === 0;
  emptyBox.hidden = !showEmpty;
  emptyText.textContent = showEmpty ? messages[filter] : "";
}

function renderSummary() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const left = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  statTotal.textContent = total;
  statActive.textContent = left;
  statDone.textContent = done;

  count.textContent = left + (left === 1 ? " task left" : " tasks left");
  clearButton.disabled = done === 0;

  progressText.textContent = done + " of " + total + " completed";
  progressPercent.textContent = percent + "%";
  progressFill.style.width = percent + "%";
  progressTrack.setAttribute("aria-valuenow", String(percent));
}

function renderFilters() {
  filterBar.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });
}

function render() {
  renderList();
  renderSummary();
  renderFilters();
}

// ---------- Events ----------

// Pressing Enter in the input also submits the form
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

// Escape clears whatever is typed in the input
input.addEventListener("keydown", (event) => {
  if (event.key === "Escape") input.value = "";
});

// Event delegation: one listener for every checkbox and Delete button
list.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (event.target.closest(".delete")) {
    tasks = tasks.filter((t) => t.id !== id);
  } else if (event.target.matches('input[type="checkbox"]')) {
    tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  } else {
    return;
  }
  save();
  render();
});

filterBar.addEventListener("click", (event) => {
  const chosen = event.target.dataset.filter;
  if (!chosen) return;
  filter = chosen;
  render();
});

clearButton.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  save();
  render();
});

// Show today's date in the header
document.getElementById("today").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

render();