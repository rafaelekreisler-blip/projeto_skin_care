-- Copiloto de Skincare — rotina inicial
--
-- Uma usuária que acabou de se cadastrar abriria "Minha Rotina" numa tela
-- vazia. Este trigger substitui o handle_new_user da 0001 para também semear
-- uma rotina básica de manhã e noite, que ela então edita.
--
-- A lacuna no passo de protetor solar é proposital: é o gancho de monetização
-- do produto ("vender decisão, não produto") já presente no primeiro acesso.

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome)
  values (new.id, new.raw_user_meta_data ->> 'nome');

  insert into public.rotina_passos (usuaria_id, periodo, ordem, titulo, porque, tag, lacuna)
  values
    (new.id, 'manha', 1, 'Limpeza suave',
     'Tira a oleosidade da noite sem ressecar.', 'limpeza', null),
    (new.id, 'manha', 2, 'Hidratante leve',
     'Segura a água na pele antes do protetor.', 'hidratação', null),
    (new.id, 'manha', 3, 'Protetor solar',
     'O passo que mais muda a pele no longo prazo.', 'proteção',
     'Você ainda não cadastrou um protetor solar.'),
    (new.id, 'noite', 1, 'Limpeza',
     'Remove maquiagem, poluição e o protetor do dia.', 'limpeza', null),
    (new.id, 'noite', 2, 'Tratamento',
     'É à noite que a pele se recupera.', 'tratamento', null),
    (new.id, 'noite', 3, 'Hidratante',
     'Fecha a rotina e evita a pele repuxada de manhã.', 'hidratação', null);

  return new;
end;
$$;
