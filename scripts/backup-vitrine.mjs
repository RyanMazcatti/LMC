// Cópia de segurança da vitrine.
// Lê os imóveis ATIVOS do Supabase (com a chave pública, igual a um visitante),
// baixa as fotos e grava tudo em backup/. Se o banco cair ou for pausado, a
// vitrine do site passa a mostrar esta cópia automaticamente.
// Também serve de "despertador": cada execução é um acesso ao banco.
//
// Uso: node scripts/backup-vitrine.mjs   (Node 18+; sem dependências)

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';

const BACKUP_DIR = 'backup';
const PHOTO_DIR = `${BACKUP_DIR}/fotos`;
const JSON_FILE = `${BACKUP_DIR}/imoveis.json`;
const HEARTBEAT_DAYS = 25; // regrava mesmo sem mudanças, para o GitHub não desligar o robô (60 dias)
const PHOTO_MARKER = '/storage/v1/object/public/';

const config = readFileSync('config.js', 'utf8');
const pick = (key) => (config.match(new RegExp(`${key}\\s*:\\s*['"]([^'"]+)['"]`)) || [])[1];
const url = pick('supabaseUrl');
const key = pick('supabaseKey');
if (!url || !key) {
  console.log('config.js sem Supabase configurado: nada a copiar.');
  process.exit(0);
}

const res = await fetch(`${url}/rest/v1/imoveis?select=*&status=eq.ativo&order=criado_em.desc`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
  signal: AbortSignal.timeout(30000)
});
if (!res.ok) {
  // Não mexe na cópia existente: o site continua mostrando a última cópia boa.
  console.error(`Banco respondeu ${res.status}: ${(await res.text()).slice(0, 300)}`);
  console.error('A cópia anterior foi mantida. Se o projeto foi pausado, abra o Supabase e clique em "Restore project".');
  process.exit(1);
}
const rows = await res.json();

mkdirSync(PHOTO_DIR, { recursive: true });
const keepPhotos = new Set();

async function savePhoto(id, fotoUrl) {
  if (!fotoUrl || !fotoUrl.includes(PHOTO_MARKER)) return fotoUrl || '';
  const clean = fotoUrl.split('?')[0];
  const ext = (clean.match(/\.(jpe?g|png|webp)$/i) || [, 'jpg'])[1].toLowerCase();
  const name = `${id}-${createHash('sha1').update(clean).digest('hex').slice(0, 10)}.${ext}`;
  const file = `${PHOTO_DIR}/${name}`;
  if (!existsSync(file)) {
    try {
      const r = await fetch(fotoUrl, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    } catch (err) {
      console.warn(`Foto de ${id} não baixada (${err.message}); a cópia usa o link original.`);
      return fotoUrl;
    }
  }
  keepPhotos.add(name);
  return `${PHOTO_DIR}/${name}`;
}

const imoveis = [];
for (const r of rows) {
  imoveis.push({
    id: r.id,
    titulo: r.titulo,
    finalidade: r.finalidade,
    tipo: r.tipo,
    preco: Number(r.preco) || 0,
    bairro: r.bairro || '',
    quartos: Number(r.quartos) || 0,
    banheiros: Number(r.banheiros) || 0,
    area: Number(r.area) || 0,
    descricao: r.descricao || '',
    foto: await savePhoto(r.id, r.foto),
    destaque: Boolean(r.destaque),
    status: r.status,
    statusMotivo: r.status_motivo || '',
    criadoEm: r.criado_em,
    atualizadoEm: r.atualizado_em
  });
}

// Remove fotos de imóveis que saíram da vitrine
for (const f of readdirSync(PHOTO_DIR)) {
  if (f !== '.gitkeep' && !keepPhotos.has(f)) unlinkSync(`${PHOTO_DIR}/${f}`);
}

let previous = null;
try { previous = JSON.parse(readFileSync(JSON_FILE, 'utf8')); } catch { /* primeira cópia */ }
const changed = !previous || JSON.stringify(previous.imoveis) !== JSON.stringify(imoveis);
const stale = !previous || (Date.now() - Date.parse(previous.verificadoEm || 0)) > HEARTBEAT_DAYS * 864e5;

if (changed || stale) {
  const now = new Date().toISOString();
  writeFileSync(JSON_FILE, JSON.stringify({
    aviso: 'Cópia automática da vitrine. Não edite à mão: é regravada pelo robô do GitHub (.github/workflows/backup-vitrine.yml).',
    atualizadoEm: changed ? now : previous.atualizadoEm,
    verificadoEm: now,
    imoveis
  }, null, 2) + '\n');
}
console.log(`${imoveis.length} imóvel(is) ativo(s). ${changed ? 'Cópia atualizada.' : stale ? 'Sem mudanças; data de verificação renovada.' : 'Sem mudanças.'}`);
