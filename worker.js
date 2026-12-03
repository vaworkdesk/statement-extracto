// Cloudflare Worker: keeps your Anthropic API key off the website.
// Secrets/vars (Worker settings): ANTHROPIC_API_KEY (secret), ALLOWED_ORIGIN (e.g. https://yourname.github.io), MODEL (optional)

const PROMPT = `You are a meticulous bank-statement transcriber. The attached image is one page of a bank statement. Transcribe EVERY transaction row exactly as printed, in order, top to bottom. Never guess, calculate, or invent: if a character is unreadable, set that field to null and set "flag" true. Do not merge or skip rows. Multi-line narrations belong to one row. Copy the narration text exactly as printed (never shorten, translate or reformat it). Ignore opening-balance / closing-balance / carried-forward lines as transactions.
Return ONLY JSON: {"account":{"bank":str|null,"holder":str|null,"number":str|null,"period":str|null,"opening":number|null,"closing":number|null},"rows":[{"date":str,"description":str,"ref":str|null,"debit":number|null,"credit":number|null,"balance":number|null,"flag":bool}]}
Rules: amounts are plain numbers with no commas or currency symbols; debit = money out (withdrawals), credit = money in (deposits); if the page shows a single signed amount column, map negatives/Dr to debit and positives/Cr to credit; an overdrawn balance (Dr/negative) is a negative number. Keep dates as printed. "account" values are only filled if visible on this page, otherwise null.`;

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };
    const json = (body, status = 200) =>
      new Response(typeof body === 'string' ? body : JSON.stringify(body), {
        status, headers: { ...cors, 'content-type': 'application/json' },
      });

    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

    try {
      const { image, mediaType } = await req.json();
      if (!image) return json({ error: 'image missing' }, 400);

      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: env.MODEL || 'claude-sonnet-5-5',
          max_tokens: 8000,
          messages: [{
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: mediaType || 'image/jpeg', data: image } },
              { type: 'text', text: PROMPT },
            ],
          }],
        }),
      });
      const j = await r.json();
      if (!r.ok) return json(j, r.status);

      const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('')
        .replace(/```json|```/g, '').trim();
      return json(text);
    } catch (e) {
      return json({ error: String(e) }, 500);
    }
  },
};
