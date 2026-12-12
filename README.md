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

## Site no ar

- **Vitrine:** <https://lmc-omega.vercel.app>
- **Painel da gestora:** <https://lmc-omega.vercel.app/gerenciar.html>
- Hospedagem: Vercel, time `criae2`, projeto `lmc`, ligado ao GitHub `RyanMazcatti/LMC`. Cada `git push` na `main` publica sozinho.

## Se o banco cair: a vitrine continua no ar

- **Cópia de segurança:** todo dia às 06:17 (Brasília) um robô do GitHub (`.github/workflows/backup-vitrine.yml`) copia os imóveis ativos e as fotos para a pasta `backup/` e publica. Se o Supabase cair, for pausado ou demorar mais de 8 s, a vitrine mostra essa cópia sozinha; o visitante não percebe. Só o **painel** fica parado até o banco voltar.
- **Imóvel novo aparece na cópia em até 1 dia.** Para copiar na hora: GitHub → **Actions → Cópia de segurança da vitrine → Run workflow**.
- **Despertador do banco:** o mesmo robô e a Vercel (`/api/keepalive`, uma vez por dia) acessam o banco diariamente, para o plano grátis do Supabase não pausar por falta de uso.
- **Se o robô falhar**, o GitHub manda e-mail para o dono do repositório. Normalmente é o projeto pausado: Supabase → projeto → **Restore project**. A cópia anterior não é apagada.

## Banco atual

O `config.js` já aponta para o **banco definitivo**: projeto Supabase `RyanMazcatti's Project` (`vujofaeryxntijhahbxs`), com o `schema.sql` instalado (tabelas, regras de segurança e bucket de fotos). A vitrine começa **vazia**, pronta para o primeiro cadastro real.

Para a gestora entrar no painel, falta só o login dela (passo 2 abaixo) e liberar o e-mail:
```sql
insert into public.admins (email) values ('email-da-gestora@dominio.com');
```

O passo a passo abaixo serve para instalar o site num **outro** projeto Supabase, se um dia for preciso trocar.

## Passo a passo (uma vez só, ~10 minutos)

### 1. Criar o projeto (conta da cliente)
1. Crie a conta em <https://supabase.com> com o e-mail da cliente e clique em **New project**.
2. Escolha o plano **Free** e a região **South America (São Paulo)**. A senha do banco que aparece ali **não** é usada pelo site; guarde-a em local seguro.

### 2. Criar o login da gestora
**Authentication → Users → Add user → Create new user**: informe o e-mail e a senha da gestora e marque **Auto Confirm User**.

### 3. Instalar o banco (um copia‑e‑cola)
1. Abra [`supabase/schema.sql`](supabase/schema.sql) e troque, **na linha marcada com `EDITE AQUI`**, o e-mail de exemplo pelo e-mail usado no passo 2.
2. No Supabase: **SQL Editor → New query** → cole o arquivo inteiro → **Run**.
3. No final aparece a lista `gestoras_liberadas` com o e-mail. Se aparecer vazia, o e-mail não foi trocado: corrija e rode de novo. Rodar de novo não apaga nada.

> Para liberar outro e-mail no futuro, rode só isto:
> ```sql
> insert into public.admins (email) values ('novo-email@dominio.com');
> ```

### 4. Ligar o site ao banco da cliente
1. **Project Settings → API Keys**: copie a chave **publishable** (`sb_publishable_...`). Na mesma área (ou em **Data API**), copie a **Project URL**.
2. Troque os dois valores em [`config.js`](config.js):
   ```js
   window.LMC_CONFIG = {
     supabaseUrl: 'https://PROJETO-DA-CLIENTE.supabase.co',
     supabaseKey: 'sb_publishable_...'
   };
   ```
   ⚠️ Nunca use a chave **secret** / **service_role** aqui.
3. Faça commit e push. A Vercel publica sozinha em ~30 s.

### 5. Recomendado: fechar cadastros e ajustar "Esqueci minha senha"
- **Authentication → Sign In / Providers → Email** → desligue **Allow new users to sign up**. Mesmo ligado, ninguém de fora consegue mexer nos imóveis; desligar só evita contas desconhecidas.
- **Authentication → URL Configuration**:
  - **Site URL**: `https://lmc-omega.vercel.app`
  - **Redirect URLs**: adicione `https://lmc-omega.vercel.app/gerenciar.html`

### Publicar na Vercel (primeira vez)
1. Envie esta pasta para um repositório no GitHub.
2. Em <https://vercel.com> → **Add New → Project** → importe o repositório.
3. **Framework Preset: Other**. Deixe o build command vazio → **Deploy**.
4. A cada `git push`, a Vercel publica a nova versão sozinha.

### Se algo der errado, o próprio site avisa
| Mensagem | O que fazer |
|---|---|
| "O banco ainda não foi instalado…" | Rodar o `supabase/schema.sql` (passo 3) |
| "Chave do Supabase inválida…" | Conferir os 2 valores do `config.js` (passo 4) |
| "Este login não tem permissão" | O e-mail não está em `admins`: rodar o `insert` do passo 3 |
| "E-mail ou senha incorretos" | Conferir/criar o usuário no passo 2 |
| Faixa amarela "Modo local" no painel | O `config.js` está vazio |

---

## Dia a dia da gestora
1. Acessar `https://lmc-omega.vercel.app/gerenciar.html` e entrar com e-mail e senha.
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
