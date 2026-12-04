-- Freio contra robôs na página de orçamento (ravenn.me/<link>). Pode ser rodado de novo sem problema.
-- A página é aberta para qualquer pessoa, então um robô poderia mandar milhares de pedidos
-- ou de imagens e lotar a caixa de orçamentos e o espaço de fotos do tatuador.
-- Limites (bem acima do uso normal de um tatuador):
--   • até 30 orçamentos por hora para o mesmo tatuador;
--   • até 5 orçamentos por dia do mesmo celular para o mesmo tatuador;
--   • até 150 imagens de referência por hora para o mesmo tatuador (5 por orçamento).
-- Passou do limite, o banco recusa e a página mostra "tente novamente".

create index if not exists orcamentos_tatuador_telefone_idx
  on public.orcamentos (tatuador_id, telefone, criado_em desc);

-- As funções ficam num esquema "privado", que o Supabase não expõe na internet
-- (só as regras do banco as usam).
create schema if not exists privado;
grant usage on schema privado to anon, authenticated;

-- Conta os pedidos recentes. "security definer" porque quem visita a página não pode
-- ler os orçamentos; a função só devolve sim/não, nunca os dados.
create or replace function privado.orcamento_dentro_do_limite(tatuador uuid, fone text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select count(*) from public.orcamentos o
      where o.tatuador_id = tatuador and o.criado_em > now() - interval '1 hour') < 30
    and
    (select count(*) from public.orcamentos o
      where o.tatuador_id = tatuador
        and regexp_replace(o.telefone, '\D', '', 'g') = regexp_replace(fone, '\D', '', 'g')
        and o.criado_em > now() - interval '1 day') < 5;
$$;

create or replace function privado.referencia_dentro_do_limite(pasta text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) < 150 from storage.objects s
  where s.bucket_id = 'fotos'
    and s.name like pasta || '/orcamentos/%'
    and s.created_at > now() - interval '1 hour';
$$;

revoke all on function privado.orcamento_dentro_do_limite(uuid, text) from public;
revoke all on function privado.referencia_dentro_do_limite(text) from public;
grant execute on function privado.orcamento_dentro_do_limite(uuid, text) to anon, authenticated;
grant execute on function privado.referencia_dentro_do_limite(text) to anon, authenticated;

-- Mesmas regras da 0019, mais o limite.
drop policy if exists "visitante envia orçamento" on public.orcamentos;
create policy "visitante envia orçamento"
  on public.orcamentos for insert to anon, authenticated
  with check (
    status = 'novo'
    and cliente_id is null
    and exists (select 1 from public.perfis p where p.tatuador_id = orcamentos.tatuador_id and p.aceitando)
    and not exists (
      select 1 from unnest(orcamentos.imagens) as c(caminho)
      where c.caminho !~ ('^' || orcamentos.tatuador_id::text || '/orcamentos/' || orcamentos.id::text || '-[1-5]\.jpg$')
    )
    and privado.orcamento_dentro_do_limite(orcamentos.tatuador_id, orcamentos.telefone)
  );

drop policy if exists "fotos: visitante envia referência" on storage.objects;
create policy "fotos: visitante envia referência"
  on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'fotos'
    and array_length(storage.foldername(name), 1) = 2
    and (storage.foldername(name))[2] = 'orcamentos'
    and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[1-5]\.jpg$'
    and exists (
      select 1 from public.perfis p
      where p.tatuador_id::text = (storage.foldername(name))[1] and p.aceitando
    )
    and privado.referencia_dentro_do_limite((storage.foldername(name))[1])
  );

-- Faxina apontada pelo "Security Advisor" do Supabase: a função que cria a assinatura no
-- cadastro só roda sozinha (gatilho). Ninguém precisa chamá-la pela internet.
revoke all on function public.criar_assinatura() from public, anon, authenticated;
