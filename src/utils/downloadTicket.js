import { toPng } from 'html-to-image';

export async function downloadTicket(node, filename = 'ticket.png') {
  if (!node) return;
  const dataUrl = await toPng(node, {
    pixelRatio: 3,
    backgroundColor: '#0f1117',
    cacheBust: true,
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}