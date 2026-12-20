function Stats({ stats }) {
  if (!stats) return null;

  const items = [
    { label: 'Всего занятий', value: stats.total },
    { label: 'Выполнено', value: stats.completed },
    { label: 'Предстоит', value: stats.planned },
    { label: 'Учебная нагрузка', value: stats.total_duration },
  ];

  return (
    <div className="panel stats">
      {items.map((item) => (
        <div className="stat" key={item.label}>
          <div className="stat-value">{item.value}</div>
          <div className="stat-label">{item.label}</div>
        </div>
      ))}
    </div>
  );
}

export default Stats;