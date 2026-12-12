/* ==========================================================================
   Configuração do banco de dados (Supabase)

   Onde achar: Supabase > seu projeto > Project Settings > API
     • supabaseUrl  → "Project URL"           (ex.: https://abcdxyz.supabase.co)
     • supabaseKey  → chave "publishable" ou "anon public"

   Pode deixar a chave pública aqui sem medo: quem protege os dados são as
   regras de segurança (RLS) criadas pelo arquivo supabase/schema.sql.
   NUNCA coloque aqui a chave "secret" / "service_role".

   Banco definitivo: projeto "RyanMazcatti's Project" (vujofaeryxntijhahbxs),
   já instalado com o supabase/schema.sql.

   Com os dois campos vazios o site roda em MODO LOCAL (demonstração):
   os imóveis ficam salvos só no navegador de quem cadastrou.
   ========================================================================== */

window.LMC_CONFIG = {
  supabaseUrl: 'https://vujofaeryxntijhahbxs.supabase.co',
  supabaseKey: 'sb_publishable_NNTmKez5yf_R8Trmge7C-w_7AY0An74'
};
