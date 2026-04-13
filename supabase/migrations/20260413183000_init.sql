create extension if not exists "pgcrypto";

create type public.user_role as enum ('ceo', 'pm');
create type public.project_status as enum ('active', 'at_risk', 'completed', 'archived');
create type public.approval_status as enum ('pending', 'approved', 'rejected');
create type public.document_kind as enum ('invoice', 'receipt', 'contract', 'site_photo', 'legal');
create type public.processing_status as enum ('uploaded', 'processing', 'ready', 'failed');
create type public.ledger_event_type as enum ('payment_requested', 'payment_approved', 'payment_rejected');
create type public.notification_tier as enum ('red', 'yellow', 'blue');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  full_name text,
  role public.user_role not null default 'pm',
  created_at timestamptz not null default timezone('utc', now())
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  status public.project_status not null default 'active',
  budget numeric(14, 2) not null default 0,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  assigned_by uuid references public.profiles (id),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (project_id, user_id)
);

create table public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  requested_by uuid not null references public.profiles (id),
  amount numeric(14, 2) not null check (amount > 0),
  vendor text not null,
  description text,
  status public.approval_status not null default 'pending',
  decided_by uuid references public.profiles (id),
  decided_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.ledger_events (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  payment_request_id uuid references public.payment_requests (id) on delete set null,
  event_type public.ledger_event_type not null,
  amount numeric(14, 2) not null,
  created_by uuid references public.profiles (id),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects (id) on delete cascade,
  payment_request_id uuid references public.payment_requests (id) on delete set null,
  owner_id uuid not null references public.profiles (id),
  kind public.document_kind not null,
  storage_path text not null unique,
  status public.processing_status not null default 'uploaded',
  created_at timestamptz not null default timezone('utc', now())
);

create table public.document_extractions (
  document_id uuid primary key references public.documents (id) on delete cascade,
  amount numeric(14, 2),
  vendor text,
  document_date date,
  confidence numeric(5, 2),
  review_required boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  tier public.notification_tier not null,
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_ceo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'ceo'
  );
$$;

create or replace function public.is_project_member(target_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.project_members
    where project_id = target_project_id and user_id = auth.uid()
  );
$$;

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  row_id uuid;
  action_name text;
begin
  row_id := coalesce(
    nullif(to_jsonb(new) ->> 'id', '')::uuid,
    nullif(to_jsonb(old) ->> 'id', '')::uuid
  );
  action_name := lower(tg_op);

  insert into public.audit_log (actor_id, entity_type, entity_id, action, payload)
  values (
    auth.uid(),
    tg_table_name,
    row_id,
    action_name,
    jsonb_build_object(
      'old', to_jsonb(old),
      'new', to_jsonb(new)
    )
  );

  return coalesce(new, old);
end;
$$;

create trigger projects_audit_trigger
after insert or update or delete on public.projects
for each row execute procedure public.write_audit_log();

create trigger project_members_audit_trigger
after insert or update or delete on public.project_members
for each row execute procedure public.write_audit_log();

create trigger payment_requests_audit_trigger
after insert or update or delete on public.payment_requests
for each row execute procedure public.write_audit_log();

create trigger documents_audit_trigger
after insert or update or delete on public.documents
for each row execute procedure public.write_audit_log();

create or replace function public.decide_payment_request(target_request_id uuid, approve boolean)
returns public.payment_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  current_request public.payment_requests;
begin
  if not public.is_ceo() then
    raise exception 'Only CEOs can approve or reject payment requests.';
  end if;

  update public.payment_requests
  set
    status = case
      when approve then 'approved'::public.approval_status
      else 'rejected'::public.approval_status
    end,
    decided_by = auth.uid(),
    decided_at = timezone('utc', now())
  where id = target_request_id
  returning * into current_request;

  if current_request.id is null then
    raise exception 'Payment request not found.';
  end if;

  insert into public.ledger_events (
    project_id,
    payment_request_id,
    event_type,
    amount,
    created_by,
    metadata
  )
  values (
    current_request.project_id,
    current_request.id,
    case
      when approve then 'payment_approved'::public.ledger_event_type
      else 'payment_rejected'::public.ledger_event_type
    end,
    current_request.amount,
    auth.uid(),
    jsonb_build_object('vendor', current_request.vendor)
  );

  insert into public.notifications (user_id, tier, title, body, data)
  values (
    current_request.requested_by,
    case
      when approve then 'blue'::public.notification_tier
      else 'yellow'::public.notification_tier
    end,
    case when approve then 'Payment approved' else 'Payment rejected' end,
    case
      when approve then 'Your payment request has been approved.'
      else 'Your payment request has been rejected.'
    end,
    jsonb_build_object('payment_request_id', current_request.id)
  );

  return current_request;
end;
$$;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.payment_requests enable row level security;
alter table public.ledger_events enable row level security;
alter table public.documents enable row level security;
alter table public.document_extractions enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_log enable row level security;

create policy "Users can view own profile"
on public.profiles
for select
using (id = auth.uid() or public.is_ceo());

create policy "Users can update own profile"
on public.profiles
for update
using (id = auth.uid());

create policy "CEOs manage all projects"
on public.projects
for all
using (public.is_ceo())
with check (public.is_ceo());

create policy "Members can view assigned projects"
on public.projects
for select
using (public.is_project_member(id));

create policy "CEOs manage project members"
on public.project_members
for all
using (public.is_ceo())
with check (public.is_ceo());

create policy "Users can view own membership rows"
on public.project_members
for select
using (user_id = auth.uid() or public.is_ceo());

create policy "Project members can view payment requests"
on public.payment_requests
for select
using (public.is_ceo() or public.is_project_member(project_id));

create policy "Project members can create payment requests"
on public.payment_requests
for insert
with check (public.is_ceo() or public.is_project_member(project_id));

create policy "CEOs can update payment requests"
on public.payment_requests
for update
using (public.is_ceo())
with check (public.is_ceo());

create policy "Project members can view ledger events"
on public.ledger_events
for select
using (public.is_ceo() or public.is_project_member(project_id));

create policy "CEOs write ledger events"
on public.ledger_events
for insert
with check (public.is_ceo());

create policy "Project members can view documents"
on public.documents
for select
using (public.is_ceo() or public.is_project_member(project_id));

create policy "Project members can create documents"
on public.documents
for insert
with check (
  owner_id = auth.uid() and
  (public.is_ceo() or public.is_project_member(project_id))
);

create policy "Project members can update owned documents"
on public.documents
for update
using (owner_id = auth.uid() or public.is_ceo())
with check (owner_id = auth.uid() or public.is_ceo());

create policy "Project members can view extraction results"
on public.document_extractions
for select
using (
  exists (
    select 1
    from public.documents
    where documents.id = document_extractions.document_id
      and (public.is_ceo() or public.is_project_member(documents.project_id))
  )
);

create policy "Users can view own notifications"
on public.notifications
for select
using (user_id = auth.uid());

create policy "Users can update own notifications"
on public.notifications
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "CEOs can read audit log"
on public.audit_log
for select
using (public.is_ceo());

insert into storage.buckets (id, name, public)
values
  ('project-docs', 'project-docs', false),
  ('receipts', 'receipts', false),
  ('ceo-vault', 'ceo-vault', false)
on conflict (id) do nothing;

create policy "Project members can read project-docs"
on storage.objects
for select
using (
  bucket_id = 'project-docs'
  and (public.is_ceo() or public.is_project_member((storage.foldername(name))[1]::uuid))
);

create policy "Project members can upload project-docs"
on storage.objects
for insert
with check (
  bucket_id = 'project-docs'
  and (public.is_ceo() or public.is_project_member((storage.foldername(name))[1]::uuid))
);

create policy "Project members can read receipts"
on storage.objects
for select
using (
  bucket_id = 'receipts'
  and (public.is_ceo() or public.is_project_member((storage.foldername(name))[1]::uuid))
);

create policy "Project members can upload receipts"
on storage.objects
for insert
with check (
  bucket_id = 'receipts'
  and (public.is_ceo() or public.is_project_member((storage.foldername(name))[1]::uuid))
);

create policy "CEOs manage vault objects"
on storage.objects
for all
using (bucket_id = 'ceo-vault' and public.is_ceo())
with check (bucket_id = 'ceo-vault' and public.is_ceo());
