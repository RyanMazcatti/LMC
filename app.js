/* ==========================================================================
   LMC Imobiliária Ltda — Letícia Dutra | Gestora Imobiliária
   Shared Store, Official Config & UI Helpers
   ========================================================================== */

const SITE_CONFIG = {
  gestora: 'Letícia Dutra',
  cargo: 'Gestora Imobiliária',
  creciPf: 'CRECI-RJ 071324',
  empresa: 'LMC Imobiliária Ltda',
  creciPj: 'CRECI-RJ 12174',
  cnpj: '00.000.000/0001-00', // Atualizar com o CNPJ oficial da LMC Imobiliária Ltda
  endereco: 'Av. Olof Palme, 765, sala 402 — Barra Olímpica, Rio de Janeiro - RJ',
  telefoneDisplay: '(21) 2442-7634',
  whatsappNumber: '552124427634',
  email: 'contato@lmcimobiliaria.com.br', // Atualizar com o e-mail oficial
  instagramHandle: '@corretoraleticiadutra',
  instagramUrl: 'https://instagram.com/corretoraleticiadutra',
  storageKey: 'lmc_imobiliaria_imoveis_v1',
  leadsStorageKey: 'lmc_imobiliaria_pedidos_v1'
};

/* ==========================================================================
   Data Layer — Supabase (produção) ou localStorage (modo local / testes)
   Todas as operações são assíncronas e devolvem objetos no mesmo formato:
   { id, titulo, finalidade, tipo, preco, bairro, quartos, banheiros, area,
     descricao, foto, destaque, status, statusMotivo, criadoEm, atualizadoEm }
   ========================================================================== */

const DB_CONFIG = window.LMC_CONFIG || {};
const DB_CONFIGURED = Boolean(DB_CONFIG.supabaseUrl && DB_CONFIG.supabaseKey);
const DB_SDK_READY = Boolean(window.supabase && typeof window.supabase.createClient === 'function');
// 'supabase' | 'local' | 'unavailable' (configurado, mas a biblioteca não carregou)
const DB_MODE = DB_CONFIGURED ? (DB_SDK_READY ? 'supabase' : 'unavailable') : 'local';
const PHOTO_BUCKET = 'imoveis';

const supa = DB_MODE === 'supabase'
  ? window.supabase.createClient(DB_CONFIG.supabaseUrl, DB_CONFIG.supabaseKey)
  : null;

function generatePropertyId(existingIds) {
  let id = 'LMC-' + Date.now().toString(36).toUpperCase().slice(-5);
  while (existingIds.has(id)) {
    id = 'LMC-' + Math.random().toString(36).toUpperCase().slice(2, 7);
  }
  return id;
}

function pickPropertyFields(data) {
  return {
    titulo: String(data.titulo || '').trim(),
    finalidade: data.finalidade === 'alugar' ? 'alugar' : 'comprar',
    tipo: data.tipo || 'Apartamento',
    preco: Number(data.preco) || 0,
    bairro: String(data.bairro || '').trim(),
    quartos: Number(data.quartos) || 0,
    banheiros: Number(data.banheiros) || 0,
    area: Number(data.area) || 0,
    descricao: String(data.descricao || '').trim(),
    destaque: Boolean(data.destaque)
  };
}

function dataUrlToBlob(dataUrl) {
  const [meta, base64] = dataUrl.split(',');
  const mime = (meta.match(/data:([^;]+)/) || [])[1] || 'image/jpeg';
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/* ---- Modo local (localStorage) ---------------------------------------- */
/* --------------------------------------------------------------------------
   Imóveis de exemplo (modo local, sem banco configurado)
   Aparecem enquanto nada foi salvo neste navegador. Assim que a gestora
   cadastra, edita ou exclui algo, a lista passa a ser a dela.
   -------------------------------------------------------------------------- */

const EXEMPLO_NOTA = 'Imóvel de exemplo para demonstração da vitrine.';

const SAMPLE_PROPERTIES = [
  {
    id: 'EX-01', titulo: 'Cobertura duplex com piscina e vista livre', finalidade: 'comprar', tipo: 'Cobertura',
    preco: 2450000, bairro: 'Barra da Tijuca', quartos: 4, banheiros: 4, area: 320,
    descricao: 'Terraço com piscina e churrasqueira, sala ampla integrada, 3 vagas e condomínio com lazer completo. ' + EXEMPLO_NOTA,
    foto: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=75', destaque: true
  },
  {
    id: 'EX-02', titulo: 'Apartamento 3 quartos perto do Parque Olímpico', finalidade: 'comprar', tipo: 'Apartamento',
    preco: 1180000, bairro: 'Barra Olímpica', quartos: 3, banheiros: 2, area: 110,
    descricao: 'Suíte, varanda gourmet, 2 vagas e infraestrutura de clube. Próximo ao BRT e a shoppings. ' + EXEMPLO_NOTA,
    foto: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75', destaque: false
  },
  {
    id: 'EX-03', titulo: 'Casa em condomínio fechado com quintal', finalidade: 'comprar', tipo: 'Casa',
    preco: 1750000, bairro: 'Recreio dos Bandeirantes', quartos: 4, banheiros: 3, area: 280,
    descricao: 'Casa duplex com quintal, piscina privativa e segurança 24h, a poucos minutos da praia. ' + EXEMPLO_NOTA,
    foto: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75', destaque: false
  },
  {
    id: 'EX-04', titulo: 'Apartamento 2 quartos mobiliado', finalidade: 'alugar', tipo: 'Apartamento',
    preco: 4200, bairro: 'Barra Olímpica', quartos: 2, banheiros: 2, area: 75,
    descricao: 'Pronto para morar: mobiliado, com ar-condicionado nos quartos e 1 vaga. Condomínio com piscina e academia. ' + EXEMPLO_NOTA,
    foto: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75', destaque: false
  },
  {
    id: 'EX-05', titulo: 'Studio compacto e iluminado', finalidade: 'alugar', tipo: 'Studio / Kitnet',
    preco: 2600, bairro: 'Jacarepaguá', quartos: 1, banheiros: 1, area: 38,
    descricao: 'Ideal para quem mora sozinho: cozinha americana, área de serviço e portaria 24h. ' + EXEMPLO_NOTA,
    foto: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75', destaque: false
  },
  {
    id: 'EX-06', titulo: 'Sala comercial em centro empresarial', finalidade: 'alugar', tipo: 'Sala Comercial',
    preco: 3500, bairro: 'Barra da Tijuca', quartos: 0, banheiros: 1, area: 42,
    descricao: 'Sala de canto com vista aberta, piso elevado, 1 vaga e recepção no prédio. ' + EXEMPLO_NOTA,
    foto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75', destaque: false
  }
].map((p, i) => ({
  ...p,
  status: 'ativo',
  statusMotivo: '',
  // Datas em ordem decrescente para manter a ordem acima na vitrine
  criadoEm: new Date(Date.UTC(2026, 0, 1) - i * 60000).toISOString(),
  atualizadoEm: new Date(Date.UTC(2026, 0, 1) - i * 60000).toISOString()
}));

const LocalBackend = {
  read() {
    try {
      const raw = localStorage.getItem(SITE_CONFIG.storageKey);
      if (raw === null) return SAMPLE_PROPERTIES.map((p) => ({ ...p }));
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },
  write(list) {
    localStorage.setItem(SITE_CONFIG.storageKey, JSON.stringify(list));
  },
  async list({ includeInactive }) {
    const all = this.read();
    return includeInactive ? all : all.filter((p) => p.status !== 'indisponivel');
  },
  async getById(id) {
    return this.read().find((p) => p.id === id) || null;
  },
  async insert(item) {
    const list = this.read();
    list.unshift(item);
    this.write(list);
    return item;
  },
  async update(id, patch) {
    const list = this.read();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...patch };
    this.write(list);
    return list[index];
  },
  async remove(id) {
    this.write(this.read().filter((p) => p.id !== id));
  },
  async clearOtherFeatured(exceptId) {
    const list = this.read();
    list.forEach((p) => { if (p.id !== exceptId) p.destaque = false; });
    this.write(list);
  },
  async uploadPhoto(foto) {
    return foto || ''; // no modo local a foto fica embutida (data URL)
  },
  async removePhotoByUrl() {}
};

/* ---- Supabase (banco real) --------------------------------------------- */
const SupabaseBackend = {
  fromRow(r) {
    return {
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
      foto: r.foto || '',
      destaque: Boolean(r.destaque),
      status: r.status,
      statusMotivo: r.status_motivo || '',
      criadoEm: r.criado_em,
      atualizadoEm: r.atualizado_em
    };
  },
  toRow(p) {
    const map = {
      id: 'id', titulo: 'titulo', finalidade: 'finalidade', tipo: 'tipo', preco: 'preco',
      bairro: 'bairro', quartos: 'quartos', banheiros: 'banheiros', area: 'area',
      descricao: 'descricao', foto: 'foto', destaque: 'destaque', status: 'status',
      statusMotivo: 'status_motivo', criadoEm: 'criado_em', atualizadoEm: 'atualizado_em'
    };
    const row = {};
    Object.keys(p).forEach((k) => { if (map[k] && p[k] !== undefined) row[map[k]] = p[k]; });
    return row;
  },
  async list({ includeInactive }) {
    let query = supa.from('imoveis').select('*').order('criado_em', { ascending: false });
    if (!includeInactive) query = query.eq('status', 'ativo');
    const { data, error } = await query;
    if (error) throw error;
    return data.map((r) => this.fromRow(r));
  },
  async getById(id) {
    const { data, error } = await supa.from('imoveis').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? this.fromRow(data) : null;
  },
  async insert(item) {
    const { data, error } = await supa.from('imoveis').insert(this.toRow(item)).select().single();
    if (error) throw error;
    return this.fromRow(data);
  },
  async update(id, patch) {
    const { data, error } = await supa.from('imoveis').update(this.toRow(patch)).eq('id', id).select().single();
    if (error) throw error;
    return this.fromRow(data);
  },
  async remove(id) {
    const { error } = await supa.from('imoveis').delete().eq('id', id);
    if (error) throw error;
  },
  async clearOtherFeatured(exceptId) {
    const { error } = await supa.from('imoveis').update({ destaque: false }).eq('destaque', true).neq('id', exceptId);
    if (error) throw error;
  },
  async uploadPhoto(foto, id) {
    if (!foto || !foto.startsWith('data:')) return foto || ''; // já é um link
    const blob = dataUrlToBlob(foto);
    const ext = blob.type === 'image/png' ? 'png' : (blob.type === 'image/webp' ? 'webp' : 'jpg');
    const path = `${id}/${Date.now()}.${ext}`;
    const { error } = await supa.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: blob.type, upsert: false });
    if (error) throw error;
    return supa.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  },
  async removePhotoByUrl(url) {
    const marker = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
    if (!url || !url.includes(marker)) return;
    const path = decodeURIComponent(url.split(marker)[1].split('?')[0]);
    try {
      await supa.storage.from(PHOTO_BUCKET).remove([path]);
    } catch {
      // Foto órfã não impede a operação principal
    }
  }
};

/* ---- Indisponível (configurado, mas sem conexão com a biblioteca) ------ */
const UnavailableBackend = new Proxy({}, {
  get() {
    return async () => {
      throw new Error('Não foi possível conectar ao banco de dados. Verifique sua internet e recarregue a página.');
    };
  }
});

const DB_BACKEND = DB_MODE === 'supabase' ? SupabaseBackend : (DB_MODE === 'local' ? LocalBackend : UnavailableBackend);

/* ---- API usada pelas páginas -------------------------------------------- */
const PropertyStore = {
  mode: DB_MODE,

  getAll() {
    return DB_BACKEND.list({ includeInactive: true });
  },

  getActive() {
    return DB_BACKEND.list({ includeInactive: false });
  },

  getById(id) {
    return DB_BACKEND.getById(id);
  },

  async add(data) {
    const existing = await this.getAll();
    const id = generatePropertyId(new Set(existing.map((p) => p.id)));
    const now = new Date().toISOString();
    const foto = await DB_BACKEND.uploadPhoto(data.foto || '', id);
    const fields = pickPropertyFields(data);
    if (fields.destaque) await DB_BACKEND.clearOtherFeatured(id);

    return DB_BACKEND.insert({
      id,
      ...fields,
      foto,
      status: 'ativo',
      statusMotivo: '',
      criadoEm: now,
      atualizadoEm: now
    });
  },

  async update(id, data) {
    const current = await this.getById(id);
    if (!current) return null;

    const requestedFoto = data.foto !== undefined ? data.foto : current.foto;
    const foto = await DB_BACKEND.uploadPhoto(requestedFoto, id);
    const fields = pickPropertyFields(data);
    if (fields.destaque) await DB_BACKEND.clearOtherFeatured(id);

    const updated = await DB_BACKEND.update(id, {
      ...fields,
      foto,
      atualizadoEm: new Date().toISOString()
    });
    if (current.foto && current.foto !== foto) await DB_BACKEND.removePhotoByUrl(current.foto);
    return updated;
  },

  async delete(id) {
    const current = await this.getById(id);
    await DB_BACKEND.remove(id);
    if (current && current.foto) await DB_BACKEND.removePhotoByUrl(current.foto);
  },

  async toggleAvailability(id) {
    const item = await this.getById(id);
    if (!item) return null;
    const goingOff = item.status !== 'indisponivel';
    return DB_BACKEND.update(id, goingOff
      ? { status: 'indisponivel', statusMotivo: item.finalidade === 'alugar' ? 'Alugado' : 'Vendido', destaque: false, atualizadoEm: new Date().toISOString() }
      : { status: 'ativo', statusMotivo: '', atualizadoEm: new Date().toISOString() });
  }
};

/* ---- Login exclusivo da gestora (Supabase Auth) ------------------------ */
const AdminAuth = {
  required: DB_MODE !== 'local',

  async getUser() {
    if (!supa) return null;
    const { data } = await supa.auth.getSession();
    return data.session ? data.session.user : null;
  },

  async isAdmin() {
    if (!supa) return false;
    // A regra do banco só deixa cada pessoa ver a própria linha em "admins":
    // se a linha voltar, quem está logado é a gestora.
    const { data, error } = await supa.from('admins').select('email').limit(1);
    if (error) throw error;
    return Array.isArray(data) && data.length > 0;
  },

  async signIn(email, password) {
    if (!supa) throw new Error('Banco de dados indisponível no momento.');
    const { data, error } = await supa.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      const msg = /invalid login credentials/i.test(error.message)
        ? 'E-mail ou senha incorretos.'
        : (/email not confirmed/i.test(error.message) ? 'Este e-mail ainda não foi confirmado.' : error.message);
      throw new Error(msg);
    }
    return data.user;
  },

  async signOut() {
    if (supa) await supa.auth.signOut();
  },

  async sendPasswordReset(email) {
    if (!supa) throw new Error('Banco de dados indisponível no momento.');
    const redirectTo = window.location.href.split('#')[0].split('?')[0];
    const { error } = await supa.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error) throw error;
  },

  async updatePassword(newPassword) {
    const { error } = await supa.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  onChange(callback) {
    if (!supa) return;
    supa.auth.onAuthStateChange((event, session) => callback(event, session ? session.user : null));
  }
};

function describeError(err) {
  if (!err) return 'Erro inesperado.';
  const code = err.code || '';
  if (code === 'PGRST205' || code === '42P01' || /could not find the table|relation .* does not exist/i.test(err.message || '')) {
    return 'O banco ainda não foi instalado: rode o arquivo supabase/schema.sql no SQL Editor do Supabase.';
  }
  if (/invalid api key|no api key|jwt|apikey/i.test(err.message || '') || code === 'PGRST301') {
    return 'Chave do Supabase inválida: confira supabaseUrl e supabaseKey no arquivo config.js.';
  }
  if (/failed to fetch|network/i.test(err.message || '')) return 'Sem conexão com o banco de dados. Verifique a internet e tente de novo.';
  if (/row-level security|permission denied|not authorized/i.test(err.message || '')) return 'Sem permissão: entre com o login da gestora.';
  return err.message || String(err);
}

/* ==========================================================================
   Lead Store (Saves submitted service inquiries locally as backup)
   ========================================================================== */

const LeadStore = {
  add(lead) {
    try {
      const raw = localStorage.getItem(SITE_CONFIG.leadsStorageKey);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({ ...lead, enviadoEm: new Date().toISOString() });
      localStorage.setItem(SITE_CONFIG.leadsStorageKey, JSON.stringify(list));
    } catch {
      // Ignore storage errors silently
    }
  }
};

/* ==========================================================================
   Formatting & WhatsApp Helpers
   ========================================================================== */

function formatCurrency(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0
  }).format(num);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getFinalidadeLabel(finalidade) {
  return finalidade === 'alugar' ? 'Alugar' : 'Comprar';
}

function getFallbackPropertyImage() {
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E4F2FF"/>
          <stop offset="100%" stop-color="#CBE6FF"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <g transform="translate(340, 175)" fill="none" stroke="#006BB3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="0" y="0" width="120" height="120" rx="22" stroke="#DF6C2C" stroke-width="5" fill="#ffffff"/>
        <path d="M26 62 L60 28 L94 62" stroke="#006BB3" stroke-width="7"/>
        <path d="M36 66 V86 Q36 96 46 96 H74 Q84 96 84 86 V66" stroke="#006BB3" stroke-width="7"/>
      </g>
      <text x="400" y="340" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" fill="#0F3D66">LMC Imobiliária Ltda</text>
    </svg>
  `);
}

function buildPropertyWhatsAppUrl(property) {
  const finalidade = property.finalidade === 'alugar' ? 'Locação' : 'Venda';
  const preco = formatCurrency(property.preco) + (property.finalidade === 'alugar' ? '/mês' : '');
  const lines = [
    `Olá Letícia! Tenho interesse neste imóvel da vitrine da LMC Imobiliária:`,
    ``,
    `*${property.titulo}*`,
    `• Código: ${property.id}`,
    `• Finalidade: ${finalidade} | Tipo: ${property.tipo}`,
    `• Bairro: ${property.bairro}`,
    `• Valor: ${preco}`,
    `• Detalhes: ${property.quartos} quarto(s), ${property.banheiros} banheiro(s), ${property.area} m²`,
    ``,
    `Poderia me enviar mais informações e disponibilidade para visita?`
  ];
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function buildServiceLeadWhatsAppUrl(lead) {
  const lines = [
    `Olá Letícia! Gostaria de solicitar os serviços de Gestão Imobiliária da LMC Imobiliária Ltda.`,
    ``,
    `*Dados do Pedido:*`,
    `• Nome: ${lead.nome}`,
    `• Telefone: ${lead.telefone}`,
    `• E-mail: ${lead.email}`,
    `• Endereço do imóvel: ${lead.endereco}`,
    `• É proprietário(a): ${lead.proprietario}`,
    `• Imóvel está alugado: ${lead.alugado}`
  ];
  if (lead.observacoes) {
    lines.push(`• Observações: ${lead.observacoes}`);
  }
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function buildDirectWhatsAppUrl(message) {
  const text = message || 'Olá Letícia! Gostaria de falar com a LMC Imobiliária Ltda.';
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/* ==========================================================================
   Image Compression for Local Upload (Keeps localStorage fast & reliable)
   ========================================================================== */

function compressImageFile(file, maxWidth = 1100, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* ==========================================================================
   Toast & Mobile Navigation
   ========================================================================== */

let toastTimer = null;

function showToast(message) {
  let el = document.getElementById('site-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'site-toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>${escapeHtml(message)}</span>`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function initCommonUI() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', () => {
      mainNav.classList.toggle('open');
    });
  }
}

document.addEventListener('DOMContentLoaded', initCommonUI);
