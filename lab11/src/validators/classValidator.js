const STATUSES = ['planned', 'completed'];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/; // формат ЧЧ:ММ

// Проверяет, что строка — реальная дата в формате ГГГГ-ММ-ДД (2026-02-30 не пройдёт)
function isValidDate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = new Date(`${str}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === str;
}

const clean = (value) => String(value ?? '').trim();

// Возвращает { error } при ошибке или { data } с очищенными значениями
function validateClass(body) {
  const b = body || {};

  const subjectId = Number(b.subject_id);
  if (!Number.isInteger(subjectId) || subjectId <= 0) {
    return { error: 'Не указан предмет (subject_id)' };
  }
  const teacherId = Number(b.teacher_id);
  if (!Number.isInteger(teacherId) || teacherId <= 0) {
    return { error: 'Не указан преподаватель (teacher_id)' };
  }

  const title = clean(b.title);
  if (!title) return { error: 'Название занятия обязательно' };
  if (title.length > 255) return { error: 'Название занятия не должно быть длиннее 255 символов' };

  const classType = clean(b.class_type);
  if (!classType) return { error: 'Тип занятия обязателен (например, Лекция или Практика)' };
  if (classType.length > 50) return { error: 'Тип занятия не должен быть длиннее 50 символов' };

  const room = clean(b.room);
  if (room.length > 50) return { error: 'Аудитория не должна быть длиннее 50 символов' };

  const classDate = clean(b.class_date);
  if (!isValidDate(classDate)) return { error: 'Дата должна быть в формате ГГГГ-ММ-ДД' };

  const startTime = clean(b.start_time);
  if (!TIME_RE.test(startTime)) return { error: 'Время начала должно быть в формате ЧЧ:ММ' };
  const endTime = clean(b.end_time);
  if (!TIME_RE.test(endTime)) return { error: 'Время окончания должно быть в формате ЧЧ:ММ' };
  if (endTime <= startTime) {
    return { error: 'Время окончания должно быть позже времени начала' };
  }

  let status = null; // если не указан, при создании будет 'planned'
  if (b.status !== undefined && b.status !== null && b.status !== '') {
    if (!STATUSES.includes(b.status)) {
      return { error: 'Статус должен быть "planned" или "completed"' };
    }
    status = b.status;
  }

  return {
    data: {
      subject_id: subjectId,
      teacher_id: teacherId,
      title,
      class_type: classType,
      room: room || null,
      class_date: classDate,
      start_time: startTime,
      end_time: endTime,
      status,
      description: clean(b.description) || null,
    },
  };
}

module.exports = { validateClass, isValidDate, STATUSES };