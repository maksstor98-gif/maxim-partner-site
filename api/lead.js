// Vercel Serverless Function: принимает заявку с лендинга и шлёт в Telegram-чат.
// Bot токен и chat_id хранятся в Environment Variables Vercel — в коде секретов нет.

export default async function handler(req, res) {
  // CORS на всякий случай (если форма с другого домена)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ error: 'Telegram env vars not configured' });
  }

  const data = req.body || {};

  // Распарсим калькулятор если он пришёл
  let calc = null;
  if (data.calc_data) {
    try { calc = typeof data.calc_data === 'string' ? JSON.parse(data.calc_data) : data.calc_data; }
    catch (e) { calc = null; }
  }

  const fmt = (n) => new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₸';

  const lines = [
    '🚀 <b>Новая заявка с сайта Maxim Partner</b>',
    '',
    `📍 <b>Источник:</b> ${escape(data.source || 'не указан')}`,
    `👤 <b>Имя:</b> ${escape(data.name || '-')}`,
    `📞 <b>Телефон:</b> ${escape(data.phone || '-')}`,
  ];
  if (data.niche)   lines.push(`🏢 <b>Ниша:</b> ${escape(data.niche)}`);
  if (data.points)  lines.push(`🏪 <b>Точек в сети:</b> ${escape(data.points)}`);
  if (data.revenue) lines.push(`💰 <b>Оборот в месяц:</b> ${escape(data.revenue)}`);
  if (data.message) lines.push(`💬 <b>Комментарий:</b> ${escape(data.message)}`);

  if (calc && typeof calc === 'object') {
    lines.push('');
    lines.push('📊 <b>Калькулятор клиента:</b>');
    if (calc.revenue) lines.push(`  Текущий оборот: ${fmt(calc.revenue)}`);
    if (calc.mult)    lines.push(`  Цель роста: x${calc.mult}`);
    if (calc.delta)   lines.push(`  Прирост за 6 мес: ${fmt(calc.delta)}`);
    if (calc.cost)    lines.push(`  Стоимость партнёрства: ${fmt(calc.cost)}`);
    if (calc.profit !== undefined) lines.push(`  Чистый эффект: ${fmt(calc.profit)}`);
    if (calc.roi !== undefined)    lines.push(`  ROI: ${Math.round(calc.roi)}%`);
    if (calc.payback) lines.push(`  Окупится на месяц: ${calc.payback}`);
  }

  lines.push('');
  lines.push(`<i>${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Almaty' })} (Алматы)</i>`);

  const text = lines.join('\n');

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });

    const result = await tgRes.json();
    if (!result.ok) {
      console.error('Telegram error:', result);
      return res.status(500).json({ error: result.description || 'Telegram API error' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Lead handler error:', err);
    return res.status(500).json({ error: err.message });
  }
}

function escape(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
