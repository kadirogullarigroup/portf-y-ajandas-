const HASH = 'portfoy:kayit';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const env = process.env, url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || !env.APP_CODE) return res.status(500).json({ error: 'Vercel ayarları eksik (depo veya şifre).' });
  if (req.method !== 'POST' || req.headers['x-app-code'] !== env.APP_CODE) return res.status(401).json({ error: 'Uygulama şifresi yanlış.' });
  const gelen = req.body?.records;
  if (!Array.isArray(gelen) || gelen.length > 3000) return res.status(400).json({ error: 'Geçersiz istek.' });
  const redis = async (...cmd) => {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || r.status);
    return j.result;
  };
  try {
    const flat = (await redis('HGETALL', HASH)) || [], all = new Map();
    for (let i = 0; i < flat.length; i += 2) all.set(flat[i], JSON.parse(flat[i + 1]));
    const yaz = [];
    for (const k of gelen) {
      if (!k || !Number.isFinite(k.id)) continue;
      const eski = all.get(String(k.id));
      if (eski && (eski.t || 0) >= (k.t || 0)) continue;
      all.set(String(k.id), k);
      yaz.push(String(k.id), JSON.stringify(k));
    }
    if (yaz.length) await redis('HSET', HASH, ...yaz);
    return res.status(200).json({ records: [...all.values()] });
  } catch (e) {
    console.error(e.message);
    return res.status(502).json({ error: 'Depoya ulaşılamadı.' });
  }
};
