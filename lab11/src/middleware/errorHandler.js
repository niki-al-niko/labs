function errorHandler(err, req, res, next) {
  console.error(err);

  // Некорректный JSON в теле запроса
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }

  // Ошибки PostgreSQL (у них есть код в поле err.code)
  switch (err.code) {
    case '23505': // нарушение уникальности
      return res.status(409).json({ error: 'Запись с такими данными уже существует' });
    case '23503': // нарушение внешнего ключа
      return res.status(409).json({
        error: 'Операция невозможна: есть связанные записи (например, занятия) или указан несуществующий объект',
      });
    case '22001': // слишком длинное значение для поля
    case '23502': // пустое значение в обязательном поле
    case '23502': // пустое значение в обязательном поле
    case '23514': // нарушение CHECK (например, конец занятия раньше начала)
    case '22P02': // неверный формат значения (например, текст вместо числа)
    case '22007': // неверный формат даты или времени
    case '22008':
      return res.status(400).json({ error: 'Некорректные данные запроса' });
    case 'ECONNREFUSED': // база недоступна
      return res.status(503).json({ error: 'База данных недоступна' });
  }

  const status = err.status || 500;
  const message = status === 500 ? 'Внутренняя ошибка сервера' : err.message;
  res.status(status).json({ error: message });
}

module.exports = errorHandler;