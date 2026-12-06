const DEFAULT_TASKS = [
  { id: 1, title: "Initialize GitHub repo & build dashboard HTML", owner: "Ruthvik K (member-1)", priority: "High", due: "2026-12-04", done: true },
  { id: 2, title: "Design responsive dark/light CSS card system", owner: "Rabiya M (member-2)", priority: "Medium", due: "2026-12-04", done: true },
  { id: 3, title: "Implement LocalStorage state, filters & JSON export", owner: "Tejashwini S (member-3)", priority: "High", due: "2026-12-04", done: true },
  { id: 4, title: "Create Team & Git Workflow documentation page", owner: "Nishanth M (member-4)", priority: "Medium", due: "2026-12-05", done: false }
];

let tasks = JSON.parse(localStorage.getItem('git_pro_tasks')) || DEFAULT_TASKS;
let currentFilter = 'all';

const board = document.getElementById('taskBoard');
const searchInput = document.getElementById('searchInput');

function saveAndRender() {
  localStorage.setItem('git_pro_tasks', JSON.stringify(tasks));
  updateKPIs();
  renderBoard();
}

function updateKPIs() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;
  const high = tasks.filter(t => t.priority === 'High' && !t.done).length;
  document.getElementById('kpiTotal').textContent = total;
  document.getElementById('kpiDone').textContent = total ? Math.round((completed / total) * 100) + '%' : '0%';
  document.getElementById('kpiHigh').textContent = high;
}

function renderBoard() {
  const query = searchInput.value.toLowerCase();
  const filtered = tasks.filter(t => {
    const matchesStatus = currentFilter === 'all' || (currentFilter === 'completed' ? t.done : !t.done);
    const matchesQuery = t.title.toLowerCase().includes(query) || t.owner.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  board.innerHTML = filtered.map(t => `
    <article class="task-card ${t.done ? 'done' : ''}">
      <div>
        <div class="card-top">
          <span class="pill pill-${t.priority}">${t.priority}</span>
          <span class="task-meta">Due: ${t.due || 'N/A'}</span>
        </div>
        <p class="task-title" style="margin: 0.65rem 0 0.35rem;">${t.title}</p>
        <p class="task-meta">Assigned: <strong>${t.owner}</strong></p>
      </div>
      <div class="card-actions">
        <button class="btn-ghost" onclick="toggleTask(${t.id})">${t.done ? 'Reopen' : '✓ Complete'}</button>
        <button class="btn-ghost" onclick="deleteTask(${t.id})">Delete</button>
      </div>
    </article>
  `).join('');
}

document.getElementById('addBtn').addEventListener('click', () => {
  const input = document.getElementById('taskInput');
  if (!input.value.trim()) return;
  tasks.unshift({
    id: Date.now(),
    title: input.value.trim(),
    owner: document.getElementById('ownerSelect').value,
    priority: document.getElementById('prioritySelect').value,
    due: document.getElementById('dueDateInput').value || '2026-12-06',
    done: false
  });
  input.value = '';
  saveAndRender();
});

window.toggleTask = (id) => {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  saveAndRender();
};

window.deleteTask = (id) => {
  tasks = tasks.filter(t => t.id !== id);
  saveAndRender();
};

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderBoard();
  });
});

searchInput.addEventListener('input', renderBoard);

document.getElementById('themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('light-mode');
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'GIT_Pro_Sprint_Report.json';
  a.click();
});

saveAndRender();