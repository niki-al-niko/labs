const pool = require('../db/database');
const { parseId } = require('../validators/common');
const { validateClass, isValidDate, STATUSES } = require('../validators/classValidator');

// Общий запрос: занятие вместе с названием предмета и именем преподавателя
const CLASS_SELECT = `
  SELECT c.id,
         c.subject_id,
         s.name AS subject_name,
         c.teacher_id,
         t.full_name AS teacher_name,
         c.title,
         c.class_type,
         c.room,
         to_char(c.class_date, 'YYYY-MM-DD') AS class_date,
         to_char(c.start_time, 'HH24:MI') AS start_time,
         to_char(c.end_time, 'HH24:MI') AS end_time,
         c.status,
         c.description,
         c.created_at,
         c.updated_at
  FROM classes c
  JOIN subjects s ON s.id = c.subject_id
  JOIN teachers t ON t.id = c.teacher_id`;

async function getClassById(id) {
  const result = await pool.query(`${CLASS_SELECT} WHERE c.id = $1`, [id]);
  return result.rows[0];
}

// Проверяет, что предмет и преподаватель существуют; возвращает текст ошибки или null
async function checkReferences(subjectId, teacherId) {
  const subject = await pool.query('SELECT 1 FROM subjects WHERE id = $1', [subjectId]);
  if (subject.rows.length === 0) return 'Указанный предмет не существует';
  const teacher = await pool.query('SELECT 1 FROM teachers WHERE id = $1', [teacherId]);
  if (teacher.rows.length === 0) return 'Указанный преподаватель не существует';
  return null;
}

// Ищет занятие в тот же день, которое пересекается по времени; возвращает его название или null
async function findConflict(date, startTime, endTime, excludeId) {
  const result = await pool.query(
    `SELECT title FROM classes
     WHERE class_date = $1
       AND start_time < $3
       AND end_time > $2
       AND ($4::int IS NULL OR id <> $4)
     LIMIT 1`,
    [date, startTime, endTime, excludeId]
  );
  return result.rows.length ? result.rows[0].title : null;
}

// GET /api/classes?date=...&status=...&subject_id=...
exports.getAll = async (req, res, next) => {
  try {
    const { date, status, subject_id } = req.query;
    const conditions = [];
    const params = [];

    if (date !== undefined) {
      if (!isValidDate(date)) {
        return res.status(400).json({ error: 'Дата должна быть в формате ГГГГ-ММ-ДД' });
      }
      params.push(date);
      conditions.push(`c.class_date = $${params.length}`);
    }
    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Статус должен быть "planned" или "completed"' });
      }
      params.push(status);
      conditions.push(`c.status = $${params.length}`);
    }
    if (subject_id !== undefined) {
      const subjectId = parseId(subject_id);
      if (!subjectId) return res.status(400).json({ error: 'Некорректный subject_id' });
      params.push(subjectId);
      conditions.push(`c.subject_id = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(
      `${CLASS_SELECT} ${where} ORDER BY c.class_date, c.start_time`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/classes/:id
exports.getById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const found = await getClassById(id);
    if (!found) return res.status(404).json({ error: 'Занятие не найдено' });
    res.json(found);
  } catch (err) {
    next(err);
  }
};

// POST /api/classes
exports.create = async (req, res, next) => {
  try {
    const { error, data } = validateClass(req.body);
    if (error) return res.status(400).json({ error });

    const refError = await checkReferences(data.subject_id, data.teacher_id);
    if (refError) return res.status(400).json({ error: refError });

    const conflict = await findConflict(data.class_date, data.start_time, data.end_time, null);
    if (conflict) {
      return res.status(409).json({ error: `Время пересекается с занятием «${conflict}»` });
    }

    const inserted = await pool.query(
      `INSERT INTO classes
         (subject_id, teacher_id, title, class_type, room, class_date, start_time, end_time, status, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        data.subject_id, data.teacher_id, data.title, data.class_type, data.room,
        data.class_date, data.start_time, data.end_time, data.status || 'planned', data.description,
      ]
    );
    res.status(201).json(await getClassById(inserted.rows[0].id));
  } catch (err) {
    next(err);
  }
};

// PUT /api/classes/:id
exports.update = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    if (!(await getClassById(id))) {
      return res.status(404).json({ error: 'Занятие не найдено' });
    }

    const { error, data } = validateClass(req.body);
    if (error) return res.status(400).json({ error });

    const refError = await checkReferences(data.subject_id, data.teacher_id);
    if (refError) return res.status(400).json({ error: refError });

    const conflict = await findConflict(data.class_date, data.start_time, data.end_time, id);
    if (conflict) {
      return res.status(409).json({ error: `Время пересекается с занятием «${conflict}»` });
    }

    await pool.query(
      `UPDATE classes
       SET subject_id = $1, teacher_id = $2, title = $3, class_type = $4, room = $5,
           class_date = $6, start_time = $7, end_time = $8,
           status = COALESCE($9, status), description = $10, updated_at = NOW()
       WHERE id = $11`,
      [
        data.subject_id, data.teacher_id, data.title, data.class_type, data.room,
        data.class_date, data.start_time, data.end_time, data.status, data.description, id,
      ]
    );
    res.json(await getClassById(id));
  } catch (err) {
    next(err);
  }
};

// DELETE /api/classes/:id
exports.remove = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const result = await pool.query('DELETE FROM classes WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Занятие не найдено' });
    }
    res.json({ message: 'Занятие удалено' });
  } catch (err) {
    next(err);
  }
};
// PATCH /api/classes/:id/status — сменить статус («Предстоит» ↔ «Выполнено»)
exports.updateStatus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const { status } = req.body || {};
    if (!STATUSES.includes(status)) {
      return res.status(400).json({
        error: 'Статус должен быть "planned" (Предстоит) или "completed" (Выполнено)',
      });
    }

    const result = await pool.query(
      'UPDATE classes SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING id',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Занятие не найдено' });
    }
    res.json(await getClassById(id));
  } catch (err) {
    next(err);
  }
};

// GET /api/classes/stats?date=ГГГГ-ММ-ДД — статистика за день
exports.getStats = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date || !isValidDate(date)) {
      return res.status(400).json({ error: 'Укажите дату в формате ГГГГ-ММ-ДД (параметр date)' });
    }

    const result = await pool.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
              COUNT(*) FILTER (WHERE status = 'planned')::int AS planned,
              COALESCE(SUM(EXTRACT(EPOCH FROM (end_time - start_time)) / 60), 0)::int AS total_minutes
       FROM classes
       WHERE class_date = $1`,
      [date]
    );

    const row = result.rows[0];
    const hours = Math.floor(row.total_minutes / 60);
    const minutes = row.total_minutes % 60;

    res.json({
      date,
      total: row.total,
      completed: row.completed,
      planned: row.planned,
      total_minutes: row.total_minutes,
      total_duration: `${hours} ч ${minutes} мин`,
    });
  } catch (err) {
    next(err);
  }
};