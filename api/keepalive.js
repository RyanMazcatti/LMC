// Despertador do banco: a Vercel chama este endereço uma vez por dia
// (ver "crons" no vercel.json). Cada chamada é um acesso ao Supabase, o que
// evita que o projeto grátis seja pausado por falta de uso.
const fs = require('node:fs');
const path = require('node:path');

module.exports = async (req, res) => {
  const config = fs.readFileSync(path.join(process.cwd(), 'config.js'), 'utf8');
  const pick = (key) => (config.match(new RegExp(`${key}\\s*:\\s*['"]([^'"]+)['"]`)) || [])[1];
  const url = pick('supabaseUrl');
  const key = pick('supabaseKey');
  if (!url || !key) return res.status(200).json({ ok: true, banco: 'não configurado' });
  try {
    const r = await fetch(`${url}/rest/v1/imoveis?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15000)
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status, em: new Date().toISOString() });
  } catch (err) {
    res.status(502).json({ ok: false, erro: String(err && err.message || err) });
  }
};
