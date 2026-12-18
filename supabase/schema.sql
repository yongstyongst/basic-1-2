create table public.notes (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    subject text not null,
    title text not null,
    question text not null,
    my_answer text not null default '',
    correct_answer text not null,
    explanation text not null default '',
    is_reviewed boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.notes enable row level security;

revoke all on table public.notes from anon, authenticated;

grant select, insert, update, delete
on table public.notes to authenticated;

create policy "Select own notes"
on public.notes for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Insert own notes"
on public.notes for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Update own notes"
on public.notes for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Delete own notes"
on public.notes for delete
to authenticated
using ((select auth.uid()) = user_id);

create index notes_user_id_idx
on public.notes(user_id);