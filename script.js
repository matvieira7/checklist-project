document.addEventListener("DOMContentLoaded", () => {
  const checklist = document.getElementById("checklist");
  const saveBtn = document.getElementById("saveBtn");
  const status = document.getElementById("status");
  const addBtn = document.getElementById("addBtn");
  const newItemInput = document.getElementById("newItemInput");

  const progressBar = document.getElementById("progress-bar");
  const progressPercent = document.getElementById("progress-percent");
  const remainingNumbers = document.getElementById("remaining-numbers");

  const exportBtn = document.getElementById("exportBtn");
  const importBtn = document.getElementById("importBtn");
  const importInput = document.getElementById("importInput");

  const hideCompletedCheckbox = document.getElementById("hideCompleted");
  const priorityFilter = document.getElementById("priorityFilter");
  const priorityCountersDiv = document.getElementById("priorityCounters");

  let dragItem = null, placeholder = null, offsetY = 0;

  let dueFilter = document.getElementById("dueFilter");
  if (!dueFilter) {
    dueFilter = document.createElement("select");
    dueFilter.id = "dueFilter";
    ["Todos os prazos", "Hoje", "Amanhã", "Próximos 7 dias", "Vencidos"].forEach(opt => {
      const option = document.createElement("option");
      option.value = opt;
      option.textContent = opt;
      dueFilter.appendChild(option);
    });
    checklist.parentNode.insertBefore(dueFilter, checklist);
  }

  function applyDueFilter() {
    const now = new Date();
    const selectedDue = dueFilter.value;
    const selectedPriority = priorityFilter.value;

    checklist.querySelectorAll("li").forEach(li => {
      const dueInput = li.querySelector("input[type='date']");
      const priority = li.querySelector("select").value;

      let show = true;

      if (!dueInput || !dueInput.value) {
        if (selectedDue !== "Todos os prazos") show = false;
      } else {
        const dueDate = new Date(dueInput.value);
        switch (selectedDue) {
          case "Hoje":
            show = dueDate.toDateString() === now.toDateString();
            break;
          case "Amanhã":
            const tomorrow = new Date();
            tomorrow.setDate(now.getDate() + 1);
            show = dueDate.toDateString() === tomorrow.toDateString();
            break;
          case "Próximos 7 dias":
            const weekLater = new Date();
            weekLater.setDate(now.getDate() + 7);
            show = dueDate >= now && dueDate <= weekLater;
            break;
          case "Vencidos":
            show = dueDate < now;
            break;
        }
      }

      if (hideCompletedCheckbox.checked && li.classList.contains("completed")) show = false;
      if (selectedPriority !== "all" && priority !== selectedPriority) show = false;

      li.style.display = show ? "flex" : "none";
    });
  }

  function applyPriorityFilter() {
    applyDueFilter();
    updatePriorityCounters();
  }

  priorityFilter.addEventListener("change", applyPriorityFilter);
  hideCompletedCheckbox.addEventListener("change", applyPriorityFilter);
  dueFilter.addEventListener("change", applyDueFilter);

  function updateNumbers() {
    const items = checklist.querySelectorAll("li");
    items.forEach((li, index) => {
      const title = li.querySelector(".item-title");
      const originalText = title.dataset.name;
      title.textContent = `${index + 1}. ${originalText}`;
    });
  }

  function updateProgress() {
    const items = Array.from(checklist.querySelectorAll("li"));
    if (!items.length) {
      progressPercent.textContent = "0%";
      remainingNumbers.innerHTML = "";
      const fill = progressBar.querySelector('.fill-bar');
      if (fill) fill.style.width = "0%";

      progressPercent.style.color = document.body.classList.contains("dark") ? "white" : "black";
      return;
    }

    const completedCount = items.filter(li => li.querySelector(".item-checkbox").checked).length;
    const percent = Math.round((completedCount / items.length) * 100);

    let fill = progressBar.querySelector('.fill-bar');
    if (!fill) {
      fill = document.createElement('div');
      fill.classList.add('fill-bar');
      fill.style.height = "100%";
      fill.style.width = percent + "%";
      fill.style.backgroundColor = "#4cc744";
      fill.style.transition = "width 0.4s ease";
      fill.style.borderRadius = "5px 0 0 5px";
      fill.style.position = "absolute";
      fill.style.left = 0;
      fill.style.top = 0;
      progressBar.appendChild(fill);
    } else fill.style.width = percent + "%";

    progressPercent.textContent = percent + "%";
    remainingNumbers.innerHTML = "";
    items.forEach((li, idx) => {
      if (!li.querySelector(".item-checkbox").checked) {
        const span = document.createElement("div");
        span.textContent = idx + 1;
        remainingNumbers.appendChild(span);
      }
    });
  }

  function updatePriorityCounters() {
    const counters = { alta: 0, media: 0, baixa: 0 };
    checklist.querySelectorAll("li").forEach(li => {
      const checkbox = li.querySelector(".item-checkbox");
      const priority = li.querySelector("select").value;
      if (!checkbox.checked) counters[priority]++;
    });
    priorityCountersDiv.textContent = `Alta: ${counters.alta} | Média: ${counters.media} | Baixa: ${counters.baixa}`;
  }

  function getRandomDarkVividColor() {
    const channels = [0, 0, 0].map(() => Math.floor(Math.random() * 156 + 50));
    for (let i = channels.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [channels[i], channels[j]] = [channels[j], channels[i]];
    }
    return `rgb(${channels[0]},${channels[1]},${channels[2]})`;
  }

  function createItem(name, checked = false, note = "", color = null, priority = "baixa", dueDate = "") {
    const li = document.createElement("li");
    li.classList.add("enter");
    setTimeout(() => li.classList.add("enter-active"), 10);

    const title = document.createElement("span");
    title.className = "item-title";
    title.dataset.name = name;
    title.textContent = name;

    li.style.backgroundColor = color || getRandomDarkVividColor();

    const mainRow = document.createElement("div");
    mainRow.className = "main-row";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "item-checkbox";
    checkbox.checked = checked;

    const textarea = document.createElement("textarea");
    textarea.placeholder = "Observações...";
    textarea.value = note;

    function autoResize() {
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + "px";
      textarea.style.overflowY = textarea.scrollHeight > 150 ? "auto" : "hidden";
    }
    textarea.addEventListener("input", autoResize);
    autoResize();

    const priorityGroup = document.createElement("div");
    priorityGroup.className = "priority-group";
    const priorityLabel = document.createElement("label");
    priorityLabel.textContent = "Prioridade:";
    priorityGroup.appendChild(priorityLabel);
    const selectPriority = document.createElement("select");
    ["alta","media","baixa"].forEach(p => {
      const option = document.createElement("option");
      option.value = p;
      option.textContent = p.charAt(0).toUpperCase() + p.slice(1);
      if (p === priority) option.selected = true;
      selectPriority.appendChild(option);
    });
    priorityGroup.appendChild(selectPriority);

    const dueGroup = document.createElement("div");
    dueGroup.className = "due-group";
    const dueLabel = document.createElement("label");
    dueLabel.textContent = "Data do prazo:";
    dueGroup.appendChild(dueLabel);
    const dueDateInput = document.createElement("input");
    dueDateInput.type = "date";
    dueDateInput.value = dueDate;
    dueGroup.appendChild(dueDateInput);

    function updateDueColor() {
      if (!dueDateInput.value) return li.style.borderLeft = "";
      const today = new Date();
      const itemDate = new Date(dueDateInput.value);
      if (itemDate < today) li.style.borderLeft = "5px solid red";
      else if ((itemDate - today) / (1000*60*60*24) <= 2) li.style.borderLeft = "5px solid orange";
      else li.style.borderLeft = "5px solid green";
    }
    dueDateInput.addEventListener("change", updateDueColor);
    updateDueColor();

    const actions = document.createElement("div");
    actions.className = "actions";
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Excluir";
    deleteBtn.className = "deleteBtn";
    deleteBtn.addEventListener("click", () => {
      li.classList.add("exit");
      setTimeout(() => {
        li.remove();
        updateNumbers();
        updateProgress();
        updatePriorityCounters();
      }, 400);
    });
    actions.appendChild(deleteBtn);

    mainRow.appendChild(checkbox);
    mainRow.appendChild(textarea);
    mainRow.appendChild(priorityGroup);
    mainRow.appendChild(dueGroup);

    li.appendChild(title);
    li.appendChild(mainRow);
    li.appendChild(actions);
    checklist.appendChild(li);

    updateNumbers();
    updateProgress();
    updatePriorityCounters();

    function updateCompleted() {
      if (checkbox.checked) li.classList.add("completed");
      else li.classList.remove("completed");
      applyPriorityFilter();
      updateProgress();
      updatePriorityCounters();
    }
    checkbox.addEventListener("change", updateCompleted);
    updateCompleted();

    li.addEventListener("mousedown", (e) => {
      if (["TEXTAREA","INPUT","BUTTON","SELECT"].includes(e.target.tagName)) return;
      dragItem = li;
      offsetY = e.clientY - li.getBoundingClientRect().top;

      placeholder = document.createElement("li");
      placeholder.className = "placeholder";
      placeholder.style.height = `${li.offsetHeight}px`;
      checklist.insertBefore(placeholder, li.nextSibling);

      li.style.position = "absolute";
      li.style.width = `${li.offsetWidth}px`;
      li.style.pointerEvents = "none";
      li.style.zIndex = "1000";

      moveAt(e.pageY);
    });

    function moveAt(pageY) {
      li.style.top = `${pageY - offsetY}px`;
      li.style.left = `${checklist.getBoundingClientRect().left}px`;
    }

    function onMouseMove(e) {
      moveAt(e.pageY);
      const items = Array.from(checklist.querySelectorAll("li:not(.placeholder)"));
      for (let item of items) {
        const rect = item.getBoundingClientRect();
        const middle = rect.top + rect.height / 2;
        if (e.clientY < middle) {
          checklist.insertBefore(placeholder, item);
          break;
        } else checklist.appendChild(placeholder);
      }
    }

    function onMouseUp() {
      if (!dragItem) return;
      dragItem.style.position = "";
      dragItem.style.top = "";
      dragItem.style.left = "";
      dragItem.style.width = "";
      dragItem.style.pointerEvents = "";
      dragItem.style.zIndex = "";
      checklist.insertBefore(dragItem, placeholder);
      placeholder.remove();
      dragItem = null;
      updateNumbers();
      updateProgress();
      updatePriorityCounters();

      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    }

    li.addEventListener("mousedown", (e) => {
      if (["TEXTAREA","INPUT","BUTTON","SELECT"].includes(e.target.tagName)) return;
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    });
  }

  if (localStorage.getItem("checklist")) {
    const data = JSON.parse(localStorage.getItem("checklist"));
    data.forEach(item => createItem(item.name, item.checked, item.note, item.color, item.priority || "baixa", item.dueDate || ""));
  }

  addBtn.addEventListener("click", () => {
    const name = newItemInput.value.trim();
    if (name) {
      createItem(name);
      newItemInput.value = "";
    }
  });

  newItemInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addBtn.click();
  });

  saveBtn.addEventListener("click", () => {
    const items = [];
    checklist.querySelectorAll("li").forEach(li => {
      if (li.classList.contains("placeholder")) return;
      const name = li.querySelector(".item-title").dataset.name;
      const checked = li.querySelector(".item-checkbox").checked;
      const note = li.querySelector("textarea").value;
      const color = li.style.backgroundColor;
      const priority = li.querySelector("select").value;
      const dueDate = li.querySelector("input[type='date']").value;
      items.push({ name, checked, note, color, priority, dueDate });
    });
    localStorage.setItem("checklist", JSON.stringify(items));

    status.textContent = "Checklist salvo com sucesso!";
    status.classList.add("show");
    setTimeout(() => {
      status.classList.remove("show");
      setTimeout(() => status.textContent = "", 400);
    }, 2000);

    updateProgress();
    updatePriorityCounters();
  });

  exportBtn.addEventListener("click", () => {
    const format = prompt("Digite 'excel' ou 'word' para exportar:").toLowerCase();
    const items = JSON.parse(localStorage.getItem("checklist") || "[]");
    if (!items.length) return alert("Nada para exportar");

    if (format === "excel") {
      const ws_data = [["#", "Tarefa", "Observações", "Prioridade", "Prazo"]];
      items.forEach((i, idx) => ws_data.push([idx + 1, i.name, i.note, i.priority, i.dueDate]));
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(ws_data);
      // Ajusta colunas automaticamente
      const colWidths = ws_data[0].map((_, i) => {
        let maxLength = 10;
        ws_data.forEach(row => {
          const cell = row[i] ? row[i].toString() : "";
          maxLength = Math.max(maxLength, cell.length + 2);
        });
        return { wch: maxLength };
      });
      ws['!cols'] = colWidths;
      XLSX.utils.book_append_sheet(wb, ws, "Checklist");
      XLSX.writeFile(wb, "checklist.xlsx");
    } else if (format === "word") {
  let content = "<html><head><meta charset='UTF-8'></head><body>";
  items.forEach((i, idx) => {
    content += `<h2>${idx + 1}. ${i.name}</h2>`;
    content += `<p>Observações: ${i.note}</p>`;
    content += `<p>Prioridade: ${i.priority}</p>`;
    content += `<p>Prazo: ${i.dueDate}</p>`;
    content += "<hr>";
  });
  content += "</body></html>";

  const blob = new Blob([content], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "checklist.doc";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
  });

  importBtn.addEventListener("click", () => importInput.click());
  importInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem("checklist", reader.result);
      location.reload();
    };
    reader.readAsText(file);
  });

  const themeBtn = document.getElementById("themeBtn");
  if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
  });

  const searchInput = document.createElement("input");
  searchInput.id = "searchInput";
  searchInput.placeholder = "Buscar...";
  checklist.parentNode.insertBefore(searchInput, checklist);

  searchInput.addEventListener("input", () => {
    const keyword = searchInput.value.toLowerCase();
    checklist.querySelectorAll("li").forEach(li => {
      const title = li.querySelector(".item-title").textContent.toLowerCase();
      const note = li.querySelector("textarea").value.toLowerCase();
      const matches = title.includes(keyword) || note.includes(keyword);
      let show = matches;
      if (hideCompletedCheckbox.checked && li.classList.contains("completed")) show = false;
      const selected = priorityFilter.value;
      if (selected !== "all" && li.querySelector("select").value !== selected) show = false;
      li.style.display = show ? "flex" : "none";
    });
  });
});