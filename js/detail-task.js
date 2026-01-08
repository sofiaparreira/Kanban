const DETAILS_TEMPLATE = ({ title, description, priority, type, assignee, status, requester, date, columnIndex, department, requesterEmail }) => {

  const priorityLabels = {
    high: "Alta prioridade",
    medium: "Média prioridade",
    low: "Baixa prioridade",
  };
  const priorityLabel = priorityLabels[priority] || priority || "";

  return `
    <div class="modal-content">
      <div class="d-flex justify-content-between align-items-center">
        <h1 class="detail-title">${title}</h1>

        <div class="d-flex align-items-center gap-2">
          <div class="btn-group">
            <button type="button" class="btn-details-top" data-bs-toggle="dropdown">
              <i class="fa-solid fa-ellipsis-vertical"></i>
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><button class="dropdown-item" data-edit>Editar</button></li>
              <li><button class="dropdown-item" data-delete>Excluir</button></li>
            </ul>
          </div>

          <button class="close-details btn-details-top" type="button">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>

      <div class="space-y-5 mt-3 container-info">
        <div class='' >
            <div class="date">
              <i class="fa-regular fa-calendar"></i>
              ${date}
            </div>
        </div>
        <div class='d-flex gap-2'>
          <div class="status-detail status-col-${columnIndex}">
            <span></span>
            ${status}
          </div>
          <div class='priority priority-${priority}'>
            <span></span>
            ${priorityLabel}
          </div>
        </div>
        

        <div class=''>
          <h4 class="
           mb-1">departmento:</h4>
          <p>${department}</p>
        </div>

        <div class=''>
          <h4 class="
           mb-1">Tipo de chamado:</h4>
          <p>${type}</p>
        </div>

        

        <div class='row'> 
          <div class='col-md-6'>
              <div class='d-flex gap-2 align-items-center '>
                <i class="fa-solid fa-user fa-xs"></i>
                <h4>Solicitante: </h4>
              </div>

              <div class='container-user'>
                  <span class='detail-avatar'>${requester[0]}</span>
                  <div>
                    <p>${requester}</p>
                    <p class='requester-email'>${requesterEmail}</p>
                  </div>
                  
              </div>
            </div>
        
        <div class='col-md-6'>
           <div class='d-flex gap-2 align-items-center '>
                <i class="fa-solid fa-user fa-xs"></i>
                <h4>Responsável: </h4>
              </div>

              <div class='container-user'>
                  <span class='detail-avatar' >${assignee[0]}</span>
                 <div>
                <p>${assignee}</p>
                <p class='requester-email'>dfas@gmail.com</p>
              </div>
              </div>
           </div>  
        </div>      
              
    
        <div>
          <h4 class="mb-1">Descrição:</h4>
          <textarea readonly>${description}</textarea>
        </div>

        <div>

          <h4 class="mb-1">Documentos: </h4>
          <div class='document-item'>
            <div class='d-flex gap-2 align-items-center'>
              <i class="fa-regular fa-file-lines"></i>
              nome_documento.pdf
            </div>
            <a>Baixar</a>
          </div>

        </div>

      </div>


    </div>
  `;
};
const getDetailsDialog = () => {
  let dialog = document.querySelector(".task-details-modal");

  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.className = "task-details-modal";
    document.body.appendChild(dialog);
  }

  return dialog;
};
const openTaskDetails = (task) => {
  if (!task) return;

  const dialog = getDetailsDialog();

  const props = {
    title: task.querySelector(".task-title")?.innerText || "",
    description: task.dataset.desc || "",
    priority: task.dataset.priority || "",
    type: task.dataset.type || "",
    assignee: task.dataset.assignee || "",
    requester: task.dataset.requester || "",
    date: task.dataset.date || "",
    department: task.dataset.department || "",
    requesterEmail: task.dataset.requesterEmail || "",
    status: getTaskStatus(task),
    columnIndex: task.closest('.column')?.dataset.columnIndex ?? '0'
  };

  dialog.innerHTML = DETAILS_TEMPLATE(props);
  dialog.currentTaskElement = task;

  dialog.dataset.date = props.date || "";

  if (typeof updateTimeLeft === "function") {
    updateTimeLeft(dialog);
  }

  bindDetailsEvents(dialog);
  dialog.showModal();
};

const bindDetailsEvents = (dialog) => {
  dialog.querySelector(".close-details")?.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  dialog.querySelector("[data-delete]")?.addEventListener("click", () => {
    currentTask = dialog.currentTaskElement;

    if (confirmModal && currentTask) {
      confirmModal.querySelector(".preview").innerText =
        currentTask.querySelector(".task-title").innerText;

      confirmModal.showModal();
    }

    dialog.close();
  });

  dialog.querySelector("[data-edit]")?.addEventListener("click", () => {
    const task = dialog.currentTaskElement;
    if (!task) return;

    if (typeof handleEdit === "function") {
      handleEdit({ target: task });
    }

    dialog.close();
  });
};


const getTaskStatus = (task) => {
  const column = task.closest(".column");
  if (!column) return "Sem status";

  const titleEl = column.querySelector(".column-title h3");
  return titleEl ? titleEl.innerText.trim() : "Sem status";
};

/* remover espaço do status */
const normalizeStatus = (status) =>
  status.toLowerCase().replace(/\s+/g, "-");
