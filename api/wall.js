// Muros compartidos de Rewind 2026.
// Guarda los mensajes en Upstash Redis (conectado desde Vercel → Storage).
// Variables de entorno: KV_REST_API_URL + KV_REST_API_TOKEN (o UPSTASH_REDIS_REST_URL/_TOKEN),
// y opcionalmente ADMIN_PIN para poder vaciar muros o borrar mensajes ajenos.
import { randomUUID, randomBytes, timingSafeEqual } from 'node:crypto';

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PIN = process.env.ADMIN_PIN || '';
const WALLS = ['mentor', 'ev', 'normas'];
const MAX_LEN = 280;
const MAX_ITEMS = 300;
const key = (w) => `rewind2026:wall:${w}`;

async function redis(...cmds) {
  const r = await fetch(`${REDIS_URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return (await r.json()).map((o) => {
    if (o.error) throw new Error(o.error);
    return o.result;
  });
}

const parse = (flat) => {
  const items = [];
  for (let i = 0; i < (flat || []).length; i += 2) {
    try { items.push(JSON.parse(flat[i + 1])); } catch {}
  }
  return items.sort((a, b) => a.ts - b.ts);
};
const pub = ({ k, ...rest }) => rest; // nunca devolver la clave de borrado
const pos = (n) => (Number.isFinite(+n) ? Math.min(95, Math.max(0, +n)) : null);
const same = (a, b) => {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!REDIS_URL || !REDIS_TOKEN) return res.status(503).json({ error: 'storage not configured' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  try {
    if (req.method === 'GET') {
      const rs = await redis(...WALLS.map((w) => ['HGETALL', key(w)]));
      const out = {};
      WALLS.forEach((w, i) => { out[w] = parse(rs[i]).map(pub); });
      return res.status(200).json(out);
    }

    // Verificar el PIN de coordinación (modo coordinación, sin borrar nada)
    if (req.method === 'POST' && body.check) {
      return PIN && same(body.pin, PIN) ? res.status(200).json({ ok: true }) : res.status(403).json({ error: 'pin' });
    }

    const w = body.wall;
    if (!WALLS.includes(w)) return res.status(400).json({ error: 'bad wall' });

    if (req.method === 'POST') {
      const t = String(body.t || '').replace(/\s+/g, ' ').trim().slice(0, MAX_LEN);
      if (!t) return res.status(400).json({ error: 'empty' });
      const [n] = await redis(['HLEN', key(w)]);
      if (n >= MAX_ITEMS) return res.status(409).json({ error: 'wall full' });
      const item = { id: randomUUID(), t, x: pos(body.x), y: pos(body.y), ts: Date.now(), k: randomBytes(16).toString('hex') };
      await redis(['HSET', key(w), item.id, JSON.stringify(item)]);
      return res.status(201).json({ item: pub(item), key: item.k });
    }

    if (req.method === 'DELETE') {
      if (body.all) {
        if (!PIN || !same(body.pin, PIN)) return res.status(403).json({ error: 'pin' });
        await redis(['DEL', key(w)]);
        return res.status(200).json({ ok: true });
      }
      const id = String(body.id || '');
      const [raw] = await redis(['HGET', key(w), id]);
      if (!raw) return res.status(200).json({ ok: true });
      const item = JSON.parse(raw);
      if (!same(body.key, item.k) && !(PIN && same(body.key, PIN))) return res.status(403).json({ error: 'not yours' });
      await redis(['HDEL', key(w), id]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
}
