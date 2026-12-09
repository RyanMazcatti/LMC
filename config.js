/* ==========================================================================
   Configuração do banco de dados (Supabase)

   Onde achar: Supabase > seu projeto > Project Settings > API
     • supabaseUrl  → "Project URL"           (ex.: https://abcdxyz.supabase.co)
     • supabaseKey  → chave "publishable" ou "anon public"

   Pode deixar a chave pública aqui sem medo: quem protege os dados são as
   regras de segurança (RLS) criadas pelo arquivo supabase/schema.sql.
   NUNCA coloque aqui a chave "secret" / "service_role".

   ATENÇÃO: os valores abaixo são de um banco TEMPORÁRIO de demonstração.
   Troque pelos dados do Supabase da cliente (passo a passo no README.md).

   Com os dois campos vazios o site roda em MODO LOCAL (demonstração):
   os imóveis ficam salvos só no navegador de quem cadastrou.
   ========================================================================== */

window.LMC_CONFIG = {
  supabaseUrl: 'https://iusflqttwzzkrzymiarp.supabase.co',
  supabaseKey: 'sb_publishable_aDutskurE_ShczPS6onLSw_ikKR_OHP'
};
