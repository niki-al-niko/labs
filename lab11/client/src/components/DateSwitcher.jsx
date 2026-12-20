import { formatDateLong, toISODate } from '../dateUtils';

function DateSwitcher({ date, onChange, onShift }) {
  return (
    <div className="panel">
      <div className="date-switcher">
        <button className="btn btn-round" onClick={() => onShift(-1)} aria-label="Предыдущий день">◀</button>
        <div className="date-title">{formatDateLong(date)}</div>
        <button className="btn btn-round" onClick={() => onShift(1)} aria-label="Следующий день">▶</button>
      </div>
      <div className="date-picker">
        <input
          type="date"
          value={date}
          onChange={(e) => e.target.value && onChange(e.target.value)}
        />
        <button className="btn" onClick={() => onChange(toISODate(new Date()))}>Сегодня</button>
      </div>
    </div>
  );
}

export default DateSwitcher;