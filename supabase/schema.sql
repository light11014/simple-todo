-- TodoSync - Supabase Schema (Magic Link Auth 버전)
-- Supabase 대시보드 > SQL Editor에서 실행하세요

-- 기존 테이블 제거 후 재생성
drop table if exists public.todos;

create table public.todos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  status      text not null default 'todo'
              check (status in ('todo', 'done')),
  due_date    date not null default current_date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- updated_at 자동 갱신 트리거
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger todos_updated_at
  before update on public.todos
  for each row execute function public.set_updated_at();

-- Realtime 활성화
alter publication supabase_realtime add table public.todos;

-- RLS: 본인 데이터만 접근 가능
alter table public.todos enable row level security;

create policy "본인 todos만 접근"
  on public.todos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
