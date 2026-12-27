-- Desempenho do banco (revisão de 2026-12-27). Pode ser rodado de novo sem problema.
-- Não muda nenhuma regra de quem vê o quê: só deixa as mesmas regras mais rápidas.
-- Atende aos avisos do "Performance Advisor" do Supabase.

-- ── 1. Regras de acesso (RLS): auth.uid() calculado uma vez por consulta ─────────
-- Escrito como "auth.uid()", o Postgres recalcula o id do tatuador para CADA linha da
-- tabela. Escrito como "(select auth.uid())", calcula uma vez só. Com poucos dados não se
-- nota; com milhares de sessões e clientes, as telas ficariam lentas.
-- Reescreve todas as regras das tabelas do app (schema public) que ainda usam a forma lenta.
do $$
declare
  r record;
  novo_using text;
  novo_check text;
  comando text;
begin
  for r in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (qual ~ 'auth\.uid\(\)' or with_check ~ 'auth\.uid\(\)')
  loop
    -- Já reescrita (rodando de novo): pula.
    if coalesce(r.qual, '') ~* 'select auth\.uid\(\)' or coalesce(r.with_check, '') ~* 'select auth\.uid\(\)' then
      continue;
    end if;

    novo_using := replace(r.qual, 'auth.uid()', '(select auth.uid())');
    novo_check := replace(r.with_check, 'auth.uid()', '(select auth.uid())');

    comando := format('alter policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
    if novo_using is not null then
      comando := comando || format(' using (%s)', novo_using);
    end if;
    if novo_check is not null then
      comando := comando || format(' with check (%s)', novo_check);
    end if;
    execute comando;
  end loop;
end $$;

-- ── 2. Índices nas ligações entre tabelas (chaves estrangeiras) ─────────────────
-- Sem índice, apagar um cliente ou abrir as sessões de uma tatuagem obriga o banco a
-- ler a tabela inteira. Cria um índice para cada ligação de uma coluna que ainda não tem.
do $$
declare
  r record;
begin
  for r in
    select c.conrelid::regclass as tabela,
           cl.relname as nome_tabela,
           a.attname as coluna
    from pg_constraint c
    join pg_class cl on cl.oid = c.conrelid
    join pg_namespace n on n.oid = cl.relnamespace
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f'
      and n.nspname = 'public'
      and array_length(c.conkey, 1) = 1
      and not exists (
        select 1 from pg_index i
        where i.indrelid = c.conrelid
          and i.indkey[0] = c.conkey[1]
      )
  loop
    execute format('create index if not exists %I on %s (%I)',
                   r.nome_tabela || '_' || r.coluna || '_idx', r.tabela, r.coluna);
  end loop;
end $$;

-- ── 3. Agenda por dia: sessões do tatuador em ordem de horário ──────────────────
-- Hoje e Agenda sempre pedem "sessões do tatuador entre tal e tal horário".
create index if not exists sessoes_tatuador_inicio_idx on public.sessoes (tatuador_id, inicio);
