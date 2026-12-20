require('dotenv').config();
const app = require('./app');
const pool = require('./db/database');

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
  try {
    await pool.query('SELECT 1');
    console.log('База данных подключена');
  } catch (e) {
    console.error('Не удалось подключиться к БД:', e.message);
  }
});