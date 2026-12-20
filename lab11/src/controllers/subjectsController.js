const pool = require('../db/database');
const { parseId } = require('../validators/common');

// GET /api/subjects — список всех предметов
exports.getAll = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM subjects ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/subjects/:id — один предмет
exports.getById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const result = await pool.query('SELECT * FROM subjects WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Предмет не найден' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/subjects — создать предмет
exports.create = async (req, res, next) => {
  try {
    const { name, description } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Название предмета обязательно' });
    }

    const result = await pool.query(
      'INSERT INTO subjects (name, description) VALUES ($1, $2) RETURNING *',
      [String(name).trim(), description || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/subjects/:id — изменить предмет
exports.update = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const { name, description } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Название предмета обязательно' });
    }

    const result = await pool.query(
      'UPDATE subjects SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [String(name).trim(), description || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Предмет не найден' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/subjects/:id — удалить предмет
exports.remove = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const result = await pool.query('DELETE FROM subjects WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Предмет не найден' });
    }
    res.json({ message: 'Предмет удалён' });
  } catch (err) {
    next(err);
  }
};