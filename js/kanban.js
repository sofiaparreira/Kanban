/* =========================
   KANBAN 
========================= */

const confirmModal = document.querySelector(".confirm-modal");
const columnsContainer = document.querySelector(".columns");
const columns = columnsContainer.querySelectorAll(".column");

let currentTask = null;

/* -------------------------
   DRAG & DROP
------------------------- */
const handleDragover = (event) => {
  event.preventDefault();

  const draggedTask = document.querySelector(".dragging");
  const target = event.target.closest(".task, .tasks");

  if (!target || target === draggedTask) return;

  if (target.classList.contains("tasks")) {
    target.appendChild(draggedTask);
  } else {
    const { top, height } = target.getBoundingClientRect();
    const middle = top + height / 2;
    event.clientY < middle ? target.before(draggedTask) : target.after(draggedTask);
  }
};

const handleDragstart = (event) => {
  event.dataTransfer.setData("text/plain", "");
  requestAnimationFrame(() => event.target.classList.add("dragging"));
};

const handleDragend = (event) => {
  event.target.classList.remove("dragging");
};


/* -------------------------
   HELPERS: TEMPO RESTANTE
------------------------- */
const formatDateBR = (d) => {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};
const updateTimeLeft = (task) => {
  const dateEl = task.querySelector(".date");
  const dueDateStr = task.dataset.date || "";

  if (!dueDateStr || !dateEl) {
    dateEl.innerHTML = `<i class="fa-regular fa-calendar"></i> —`;
    return;
  }

  const dueDate = new Date(dueDateStr);
  if (isNaN(dueDate.getTime())) {
    dateEl.innerHTML = `<i class="fa-regular fa-calendar"></i> ${dueDateStr}`;
    return;
  }

  const today = new Date();
  dueDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((dueDate - today) / (1000 * 60 * 60 * 24));

  const dd = String(dueDate.getDate()).padStart(2, "0");
  const mm = String(dueDate.getMonth() + 1).padStart(2, "0");
  const yyyy = dueDate.getFullYear();
  const prettyDate = `${dd}/${mm}/${yyyy}`;
  if (diffDays > 0) {
    dateEl.innerHTML = `<i class="fa-regular fa-calendar"></i> ${prettyDate}, <span class="time-left upcoming">em ${diffDays}d</span>`;
  } else if (diffDays < 0) {
    const late = Math.abs(diffDays);
    dateEl.innerHTML = `<i class="fa-regular fa-calendar"></i> ${prettyDate}, <span class="time-left overdue">há ${late}d</span>`;
  } else {
    dateEl.innerHTML = `<i class="fa-regular fa-calendar"></i> ${prettyDate}, <span class="time-left today">Hoje</span>`;
  }
};

/* -------------------------
   CREATE TASK CARD
------------------------- */
const createTask = ({ title, description, priority, date, assignee = "", type, requester, department, requesterEmail }) => {
  const task = document.createElement("div");
  task.classList.add("task");
  task.draggable = true;

  task.dataset.priority = priority || "";
  task.dataset.type = type || "";
  task.dataset.date = date || "";
  task.dataset.desc = description || "";
  task.dataset.assignee = assignee || "";
  task.dataset.department = department || "";
  task.dataset.requesterEmail = requesterEmail || "";
  task.dataset.requester = requester || "";

  const av = assignee ? assignee.charAt(0).toUpperCase() : "";

  const priorityLabels = {
    high: "Alta prioridade",
    medium: "Média prioridade",
    low: "Baixa prioridade",
  };
  const priorityLabel = priorityLabels[priority] || priority || "";

  task.innerHTML = `
    <div class="task-content">
      <h3 class="task-title">${title}</h3>

      <div class="task-meta">
        <div class='type'>
          <h4>Tipo de chamado:</h4>
          <p>${type || ""}</p>
        </div>

        <div class="assignee">
          <div class="assignee-avatar">${av}</div>
          <span class="assignee-name">${assignee}</span>
        </div>

        <div class='priority priority-${priority}'>
          <span></span>
          ${priorityLabel}
        </div>

        <div class='d-flex gap-1'>
          <div class='date'>
            <i class="fa-regular fa-calendar "></i>
            ${date}
          </div>
</div>

    </div>
  `;

  task.addEventListener("dragstart", handleDragstart);
  task.addEventListener("dragend", handleDragend);

  updateTimeLeft(task);

  return task;
};


/* -------------------------
   EVENTOS GLOBAIS (click nas tasks, dragover)
------------------------- */
columnsContainer.querySelectorAll(".tasks").forEach((tasksEl) => {
  tasksEl.addEventListener("dragover", handleDragover);
});

columnsContainer.addEventListener("click", (event) => {
  const task = event.target.closest(".task");
  if (task && !task.classList.contains("dragging")) {
    openTaskDetails(task);
    return;
  }

  if (event.target.closest("[data-add]")) handleAdd(event);
  if (event.target.closest("[data-edit]")) handleEdit(event);
  if (event.target.closest("[data-delete]")) handleDelete(event);
});

/* -------------------------
   MODAL DE CONFIRMAÇÃO PARA EXCLUIR
------------------------- */
if (confirmModal) {
  confirmModal.addEventListener("submit", () => {
    if (currentTask) currentTask.remove();
    currentTask = null;
  });
  const cancelBtn = confirmModal.querySelector("#cancel");
  if (cancelBtn) cancelBtn.addEventListener("click", () => confirmModal.close());
  confirmModal.addEventListener("close", () => (currentTask = null));
}

/* ---- quantidade de tarefas por coluna ---- */
const updateTaskCount = (column) => {
  const count = column.querySelector(".tasks").children.length;
  const h3 = column.querySelector(".column-title h3");
  if (h3) h3.dataset.tasks = count;
};

columns.forEach((column) => {
  const observer = new MutationObserver(() => updateTaskCount(column));
  const tasksEl = column.querySelector(".tasks");
  if (tasksEl) observer.observe(tasksEl, { childList: true });
});


/* --- FETCH DAS TASKS NO JSON --- */
fetch("./tasks.json")
  .then(res => res.json())
  .then(tasksData => {
    tasksData.forEach((col, idx) => {
      col.forEach(task => {
        const el = createTask(task);
        const container = columns[idx].querySelector(".tasks");
        if (container) container.appendChild(el);
      });
    });
  })
  .catch(err => console.error("Erro ao carregar tasks:", err));


setInterval(() => {
  document.querySelectorAll(".task").forEach((t) => updateTimeLeft(t));
}, 1000 * 60 * 60);


/* -------------------------
   FIXED HORIZONTAL SCROLLBAR SYNC
------------------------- */
const fixedScrollEl = document.querySelector('.fixed-horizontal-scroll');
const fixedInner = fixedScrollEl ? fixedScrollEl.querySelector('.scroll-inner') : null;

const updateFixedScrollWidth = () => {
  if (!fixedInner || !columnsContainer) return;
  fixedInner.style.width = columnsContainer.scrollWidth + 'px';
};

if (fixedScrollEl && columnsContainer) {
  let isSyncing = false;
  let snapTimer = null;
  const originalSnap = getComputedStyle(columnsContainer).scrollSnapType || 'x proximity';

  const disableSnap = () => {
    columnsContainer.style.scrollSnapType = 'none';
    if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
  };

  const scheduleReenableSnap = (delay = 120) => {
    if (snapTimer) clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      columnsContainer.style.scrollSnapType = originalSnap;
      snapTimer = null;
    }, delay);
  };

  columnsContainer.addEventListener('scroll', () => {
    disableSnap();
    if (isSyncing) return;
    isSyncing = true;
    fixedScrollEl.scrollLeft = columnsContainer.scrollLeft;
    requestAnimationFrame(() => { isSyncing = false; scheduleReenableSnap(); });
  }, { passive: true });

  fixedScrollEl.addEventListener('scroll', () => {
    disableSnap();
    if (isSyncing) return;
    isSyncing = true;
    columnsContainer.scrollLeft = fixedScrollEl.scrollLeft;
    requestAnimationFrame(() => { isSyncing = false; scheduleReenableSnap(); });
  });

  fixedScrollEl.addEventListener('pointerdown', () => disableSnap(), { passive: true });
  fixedScrollEl.addEventListener('pointerup', () => scheduleReenableSnap(), { passive: true });
  fixedScrollEl.addEventListener('pointercancel', () => scheduleReenableSnap(), { passive: true });

  columnsContainer.addEventListener('pointerdown', () => disableSnap(), { passive: true });
  columnsContainer.addEventListener('pointerup', () => scheduleReenableSnap(), { passive: true });

  window.addEventListener('resize', updateFixedScrollWidth);
  const colsObserver = new MutationObserver(updateFixedScrollWidth);
  colsObserver.observe(columnsContainer, { childList: true, subtree: true, attributes: true });

  requestAnimationFrame(updateFixedScrollWidth);
}

