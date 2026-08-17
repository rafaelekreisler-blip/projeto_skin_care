-- Copiloto de Skincare — Row Level Security
--
-- Regra única e sem exceção: cada usuária só enxerga e só altera as próprias
-- linhas. Sem isso, a chave anônima do Supabase (que fica exposta no navegador)
-- daria acesso ao banco inteiro.

alter table profiles          enable row level security;
alter table produtos          enable row level security;
alter table rotina_passos     enable row level security;
alter table rotina_registros  enable row level security;
alter table rotina_eventos    enable row level security;
alter table diario_entradas   enable row level security;
alter table insights_pele     enable row level security;
alter table chat_mensagens    enable row level security;
alter table checkpoints       enable row level security;

-- profiles -------------------------------------------------------------------
-- Sem policy de INSERT: o perfil nasce pelo trigger handle_new_user, que roda
-- como security definer e não passa por RLS.

create policy "perfil proprio: ler" on profiles
  for select using ((select auth.uid()) = id);

create policy "perfil proprio: atualizar" on profiles
  for update using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- produtos -------------------------------------------------------------------

create policy "produtos proprios: ler" on produtos
  for select using ((select auth.uid()) = usuaria_id);

create policy "produtos proprios: criar" on produtos
  for insert with check ((select auth.uid()) = usuaria_id);

create policy "produtos proprios: atualizar" on produtos
  for update using ((select auth.uid()) = usuaria_id)
  with check ((select auth.uid()) = usuaria_id);

create policy "produtos proprios: apagar" on produtos
  for delete using ((select auth.uid()) = usuaria_id);

-- rotina_passos --------------------------------------------------------------

create policy "passos proprios: ler" on rotina_passos
  for select using ((select auth.uid()) = usuaria_id);

create policy "passos proprios: criar" on rotina_passos
  for insert with check ((select auth.uid()) = usuaria_id);

create policy "passos proprios: atualizar" on rotina_passos
  for update using ((select auth.uid()) = usuaria_id)
  with check ((select auth.uid()) = usuaria_id);

create policy "passos proprios: apagar" on rotina_passos
  for delete using ((select auth.uid()) = usuaria_id);

-- rotina_registros -----------------------------------------------------------

create policy "registros proprios: ler" on rotina_registros
  for select using ((select auth.uid()) = usuaria_id);

create policy "registros proprios: criar" on rotina_registros
  for insert with check ((select auth.uid()) = usuaria_id);

create policy "registros proprios: atualizar" on rotina_registros
  for update using ((select auth.uid()) = usuaria_id)
  with check ((select auth.uid()) = usuaria_id);

create policy "registros proprios: apagar" on rotina_registros
  for delete using ((select auth.uid()) = usuaria_id);

-- diario_entradas ------------------------------------------------------------

create policy "diario proprio: ler" on diario_entradas
  for select using ((select auth.uid()) = usuaria_id);

create policy "diario proprio: criar" on diario_entradas
  for insert with check ((select auth.uid()) = usuaria_id);

create policy "diario proprio: atualizar" on diario_entradas
  for update using ((select auth.uid()) = usuaria_id)
  with check ((select auth.uid()) = usuaria_id);

create policy "diario proprio: apagar" on diario_entradas
  for delete using ((select auth.uid()) = usuaria_id);

-- rotina_eventos -------------------------------------------------------------

create policy "eventos proprios: ler" on rotina_eventos
  for select using ((select auth.uid()) = usuaria_id);

create policy "eventos proprios: criar" on rotina_eventos
  for insert with check ((select auth.uid()) = usuaria_id);

create policy "eventos proprios: apagar" on rotina_eventos
  for delete using ((select auth.uid()) = usuaria_id);

-- insights_pele --------------------------------------------------------------
-- Só leitura pela usuária: os insights são derivados do histórico dela, não
-- escritos à mão na interface.

create policy "insights proprios: ler" on insights_pele
  for select using ((select auth.uid()) = usuaria_id);

-- checkpoints ----------------------------------------------------------------
-- Tabela global, mesma para todas: qualquer usuária autenticada pode ler,
-- ninguém pode escrever pela API.

create policy "checkpoints: ler" on checkpoints
  for select to authenticated using (true);

-- chat_mensagens -------------------------------------------------------------
-- Sem UPDATE de propósito: histórico de conversa não se reescreve.

create policy "conversa propria: ler" on chat_mensagens
  for select using ((select auth.uid()) = usuaria_id);

create policy "conversa propria: criar" on chat_mensagens
  for insert with check ((select auth.uid()) = usuaria_id);

create policy "conversa propria: apagar" on chat_mensagens
  for delete using ((select auth.uid()) = usuaria_id);

-- ---------------------------------------------------------------------------
-- Storage — fotos do diário de pele
--
-- Bucket privado. Cada usuária escreve e lê apenas dentro da pasta com o
-- próprio id (ex.: `a1b2.../2026-08-16-manha.jpg`), o que o Supabase expõe como
-- o primeiro segmento do path em storage.foldername(name)[1].
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('diario-pele', 'diario-pele', false)
on conflict (id) do nothing;

create policy "fotos proprias: ler" on storage.objects
  for select using (
    bucket_id = 'diario-pele'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );

create policy "fotos proprias: enviar" on storage.objects
  for insert with check (
    bucket_id = 'diario-pele'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );

create policy "fotos proprias: apagar" on storage.objects
  for delete using (
    bucket_id = 'diario-pele'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );
