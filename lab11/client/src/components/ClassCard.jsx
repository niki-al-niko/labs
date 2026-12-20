const STATUS_LABELS = { planned: 'Предстоит', completed: 'Выполнено' };

function ClassCard({ item, onToggle, onEdit, onDelete }) {
  const done = item.status === 'completed';

  return (
    <div className={`class-card ${done ? 'done' : ''}`}>
      <div className="class-time">
        {item.start_time}
        <small>{item.end_time}</small>
      </div>

      <div className="class-info">
        <h3 className="class-title">{item.title}</h3>
        <div className="class-meta">
          <span className={`badge badge-${item.status}`}>{STATUS_LABELS[item.status]}</span>
          {item.class_type} · {item.subject_name} · {item.teacher_name}
          {item.room ? ` · ауд. ${item.room}` : ''}
        </div>
        {item.description && <div className="class-meta">{item.description}</div>}
      </div>

      <div className="class-actions">
        <button className="btn" onClick={() => onToggle(item)}>
          {done ? 'Вернуть' : 'Выполнено ✓'}
        </button>
        <button className="btn" onClick={() => onEdit(item)} aria-label="Редактировать занятие">✎</button>
        <button className="btn" onClick={() => onDelete(item)} aria-label="Удалить занятие">🗑</button>
      </div>
    </div>
  );
}

export default ClassCard;