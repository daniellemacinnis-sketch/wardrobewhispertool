alter table public.profiles add column brevo_sync text not null default 'not_opted_in';
alter table public.profiles add constraint profiles_brevo_sync_check check (brevo_sync in ('synced', 'not_opted_in', 'failed'));

create or replace function public.protect_brevo_sync()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.brevo_sync := old.brevo_sync;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_brevo_sync
before update on public.profiles
for each row execute function public.protect_brevo_sync();