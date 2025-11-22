const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const TELEGRAM_BOT_TOKEN = '7112481711:AAGgbXhPhWH7clQHbhJiD_djQ5BD-LUYYwY';
const TELEGRAM_CHAT_ID = '-1003268770085';
const TELEGRAM_API_URL = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

interface NotificationPayload {
  type: 'order' | 'reservation';
  customerName: string;
  customerPhone: string;
  time?: string;
  guests?: number;
  items?: Array<{ name: string; quantity: number; price: number }>;
  total?: number;
  comments?: string;
}

Deno.serve(async (req: Request) => {
  // Log incoming request for debugging
  console.log('Received request:', req.method, req.url);
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const payload: NotificationPayload = await req.json();
    console.log('Payload received:', JSON.stringify(payload));

    let message = '';

    if (payload.type === 'reservation') {
      message = `📅 <b>Новая бронь!</b>\n\n`;
      message += `👤 Имя: ${payload.customerName}\n`;
      message += `📞 Телефон: ${payload.customerPhone}\n`;
      message += `👥 Гостей: ${payload.guests || 'не указано'}\n`;
      message += `🕐 Время: ${payload.time || 'не указано'}\n`;
      if (payload.comments) {
        message += `💬 Комментарий: ${payload.comments}\n`;
      }
    } else if (payload.type === 'order') {
      message = `🛎 <b>Новый предзаказ!</b>\n\n`;
      message += `👤 Имя: ${payload.customerName}\n`;
      message += `📞 Телефон: ${payload.customerPhone}\n`;
      message += `🕐 Время получения: ${payload.time || 'не указано'}\n\n`;
      
      if (payload.items && payload.items.length > 0) {
        message += `📋 <b>Заказ:</b>\n`;
        payload.items.forEach((item) => {
          message += `  • ${item.name} × ${item.quantity} — ${(item.price * item.quantity).toFixed(2)} MDL\n`;
        });
        message += `\n💰 <b>Итого: ${payload.total?.toFixed(2)} MDL</b>\n`;
      }
      
      if (payload.comments) {
        message += `\n💬 Комментарий: ${payload.comments}\n`;
      }
    }

    console.log('Sending message to Telegram:', message);

    const telegramResponse = await fetch(TELEGRAM_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const telegramData = await telegramResponse.json();
    console.log('Telegram API response:', telegramResponse.status, JSON.stringify(telegramData));

    if (!telegramResponse.ok) {
      console.error('Telegram API error:', telegramData);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to send Telegram notification', details: telegramData }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Telegram notification sent successfully');

    return new Response(
      JSON.stringify({ success: true, message: 'Notification sent to Telegram', telegramResponse: telegramData }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});