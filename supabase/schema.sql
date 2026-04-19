-- ============================================================
-- 집주인노트 (RentSmart) - Supabase PostgreSQL Schema
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. 임대인 프로필 (auth.users 확장)
-- ============================================================
create table public.profiles (
  id           uuid references auth.users(id) on delete cascade primary key,
  full_name    text,
  phone        text,
  plan         text not null default 'free', -- free | starter | pro | business
  unit_count   int  not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "임대인 본인만 조회/수정" on public.profiles
  for all using (auth.uid() = id);

-- 신규 가입 시 자동 프로필 생성
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 2. 건물 (Buildings)
-- ============================================================
create table public.buildings (
  id           uuid primary key default uuid_generate_v4(),
  owner_id     uuid not null references public.profiles(id) on delete cascade,
  name         text not null,
  address      text not null,
  address_detail text,
  building_type text not null default 'multi', -- multi(다가구) | apartment | officetel | commercial(상가)
  total_units  int not null default 1,
  memo         text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.buildings enable row level security;
create policy "건물 소유자만 접근" on public.buildings
  for all using (auth.uid() = owner_id);

-- ============================================================
-- 3. 호실 (Units)
-- ============================================================
create table public.units (
  id           uuid primary key default uuid_generate_v4(),
  building_id  uuid not null references public.buildings(id) on delete cascade,
  owner_id     uuid not null references public.profiles(id) on delete cascade,
  unit_number  text not null,            -- 101호, 202호 등
  floor        int,
  area_sqm     numeric(6,2),             -- 전용면적 (㎡)
  unit_type    text default 'residential', -- residential | commercial
  status       text not null default 'vacant', -- occupied | vacant | pending
  memo         text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.units enable row level security;
create policy "호실 소유자만 접근" on public.units
  for all using (auth.uid() = owner_id);

-- ============================================================
-- 4. 임차인 (Tenants)
-- ============================================================
create table public.tenants (
  id           uuid primary key default uuid_generate_v4(),
  owner_id     uuid not null references public.profiles(id) on delete cascade,
  name         text not null,
  phone        text not null,
  email        text,
  memo         text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- 개인정보보호법: 3년 후 자동 파기 기준
  data_expires_at timestamptz
);

alter table public.tenants enable row level security;
create policy "임차인 소유자만 접근" on public.tenants
  for all using (auth.uid() = owner_id);

-- ============================================================
-- 5. 계약 (Contracts)
-- ============================================================
create table public.contracts (
  id              uuid primary key default uuid_generate_v4(),
  unit_id         uuid not null references public.units(id) on delete cascade,
  tenant_id       uuid not null references public.tenants(id) on delete cascade,
  owner_id        uuid not null references public.profiles(id) on delete cascade,
  contract_type   text not null default 'monthly', -- monthly(월세) | jeonse(전세)
  deposit         bigint not null default 0,        -- 보증금 (원)
  monthly_rent    bigint not null default 0,        -- 월세 (원)
  maintenance_fee bigint not null default 0,        -- 관리비 (원)
  payment_day     int not null default 1,           -- 납부일 (매월 N일)
  start_date      date not null,
  end_date        date not null,
  status          text not null default 'active',   -- active | expired | terminated
  special_terms   text,
  contract_file_url text,                           -- Supabase Storage URL
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.contracts enable row level security;
create policy "계약 소유자만 접근" on public.contracts
  for all using (auth.uid() = owner_id);

-- ============================================================
-- 6. 월세 입금 기록 (Payments)
-- ============================================================
create table public.payments (
  id              uuid primary key default uuid_generate_v4(),
  contract_id     uuid not null references public.contracts(id) on delete cascade,
  unit_id         uuid not null references public.units(id) on delete cascade,
  tenant_id       uuid not null references public.tenants(id) on delete cascade,
  owner_id        uuid not null references public.profiles(id) on delete cascade,
  payment_year    int not null,
  payment_month   int not null,          -- 1~12
  due_date        date not null,         -- 납부 예정일
  paid_date       date,                  -- 실제 납부일
  amount_due      bigint not null,       -- 납부 예정액 (월세+관리비)
  amount_paid     bigint not null default 0, -- 실제 납부액
  status          text not null default 'pending', -- pending | paid | partial | overdue
  overdue_days    int not null default 0,
  memo            text,
  -- 알림 발송 추적
  notified_d_minus3 boolean not null default false,
  notified_d0       boolean not null default false,
  notified_d_plus1  boolean not null default false,
  notified_d_plus3  boolean not null default false,
  notified_d_plus7  boolean not null default false,
  notified_d_plus14 boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique(contract_id, payment_year, payment_month)
);

alter table public.payments enable row level security;
create policy "입금 소유자만 접근" on public.payments
  for all using (auth.uid() = owner_id);

-- ============================================================
-- 7. 지출/경비 (Expenses) - 세무 필요경비
-- ============================================================
create table public.expenses (
  id              uuid primary key default uuid_generate_v4(),
  owner_id        uuid not null references public.profiles(id) on delete cascade,
  building_id     uuid references public.buildings(id) on delete set null,
  unit_id         uuid references public.units(id) on delete set null,
  category        text not null, -- repair(수리비) | maintenance(관리비) | insurance(보험) | interest(이자) | tax(세금) | other(기타)
  description     text not null,
  amount          bigint not null,
  expense_date    date not null,
  receipt_url     text,          -- Supabase Storage URL
  is_deductible   boolean not null default true, -- 필요경비 인정 여부
  memo            text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.expenses enable row level security;
create policy "경비 소유자만 접근" on public.expenses
  for all using (auth.uid() = owner_id);

-- ============================================================
-- 8. 알림 발송 로그 (Notification Logs)
-- ============================================================
create table public.notification_logs (
  id              uuid primary key default uuid_generate_v4(),
  owner_id        uuid not null references public.profiles(id) on delete cascade,
  tenant_id       uuid references public.tenants(id) on delete set null,
  payment_id      uuid references public.payments(id) on delete set null,
  type            text not null, -- kakao_alimtalk | sms | email
  template_code   text,
  message         text not null,
  recipient_phone text not null,
  status          text not null default 'sent', -- sent | failed
  sent_at         timestamptz not null default now()
);

alter table public.notification_logs enable row level security;
create policy "알림로그 소유자만 접근" on public.notification_logs
  for all using (auth.uid() = owner_id);

-- ============================================================
-- 유틸리티 함수들
-- ============================================================

-- updated_at 자동 갱신 트리거
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at_profiles   before update on public.profiles   for each row execute procedure public.set_updated_at();
create trigger set_updated_at_buildings  before update on public.buildings  for each row execute procedure public.set_updated_at();
create trigger set_updated_at_units      before update on public.units      for each row execute procedure public.set_updated_at();
create trigger set_updated_at_tenants    before update on public.tenants    for each row execute procedure public.set_updated_at();
create trigger set_updated_at_contracts  before update on public.contracts  for each row execute procedure public.set_updated_at();
create trigger set_updated_at_payments   before update on public.payments   for each row execute procedure public.set_updated_at();
create trigger set_updated_at_expenses   before update on public.expenses   for each row execute procedure public.set_updated_at();

-- 호실 status 자동 갱신 (계약 변경 시)
create or replace function public.sync_unit_status()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'INSERT' or (TG_OP = 'UPDATE' and new.status = 'active') then
    update public.units set status = 'occupied' where id = new.unit_id;
  elsif TG_OP = 'UPDATE' and new.status in ('expired', 'terminated') then
    update public.units set status = 'vacant' where id = new.unit_id;
  end if;
  return new;
end;
$$;
create trigger sync_unit_status_on_contract
  after insert or update of status on public.contracts
  for each row execute procedure public.sync_unit_status();

-- 임대인 호실 수 자동 집계
create or replace function public.sync_unit_count()
returns trigger language plpgsql security definer as $$
begin
  update public.profiles
  set unit_count = (
    select count(*) from public.units where owner_id = coalesce(new.owner_id, old.owner_id)
  )
  where id = coalesce(new.owner_id, old.owner_id);
  return coalesce(new, old);
end;
$$;
create trigger sync_unit_count_insert
  after insert on public.units for each row execute procedure public.sync_unit_count();
create trigger sync_unit_count_delete
  after delete on public.units for each row execute procedure public.sync_unit_count();
