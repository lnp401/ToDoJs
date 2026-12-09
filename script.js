const STORAGE_KEY = "todo.tasks";

let tasks = loadTasks();   
let currentFilter = "all"; 

function loadTasks() { 
  try {
    const raw = localStorage.getItem(STORAGE_KEY);          
    const parsed = raw ? JSON.parse(raw) : [];    
    return Array.isArray(parsed)                           
      ? parsed.filter(t => t && typeof t.id !== "undefined" && typeof t.text === "string")
      : [];
  } catch (e) {
    console.error("Не удалось прочитать хранилище:", e);
    return [];
  }
}

function saveTasks() {    
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));  
}

const form = document.getElementById("task-form");             
const input = document.getElementById("task-input");           
const searchInput = document.getElementById("search-input");   
const listEl = document.getElementById("task-list");           
const emptyEl = document.getElementById("empty-message");      
const filtersEl = document.getElementById("filters");   

form.addEventListener("submit", (event) => {   
  event.preventDefault(); 
  const text = input.value.trim();    
  if (!text) return;   
  tasks.push({
    id: Date.now() + Math.random().toString(16).slice(2), 
    text,
    done: false
  });
  input.value = "";     
  saveTasks();          
  render();            
});

function getVisibleTasks() {  
  const query = searchInput.value.trim().toLowerCase();  
  return tasks.filter(task => {                               
    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "active" && !task.done) ||
      (currentFilter === "done" && task.done);
    const matchesSearch = task.text.toLowerCase().includes(query);  
    return matchesFilter && matchesSearch;                          
  });
}

filtersEl.addEventListener("click", (event) => {  
  const button = event.target.closest("[data-filter]");  
  if (!button) return;
  currentFilter = button.dataset.filter;  
  filtersEl.querySelectorAll(".btn--filter").forEach(b =>
    b.classList.toggle("is-active", b === button)
  );
  render();   
});

searchInput.addEventListener("input", render); 

function handleToggle(id) {   
  const task = tasks.find(t => t.id === id);          
  if (!task) return;
  task.done = !task.done;  
  saveTasks();             
  render();
}

function handleDelete(id) {  
  tasks = tasks.filter(t => t.id !== id);      
  saveTasks();                                  
  render();                                    
}

function onInteract(element, handler) {                                            
  const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (isTouchDevice) {    
    element.addEventListener("touchend", (e) => {
      e.preventDefault(); 
      handler(e);
    }, { passive: false });
  } else {
    element.addEventListener("click", handler);    
  }
}

listEl.addEventListener("touchend", (event) => {                          
  const item = event.target.closest(".task");  
  if (!item) return;
  const { id } = item.dataset;
  if (event.target.closest(".task__delete")) {                    
    event.preventDefault();
    handleDelete(id);                                  
  } else if (event.target.closest(".task__text")) {                      
    event.preventDefault();
    handleToggle(id);                                  
  }
}, { passive: false });

function createTaskElement(task) {  
  const li = document.createElement("li");                   
  li.className = "task" + (task.done ? " is-done" : "");    
  li.dataset.id = task.id;                                   

  const text = document.createElement("span");               
  text.className = "task__text";                             
  text.textContent = task.text; 
  text.title = "Нажмите, чтобы отметить задачу";

  const delBtn = document.createElement("button");           
  delBtn.className = "task__delete";                         
  delBtn.textContent = "×";                                  
  delBtn.title = "Удалить задачу";                           
  delBtn.setAttribute("aria-label", "Удалить задачу");       

  li.append(text, delBtn);                                   
  return li;                                                 
}

function render() {  
  listEl.innerHTML = "";  
  const visible = getVisibleTasks();  
  if (visible.length === 0) {                                  
    emptyEl.hidden = false;                                    
    emptyEl.textContent = searchInput.value.trim()             
      ? "Ничего не найдено по вашему запросу."
      : "Задач пока нет — самое время добавить первую 🙂";     
  } else {
    emptyEl.hidden = true;                                            
    visible.forEach(task => listEl.append(createTaskElement(task)));  
  }
}

render();
