const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Возвращает { error } при ошибке или { data } с очищенными значениями
function validateTeacher(body) {
  const { full_name, email, department } = body || {};

  const name = String(full_name ?? '').trim();
  if (!name) return { error: 'ФИО преподавателя обязательно' };
  if (name.length > 100) return { error: 'ФИО не должно быть длиннее 100 символов' };

  const mail = String(email ?? '').trim();
  if (mail && (mail.length > 100 || !EMAIL_RE.test(mail))) {
    return { error: 'Некорректный email' };
  }

  const dep = String(department ?? '').trim();
  if (dep.length > 100) {
    return { error: 'Название кафедры не должно быть длиннее 100 символов' };
  }

  return { data: { full_name: name, email: mail || null, department: dep || null } };
}

module.exports = { validateTeacher };