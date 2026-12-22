const STORAGE_KEY = "vegan_pp_shopping_list_v1";

const DEFAULT_ITEMS = [
  { id: 1, name: "Тофу классический", category: "Растительный белок", bought: false },
  { id: 2, name: "Киноа белая", category: "Крупы и семена", bought: true },
  { id: 3, name: "Шпинат свежий", category: "Овощи и зелень", bought: false },
  { id: 4, name: "Овсяное молоко без сахара", category: "Напитки и альтернативы", bought: true }
];

function isValidItem(entry) {
  return (
    entry !== null &&
    typeof entry === "object" &&
    typeof entry.id === "number" &&
    typeof entry.name === "string" &&
    typeof entry.category === "string" &&
    typeof entry.bought === "boolean"
  );
}

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_ITEMS.map((item) => ({ ...item }));
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isValidItem)) {
      return parsed;
    }
  } catch {
    return DEFAULT_ITEMS.map((item) => ({ ...item }));
  }

  return DEFAULT_ITEMS.map((item) => ({ ...item }));
}

function saveItems() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    setFeedback("Не удалось сохранить изменения в браузере.", "error");
  }
}

let items = loadItems();
let currentFilter = "all";
let nextId = items.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;

const addForm = document.querySelector("#addForm");
const itemInput = document.querySelector("#itemInput");
const categorySelect = document.querySelector("#categorySelect");
const feedback = document.querySelector("#feedback");
const shoppingList = document.querySelector("#shoppingList");
const emptyState = document.querySelector("#emptyState");
const filterButtons = document.querySelectorAll(".filter-btn");
const currentDate = document.querySelector("#currentDate");

const filterAllCount = document.querySelector("#filterAllCount");
const filterActiveCount = document.querySelector("#filterActiveCount");
const filterBoughtCount = document.querySelector("#filterBoughtCount");

const totalCount = document.querySelector("#totalCount");
const boughtCount = document.querySelector("#boughtCount");
const remainingCount = document.querySelector("#remainingCount");
const progressPercent = document.querySelector("#progressPercent");
const progressFill = document.querySelector("#progressFill");

currentDate.textContent = new Date().toLocaleDateString("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric"
});

function setFeedback(message, type = "") {
  feedback.textContent = message;
  feedback.classList.remove("is-error", "is-success");
  itemInput.classList.remove("is-error");

  if (type === "error") {
    feedback.classList.add("is-error");
    itemInput.classList.add("is-error");
  } else if (type === "success") {
    feedback.classList.add("is-success");
  }
}

function getFilteredItems() {
  if (currentFilter === "active") {
    return items.filter((item) => !item.bought);
  }
  if (currentFilter === "bought") {
    return items.filter((item) => item.bought);
  }
  return items;
}

function updateStats() {
  const total = items.length;
  const bought = items.filter((item) => item.bought).length;
  const remaining = total - bought;
  const percent = total === 0 ? 0 : Math.round((bought / total) * 100);

  filterAllCount.textContent = total;
  filterActiveCount.textContent = remaining;
  filterBoughtCount.textContent = bought;

  totalCount.textContent = total;
  boughtCount.textContent = bought;
  remainingCount.textContent = remaining;
  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
}

const CATEGORIES = [
  ["Овощи и зелень", "🥬"],
  ["Фрукты и ягоды", "🍓"],
  ["Растительный белок", "🥜"],
  ["Крупы и семена", "🌾"],
  ["Напитки и альтернативы", "🥤"]
];

// Если в названии есть такое слово, берём более точную иконку
const NAME_ICONS = [
  ["тофу", "⬜"], ["шпинат", "🥬"], ["авокадо", "🥑"], ["банан", "🍌"],
  ["яблок", "🍎"], ["морков", "🥕"], ["томат", "🍅"], ["помидор", "🍅"],
  ["брокколи", "🥦"], ["молоко", "🥛"], ["орех", "🥜"], ["киноа", "🌾"]
];

const TRASH_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';

const deleteDialog = document.querySelector("#deleteDialog");
const deleteText = document.querySelector("#deleteText");
let pendingDeleteId = null;

function askDelete(item) {
  pendingDeleteId = item.id;
  deleteText.textContent = `«${item.name}» будет удалён из списка.`;
  deleteDialog.returnValue = "";
  deleteDialog.showModal();
}

deleteDialog.addEventListener("close", () => {
  if (deleteDialog.returnValue === "delete") {
    deleteItem(pendingDeleteId);
  }
});

function createItemElement(item) {
  const li = document.createElement("li");
  li.className = item.bought ? "shopping-item is-bought" : "shopping-item";

  const label = document.createElement("label");
  label.className = "shopping-item__left";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "shopping-item__checkbox";
  checkbox.checked = item.bought;
  checkbox.addEventListener("change", () => {
    toggleItem(item.id);
  });

  const nameSpan = document.createElement("span");
  nameSpan.className = "shopping-item__name";
  nameSpan.textContent = item.name;

  const categoryIndex = CATEGORIES.findIndex(([title]) => title === item.category);
  const byName = NAME_ICONS.find(([word]) => item.name.toLowerCase().includes(word));
  const icon = document.createElement("span");
  icon.className = "shopping-item__icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = byName ? byName[1] : CATEGORIES[categoryIndex]?.[1] ?? "🛒";

  label.append(checkbox, icon, nameSpan);

  const badge = document.createElement("span");
  badge.className = `shopping-item__badge badge--${categoryIndex}`;
  badge.textContent = item.category;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "shopping-item__delete";
  deleteBtn.innerHTML = TRASH_ICON;
  deleteBtn.setAttribute("aria-label", `Удалить «${item.name}»`);
  deleteBtn.addEventListener("click", () => {
    askDelete(item);
  });

  li.append(label, badge, deleteBtn);
  return li;
}

function renderList() {
  const visibleItems = getFilteredItems();
  shoppingList.innerHTML = "";

  visibleItems.forEach((item) => {
    shoppingList.append(createItemElement(item));
  });

  emptyState.hidden = visibleItems.length > 0;
  updateStats();
}

function addItem(name, category) {
  const normalizedName = name.trim();

  if (!normalizedName) {
    setFeedback("Введите название продукта.", "error");
    itemInput.focus();
    return;
  }

  const isDuplicate = items.some(
    (item) => item.name.toLowerCase() === normalizedName.toLowerCase()
  );

  if (isDuplicate) {
    setFeedback(`Продукт «${normalizedName}» уже есть в списке.`, "error");
    itemInput.focus();
    return;
  }

  items.unshift({
    id: nextId++,
    name: normalizedName,
    category,
    bought: false
  });

  saveItems();
  itemInput.value = "";
  setFeedback(`Добавлено: «${normalizedName}».`, "success");
  renderList();
}

function toggleItem(id) {
  items = items.map((item) =>
    item.id === id ? { ...item, bought: !item.bought } : item
  );
  saveItems();
  renderList();
}

function deleteItem(id) {
  const target = items.find((item) => item.id === id);
  items = items.filter((item) => item.id !== id);
  saveItems();
  if (target) {
    setFeedback(`Удалено: «${target.name}».`);
  }
  renderList();
}

addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addItem(itemInput.value, categorySelect.value);
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.remove("is-active"));
    button.classList.add("is-active");
    renderList();
  });
});

renderList();
