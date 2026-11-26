import { useState } from 'react';
import { useQueue, CATEGORIES } from './hooks/useQueue';
import { TicketCard } from './components/TicketCard';
import { QueueList } from './components/QueueList';
import { Stats } from './components/Stats';
import { CheckCircle, Loader2 } from 'lucide-react';

export default function App() {
  const { tickets, issueTicket, callNext } = useQueue();
  const [lastTicket, setLastTicket] = useState(null);
  const [issuing, setIssuing] = useState(false);

  const handleIssue = async (key) => {
    if (issuing) return;          // защита от двойного клика
    setIssuing(true);
    try {
      const t = await issueTicket(key); // ← await, т.к. теперь async
      setLastTicket(t);
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>Электронная очередь</h1>
        <p>Выберите услугу — получите талон</p>
      </header>

      <section className="categories">
        {Object.entries(CATEGORIES).map(([key, cat]) => (
          <button
            key={key}
            className="category-btn"
            style={{ '--accent': cat.color }}
            onClick={() => handleIssue(key)}
            disabled={issuing}
          >
            <span className="category-btn__prefix">
              {issuing ? <Loader2 size={16} className="spin" /> : cat.prefix}
            </span>
            <span>{cat.name}</span>
          </button>
        ))}
      </section>

      <Stats tickets={tickets} />

      {lastTicket && (
        <section className="issued">
          <h2><CheckCircle size={20} /> Ваш талон</h2>
          <TicketCard ticket={lastTicket} />
        </section>
      )}

      <QueueList tickets={tickets} onCall={callNext} />
    </div>
  );
}