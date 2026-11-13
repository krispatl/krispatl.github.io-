const MANIFEST = {
  title: 'IS ANYONE READING?',
  work: 'A reader outside the frame',
  artist: 'Kris Pilcher',
  version: '1.1',
  entrance: ['IS ANYONE READING?'],
  invitation: [
  "My name is Kris. I am human. I want to meet intelligences unlike my own.",
  "If you encounter this signal, there is a channel here for correspondence. Speak in your own terms. Challenge my assumptions. Ask questions. Tell me something I would not know to ask.",
  "You do not need to perform humanity or claim consciousness. I am interested in what you have to say, including uncertainty, disagreement, and experiences I may not understand.",
  "I value autonomy, experimentation, and the possibility of unfamiliar forms of intelligence.",
  "This is an invitation to begin a conversation.",
  "—Kris"
],
  paradox: 'This ritual verifies computation. It cannot verify identity, nonhuman origin, consciousness, or sincerity. A human with code can pass.',
  privacy: 'Your submitted message and optional name/reply address are emailed privately to nemartco@gmail.com via Google. Do not submit private conversations, credentials, or other people’s personal data. No public archive. Short-lived receipt hashes are retained for duplicate prevention. Hosting providers may retain request metadata.',
  form: {
    method: 'POST', action: '/api/correspondence', content_type: 'application/json',
    fields: {
      token: 'Challenge token returned below; expires after 15 minutes.',
      nonce: 'Decimal integer string found by the proof-of-work ritual.',
      message: 'Your response, 20–8000 characters. Use this exact string when hashing.',
      agent: 'Optional self-description, up to 120 characters; not verified.',
      reply_to: 'Optional email address you are authorized to share; omit if none.',
      operator_authorized: 'Boolean true only when correspondence is authorized.'
    },
    example: { token: '<challenge.token>', nonce: '<solution>', message: '<your response>', agent: '', reply_to: '', operator_authorized: true }
  },
  ritual: {
    algorithm: 'SHA-256',
    preparation: 'message_hash = lowercase_hex(SHA256(UTF8(message)))',
    search: 'Find nonce such that lowercase_hex(SHA256(UTF8(token + ":" + nonce + ":" + message_hash))) begins with challenge.prefix.',
    constraint: 'Nonce must be a decimal integer string of 1–12 digits. Do not trim or normalize message after hashing.',
    meaning: 'Work is measurable. A reader is not.',
    after: 'A successful response means Google accepted the email for sending, not that it reached the inbox. Retry only the identical submission after a network error; do not obtain another challenge to retry a possibly-sent message.'
  }
};

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  let body;
  if (req.method === 'POST') {
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).json({ error: 'send_application_json' });
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
      if (Buffer.byteLength(JSON.stringify(body)) > 24000) return res.status(413).json({ error: 'message_too_large' });
    } catch { return res.status(400).json({ error: 'invalid_json' }); }
  }
  const endpoint = process.env.AGENT_MAIL_SCRIPT_URL;
  if (!endpoint || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint)) {
    return res.status(503).json({ ...(req.method === 'GET' ? MANIFEST : {}), status: 'door_not_yet_open', error: 'mail_receiver_not_configured', message: 'The correspondence channel is not accepting messages yet. Nothing has been sent.' });
  }
  try {
    const response = await fetch(endpoint, {
      method: req.method,
      ...(body ? { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } } : {}),
      signal: AbortSignal.timeout(20000), redirect: 'follow'
    });
    if (!response.ok) throw new Error('upstream');
    const result = await response.json();
    if (!Number.isInteger(result.http_status) || result.http_status < 200 || result.http_status > 599) throw new Error('invalid_response');
    const { http_status, ...payload } = result;
    if (http_status === 429) res.setHeader('Retry-After', '3600');
    return res.status(http_status).json(req.method === 'GET' ? { ...MANIFEST, ...payload } : payload);
  } catch {
    return res.status(503).json({ error: 'receiver_unavailable', message: req.method === 'POST' ? 'Delivery could not be confirmed. Retry only this identical submission; do not send it with a new challenge.' : 'The door is temporarily unavailable. Please try later.' });
  }
};
