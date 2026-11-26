import { CATEGORIES } from '../hooks/useQueue';

export function Stats({ tickets }) {
  return (
    <div className="stats">
      {Object.entries(CATEGORIES).map(([key, cat]) => {
        const count = tickets.filter((t) => t.category === key).length;
        return (
          <div key={key} className="stats__item" style={{ '--accent': cat.color }}>
            <span className="stats__prefix">{cat.prefix}</span>
            <div>
              <div className="stats__name">{cat.name}</div>
              <div className="stats__count">{count} чел.</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}