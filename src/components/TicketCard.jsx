import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';
import { Clock, Calendar, Ticket, Download, Loader2 } from 'lucide-react';
import { downloadTicket } from '../utils/downloadTicket';

export function TicketCard({ ticket, downloadable = true }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

  const date = new Date(ticket.issuedAt);
  const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const day = date.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' });

  const handleDownload = async () => {
    setBusy(true);
    try {
      await downloadTicket(ref.current, `ticket-${ticket.number}.png`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ticket-wrap">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        style={{ '--accent': ticket.color }}
        className="ticket"
      >
        <div className="ticket__main">
          <div className="ticket__header">
            <Ticket size={16} />
            <span>Электронная очередь</span>
          </div>

          <div className="ticket__number">{ticket.number}</div>
          <div className="ticket__category">{ticket.categoryName}</div>

          <div className="ticket__meta">
            <span><Calendar size={14} /> {day}</span>
            <span><Clock size={14} /> {time}</span>
          </div>
        </div>

        <div className="ticket__stub">
          <div className="ticket__perforation" />
          <QRCodeSVG
            value={JSON.stringify({ id: ticket.id, number: ticket.number })}
            size={72}
            bgColor="transparent"
            fgColor="#111"
          />
          <div className="ticket__wait">
            {ticket.estimatedWait != null ? `~${ticket.estimatedWait} мин` : 'ожидание'}
          </div>
        </div>
      </motion.div>

      {downloadable && (
        <button className="download-btn" onClick={handleDownload} disabled={busy}>
          {busy ? <Loader2 size={16} className="spin" /> : <Download size={16} />}
          {busy ? 'Сохраняем…' : 'Скачать талон'}
        </button>
      )}
    </div>
  );
}