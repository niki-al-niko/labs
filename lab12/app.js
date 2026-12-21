const API = "api";
const COLORS = ["#ff3d9a", "#2fb8ff", "#8b5cf6", "#ff9f1c", "#2ee6a6"];
const $ = (s) => document.querySelector(s);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let day = iso(new Date());
let filter = "all";
let classes = [];
let editingId = null;

let demo = false;

async function api(path, options = {}) {
  if (!demo) {
    let res = null;
    try {
      res = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...options });
      if (!(res.headers.get("content-type") || "").includes("application/json")) throw new TypeError("no server");
    } catch (e) {
      demo = true; // сервера Flask нет (например, GitHub Pages) — работаем на встроенных данных
      res = null;
      const tag = document.getElementById("demo-tag");
      if (tag) tag.hidden = false;
    }
    if (res) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Ошибка запроса");
      return data;
    }
  }
  return mockApi(path, options);
}

function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

function shiftDay(n) {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + n);
  day = iso(d);
  load();
}

async function load() {
  $("#date").value = day;
  try {
    const data = await api(`/schedule/${day}`);
    classes = data.classes;
    $("#st-total").textContent = data.total;
    $("#st-planned").textContent = data.planned;
    $("#st-done").textContent = data.completed;
    $("#bar").style.width = data.total ? (data.completed / data.total) * 100 + "%" : "0";
    render();
  } catch (e) {
    $("#list").innerHTML = `<div class="empty">⚠️ ${e.message}</div>`;
  }
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function render() {
  const items = classes.filter((c) => filter === "all" || c.status === filter);
  if (!items.length) {
    $("#list").innerHTML = '<div class="empty">🎉 Занятий нет — отдыхай или добавь новое!</div>';
    return;
  }
  $("#list").innerHTML = items.map((c, i) => `
    <article class="item ${c.status}" style="--c:${COLORS[i % COLORS.length]}">
      <div class="time">${c.start_time}<br>—<br>${c.end_time}</div>
      <div>
        <h3>${esc(c.title)}</h3>
        <div class="meta"><span class="tag">${esc(c.class_type)}</span>${esc(c.subject_name)}</div>
        <div class="meta">👩‍🏫 ${esc(c.teacher_name)}${c.room ? " · 🚪 ауд. " + esc(c.room) : ""}</div>
        ${c.description ? `<div class="meta">📝 ${esc(c.description)}</div>` : ""}
        <div class="actions">
          <button class="btn" onclick="toggle(${c.id})">${c.status === "planned" ? "✅ Завершить" : "↩️ Вернуть"}</button>
          <button class="btn" onclick="openForm(${c.id})">✏️ Изменить</button>
          <button class="btn" onclick="removeClass(${c.id})">🗑️ Удалить</button>
        </div>
      </div>
    </article>`).join("");
}

async function toggle(id) {
  await api(`/classes/${id}/status`, { method: "PATCH" });
  load();
}

async function removeClass(id) {
  if (!confirm("Удалить занятие?")) return;
  await api(`/classes/${id}`, { method: "DELETE" });
  toast("Занятие удалено 🗑️");
  load();
}

async function fillSelects() {
  const [subjects, teachers] = await Promise.all([api("/subjects"), api("/teachers")]);
  const f = $("#form");
  f.elements.subject_id.innerHTML = subjects.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
  f.elements.teacher_id.innerHTML = teachers.map((t) => `<option value="${t.id}">${esc(t.full_name)}</option>`).join("");
}

function openForm(id = null) {
  editingId = id;
  const f = $("#form");
  f.reset();
  $("#form-error").textContent = "";
  $("#form-title").textContent = id ? "Изменить занятие" : "Новое занятие";
  if (id) {
    const c = classes.find((x) => x.id === id);
    for (const k of ["title", "subject_id", "teacher_id", "class_type", "room", "class_date", "start_time", "end_time", "description"]) {
      f.elements[k].value = c[k] ?? "";
    }
  } else {
    f.elements.class_date.value = day;
  }
  $("#modal").classList.add("open");
}

$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    await api(editingId ? `/classes/${editingId}` : "/classes", {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    $("#modal").classList.remove("open");
    toast(editingId ? "Сохранено ✨" : "Занятие добавлено 🎉");
    day = body.class_date;
    load();
  } catch (err) {
    $("#form-error").textContent = err.message;
  }
});

$("#cancel").onclick = () => $("#modal").classList.remove("open");
$("#add").onclick = () => openForm();
$("#prev").onclick = () => shiftDay(-1);
$("#next").onclick = () => shiftDay(1);
$("#today").onclick = () => { day = iso(new Date()); load(); };
$("#date").onchange = (e) => { if (e.target.value) { day = e.target.value; load(); } };
document.querySelectorAll(".chip").forEach((b) => (b.onclick = () => {
  document.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  filter = b.dataset.f;
  render();
}));


/* ===================== ДЕМО-РЕЖИМ (без сервера) =====================
   Повторяет поведение Flask API: те же маршруты, проверки и тексты ошибок.
   Данные хранятся в localStorage браузера. */
const STORE_KEY = "study_planner_demo_v1";
let store = null;

function seedStore() {
  const d0 = new Date(), d1 = new Date();
  d1.setDate(d1.getDate() + 1);
  const a = iso(d0), b = iso(d1);
  const c = (id, s, t, title, type, room, date, st, en, status, desc) =>
    ({ id, subject_id: s, teacher_id: t, title, class_type: type, room, class_date: date, start_time: st, end_time: en, status, description: desc });
  return {
    nextId: 7,
    subjects: [
      { id: 1, name: "Математика", description: "Высшая математика" },
      { id: 2, name: "Программирование", description: "Основы программирования" },
      { id: 3, name: "Базы данных", description: "Проектирование баз данных и SQL" },
      { id: 4, name: "Английский язык", description: "Профессиональный английский" },
    ],
    teachers: [
      { id: 1, full_name: "Иванова Анна Сергеевна", email: "ivanova@example.com", department: "Кафедра математики" },
      { id: 2, full_name: "Петров Игорь Олегович", email: "petrov@example.com", department: "Кафедра информатики" },
      { id: 3, full_name: "Смирнова Елена Викторовна", email: "smirnova@example.com", department: "Кафедра иностранных языков" },
    ],
    classes: [
      c(1, 1, 1, "Лекция по математическому анализу", "Лекция", "305", a, "09:00", "10:30", "planned", "Пределы и производные"),
      c(2, 2, 2, "Практика по JavaScript", "Практика", "212", a, "11:00", "12:30", "planned", "Работа с массивами"),
      c(3, 3, 2, "Лабораторная по SQL", "Лабораторная", "214", a, "14:00", "15:30", "completed", "Запросы SELECT и JOIN"),
      c(4, 4, 3, "Английский язык", "Практика", "110", a, "16:00", "17:30", "planned", null),
      c(5, 1, 1, "Практика по математике", "Практика", "305", b, "09:00", "10:30", "planned", "Решение задач"),
      c(6, 3, 2, "Лекция по базам данных", "Лекция", "401", b, "11:00", "12:30", "planned", "Нормализация"),
    ],
  };
}

function getStore() {
  if (store) return store;
  try {
    const s = localStorage.getItem(STORE_KEY);
    if (s) store = JSON.parse(s);
  } catch (e) { /* localStorage недоступен — работаем в памяти */ }
  if (!store) store = seedStore();
  return store;
}

function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* ничего страшного */ }
}

function joinClass(c) {
  const st = getStore();
  const s = st.subjects.find((x) => x.id === c.subject_id);
  const t = st.teachers.find((x) => x.id === c.teacher_id);
  return { ...c, subject_name: s ? s.name : "", teacher_name: t ? t.full_name : "" };
}

function validateDemo(data) {
  const st = getStore();
  const out = {};
  const need = ["subject_id", "teacher_id", "title", "class_type", "class_date", "start_time", "end_time"];
  for (const f of need) if (data[f] === undefined || data[f] === null || data[f] === "") throw new Error(`Поле «${f}» обязательно`);
  out.title = String(data.title).trim();
  if (!out.title) throw new Error("Название не должно быть пустым");
  out.class_type = String(data.class_type).trim();
  out.subject_id = Number(data.subject_id);
  out.teacher_id = Number(data.teacher_id);
  if (!st.subjects.some((x) => x.id === out.subject_id)) throw new Error(`Предмет с id=${data.subject_id} не существует`);
  if (!st.teachers.some((x) => x.id === out.teacher_id)) throw new Error(`Преподаватель с id=${data.teacher_id} не существует`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.class_date)) throw new Error("Дата должна быть в формате ГГГГ-ММ-ДД");
  out.class_date = data.class_date;
  out.start_time = String(data.start_time).slice(0, 5);
  out.end_time = String(data.end_time).slice(0, 5);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(out.start_time) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(out.end_time))
    throw new Error("Время должно быть в формате ЧЧ:ММ");
  if (out.end_time <= out.start_time) throw new Error("Время окончания должно быть позже времени начала");
  out.room = data.room ? String(data.room).trim() || null : null;
  out.description = data.description ? String(data.description).trim() || null : null;
  return out;
}

async function mockApi(path, options = {}) {
  const st = getStore();
  const method = (options.method || "GET").toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  let m;

  if (method === "GET" && path === "/subjects") return st.subjects;
  if (method === "GET" && path === "/teachers") return st.teachers;

  if (method === "GET" && (m = path.match(/^\/schedule\/(.+)$/))) {
    const day = m[1];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Дата должна быть в формате ГГГГ-ММ-ДД");
    const rows = st.classes.filter((c) => c.class_date === day)
      .sort((x, y) => x.start_time.localeCompare(y.start_time)).map(joinClass);
    const done = rows.filter((r) => r.status === "completed").length;
    return { date: day, total: rows.length, completed: done, planned: rows.length - done, classes: rows };
  }

  if (method === "POST" && path === "/classes") {
    const data = validateDemo(body);
    const row = { id: st.nextId++, status: "planned", ...data };
    st.classes.push(row);
    saveStore();
    return joinClass(row);
  }

  if ((m = path.match(/^\/classes\/(\d+)(\/status)?$/))) {
    const id = Number(m[1]);
    const idx = st.classes.findIndex((c) => c.id === id);
    if (idx < 0) throw new Error("Занятие не найдено");
    if (method === "PATCH" && m[2]) {
      const c = st.classes[idx];
      c.status = c.status === "planned" ? "completed" : "planned";
      saveStore();
      return joinClass(c);
    }
    if (method === "PUT") {
      const data = validateDemo({ ...st.classes[idx], ...body });
      st.classes[idx] = { ...st.classes[idx], ...data };
      saveStore();
      return joinClass(st.classes[idx]);
    }
    if (method === "DELETE") {
      st.classes.splice(idx, 1);
      saveStore();
      return { message: "Занятие удалено", id };
    }
    if (method === "GET") return joinClass(st.classes[idx]);
  }
  throw new Error("Маршрут не найден");
}

fillSelects().then(load);
