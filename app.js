const DEFAULT_TASKS = [
  { id: 1, title: "Design Command Center HTML Layout", owner: "Ruthvik", priority: "High", due: "2026-12-10", done: true },
  { id: 2, title: "Build Responsive CSS Grid & Dark Theme", owner: "Rabiya", priority: "High", due: "2026-12-11", done: true },
  { id: 3, title: "Implement Dynamic KPI & Filter Engine", owner: "Tejashwini", priority: "Medium", due: "2026-12-12", done: false },
  { id: 4, title: "Author Team & Git Topology Architecture Page", owner: "Nishanth", priority: "Low", due: "2026-12-13", done: false }
];

let tasks = JSON.parse(localStorage.getItem("git_pro_tasks")) || DEFAULT_TASKS;
let currentFilter = "all";
let searchQuery = "";

const taskBoard = document.getElementById("taskBoard");
const taskForm = document.getElementById("taskForm");
const searchInput = document.getElementById("searchInput");

function saveAndRender() {
  localStorage.setItem("git_pro_tasks", JSON.stringify(tasks));
  updateKPIs();
  renderBoard();
}

function updateKPIs() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;
  const high = tasks.filter(t => t.priority === "High" && !t.done).length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completionRate").textContent = `${rate}%`;
  document.getElementById("highPriorityCount").textContent = high;
}

function renderBoard() {
  const filtered = tasks.filter(task => {
    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "completed" && task.done) ||
      (currentFilter === "pending" && !task.done);
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery) ||
      task.owner.toLowerCase().includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    taskBoard.innerHTML = `<p style="color: var(--muted);">No matching sprint tasks found.</p>`;
    return;
  }

  taskBoard.innerHTML = filtered.map(task => `
    <article class="task-card ${task.done ? "completed" : ""}">
      <div class="task-header">
        <span class="tag tag-${task.priority.toLowerCase()}">${task.priority}</span>
        <span class="meta">Due: ${task.due}</span>
      </div>
      <h4>${task.title}</h4>
      <p class="meta">Assigned to: <strong>${task.owner}</strong></p>
      <div class="task-actions">
        <button class="btn-sm" onclick="toggleTask(${task.id})">
          ${task.done ? "Reopen" : "✓ Complete"}
        </button>
        <button class="btn-sm btn-danger" onclick="deleteTask(${task.id})">Delete</button>
      </div>
    </article>
  `).join("");
}

window.toggleTask = (id) => {
  tasks = tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t));
  saveAndRender();
};

window.deleteTask = (id) => {
  tasks = tasks.filter(t => t.id !== id);
  saveAndRender();
};

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const newTask = {
    id: Date.now(),
    title: document.getElementById("taskTitle").value.trim(),
    owner: document.getElementById("taskAssignee").value,
    priority: document.getElementById("taskPriority").value,
    due: document.getElementById("taskDue").value,
    done: false
  };
  tasks.unshift(newTask);
  taskForm.reset();
  saveAndRender();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderBoard();
  });
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  renderBoard();
});

// Export JSON Sprint Snapshot
document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "GIT_Pro_Sprint_Report.json";
  a.click();
  URL.revokeObjectURL(url);
});

// Import JSON Sprint Snapshot
document.getElementById("importBtn").addEventListener("click", () => {
  document.getElementById("importFile").click();
});

document.getElementById("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);
      const valid = Array.isArray(imported) && imported.every(
        t => t && typeof t.title === "string" && typeof t.owner === "string"
      );

      if (valid) {
        tasks = imported;
        saveAndRender();
        alert(`Imported ${tasks.length} sprint task(s) successfully!`);
      } else {
        alert("Invalid sprint JSON format. Expected an array of task objects.");
      }
    } catch {
      alert("Could not read file. Make sure it is a valid .json file.");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
});

// Theme Toggle
document.getElementById("themeToggle").addEventListener("click", () => {
  const isLight = document.body.getAttribute("data-theme") === "light";
  document.body.setAttribute("data-theme", isLight ? "dark" : "light");
});

saveAndRender();