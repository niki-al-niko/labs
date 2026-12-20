import { useState, useEffect, useCallback } from 'react';
import {
  getClasses, getStats, getSubjects, getTeachers, updateClassStatus, deleteClass,
} from './api';
import { toISODate, shiftDate } from './dateUtils';
import DateSwitcher from './components/DateSwitcher';
import Stats from './components/Stats';
import ClassCard from './components/ClassCard';
import ClassForm from './components/ClassForm';

const FILTERS = [
  { value: '', label: 'Все' },
  { value: 'planned', label: 'Предстоит' },
  { value: 'completed', label: 'Выполнено' },
];

function App() {
  const [date, setDate] = useState(toISODate(new Date()));
  const [status, setStatus] = useState('');
  const [classes, setClasses] = useState([]);
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = создаём новое, иначе редактируем это занятие
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Расписание и статистика выбранного дня
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, dayStats] = await Promise.all([getClasses(date, status), getStats(date)]);
      setClasses(list);
      setStats(dayStats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [date, status]);

  useEffect(() => {
    load();
  }, [load]);

  // Списки предметов и преподавателей для формы: один раз при открытии страницы
  useEffect(() => {
    Promise.all([getSubjects(), getTeachers()])
      .then(([s, t]) => {
        setSubjects(s);
        setTeachers(t);
      })
      .catch((err) => setError(err.message));
  }, []);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  // После сохранения переходим на дату занятия, чтобы пользователь сразу его увидел
  function handleSaved(saved) {
    closeForm();
    if (saved.class_date !== date) {
      setDate(saved.class_date);
    } else {
      load();
    }
  }

  async function handleToggle(item) {
    try {
      const next = item.status === 'completed' ? 'planned' : 'completed';
      await updateClassStatus(item.id, next);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Удалить занятие «${item.title}»?`)) return;
    try {
      await deleteClass(item.id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <h1 className="title">💗 Планировщик учебного дня</h1>
      <p className="subtitle">Расписание занятий на выбранную дату</p>

      <DateSwitcher date={date} onChange={setDate} onShift={(days) => setDate(shiftDate(date, days))} />
      <Stats stats={stats} />

      <div className="toolbar">
        <div className="filters">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`btn ${status === f.value ? 'active' : ''}`}
              onClick={() => setStatus(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={openCreate}>＋ Добавить занятие</button>
      </div>

      {error && <div className="error">{error}</div>}

      {loading && classes.length === 0 && <div className="empty">Загрузка…</div>}
      {!loading && !error && classes.length === 0 && (
        <div className="empty">На этот день занятий нет 🌸</div>
      )}

      {classes.map((item) => (
        <ClassCard
          key={item.id}
          item={item}
          onToggle={handleToggle}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      ))}

      {formOpen && (
        <ClassForm
          key={editing ? editing.id : 'new'}
          initial={editing}
          defaultDate={date}
          subjects={subjects}
          teachers={teachers}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

export default App;