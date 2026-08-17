# Copiloto de Skincare

Assistente pessoal de skincare. Next.js (App Router) + Supabase, seguindo o
design system Conceito B — penteadeira/armário de banheiro.

## O que já existe

Cinco abas na navegação inferior, todas ligadas ao banco:

| Aba | O que faz |
|---|---|
| **Minha Pele** (home) | Saudação por horário, card de check-in do dia (humor, foto, comentário), insights escondidos atrás de um toque, calendário do mês com 3 tipos de evento e histórico de registros |
| **Minha Rotina** | Calendário do mês → timeline do dia; marcar passos concluídos; alerta de lacuna dentro do próprio card |
| **Meus Produtos** | Grade de 2 colunas, adicionar e remover produtos |
| **Pergunte** | Chat com a Claude, com o contexto real da rotina e dos produtos dela |
| **Configurações** | Folha que sobe da tab bar: Perfil, Ajustes e Sair |

Login por e-mail e senha. Toda rota do app é protegida no `proxy.ts`.

---

## Colocar no ar

São três etapas. A 1 e a 3 são cliques no painel; a 2 é copiar e colar.

### 1. Criar o projeto no Supabase

1. Entre em [supabase.com](https://supabase.com) → **New project**.
2. Dê um nome, escolha uma senha de banco (guarde) e a região **South America
   (São Paulo)** — é a mais perto das usuárias.
3. Espere o projeto terminar de subir (uns 2 minutos).

### 2. Criar as tabelas

No painel do Supabase, vá em **SQL Editor** → **New query** e rode os arquivos
desta pasta **nesta ordem**, um de cada vez:

1. `supabase/migrations/0001_schema.sql` — tabelas e tipos
2. `supabase/migrations/0002_rls.sql` — as travas de segurança
3. `supabase/migrations/0003_rotina_padrao.sql` — a rotina inicial de quem se cadastra

> A ordem importa: a 0002 tranca tabelas que a 0001 cria.

Depois confira em **Authentication → Providers** que **Email** está ligado. Se
você quiser que a usuária confirme o e-mail antes de entrar, deixe *Confirm
email* ligado; se quiser que ela entre direto no cadastro, desligue.

### 3. Pegar as chaves

Em **Project Settings → API**, copie:

- **Project URL** → vira `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** → vira `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Essas duas chaves são públicas por natureza — elas vão para o navegador. Quem
protege o banco é o RLS da migration 0002, não o segredo delas. A chave
`service_role` **não** é usada neste projeto; não a coloque em lugar nenhum.

### 4. Publicar no Vercel

1. Entre em [vercel.com](https://vercel.com) → **Add New → Project**.
2. Importe o repositório `projeto_skin_care`.
3. O Vercel detecta Next.js sozinho — não mude nada em build settings.
4. Em **Environment Variables**, cadastre:

   | Nome | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | a Project URL do passo 3 |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | a chave anon do passo 3 |
   | `ANTHROPIC_API_KEY` | sua chave da [Claude API](https://console.anthropic.com) |

5. **Deploy**.

O `ANTHROPIC_API_KEY` é opcional: sem ele o app inteiro funciona e só a aba
Pergunte avisa que o chat não está configurado. Ele nunca pode ganhar o prefixo
`NEXT_PUBLIC_` — isso o exporia no navegador.

### 5. Ajustar as URLs de autenticação

De volta ao Supabase, em **Authentication → URL Configuration**, coloque o
domínio que o Vercel te deu (ex.: `https://copiloto-skincare.vercel.app`) em
**Site URL**. Sem isso o link de confirmação de e-mail aponta para `localhost`.

---

## Rodar na sua máquina

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do passo 3
npm run dev
```

Abre em `http://localhost:3000`.

---

## Estrutura

```
src/
  app/
    (auth)/            entrar, cadastro e as server actions de login
    (app)/             as 5 abas — todas exigem sessão
      pele/            home: check-in, insights, calendário, histórico
      rotina/          calendário → timeline
      produtos/        grade de produtos
      pergunte/        chat
    api/
      pergunte/        chamada à Claude, com o contexto da usuária
      sair/            logout
  components/          TabBar (com a folha de configurações), Azulejo, ícones
  lib/
    supabase/          clientes de navegador, servidor e proxy
    tipos.ts           tipos do banco + helpers de data e calendário
supabase/migrations/   o SQL para rodar no painel
```

## Design system

O visual não é livre: paleta, tipografia, textura de azulejo e regras de
navegação estão validados com a Mariah. Antes de mexer em qualquer tela, leia o
design system do projeto (skill `copiloto-skincare-design-system`). Três regras
que já viraram código e não devem ser desfeitas:

- **A sugestão de compra vive dentro do card do passo da rotina** (`.r-gap`),
  nunca numa caixa separada. É "vender decisão, não produto".
- **Um destaque de vinho por tela.** Azul-marinho carrega todo o resto.
- **Não existe menu lateral.** A navegação é só a tab bar de baixo.

## Pendências conhecidas

- As perguntas de checkpoint (dias 7, 14 e 30) em `0001_schema.sql` são
  provisórias. As reais foram definidas no Layer 1 do produto e ainda não estão
  neste repositório — troque antes de colocar no ar.
- **Perfil** e **Ajustes** na folha de configurações estão só como estrutura: o
  conteúdo de cada um ainda não foi definido.
- `insights_pele` é lido pela home mas ainda não é preenchido por ninguém — a
  regra que gera os insights a partir do histórico ainda não existe.
