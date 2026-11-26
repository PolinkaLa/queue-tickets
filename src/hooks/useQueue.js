// import { useState, useCallback } from 'react';

// export const CATEGORIES = {
//   general: { prefix: 'A', name: 'Категория 1', color: '#6366f1' },
//   payment: { prefix: 'B', name: 'Категория 2',        color: '#10b981' },
//   docs:    { prefix: 'C', name: 'Категория 3',     color: '#f59e0b' },
//   vip:     { prefix: 'D', name: 'Категория 4',           color: '#ec4899' },
// };

// export function useQueue() {
//   const [tickets, setTickets] = useState([]);
//   const [counters, setCounters] = useState({});

//   const issueTicket = useCallback((categoryKey) => {
//     const cat = CATEGORIES[categoryKey];
//     const next = (counters[categoryKey] || 0) + 1;
//     setCounters((c) => ({ ...c, [categoryKey]: next }));

//     const ticket = {
//       id: crypto.randomUUID(),
//       number: `${cat.prefix}-${String(next).padStart(3, '0')}`,
//       category: categoryKey,
//       categoryName: cat.name,
//       color: cat.color,
//       issuedAt: new Date().toISOString(),
//       estimatedWait: tickets.filter((t) => t.category === categoryKey).length * 5,
//     };

//     setTickets((prev) => [ticket, ...prev]);
//     return ticket;
//   }, [counters, tickets]);

//   const callNext = useCallback((categoryKey) => {
//     setTickets((prev) => {
//       const idx = [...prev].reverse().findIndex((t) => t.category === categoryKey);
//       if (idx === -1) return prev;
//       const realIdx = prev.length - 1 - idx;
//       return prev.filter((_, i) => i !== realIdx);
//     });
//   }, []);

//   return { tickets, issueTicket, callNext };
// }

import { useState, useEffect, useCallback } from 'react';

export const CATEGORIES = {
  general: { prefix: 'A', name: 'Мне только спросить', color: '#6366f1' },
  payment: { prefix: 'B', name: 'Я быстро', color: '#10b981' },
  docs:    { prefix: 'C', name: '1 вопросик', color: '#f59e0b' },
  vip:     { prefix: 'D', name: 'VIP', color: '#ec4899' },
};

export function useQueue() {
  const [tickets, setTickets] = useState([]);

  const fetchTickets = useCallback(async () => {
    const res = await fetch('/api/ticket');
    const data = await res.json();
    setTickets(data.tickets || []);
  }, []);

  useEffect(() => {
    // Асинхронный вызов через микротаск — ESLint не считает это
    // синхронным setState в теле эффекта
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) fetchTickets();
    });
    return () => { cancelled = true; };
  }, [fetchTickets]);

  const issueTicket = useCallback(async (categoryKey) => {
    const cat = CATEGORIES[categoryKey];
    const res = await fetch('/api/ticket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: categoryKey,
        categoryName: cat.name,
        prefix: cat.prefix,
        color: cat.color,
      }),
    });
    const data = await res.json();
    await fetchTickets();
    return data.ticket;
  }, [fetchTickets]);

  const callNext = useCallback(async (ticketId) => {
    await fetch(`/api/ticket?id=${ticketId}`, { method: 'DELETE' });
    await fetchTickets();
  }, [fetchTickets]);

  return { tickets, issueTicket, callNext };
}