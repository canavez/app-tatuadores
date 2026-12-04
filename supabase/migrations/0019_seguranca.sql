-- Reforços de segurança (auditoria de 2026-12-04). Pode ser rodado de novo sem problema.
-- As regras do app já faziam estas checagens, mas quem tem a chave pública do Supabase
-- (ela fica no navegador) pode falar direto com o banco, sem passar pelo app.
-- Aqui o próprio banco passa a recusar.

-- ── 1. Foto da página pública só pode ser da pasta do próprio tatuador ───────────
-- Sem isso, um tatuador poderia apontar a "foto da página" para um arquivo de outra
-- pessoa, e a regra "foto da página é pública" (0017) deixaria qualquer um ver esse arquivo.
alter table public.perfis drop constraint if exists perfis_foto_na_propria_pasta;
alter table public.perfis
  add constraint perfis_foto_na_propria_pasta
  check (foto is null or foto like tatuador_id::text || '/%')
  not valid;

-- ── 2. Orçamento enviado pela página: imagens só da pasta deste orçamento ─────────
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
  );

-- Imagem de referência enviada pela página: só no formato "<id do orçamento>-<1 a 5>.jpg".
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
  );

-- ── 3. Tatuador só liga um orçamento a um cliente que é dele ─────────────────────
drop policy if exists "tatuador atualiza os próprios orçamentos" on public.orcamentos;
create policy "tatuador atualiza os próprios orçamentos"
  on public.orcamentos for update to authenticated
  using (tatuador_id = auth.uid())
  with check (
    tatuador_id = auth.uid()
    and (cliente_id is null
         or exists (select 1 from public.clientes c where c.id = cliente_id and c.tatuador_id = auth.uid()))
  );

-- ── 4. Corrigir material da sessão: sessão e item continuam sendo do tatuador ─────
drop policy if exists "tatuador corrige materiais das próprias sessões" on public.sessao_materiais;
create policy "tatuador corrige materiais das próprias sessões"
  on public.sessao_materiais for update
  using (tatuador_id = auth.uid())
  with check (
    tatuador_id = auth.uid()
    and exists (select 1 from public.sessoes s where s.id = sessao_id and s.tatuador_id = auth.uid())
    and exists (select 1 from public.itens_estoque i where i.id = item_id and i.tatuador_id = auth.uid())
  );
