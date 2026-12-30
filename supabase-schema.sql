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

-- 4) Al crear una cuenta: perfil automático, siempre «pendiente» (un admin la aprueba).
--    (Antes la primera cuenta era admin: se quitó en dic. 2026 porque, sin admins, cualquiera que se registrara lo sería.)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, nombre, rol)
  values (
    new.id, new.email,
    coalesce(nullif(new.raw_user_meta_data->>'nombre',''), split_part(new.email,'@',1)),
    'pendiente'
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

-- 7) Refuerzos de seguridad (auditoría dic. 2026) ------------------------------
-- Se puede ejecutar más de una vez. Las funciones internas van en el esquema «privado»,
-- que no está publicado en la API: nadie puede llamarlas desde fuera.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

-- 7a) Rol del usuario actual, ahora fuera de la API
create or replace function privado.mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select rol from public.profiles where id = auth.uid()
$$;
revoke execute on function privado.mi_rol() from public, anon;
grant execute on function privado.mi_rol() to authenticated;

-- 7b) Las políticas usan privado.mi_rol() (mismas reglas que arriba)
drop policy if exists "ver perfiles" on public.profiles;
create policy "ver perfiles" on public.profiles for select to authenticated
  using (id = auth.uid() or privado.mi_rol() in ('admin','entrenador'));
drop policy if exists "admin edita perfiles" on public.profiles;
create policy "admin edita perfiles" on public.profiles for update to authenticated
  using (privado.mi_rol() = 'admin') with check (privado.mi_rol() = 'admin');
drop policy if exists "admin borra perfiles" on public.profiles;
create policy "admin borra perfiles" on public.profiles for delete to authenticated
  using (privado.mi_rol() = 'admin');
drop policy if exists "equipo lee" on public.docs;
create policy "equipo lee" on public.docs for select to authenticated
  using (privado.mi_rol() in ('admin','entrenador'));
drop policy if exists "equipo crea" on public.docs;
create policy "equipo crea" on public.docs for insert to authenticated
  with check (privado.mi_rol() in ('admin','entrenador'));
drop policy if exists "equipo edita" on public.docs;
create policy "equipo edita" on public.docs for update to authenticated
  using (privado.mi_rol() in ('admin','entrenador'))
  with check (privado.mi_rol() in ('admin','entrenador'));
drop policy if exists "equipo borra" on public.docs;
create policy "equipo borra" on public.docs for delete to authenticated
  using (privado.mi_rol() = 'admin' or (privado.mi_rol() = 'entrenador' and collection <> 'clients'));

-- 7c) Fuera las funciones antiguas de la API (ya no las usa ninguna política)
drop function if exists public.mi_rol();
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 7d) «Quién lo cambió» lo pone la base de datos, no la app (no se puede falsear)
create or replace function privado.sellar_doc() returns trigger
language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null then new.updated_by := auth.uid(); end if;
  new.updated_at := now();
  return new;
end $$;
revoke execute on function privado.sellar_doc() from public, anon, authenticated;
drop trigger if exists docs_sello on public.docs;
create trigger docs_sello before insert or update on public.docs
  for each row execute function privado.sellar_doc();

-- 7e) Siempre tiene que quedar al menos un admin
create or replace function privado.un_admin_siempre() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.rol = 'admin' and (tg_op = 'DELETE' or new.rol is distinct from 'admin')
     and not exists (select 1 from public.profiles where rol = 'admin' and id <> old.id) then
    raise exception 'Tiene que quedar al menos un admin en el equipo';
  end if;
  return coalesce(new, old);
end $$;
revoke execute on function privado.un_admin_siempre() from public, anon, authenticated;
drop trigger if exists profiles_un_admin on public.profiles;
create trigger profiles_un_admin before update or delete on public.profiles
  for each row execute function privado.un_admin_siempre();

-- 7f) Lo que se cree en el futuro en «public» nace cerrado para quien no ha entrado
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke execute on functions from public, anon;
alter default privileges in schema public grant execute on functions to authenticated;

-- 8) Mensajes programados: todo el equipo los lee, solo los admins los crean, cambian o borran (dic. 2026)
-- Reglas restrictivas: se suman a las de 7b. Se puede ejecutar más de una vez. Para quitarlas: las tres líneas «drop policy».
drop policy if exists "programados: crea admin" on public.docs;
create policy "programados: crea admin" on public.docs as restrictive for insert to authenticated
  with check (collection <> 'programados' or privado.mi_rol() = 'admin');
drop policy if exists "programados: edita admin" on public.docs;
create policy "programados: edita admin" on public.docs as restrictive for update to authenticated
  using (collection <> 'programados' or privado.mi_rol() = 'admin')
  with check (collection <> 'programados' or privado.mi_rol() = 'admin');
drop policy if exists "programados: borra admin" on public.docs;
create policy "programados: borra admin" on public.docs as restrictive for delete to authenticated
  using (collection <> 'programados' or privado.mi_rol() = 'admin');

-- 9) Biblioteca de ejercicios: solo los admins borran ejercicios (dic. 2026)
-- Unificar o corregir nombres lo puede hacer todo el equipo: no borra nada, deja la ficha antigua apuntando a la nueva.
-- Se puede ejecutar más de una vez. Para quitarlo: la línea «drop policy» y las dos «drop» del final de esta sección.
-- 9a) Las fichas de ejercicio solo las borra un admin
drop policy if exists "ejercicios: borra admin" on public.docs;
create policy "ejercicios: borra admin" on public.docs as restrictive for delete to authenticated
  using (collection <> 'ejercicios' or privado.mi_rol() = 'admin');
-- 9b) La lista de ejercicios borrados va dentro de los ajustes del equipo (config/app › ejOcultos). Si quien guarda no es admin,
--     los ajustes se guardan igual, pero no puede añadir ejercicios a esa lista
create or replace function privado.ejercicios_borra_admin() returns trigger
language plpgsql security definer set search_path = public as $$
declare antes jsonb; ahora jsonb;
begin
  if auth.uid() is null or privado.mi_rol() = 'admin' then return new; end if;
  antes := case when jsonb_typeof(old.data->'ejOcultos') = 'array' then old.data->'ejOcultos' else '[]'::jsonb end;
  ahora := case when jsonb_typeof(new.data->'ejOcultos') = 'array' then new.data->'ejOcultos' else '[]'::jsonb end;
  if not (ahora <@ antes) then
    new.data := jsonb_set(new.data, '{ejOcultos}',
      (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(ahora) x where antes @> jsonb_build_array(x)));
  end if;
  return new;
end $$;
revoke execute on function privado.ejercicios_borra_admin() from public, anon, authenticated;
drop trigger if exists docs_ejercicios_admin on public.docs;
create trigger docs_ejercicios_admin before update on public.docs
  for each row when (new.collection = 'config' and new.id = 'app')
  execute function privado.ejercicios_borra_admin();
-- drop trigger if exists docs_ejercicios_admin on public.docs;
-- drop function if exists privado.ejercicios_borra_admin();

-- 10) RETIRADA de la app el 28 dic. 2026 (pagos.js); la regla se deja puesta porque protege los datos que quedaron guardados.
-- Mensualidades: todo el equipo las lee, solo los admins encienden o apagan un mes para todos (dic. 2026)
-- Marcar que un cliente ha pagado va en «pagados» y lo puede hacer todo el equipo: sigue las reglas generales de 7b.
-- Reglas restrictivas: se suman a las de 7b. Se puede ejecutar más de una vez. Para quitarlas: las tres líneas «drop policy».
drop policy if exists "pagos: crea admin" on public.docs;
create policy "pagos: crea admin" on public.docs as restrictive for insert to authenticated
  with check (collection <> 'pagos' or privado.mi_rol() = 'admin');
drop policy if exists "pagos: edita admin" on public.docs;
create policy "pagos: edita admin" on public.docs as restrictive for update to authenticated
  using (collection <> 'pagos' or privado.mi_rol() = 'admin')
  with check (collection <> 'pagos' or privado.mi_rol() = 'admin');
drop policy if exists "pagos: borra admin" on public.docs;
create policy "pagos: borra admin" on public.docs as restrictive for delete to authenticated
  using (collection <> 'pagos' or privado.mi_rol() = 'admin');

-- 11) Ajustes del equipo (config/ajustes: días sin venir, recordatorio de la copia y vacaciones): todos los leen, solo un admin los cambia (dic. 2026)
-- El resto de «config» (etiquetas, catálogo, frases…) sigue igual: lo cambia todo el equipo.
-- Reglas restrictivas: se suman a las de 7b. Se puede ejecutar más de una vez. Para quitarlas: las tres líneas «drop policy».
drop policy if exists "ajustes: crea admin" on public.docs;
create policy "ajustes: crea admin" on public.docs as restrictive for insert to authenticated
  with check (not (collection = 'config' and id = 'ajustes') or privado.mi_rol() = 'admin');
drop policy if exists "ajustes: edita admin" on public.docs;
create policy "ajustes: edita admin" on public.docs as restrictive for update to authenticated
  using (not (collection = 'config' and id = 'ajustes') or privado.mi_rol() = 'admin')
  with check (not (collection = 'config' and id = 'ajustes') or privado.mi_rol() = 'admin');
drop policy if exists "ajustes: borra admin" on public.docs;
create policy "ajustes: borra admin" on public.docs as restrictive for delete to authenticated
  using (not (collection = 'config' and id = 'ajustes') or privado.mi_rol() = 'admin');

-- 12) Papelera (colección papelera: copia de lo borrado durante 30 días): todo el equipo guarda, lee y recupera; solo un admin borra para siempre (dic. 2026)
-- Regla restrictiva: se suma a las de 7b. Se puede ejecutar más de una vez. Para quitarla: la línea «drop policy».
drop policy if exists "papelera: borra admin" on public.docs;
create policy "papelera: borra admin" on public.docs as restrictive for delete to authenticated
  using (collection <> 'papelera' or privado.mi_rol() = 'admin');
