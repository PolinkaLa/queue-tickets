import { Redis } from '@upstash/redis';
const redis = Redis.fromEnv();

export default async function handler(request, response) {
  // Разрешаем CORS, чтобы фронтенд мог вызывать
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }

  const { method, query, body } = request;

  // Получить список очереди
  if (method === 'GET') {
    const tickets = (await redis.get('queue:tickets')) || [];
    return response.status(200).json({ tickets });
  }

  // Получить новый талон
  if (method === 'POST') {
    const { category, categoryName, prefix, color } = body;

    // Генерируем порядковый номер для этой категории
    const seq = await redis.incr(`queue:seq:${category}`);
    const number = `${prefix}-${String(seq).padStart(3, '0')}`;

    const ticket = {
      id: crypto.randomUUID(),
      number,
      category,
      categoryName,
      color,
      issuedAt: new Date().toISOString(),
    };

    // Добавляем в список очереди
    const tickets = (await redis.get('queue:tickets')) || [];
    tickets.push(ticket);
    await redis.set('queue:tickets', tickets);

    return response.status(201).json({ ticket });
  }

  // Вызвать (удалить) талон
  if (method === 'DELETE') {
    const { id } = query;
    let tickets = (await redis.get('queue:tickets')) || [];
    tickets = tickets.filter((t) => t.id !== id);
    await redis.set('queue:tickets', tickets);
    return response.status(200).json({ ok: true });
  }

  return response.status(405).json({ error: 'Method not allowed' });
}