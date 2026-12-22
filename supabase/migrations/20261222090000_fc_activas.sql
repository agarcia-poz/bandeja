-- Copia de seguridad de la medición de pulsómetros en curso.
-- Si el navegador se cierra a mitad de clase, la medición queda aquí como
-- «activa» y se puede continuar. Se borra al guardarla o descartarla.
create table if not exists public.fc_activas (
  id bigint primary key,
  datos jsonb not null,
  actualizado timestamptz not null default now()
);
alter table public.fc_activas enable row level security;
create policy fc_activas_admin on public.fc_activas for all to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
