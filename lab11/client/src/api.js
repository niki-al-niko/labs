const API_URL = 'http://localhost:3000/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Сервер недоступен. Проверьте, что backend запущен на порту 3000');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Ошибка запроса');
  }
  return data;
}

export function getClasses(date, status) {
  const params = new URLSearchParams({ date });
  if (status) params.set('status', status);
  return request(`/classes?${params}`);
}

export const getStats = (date) => request(`/classes/stats?date=${date}`);

export const updateClassStatus = (id, status) =>
  request(`/classes/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const deleteClass = (id) => request(`/classes/${id}`, { method: 'DELETE' });
export const getSubjects = () => request('/subjects');
export const getTeachers = () => request('/teachers');

export const createClass = (data) =>
  request('/classes', { method: 'POST', body: JSON.stringify(data) });

export const updateClass = (id, data) =>
  request(`/classes/${id}`, { method: 'PUT', body: JSON.stringify(data) });