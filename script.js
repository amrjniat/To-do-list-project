const STORAGE_KEY = "to-do-list-tasks";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const allCount = document.querySelector("#allCount");
const activeCount = document.querySelector("#activeCount");
const completedCount = document.querySelector("#completedCount");
const progressBar = document.querySelector("#progressBar");
const progressText = document.querySelector("#progressText");
const listTitle = document.querySelector("#listTitle");
const clearCompleted = document.querySelector("#clearCompleted");
const editModal = document.querySelector("#editModal");
const editForm = document.querySelector("#editForm");
const editInput = document.querySelector("#editInput");

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeText(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function render() {
  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  allCount.textContent = tasks.length;
  activeCount.textContent = tasks.filter((task) => !task.completed).length;
  completedCount.textContent = tasks.filter((task) => task.completed).length;

  const percentage = tasks.length
    ? Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100)
    : 0;
  progressBar.style.width = `${percentage}%`;
  progressText.textContent = `${percentage}%`;

  if (!filteredTasks.length) {
    taskList.innerHTML = `
      <div class="empty-state">
        <div><span>○</span>لا توجد مهام هنا</div>
      </div>`;
    return;
  }

  taskList.innerHTML = filteredTasks.map((task) => `
    <article class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
      <button class="check-button" type="button" data-action="toggle" aria-label="${task.completed ? "إلغاء الإكمال" : "إكمال المهمة"}">
        ${task.completed ? "✓" : ""}
      </button>
      <span class="task-name">${escapeText(task.text)}</span>
      <div class="task-actions">
        <button class="icon-button" type="button" data-action="edit" aria-label="تعديل">✎</button>
        <button class="icon-button delete" type="button" data-action="delete" aria-label="حذف">🗑</button>
      </div>
    </article>
  `).join("");
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: Date.now().toString(),
    text,
    completed: false,
    createdAt: new Date().toISOString()
  });
  taskInput.value = "";
  saveTasks();
  render();
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const item = button.closest(".task-item");
  const id = item.dataset.id;
  const action = button.dataset.action;

  if (action === "toggle") {
    const task = tasks.find((entry) => entry.id === id);
    task.completed = !task.completed;
  }

  if (action === "delete") {
    tasks = tasks.filter((entry) => entry.id !== id);
  }

  if (action === "edit") {
    const task = tasks.find((entry) => entry.id === id);
    editingId = id;
    editInput.value = task.text;
    editModal.classList.add("open");
    editModal.setAttribute("aria-hidden", "false");
    editInput.focus();
  }

  saveTasks();
  render();
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((filter) => filter.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    const filterTitles = {
      all: "كل المهام",
      active: "قيد التنفيذ",
      completed: "مكتمل"
    };
    listTitle.textContent = filterTitles[currentFilter];
    render();
  });
});

clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

function closeEditModal() {
  editModal.classList.remove("open");
  editModal.setAttribute("aria-hidden", "true");
  editingId = null;
}

editForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = editInput.value.trim();
  if (!text) {
    editInput.focus();
    return;
  }
  const task = tasks.find((entry) => entry.id === editingId);
  if (task) task.text = text;
  saveTasks();
  closeEditModal();
  render();
});

document.querySelector("#closeModal").addEventListener("click", closeEditModal);
document.querySelector("#cancelEdit").addEventListener("click", closeEditModal);
editModal.addEventListener("click", (event) => {
  if (event.target === editModal) closeEditModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeEditModal();
});

document.querySelector("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("to-do-list-theme", document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem("to-do-list-theme") === "dark") {
  document.body.classList.add("dark");
}

document.querySelector("#todayLabel").textContent = new Intl.DateTimeFormat("ar", {
  weekday: "long",
  day: "numeric",
  month: "long"
}).format(new Date());

render();
