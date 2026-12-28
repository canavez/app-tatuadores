-- Paleta de cores da página pública do tatuador (ravenn.me/<link>).
-- A lista de paletas fica em src/lib/temas.ts; aqui só garante um nome curto e válido.
-- Pode ser rodado de novo sem problema.
alter table public.perfis
  add column if not exists tema text not null default 'ravenn';

alter table public.perfis drop constraint if exists perfis_tema_valido;
alter table public.perfis
  add constraint perfis_tema_valido check (tema ~ '^[a-z]{2,20}$');
