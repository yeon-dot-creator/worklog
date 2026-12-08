-- 업무일지 기록: 하루에 여러 건 (프로젝트별)
create table public.work_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  log_date date not null,
  project text not null default '',     -- 프로젝트 이름 (예: 시장조사, 데이터정리)
  done text not null default '',        -- 오늘 한 일 / 주요 업무
  metrics text not null default '',     -- 주요 수치 (예: 처리 120건, 전환율 3.2%)
  learned text not null default '',     -- 배운 점
  blockers text not null default '',    -- 어려웠던 점 / 질문할 것
  tomorrow text not null default '',    -- 내일 할 일
  hours numeric(4,1),                   -- 근무 시간 (선택)
  tags text[] not null default '{}',
  source text not null default 'manual' check (source in ('manual', 'claude')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index work_entries_user_date_idx on public.work_entries (user_id, log_date desc);

alter table public.work_entries enable row level security;

create policy "own entries select" on public.work_entries
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own entries insert" on public.work_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own entries update" on public.work_entries
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "own entries delete" on public.work_entries
  for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger work_entries_updated_at
  before update on public.work_entries
  for each row execute function public.set_updated_at();
