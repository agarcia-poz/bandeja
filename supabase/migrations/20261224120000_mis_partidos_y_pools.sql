-- «Mis partidos» (los que juega el administrador) y «Pools» (americanos, mexicanos,
-- parejas fijas y pozos). Solo los ve y los edita el administrador.
create table if not exists public.mis_partidos (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  pareja text,
  rival1 text,
  rival2 text,
  club text,
  tipo text not null default 'amistoso',
  lado text check (lado in ('D', 'R')),
  sets jsonb not null default '[]'::jsonb,                                -- [{m, r, stb?}] juegos míos y de los rivales
  resultado text not null default 'N' check (resultado in ('V', 'D', 'N')),
  juego smallint check (juego between 1 and 5),
  fisico smallint check (fisico between 1 and 5),
  cabeza smallint check (cabeza between 1 and 5),
  bien jsonb not null default '[]'::jsonb,                                -- golpes que dieron puntos
  mal jsonb not null default '[]'::jsonb,                                 -- golpes que costaron puntos
  notas text,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index if not exists mis_partidos_fecha_idx on public.mis_partidos (fecha);

create table if not exists public.pools (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  nombre text not null,
  formato text not null check (formato in ('americano', 'mixto', 'mexicano', 'parejas', 'pozo')),
  estado text not null default 'en_juego' check (estado in ('en_juego', 'terminado')),
  datos jsonb not null,                                                   -- {conf, jugadores, parejas, rondas}
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);

alter table public.mis_partidos enable row level security;
alter table public.pools enable row level security;
create policy mis_partidos_admin on public.mis_partidos for all to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
create policy pools_admin on public.pools for all to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
