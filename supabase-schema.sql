-- DE MOVEMENT Sesiones · esquema de Supabase
-- Pégalo entero en Supabase → SQL Editor → New query → Run. Se puede ejecutar una sola vez.

-- 1) Perfiles y roles ---------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  nombre     text,
  rol        text not null default 'pendiente'
             check (rol in ('admin','entrenador','pendiente','baja')),
  created_at timestamptz not null default now()
);

-- 2) Datos de la app (mismo modelo que el artefacto: colección / id / documento JSON)
create table if not exists public.docs (
  collection text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (collection, id)
);

-- 3) Rol del usuario actual (security definer para poder usarlo en las políticas)
create or replace function public.mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select rol from public.profiles where id = auth.uid()
$$;

-- 4) Al crear una cuenta: perfil automático. La PRIMERA cuenta es admin; el resto, pendiente.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, nombre, rol)
  values (
    new.id, new.email,
    coalesce(nullif(new.raw_user_meta_data->>'nombre',''), split_part(new.email,'@',1)),
    case when exists (select 1 from public.profiles where rol = 'admin') then 'pendiente' else 'admin' end
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5) Seguridad por filas -------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.docs     enable row level security;
revoke all on public.profiles, public.docs from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant select, update, delete on public.profiles to authenticated;
grant execute on function public.mi_rol() to authenticated;

-- perfiles: cada uno ve el suyo; el equipo ve a todos; solo admin cambia roles o borra
drop policy if exists "ver perfiles" on public.profiles;
create policy "ver perfiles" on public.profiles for select to authenticated
  using (id = auth.uid() or public.mi_rol() in ('admin','entrenador'));
drop policy if exists "admin edita perfiles" on public.profiles;
create policy "admin edita perfiles" on public.profiles for update to authenticated
  using (public.mi_rol() = 'admin') with check (public.mi_rol() = 'admin');
drop policy if exists "admin borra perfiles" on public.profiles;
create policy "admin borra perfiles" on public.profiles for delete to authenticated
  using (public.mi_rol() = 'admin');

-- datos: solo admin y entrenadores aprobados leen y escriben
drop policy if exists "equipo lee" on public.docs;
create policy "equipo lee" on public.docs for select to authenticated
  using (public.mi_rol() in ('admin','entrenador'));
drop policy if exists "equipo crea" on public.docs;
create policy "equipo crea" on public.docs for insert to authenticated
  with check (public.mi_rol() in ('admin','entrenador'));
drop policy if exists "equipo edita" on public.docs;
create policy "equipo edita" on public.docs for update to authenticated
  using (public.mi_rol() in ('admin','entrenador'))
  with check (public.mi_rol() in ('admin','entrenador'));
-- borrar: los admins todo; los entrenadores todo menos clientes (los dan de baja desmarcando «Cliente activo»)
drop policy if exists "equipo borra" on public.docs;
create policy "equipo borra" on public.docs for delete to authenticated
  using (public.mi_rol() = 'admin' or (public.mi_rol() = 'entrenador' and collection <> 'clients'));

-- 6) Tiempo real (los cambios de un compañero aparecen al momento)
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
