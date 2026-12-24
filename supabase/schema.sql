create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_cron;

create schema if not exists private;
grant usage on schema private to authenticated;

create function private.generate_invite_code() returns text
language sql volatile set search_path = ''
as $$
  select string_agg(
    substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(random.bytes, i) % 31, 1), ''
  )
  from (select extensions.gen_random_bytes(8) as bytes) as random, generate_series(0, 7) as i;
$$;

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  invite_code text not null unique default private.generate_invite_code(),
  plan_tier text not null default 'free',
  requires_approval boolean not null default false,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table public.group_members (
  group_id uuid not null references public.groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 30),
  role text not null default 'member' check (role in ('owner', 'member')),
  shares_exact boolean not null default true,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index group_members_user_id_idx on public.group_members (user_id);

create table public.last_locations (
  user_id uuid primary key references auth.users on delete cascade,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  battery smallint check (battery between 0 and 100),
  is_charging boolean not null default false,
  tracking_mode text not null default 'balanced' check (tracking_mode in ('eco', 'balanced', 'realtime')),
  is_paused boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint paused_has_no_coordinates check (
    (is_paused and lat is null and lng is null)
    or (not is_paused and lat is not null and lng is not null)
  )
);

create table public.join_requests (
  group_id uuid not null references public.groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 30),
  requested_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index join_requests_user_id_idx on public.join_requests (user_id);

create table public.approximate_locations (
  user_id uuid primary key references auth.users on delete cascade,
  lat double precision,
  lng double precision,
  battery smallint,
  is_charging boolean not null default false,
  is_paused boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.safe_zones (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  radius_meters integer not null check (radius_meters between 100 and 5000)
);
create index safe_zones_group_id_idx on public.safe_zones (group_id);

create table public.location_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  event_type text not null default 'point' check (event_type in ('point', 'enter_zone', 'exit_zone')),
  zone_id uuid references public.safe_zones on delete set null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  recorded_at timestamptz not null default now()
);
create index location_history_user_recorded_idx on public.location_history (user_id, recorded_at desc);
create index location_history_zone_recorded_idx on public.location_history (zone_id, recorded_at desc)
where zone_id is not null;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger last_locations_touch_updated_at
before insert or update on public.last_locations
for each row execute function private.touch_updated_at();

create table public.user_settings (
  user_id uuid primary key references auth.users on delete cascade,
  history_days smallint not null default 1 check (history_days between 1 and 30)
);

create function private.purge_history(target_user uuid default null) returns void
language sql security definer set search_path = ''
as $$
  delete from public.location_history h
  using auth.users u
  left join public.user_settings s on s.user_id = u.id
  where h.user_id = u.id
    and (target_user is null or h.user_id = target_user)
    and h.recorded_at < now() - make_interval(days => coalesce(s.history_days, 1));
$$;

create function private.purge_on_settings_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.purge_history(new.user_id);
  return new;
end;
$$;

create trigger user_settings_purge after insert or update on public.user_settings
for each row execute function private.purge_on_settings_change();

create function private.copy_approximate_location() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.approximate_locations where user_id = old.user_id;
    return old;
  end if;

  insert into public.approximate_locations as current
    (user_id, lat, lng, battery, is_charging, is_paused, updated_at)
  values (
    new.user_id,
    floor(new.lat * 100) / 100 + 0.005,
    floor(new.lng * 100) / 100 + 0.005,
    new.battery, new.is_charging, new.is_paused, new.updated_at
  )
  on conflict (user_id) do update set
    lat = excluded.lat,
    lng = excluded.lng,
    battery = excluded.battery,
    is_charging = excluded.is_charging,
    is_paused = excluded.is_paused,
    updated_at = excluded.updated_at
  where (current.lat, current.lng, current.is_paused)
      is distinct from (excluded.lat, excluded.lng, excluded.is_paused)
    or current.updated_at < excluded.updated_at - interval '5 minutes';
  return new;
end;
$$;

create trigger last_locations_copy_approximate
after insert or update or delete on public.last_locations
for each row execute function private.copy_approximate_location();

create function private.is_member(target_group uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = target_group and user_id = (select auth.uid())
  );
$$;

create function private.is_owner(target_group uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = target_group and user_id = (select auth.uid()) and role = 'owner'
  );
$$;

create function private.shares_group(target_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.group_members me
    join public.group_members other using (group_id)
    where me.user_id = (select auth.uid()) and other.user_id = target_user
  );
$$;

create function private.shares_exact_with_me(target_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.group_members me
    join public.group_members other using (group_id)
    where me.user_id = (select auth.uid()) and other.user_id = target_user and other.shares_exact
  );
$$;

create function private.can_see_history(target_user uuid, recorded timestamptz) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.group_members me
    join public.group_members other using (group_id)
    where me.user_id = (select auth.uid())
      and other.user_id = target_user
      and other.shares_exact
      and recorded >= greatest(me.joined_at, other.joined_at)
  );
$$;

create function private.limit_zones() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.groups where id = new.group_id for update;
  if (select count(*) from public.safe_zones where group_id = new.group_id) >= 20 then
    raise exception 'too_many_zones';
  end if;
  return new;
end;
$$;

create trigger safe_zones_limit before insert on public.safe_zones
for each row execute function private.limit_zones();

create function private.limit_history() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.recorded_at not between now() - interval '2 days' and now() + interval '5 minutes' then
    raise exception 'invalid_recorded_at';
  end if;
  if (
    select count(*) from public.location_history
    where user_id = new.user_id and recorded_at > now() - interval '1 day'
  ) >= 2000 then
    raise exception 'too_many_points';
  end if;
  return new;
end;
$$;

create trigger location_history_limit before insert on public.location_history
for each row execute function private.limit_history();

create function private.add_member(target_group uuid, new_user uuid, member_name text, member_role text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.groups where id = target_group for update;
  if exists (select 1 from public.group_members where group_id = target_group and user_id = new_user) then
    return;
  end if;
  if (select count(*) from public.group_members where group_id = target_group) >= 50 then
    raise exception 'circle_full';
  end if;
  if (select count(*) from public.group_members where user_id = new_user) >= 10 then
    raise exception 'too_many_circles';
  end if;
  insert into public.group_members (group_id, user_id, display_name, role)
  values (target_group, new_user, btrim(member_name), member_role);
end;
$$;

create function public.create_group(group_name text, member_name text) returns public.groups
language plpgsql security definer set search_path = ''
as $$
declare
  created public.groups;
begin
  insert into public.groups (name, created_by, requires_approval)
  values (btrim(group_name), auth.uid(), true)
  returning * into created;
  perform private.add_member(created.id, auth.uid(), member_name, 'owner');
  return created;
end;
$$;

create table private.join_attempts (
  user_id uuid not null references auth.users on delete cascade,
  attempted_at timestamptz not null default now()
);
create index join_attempts_user_id_idx on private.join_attempts (user_id, attempted_at);
alter table private.join_attempts enable row level security;

create function public.join_group(code text, member_name text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  target public.groups;
begin
  delete from private.join_attempts
  where user_id = auth.uid() and attempted_at < now() - interval '1 hour';

  if (select count(*) from private.join_attempts where user_id = auth.uid()) >= 10 then
    raise exception 'too_many_attempts';
  end if;

  select * into target from public.groups where invite_code = upper(btrim(code));
  if not found then
    insert into private.join_attempts (user_id) values (auth.uid());
    return jsonb_build_object('status', 'invalid');
  end if;

  if target.requires_approval and not private.is_member(target.id) then
    if (select count(*) from public.join_requests where group_id = target.id) >= 50 then
      raise exception 'circle_full';
    end if;
    insert into public.join_requests (group_id, user_id, display_name)
    values (target.id, auth.uid(), btrim(member_name))
    on conflict (group_id, user_id) do update set display_name = excluded.display_name;
    return jsonb_build_object('status', 'pending');
  end if;

  perform private.add_member(target.id, auth.uid(), member_name, 'member');
  return jsonb_build_object('status', 'joined', 'id', target.id);
end;
$$;

create function public.approve_request(target_group uuid, target_user uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  request public.join_requests;
begin
  if not private.is_owner(target_group) then
    raise exception 'not_owner';
  end if;
  delete from public.join_requests
  where group_id = target_group and user_id = target_user
  returning * into request;
  if request.user_id is null then
    return;
  end if;
  perform private.add_member(target_group, target_user, request.display_name, 'member');
end;
$$;

create function public.regenerate_invite_code(target_group uuid) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  new_code text;
begin
  if not private.is_owner(target_group) then
    raise exception 'not_owner';
  end if;

  update public.groups set invite_code = private.generate_invite_code()
  where id = target_group
  returning invite_code into new_code;

  return new_code;
end;
$$;

create function public.remove_member(target_group uuid, target_user uuid) returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if not private.is_owner(target_group) then
    raise exception 'not_owner';
  end if;

  delete from public.group_members
  where group_id = target_group and user_id = target_user and role <> 'owner';

  return public.regenerate_invite_code(target_group);
end;
$$;

create function public.delete_account() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  owned uuid;
  heir uuid;
begin
  for owned in
    select group_id from public.group_members where user_id = auth.uid() and role = 'owner'
  loop
    select user_id into heir from public.group_members
    where group_id = owned and user_id <> auth.uid()
    order by joined_at
    limit 1;

    if heir is null then
      delete from public.groups where id = owned;
    else
      update public.group_members set role = 'owner' where group_id = owned and user_id = heir;
    end if;
  end loop;

  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on all functions in schema private from public, anon;
grant execute on function
  private.is_member(uuid),
  private.is_owner(uuid),
  private.shares_group(uuid),
  private.shares_exact_with_me(uuid),
  private.can_see_history(uuid, timestamptz)
to authenticated;

revoke execute on function
  public.create_group(text, text),
  public.join_group(text, text),
  public.approve_request(uuid, uuid),
  public.regenerate_invite_code(uuid),
  public.remove_member(uuid, uuid),
  public.delete_account()
from public, anon;
grant execute on function
  public.create_group(text, text),
  public.join_group(text, text),
  public.approve_request(uuid, uuid),
  public.regenerate_invite_code(uuid),
  public.remove_member(uuid, uuid),
  public.delete_account()
to authenticated;

alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.last_locations enable row level security;
alter table public.approximate_locations enable row level security;
alter table public.join_requests enable row level security;
alter table public.user_settings enable row level security;
alter table public.safe_zones enable row level security;
alter table public.location_history enable row level security;

revoke all on public.groups, public.group_members, public.last_locations, public.approximate_locations,
  public.join_requests, public.safe_zones, public.location_history, public.user_settings
from anon, authenticated;

grant select, delete, update (name, requires_approval) on public.groups to authenticated;
grant select, delete, update (display_name, shares_exact) on public.group_members to authenticated;
grant select, insert, update, delete on public.last_locations to authenticated;
grant select on public.approximate_locations to authenticated;
grant select, delete on public.join_requests to authenticated;
grant select, insert, update, delete on public.safe_zones to authenticated;
grant select, insert, delete on public.location_history to authenticated;
grant select, insert, update on public.user_settings to authenticated;

create policy "members read group" on public.groups
for select to authenticated using (private.is_member(id));
create policy "owner renames group" on public.groups
for update to authenticated using (private.is_owner(id)) with check (private.is_owner(id));
create policy "owner deletes group" on public.groups
for delete to authenticated using (private.is_owner(id));

create policy "members read members" on public.group_members
for select to authenticated using (private.is_member(group_id));
create policy "member renames self" on public.group_members
for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "member leaves" on public.group_members
for delete to authenticated
using (role <> 'owner' and user_id = (select auth.uid()));

create policy "circle reads exact location" on public.last_locations
for select to authenticated
using (user_id = (select auth.uid()) or private.shares_exact_with_me(user_id));
create policy "circle reads approximate location" on public.approximate_locations
for select to authenticated
using (user_id = (select auth.uid()) or private.shares_group(user_id));
create policy "requester and owner read requests" on public.join_requests
for select to authenticated using (user_id = (select auth.uid()) or private.is_owner(group_id));
create policy "requester and owner discard requests" on public.join_requests
for delete to authenticated using (user_id = (select auth.uid()) or private.is_owner(group_id));
create policy "user inserts own location" on public.last_locations
for insert to authenticated with check (user_id = (select auth.uid()));
create policy "user updates own location" on public.last_locations
for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "user deletes own location" on public.last_locations
for delete to authenticated using (user_id = (select auth.uid()));

create policy "members manage zones" on public.safe_zones
for all to authenticated
using (private.is_member(group_id)) with check (private.is_member(group_id));

create policy "circle reads history" on public.location_history
for select to authenticated
using (user_id = (select auth.uid()) or private.can_see_history(user_id, recorded_at));
create policy "user inserts own history" on public.location_history
for insert to authenticated with check (user_id = (select auth.uid()));
create policy "user deletes own history" on public.location_history
for delete to authenticated using (user_id = (select auth.uid()));

create policy "user manages own settings" on public.user_settings
for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

alter publication supabase_realtime add table public.last_locations, public.approximate_locations;

select cron.schedule('purge-location-history', '17 * * * *', 'select private.purge_history()');
