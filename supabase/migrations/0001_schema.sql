-- Copiloto de Skincare — schema inicial
-- Rode este arquivo no SQL Editor do Supabase (ou via `supabase db push`).

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------

create type periodo_rotina as enum ('manha', 'noite');

create type categoria_produto as enum (
  'limpeza',
  'hidratacao',
  'protecao_solar',
  'tratamento',
  'esfoliacao',
  'outro'
);

create type papel_mensagem as enum ('usuaria', 'assistente');

-- Chips do card de check-in da home.
create type humor_pele as enum (
  'otima',
  'normal',
  'sensivel',
  'oleosa',
  'ressecada'
);

-- Alimenta os pontinhos do calendário da home (até 2 por dia).
create type tipo_evento_rotina as enum ('nova', 'ajuste');

-- ---------------------------------------------------------------------------
-- profiles — uma linha por usuária, espelhando auth.users
-- ---------------------------------------------------------------------------

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  tipo_pele text,
  preocupacoes text[] not null default '{}',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table profiles is 'Perfil da usuária. Criado automaticamente no cadastro pelo trigger on_auth_user_created.';
comment on column profiles.preocupacoes is 'Ex.: {"acne","manchas","oleosidade"} — usado para contextualizar o chat.';

-- Cria o profile assim que a usuária se cadastra, para nenhuma tela precisar
-- lidar com o caso "usuária autenticada mas sem perfil".
create function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome)
  values (new.id, new.raw_user_meta_data ->> 'nome');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- produtos — a prateleira da usuária ("Meus Produtos")
-- ---------------------------------------------------------------------------

create table produtos (
  id uuid primary key default gen_random_uuid(),
  usuaria_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  marca text,
  categoria categoria_produto not null default 'outro',
  notas text,
  em_uso boolean not null default true,
  criado_em timestamptz not null default now()
);

create index produtos_usuaria_idx on produtos (usuaria_id, criado_em desc);

-- ---------------------------------------------------------------------------
-- rotina_passos — os passos fixos da rotina de manhã e de noite
-- ---------------------------------------------------------------------------

create table rotina_passos (
  id uuid primary key default gen_random_uuid(),
  usuaria_id uuid not null references auth.users (id) on delete cascade,
  periodo periodo_rotina not null,
  ordem smallint not null,
  titulo text not null,
  porque text,
  tag text,
  produto_id uuid references produtos (id) on delete set null,
  -- Quando preenchido, a tela mostra o alerta de lacuna em vinho DENTRO do card
  -- do passo (regra do design system: nunca em card separado).
  lacuna text,
  criado_em timestamptz not null default now(),
  unique (usuaria_id, periodo, ordem)
);

create index rotina_passos_usuaria_idx on rotina_passos (usuaria_id, periodo, ordem);

comment on column rotina_passos.lacuna is 'Texto do alerta de lacuna. Preenchido = existe uma falha real na rotina; null = passo completo.';

-- ---------------------------------------------------------------------------
-- rotina_registros — o que foi de fato cumprido em cada dia
-- Alimenta os pontinhos de status do calendário.
-- ---------------------------------------------------------------------------

create table rotina_registros (
  id uuid primary key default gen_random_uuid(),
  usuaria_id uuid not null references auth.users (id) on delete cascade,
  passo_id uuid not null references rotina_passos (id) on delete cascade,
  data date not null,
  concluido boolean not null default true,
  criado_em timestamptz not null default now(),
  unique (passo_id, data)
);

create index rotina_registros_usuaria_data_idx on rotina_registros (usuaria_id, data);

-- ---------------------------------------------------------------------------
-- diario_entradas — "Minha Pele"
-- ---------------------------------------------------------------------------

create table diario_entradas (
  id uuid primary key default gen_random_uuid(),
  usuaria_id uuid not null references auth.users (id) on delete cascade,
  data date not null default current_date,
  humor humor_pele,
  nota text,
  -- Caminho dentro do bucket `diario-pele`, não uma URL pública:
  -- as fotos são privadas e servidas por signed URL.
  foto_path text,
  -- Quando o registro respondeu a um checkpoint em vez da pergunta padrão.
  checkpoint_dia smallint,
  criado_em timestamptz not null default now(),
  -- Um check-in por dia: reabrir o card edita o registro existente.
  unique (usuaria_id, data)
);

create index diario_entradas_usuaria_idx on diario_entradas (usuaria_id, data desc);

-- ---------------------------------------------------------------------------
-- rotina_eventos — marcos da rotina, para os pontinhos do calendário da home
-- (o calendário da aba Minha Rotina é outro: marca completo/lacuna/hoje)
-- ---------------------------------------------------------------------------

create table rotina_eventos (
  id uuid primary key default gen_random_uuid(),
  usuaria_id uuid not null references auth.users (id) on delete cascade,
  tipo tipo_evento_rotina not null,
  data date not null default current_date,
  descricao text,
  criado_em timestamptz not null default now()
);

create index rotina_eventos_usuaria_idx on rotina_eventos (usuaria_id, data desc);

-- ---------------------------------------------------------------------------
-- insights_pele — "O que já sabemos sobre sua pele"
-- 3 a 5 linhas curtas, escondidas atrás de um toque na home.
-- ---------------------------------------------------------------------------

create table insights_pele (
  id uuid primary key default gen_random_uuid(),
  usuaria_id uuid not null references auth.users (id) on delete cascade,
  texto text not null,
  ordem smallint not null default 0,
  criado_em timestamptz not null default now()
);

create index insights_pele_usuaria_idx on insights_pele (usuaria_id, ordem);

-- ---------------------------------------------------------------------------
-- checkpoints — perguntas especiais nos dias 7, 14 e 30
--
-- Tabela global (sem usuaria_id): as perguntas são as mesmas para todo mundo.
-- O "dia N" de cada usuária é contado a partir de profiles.criado_em.
--
-- ATENÇÃO: os textos abaixo são provisórios. As perguntas reais de checkpoint
-- foram definidas no Layer 1 do produto e ainda não estão neste repositório —
-- substitua antes de colocar no ar.
-- ---------------------------------------------------------------------------

create table checkpoints (
  dia smallint primary key,
  pergunta text not null
);

insert into checkpoints (dia, pergunta) values
  (7,  'Uma semana de rotina. O que mudou na sua pele?'),
  (14, 'Duas semanas. Algum produto incomodou?'),
  (30, 'Um mês. Você repetiria essa rotina?');

-- ---------------------------------------------------------------------------
-- chat_mensagens — "Pergunte"
-- ---------------------------------------------------------------------------

create table chat_mensagens (
  id uuid primary key default gen_random_uuid(),
  usuaria_id uuid not null references auth.users (id) on delete cascade,
  papel papel_mensagem not null,
  conteudo text not null,
  criado_em timestamptz not null default now()
);

create index chat_mensagens_usuaria_idx on chat_mensagens (usuaria_id, criado_em);
