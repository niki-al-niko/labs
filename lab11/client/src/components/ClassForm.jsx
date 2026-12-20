import { useState } from 'react';
import { createClass, updateClass } from '../api';

const TYPES = ['Лекция', 'Практика', 'Лабораторная', 'Семинар', 'Консультация'];

function ClassForm({ initial, defaultDate, subjects, teachers, onClose, onSaved }) {
  const isEdit = Boolean(initial);

  // Начальные значения: из редактируемого занятия или пустые для нового
  const [values, setValues] = useState(
    initial
      ? {
          title: initial.title,
          subject_id: String(initial.subject_id),
          teacher_id: String(initial.teacher_id),
          class_type: initial.class_type,
          room: initial.room ?? '',
          class_date: initial.class_date,
          start_time: initial.start_time,
          end_time: initial.end_time,
          description: initial.description ?? '',
        }
      : {
          title: '',
          subject_id: '',
          teacher_id: '',
          class_type: 'Лекция',
          room: '',
          class_date: defaultDate,
          start_time: '',
          end_time: '',
          description: '',
        }
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Если у занятия нестандартный тип, добавляем его в список, чтобы он не потерялся
  const types = TYPES.includes(values.class_type) ? TYPES : [...TYPES, values.class_type];

  function handleChange(e) {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault(); // чтобы страница не перезагружалась
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...values,
        subject_id: Number(values.subject_id),
        teacher_id: Number(values.teacher_id),
      };
      const saved = isEdit ? await updateClass(initial.id, payload) : await createClass(payload);
      onSaved(saved);
    } catch (err) {
      setError(err.message); // сообщение сервера, например про пересечение времени
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{isEdit ? 'Редактировать занятие' : 'Новое занятие'}</h2>

        <form onSubmit={handleSubmit}>
          <label className="field">
            Название
            <input name="title" value={values.title} onChange={handleChange} maxLength={255} required />
          </label>

          <div className="row">
            <label className="field">
              Предмет
              <select name="subject_id" value={values.subject_id} onChange={handleChange} required>
                <option value="">Выберите…</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>

            <label className="field">
              Преподаватель
              <select name="teacher_id" value={values.teacher_id} onChange={handleChange} required>
                <option value="">Выберите…</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.full_name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="row">
            <label className="field">
              Тип занятия
              <select name="class_type" value={values.class_type} onChange={handleChange} required>
                {types.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>

            <label className="field">
              Аудитория
              <input name="room" value={values.room} onChange={handleChange} maxLength={50} />
            </label>
          </div>

          <div className="row row-3">
            <label className="field">
              Дата
              <input type="date" name="class_date" value={values.class_date} onChange={handleChange} required />
            </label>
            <label className="field">
              Начало
              <input type="time" name="start_time" value={values.start_time} onChange={handleChange} required />
            </label>
            <label className="field">
              Конец
              <input type="time" name="end_time" value={values.end_time} onChange={handleChange} required />
            </label>
          </div>

          <label className="field">
            Описание
            <textarea name="description" value={values.description} onChange={handleChange} />
          </label>

          {error && <div className="error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>Отмена</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Сохраняю…' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ClassForm;