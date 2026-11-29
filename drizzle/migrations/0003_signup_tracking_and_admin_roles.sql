create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

create policy "user_roles_owner_select"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

create index user_roles_user_id_idx on public.user_roles (user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

alter table public.profiles
  add column how_heard text,
  add column utm_source text,
  add column utm_medium text,
  add column utm_campaign text,
  add column email_consent boolean not null default false,
  add column email_consent_at timestamp with time zone;

create table public.account_activity (
  user_id uuid not null,
  activity_date date not null default current_date,
  first_seen_at timestamp with time zone not null default now(),
  last_seen_at timestamp with time zone not null default now(),
  primary key (user_id, activity_date)
);

grant select, insert, update on public.account_activity to authenticated;
grant all on public.account_activity to service_role;

alter table public.account_activity enable row level security;

create policy "account_activity_owner_select"
on public.account_activity for select to authenticated
using (user_id = (select auth.uid()));

create policy "account_activity_owner_insert"
on public.account_activity for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "account_activity_owner_update"
on public.account_activity for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create index account_activity_user_date_idx on public.account_activity (user_id, activity_date);

create or replace function public.create_profile_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    display_name,
    how_heard,
    utm_source,
    utm_medium,
    utm_campaign,
    email_consent,
    email_consent_at
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'name', ''),
    case when new.raw_user_meta_data->>'how_heard' in ('Instagram', 'Pinterest', 'Facebook group', 'A friend', 'A stylist or creator', 'Email newsletter', 'Other') then new.raw_user_meta_data->>'how_heard' else null end,
    nullif(left(new.raw_user_meta_data->>'utm_source', 200), ''),
    nullif(left(new.raw_user_meta_data->>'utm_medium', 200), ''),
    nullif(left(new.raw_user_meta_data->>'utm_campaign', 200), ''),
    coalesce(new.raw_user_meta_data->>'email_consent', 'false') = 'true',
    case when new.raw_user_meta_data ? 'email_consent' then now() else null end
  ) on conflict (id) do nothing;
  return new;
end;
$$;