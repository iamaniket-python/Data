// Emails you about a new contact message. Skipped when Resend is not configured.
export async function notifyAdmin({ name, email, subject, message }) {
  const { RESEND_API_KEY, NOTIFY_EMAIL, NODE_ENV } = process.env;
  if (!RESEND_API_KEY || !NOTIFY_EMAIL || NODE_ENV === 'test') return;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: NOTIFY_EMAIL,
        reply_to: email,
        subject: `Portfolio: ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) console.error('Email alert failed with status', response.status);
  } catch (error) {
    console.error('Email alert failed:', error.message);
  }
}
