import { Users } from 'lucide-react';

export function QueueList({ tickets, onCall }) {
  return (
    <section className="queue">
      <h2><Users size={20} /> В очереди: {tickets.length}</h2>

      {tickets.length === 0 && (
        <p className="queue__empty">Очередь пуста</p>
      )}

      <div className="queue__list">
        {tickets.map((t) => (
          <div key={t.id} className="queue__row">
            <span className="queue__num" style={{ color: t.color }}>
              {t.number}
            </span>
            <span>{t.categoryName}</span>
            <button onClick={() => onCall(t.id)}>Вызвать</button>
          </div>
        ))}
      </div>
    </section>
  );
}