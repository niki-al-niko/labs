-- Удаляем таблицы, если они уже есть (порядок важен: сначала та, что ссылается на другие)
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS teachers;
DROP TABLE IF EXISTS subjects;

-- Предметы
CREATE TABLE subjects (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
);

-- Преподаватели
CREATE TABLE teachers (
  id         SERIAL PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(100),
  department VARCHAR(100)
);

-- Занятия (связаны и с предметом, и с преподавателем)
CREATE TABLE classes (
  id          SERIAL PRIMARY KEY,
  subject_id  INTEGER NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  teacher_id  INTEGER NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
  title       VARCHAR(255) NOT NULL,
  class_type  VARCHAR(50)  NOT NULL,
  room        VARCHAR(50),
  class_date  DATE NOT NULL,
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'planned',
  description TEXT,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW(),
  CONSTRAINT chk_time   CHECK (end_time > start_time),
  CONSTRAINT chk_status CHECK (status IN ('planned', 'completed'))
);

-- Индекс ускоряет выбор занятий по дате
CREATE INDEX idx_classes_date ON classes(class_date);