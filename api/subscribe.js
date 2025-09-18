// /api/subscribe.js
export default async function handler(req, res) {
  // --- Basic CORS so you can call from remre.fund ---
  const ORIGIN = process.env.ALLOW_ORIGIN || '*'; // set to https://remre.fund when ready
  res.setHeader('Access-Control-Allow-Origin', ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, first_name } = req.body || {};
    if (!email || typeof email !== 'string' || email.length > 256) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    const SG_KEY = process.env.SENDGRID_API_KEY;
    const LIST_ID = process.env.SENDGRID_LIST_ID || ''; // optional

    const payload = {
      contacts: [{ email, first_name }],
      ...(LIST_ID ? { list_ids: [LIST_ID] } : {})
    };

    const r = await fetch('https://api.sendgrid.com/v3/marketing/contacts', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${SG_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!r.ok) {
      const txt = await r.text();
      return res.status(502).json({ error: `SendGrid error: ${txt}` });
    }

    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
