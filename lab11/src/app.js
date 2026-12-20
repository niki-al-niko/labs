const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');
const subjectsRoutes = require('./routes/subjectsRoutes');
const teachersRoutes = require('./routes/teachersRoutes');
const classesRoutes = require('./routes/classesRoutes');

const app = express();

app.use(cors());          // разрешает запросы с другого адреса (понадобится для React)
app.use(express.json());  // учит сервер читать JSON из тела запроса

// Проверочный маршрут
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Планировщик учебного дня работает' });
});

app.use('/api/classes', classesRoutes);
app.use('/api/teachers', teachersRoutes);
app.use('/api/subjects', subjectsRoutes);

// Если ни один маршрут не подошёл
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Обработчик ошибок всегда подключается последним
app.use(errorHandler);

module.exports = app;