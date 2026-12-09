# LMC Imobiliária — Letícia Dutra

Site estático (HTML/CSS/JS puros) com vitrine de imóveis, página de serviços e **painel exclusivo da gestora**.
Banco de dados e login: **Supabase** (plano grátis). Hospedagem: **Vercel** (plano grátis).

| Página | Quem usa |
|---|---|
| `index.html` | Vitrine pública: busca, filtros, destaque, detalhes e "Tenho interesse" no WhatsApp |
| `servicos.html` | Pedido de gestão (6 campos) enviado para o WhatsApp |
| `gerenciar.html` | **Painel da gestora** (com login): cadastrar, editar, excluir, tirar/voltar da vitrine |

O painel não aparece no menu. A gestora acessa por `seusite.vercel.app/gerenciar.html` ou pelo link discreto **"Área da gestora"** no rodapé.

---

## Como funciona o banco

- **Visitantes** só conseguem **ler** imóveis que estão na vitrine.
- Só quem faz **login** com um e-mail liberado na tabela `admins` consegue cadastrar, editar, excluir e enviar fotos.
- Essas regras ficam **no próprio banco** (RLS do Supabase). Por isso a chave pública pode ficar no site sem risco.
- As fotos vão para o Storage do Supabase (bucket `imoveis`), já comprimidas pelo navegador.

Sem configurar nada, o site roda em **modo local** (os dados ficam só no navegador de quem cadastrou). Serve para testar, não para publicar.

---

## Passo a passo (uma vez só, ~15 minutos)

### 1. Criar o banco no Supabase
1. Crie uma conta em <https://supabase.com> e clique em **New project** (plano **Free**, região **South America (São Paulo)**).
2. Abra **SQL Editor → New query**, cole todo o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.

### 2. Criar o login da gestora
1. **Authentication → Users → Add user → Create new user**: informe o e-mail e a senha da Letícia e marque **Auto Confirm User**.
2. No **SQL Editor**, libere esse e-mail como gestora (troque pelo e-mail real, tudo em minúsculas):
   ```sql
   insert into public.admins (email) values ('email-da-leticia@exemplo.com');
   ```
3. Recomendado: **Authentication → Sign In / Providers → Email** → desligue **Allow new users to sign up**.
   Mesmo se ficar ligado, ninguém de fora consegue mexer nos imóveis, mas desligar evita contas desconhecidas.

### 3. Ligar o site ao banco
1. Em **Project Settings → API Keys / Data API**, copie a **Project URL** e a chave **publishable** (ou **anon public**).
2. Cole no arquivo [`config.js`](config.js):
   ```js
   window.LMC_CONFIG = {
     supabaseUrl: 'https://SEU-PROJETO.supabase.co',
     supabaseKey: 'sb_publishable_...'
   };
   ```
   ⚠️ Nunca use a chave **secret** / **service_role** aqui.

### 4. Publicar na Vercel
1. Envie esta pasta para um repositório no GitHub.
2. Em <https://vercel.com> → **Add New → Project** → importe o repositório.
3. **Framework Preset: Other**. Deixe o build command vazio → **Deploy**.
4. A cada `git push`, a Vercel publica a nova versão sozinha.

### 5. Ajustar o link de "Esqueci minha senha"
No Supabase, em **Authentication → URL Configuration**:
- **Site URL**: `https://SEU-SITE.vercel.app`
- **Redirect URLs**: adicione `https://SEU-SITE.vercel.app/gerenciar.html`

---

## Dia a dia da gestora
1. Acessar `https://SEU-SITE.vercel.app/gerenciar.html` e entrar com e-mail e senha.
2. **Publicar na Vitrine**: foto (do celular/computador ou link), título, finalidade, tipo, preço, bairro, quartos, banheiros, área, descrição e destaque.
3. **Vendi / Aluguei — tirar da vitrine**: some do site na hora; **Voltar para a vitrine** recoloca.
4. **Editar** e **Excluir** (a foto é apagada junto).

## Custos e limites
- Supabase Free: 500 MB de banco e 1 GB de fotos. Sobra para centenas de imóveis.
- Projetos grátis do Supabase podem ser **pausados após cerca de 7 dias sem nenhum acesso**. Se isso acontecer, entre no painel do Supabase e clique em **Restore project** (nada é perdido).
- Vercel Hobby: grátis para este tipo de site.

## Dados oficiais para atualizar depois
Em `app.js` (`SITE_CONFIG`) e no rodapé das páginas: **CNPJ** (`00.000.000/0001-00`) e **e-mail** (`contato@lmcimobiliaria.com.br`) ainda são provisórios.

## Rodar no computador
```powershell
python -m http.server 8766 --bind 127.0.0.1
```
Depois abra <http://127.0.0.1:8766>.
