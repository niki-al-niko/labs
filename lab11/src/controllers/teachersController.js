const pool = require('../db/database');
const { parseId } = require('../validators/common');
const { validateTeacher } = require('../validators/teacherValidator');

// GET /api/teachers — список преподавателей
exports.getAll = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM teachers ORDER BY full_name');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/teachers/:id — один преподаватель
exports.getById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const result = await pool.query('SELECT * FROM teachers WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Преподаватель не найден' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/teachers — создать преподавателя
exports.create = async (req, res, next) => {
  try {
    const { error, data } = validateTeacher(req.body);
    if (error) return res.status(400).json({ error });

    const result = await pool.query(
      'INSERT INTO teachers (full_name, email, department) VALUES ($1, $2, $3) RETURNING *',
      [data.full_name, data.email, data.department]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/teachers/:id — изменить преподавателя
exports.update = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const { error, data } = validateTeacher(req.body);
    if (error) return res.status(400).json({ error });

    const result = await pool.query(
      `UPDATE teachers
       SET full_name = $1, email = $2, department = $3
       WHERE id = $4
       RETURNING *`,
      [data.full_name, data.email, data.department, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Преподаватель не найден' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/teachers/:id — удалить преподавателя
exports.remove = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const result = await pool.query('DELETE FROM teachers WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Преподаватель не найден' });
    }
    res.json({ message: 'Преподаватель удалён' });
  } catch (err) {
    next(err);
  }
};