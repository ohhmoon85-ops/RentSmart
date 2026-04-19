/**
 * 목 데이터 스토어 — Supabase 없이 브라우저 세션 내 동작
 * CRUD 함수들은 module-level 뮤터블 배열을 업데이트하고,
 * 페이지 컴포넌트가 re-mount 시 최신 상태를 읽어옴
 */
import type {
  Building, Unit, Tenant, Contract, Payment, Expense,
  BuildingFormData, UnitFormData, TenantFormData, ContractFormData, ExpenseFormData,
} from '@/types'

const OID = 'mock-owner'
const ts = (d: string) => `${d}T00:00:00Z`

function uid() {
  return `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
}

// ─────────────────────────────────────────────
// 초기 데이터
// ─────────────────────────────────────────────

let _buildings: Building[] = [
  { id: 'b1', owner_id: OID, name: '강남 원룸',     address: '서울시 강남구 역삼동 123-4', address_detail: null, building_type: 'multi',     total_units: 3, memo: null, created_at: ts('2024-01-01'), updated_at: ts('2024-01-01') },
  { id: 'b2', owner_id: OID, name: '마포 오피스텔', address: '서울시 마포구 망원동 56-7',  address_detail: null, building_type: 'officetel', total_units: 4, memo: null, created_at: ts('2024-03-01'), updated_at: ts('2024-03-01') },
]

let _units: Unit[] = [
  { id: 'u1', building_id: 'b1', owner_id: OID, unit_number: '101', floor: 2, area_sqm: 33, unit_type: 'residential', status: 'occupied', memo: null, created_at: ts('2024-01-01'), updated_at: ts('2024-01-01') },
  { id: 'u2', building_id: 'b1', owner_id: OID, unit_number: '102', floor: 2, area_sqm: 33, unit_type: 'residential', status: 'occupied', memo: null, created_at: ts('2024-01-01'), updated_at: ts('2024-01-01') },
  { id: 'u3', building_id: 'b1', owner_id: OID, unit_number: '201', floor: 3, area_sqm: 40, unit_type: 'residential', status: 'occupied', memo: null, created_at: ts('2024-01-01'), updated_at: ts('2024-01-01') },
  { id: 'u4', building_id: 'b2', owner_id: OID, unit_number: '301', floor: 3, area_sqm: 25, unit_type: 'residential', status: 'occupied', memo: null, created_at: ts('2024-03-01'), updated_at: ts('2024-03-01') },
  { id: 'u5', building_id: 'b2', owner_id: OID, unit_number: '302', floor: 3, area_sqm: 25, unit_type: 'residential', status: 'occupied', memo: null, created_at: ts('2024-03-01'), updated_at: ts('2024-03-01') },
  { id: 'u6', building_id: 'b2', owner_id: OID, unit_number: '401', floor: 4, area_sqm: 28, unit_type: 'residential', status: 'vacant',   memo: null, created_at: ts('2024-03-01'), updated_at: ts('2024-03-01') },
  { id: 'u7', building_id: 'b2', owner_id: OID, unit_number: '402', floor: 4, area_sqm: 28, unit_type: 'residential', status: 'occupied', memo: null, created_at: ts('2024-03-01'), updated_at: ts('2024-03-01') },
]

let _tenants: Tenant[] = [
  { id: 't1', owner_id: OID, name: '김철수', phone: '010-1234-5678', email: 'kim@email.com',  memo: null, is_active: true, data_expires_at: ts('2027-04-28'), created_at: ts('2024-04-28'), updated_at: ts('2024-04-28') },
  { id: 't2', owner_id: OID, name: '이영희', phone: '010-2345-6789', email: null,              memo: null, is_active: true, data_expires_at: ts('2028-01-01'), created_at: ts('2025-01-01'), updated_at: ts('2025-01-01') },
  { id: 't3', owner_id: OID, name: '박민준', phone: '010-3456-7890', email: null,              memo: null, is_active: true, data_expires_at: ts('2027-02-28'), created_at: ts('2024-02-28'), updated_at: ts('2024-02-28') },
  { id: 't4', owner_id: OID, name: '최수진', phone: '010-4567-8901', email: 'choi@email.com', memo: null, is_active: true, data_expires_at: ts('2028-05-31'), created_at: ts('2025-05-31'), updated_at: ts('2025-05-31') },
  { id: 't5', owner_id: OID, name: '정호영', phone: '010-5678-9012', email: null,              memo: null, is_active: true, data_expires_at: ts('2028-07-31'), created_at: ts('2025-07-31'), updated_at: ts('2025-07-31') },
  { id: 't6', owner_id: OID, name: '오세훈', phone: '010-6789-0123', email: null,              memo: null, is_active: true, data_expires_at: ts('2029-01-28'), created_at: ts('2026-01-28'), updated_at: ts('2026-01-28') },
]

const mkContract = (
  id: string, unitId: string, tenantId: string,
  deposit: number, rent: number, maint: number, day: number,
  start: string, end: string,
  uNum: string, bName: string, tName: string, tPhone: string,
): Contract => ({
  id, unit_id: unitId, tenant_id: tenantId, owner_id: OID,
  contract_type: 'monthly', deposit, monthly_rent: rent, maintenance_fee: maint,
  payment_day: day, start_date: start, end_date: end, status: 'active',
  special_terms: null, contract_file_url: null,
  created_at: ts(start), updated_at: ts(start),
  unit: { unit_number: uNum, building: { name: bName } } as unknown as Unit & { building: Building },
  tenant: { name: tName, phone: tPhone } as unknown as Tenant,
})

let _contracts: Contract[] = [
  mkContract('c1','u1','t1', 50_000_000, 800_000, 50_000,  5, '2024-05-01','2026-04-30', '101','강남 원룸',     '김철수','010-1234-5678'),
  mkContract('c2','u2','t2', 30_000_000, 700_000, 50_000, 10, '2025-01-01','2026-12-31', '102','강남 원룸',     '이영희','010-2345-6789'),
  mkContract('c3','u3','t3', 70_000_000, 900_000, 80_000, 15, '2024-03-01','2026-06-15', '201','강남 원룸',     '박민준','010-3456-7890'),
  mkContract('c4','u4','t4', 20_000_000, 650_000, 30_000, 20, '2025-06-01','2027-05-31', '301','마포 오피스텔', '최수진','010-4567-8901'),
  mkContract('c5','u5','t5', 20_000_000, 650_000, 30_000, 25, '2025-08-01','2027-07-31', '302','마포 오피스텔', '정호영','010-5678-9012'),
  mkContract('c6','u7','t6', 10_000_000, 600_000, 30_000,  5, '2026-02-01','2028-01-31', '402','마포 오피스텔', '오세훈','010-6789-0123'),
]

const mkPayment = (
  id: string, cid: string, uid: string, tid: string,
  year: number, month: number, dueDate: string, paidDate: string | null,
  amtDue: number, amtPaid: number, status: Payment['status'], overdueDays: number,
  uNum: string, bName: string, tName: string, tPhone: string,
  rentAmt = 0, maintAmt = 0,
): Payment => ({
  id, contract_id: cid, unit_id: uid, tenant_id: tid, owner_id: OID,
  payment_year: year, payment_month: month,
  due_date: dueDate, paid_date: paidDate,
  amount_due: amtDue, amount_paid: amtPaid,
  rent_amount: rentAmt || amtDue,
  maintenance_amount: maintAmt,
  status, overdue_days: overdueDays,
  memo: null,
  notified_d_minus3: false, notified_d0: false,
  notified_d_plus1: false, notified_d_plus3: false,
  notified_d_plus7: false, notified_d_plus14: false,
  created_at: ts(dueDate), updated_at: ts(dueDate),
  unit: { unit_number: uNum, building: { name: bName } } as unknown as Unit & { building: Building },
  tenant: { name: tName, phone: tPhone } as unknown as Tenant,
})

let _payments: Payment[] = [
  mkPayment('p1','c1','u1','t1', 2026,4,'2026-04-05','2026-04-04', 850_000, 850_000,'paid',    0, '101','강남 원룸',     '김철수','010-1234-5678', 800_000, 50_000),
  mkPayment('p2','c2','u2','t2', 2026,4,'2026-04-10','2026-04-09', 750_000, 750_000,'paid',    0, '102','강남 원룸',     '이영희','010-2345-6789', 700_000, 50_000),
  mkPayment('p3','c3','u3','t3', 2026,4,'2026-04-15', null,         980_000,       0,'overdue', 4, '201','강남 원룸',     '박민준','010-3456-7890', 900_000, 80_000),
  mkPayment('p4','c4','u4','t4', 2026,4,'2026-04-20', null,         680_000,       0,'pending', 0, '301','마포 오피스텔', '최수진','010-4567-8901', 650_000, 30_000),
  mkPayment('p5','c5','u5','t5', 2026,4,'2026-04-25', null,         680_000,       0,'pending', 0, '302','마포 오피스텔', '정호영','010-5678-9012', 650_000, 30_000),
  mkPayment('p6','c6','u7','t6', 2026,4,'2026-04-05','2026-04-05', 630_000, 630_000,'paid',    0, '402','마포 오피스텔', '오세훈','010-6789-0123', 600_000, 30_000),
  // 2025년 12월 (세무 데이터용)
  mkPayment('p25_1','c1','u1','t1', 2025,12,'2025-12-05','2025-12-04', 850_000, 850_000,'paid',0,'101','강남 원룸','김철수','010-1234-5678', 800_000, 50_000),
  mkPayment('p25_2','c2','u2','t2', 2025,12,'2025-12-10','2025-12-09', 750_000, 750_000,'paid',0,'102','강남 원룸','이영희','010-2345-6789', 700_000, 50_000),
  mkPayment('p25_3','c3','u3','t3', 2025,12,'2025-12-15','2025-12-14', 980_000, 980_000,'paid',0,'201','강남 원룸','박민준','010-3456-7890', 900_000, 80_000),
  mkPayment('p25_4','c4','u4','t4', 2025,12,'2025-12-20','2025-12-19', 680_000, 680_000,'paid',0,'301','마포 오피스텔','최수진','010-4567-8901', 650_000, 30_000),
]

let _expenses: Expense[] = [
  { id: 'e1', owner_id: OID, building_id: 'b1', unit_id: null, category: 'repair',      description: '강남 원룸 101호 보일러 교체', amount: 450_000,   expense_date: '2025-02-15', receipt_url: null, is_deductible: true,  memo: null, created_at: ts('2025-02-15'), updated_at: ts('2025-02-15'), building: { name: '강남 원룸' } as Building },
  { id: 'e2', owner_id: OID, building_id: 'b2', unit_id: null, category: 'maintenance', description: '마포 오피스텔 외벽 도색',       amount: 1_200_000, expense_date: '2025-04-20', receipt_url: null, is_deductible: true,  memo: null, created_at: ts('2025-04-20'), updated_at: ts('2025-04-20'), building: { name: '마포 오피스텔' } as Building },
  { id: 'e3', owner_id: OID, building_id: null, unit_id: null, category: 'insurance',   description: '임대사업자 화재보험',             amount: 360_000,   expense_date: '2025-01-10', receipt_url: null, is_deductible: true,  memo: null, created_at: ts('2025-01-10'), updated_at: ts('2025-01-10') },
  { id: 'e4', owner_id: OID, building_id: 'b1', unit_id: null, category: 'interest',    description: '강남 원룸 대출 이자',             amount: 2_400_000, expense_date: '2025-06-30', receipt_url: null, is_deductible: true,  memo: null, created_at: ts('2025-06-30'), updated_at: ts('2025-06-30'), building: { name: '강남 원룸' } as Building },
  { id: 'e5', owner_id: OID, building_id: 'b1', unit_id: null, category: 'tax',         description: '강남 원룸 재산세',                amount: 520_000,   expense_date: '2025-07-31', receipt_url: null, is_deductible: true,  memo: null, created_at: ts('2025-07-31'), updated_at: ts('2025-07-31'), building: { name: '강남 원룸' } as Building },
  { id: 'e6', owner_id: OID, building_id: 'b2', unit_id: null, category: 'repair',      description: '마포 오피스텔 301호 도배 장판',  amount: 800_000,   expense_date: '2025-09-10', receipt_url: null, is_deductible: true,  memo: null, created_at: ts('2025-09-10'), updated_at: ts('2025-09-10'), building: { name: '마포 오피스텔' } as Building },
  { id: 'e7', owner_id: OID, building_id: null, unit_id: null, category: 'other',       description: '부동산 관리 소프트웨어',           amount: 60_000,    expense_date: '2025-12-01', receipt_url: null, is_deductible: false, memo: null, created_at: ts('2025-12-01'), updated_at: ts('2025-12-01') },
]

let _profile = {
  id: OID, full_name: '홍길동', phone: '010-9876-5432',
  business_type: 'individual', tax_id: '', address: '서울시 강남구 테헤란로 123',
  plan: 'free' as const, unit_count: 7,
  created_at: ts('2024-01-01'), updated_at: ts('2024-01-01'),
}

// ─────────────────────────────────────────────
// 헬퍼
// ─────────────────────────────────────────────

function buildingOf(unitId: string) {
  const u = _units.find(u => u.id === unitId)
  if (!u) return null
  return _buildings.find(b => b.id === u.building_id) ?? null
}

function enrichUnit(u: Unit): Unit {
  const b = _buildings.find(b => b.id === u.building_id)
  return { ...u, building: b }
}

function enrichContract(c: Contract): Contract {
  const u = _units.find(u => u.id === c.unit_id)
  const b = u ? _buildings.find(b => b.id === u.building_id) : null
  const t = _tenants.find(t => t.id === c.tenant_id)
  return {
    ...c,
    unit: u ? { ...u, building: b ?? undefined } as Unit & { building: Building } : c.unit,
    tenant: t ?? c.tenant,
  }
}

function enrichPayment(p: Payment): Payment {
  const u = _units.find(u => u.id === p.unit_id)
  const b = u ? _buildings.find(b => b.id === u.building_id) : null
  const t = _tenants.find(t => t.id === p.tenant_id)
  return {
    ...p,
    unit: u ? { ...u, building: b ?? undefined } as Unit & { building: Building } : p.unit,
    tenant: t ?? p.tenant,
  }
}

// ─────────────────────────────────────────────
// Buildings
// ─────────────────────────────────────────────

export function getBuildings(): (Building & { units: Unit[] })[] {
  return _buildings.map(b => ({
    ...b,
    units: _units.filter(u => u.building_id === b.id),
  }))
}

export function addBuilding(data: BuildingFormData, generateUnits = false): Building {
  const id = uid()
  const b: Building = {
    id, owner_id: OID,
    name: data.name, address: data.address, address_detail: data.address_detail ?? null,
    building_type: data.building_type, total_units: data.total_units, memo: data.memo ?? null,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }
  _buildings = [b, ..._buildings]
  if (generateUnits && data.total_units > 0) {
    const newUnits: Unit[] = Array.from({ length: data.total_units }, (_, i) => ({
      id: uid(), building_id: id, owner_id: OID,
      unit_number: String(101 + i), floor: null, area_sqm: null,
      unit_type: 'residential' as const, status: 'vacant' as const,
      memo: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    }))
    _units = [..._units, ...newUnits]
  }
  return b
}

export function updateBuilding(id: string, data: BuildingFormData): void {
  _buildings = _buildings.map(b =>
    b.id === id ? { ...b, ...data, updated_at: new Date().toISOString() } : b
  )
}

export function deleteBuilding(id: string): void {
  const unitIds = _units.filter(u => u.building_id === id).map(u => u.id)
  _units = _units.filter(u => u.building_id !== id)
  _contracts = _contracts.filter(c => !unitIds.includes(c.unit_id))
  _payments = _payments.filter(p => !unitIds.includes(p.unit_id))
  _buildings = _buildings.filter(b => b.id !== id)
}

export function addUnit(data: UnitFormData): Unit {
  const u: Unit = {
    id: uid(), building_id: data.building_id, owner_id: OID,
    unit_number: data.unit_number, floor: data.floor ?? null, area_sqm: data.area_sqm ?? null,
    unit_type: data.unit_type, status: 'vacant',
    memo: data.memo ?? null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }
  _units = [..._units, u]
  return u
}

export function deleteUnit(id: string): void {
  _units = _units.filter(u => u.id !== id)
  _contracts = _contracts.filter(c => c.unit_id !== id)
  _payments = _payments.filter(p => p.unit_id !== id)
}

// ─────────────────────────────────────────────
// Tenants
// ─────────────────────────────────────────────

type TenantWithContracts = Tenant & {
  contracts: { status: string; unit: { unit_number: string; building: { name: string } } }[]
}

export function getTenants(): TenantWithContracts[] {
  return _tenants.map(t => ({
    ...t,
    contracts: _contracts
      .filter(c => c.tenant_id === t.id)
      .map(c => {
        const u = _units.find(u => u.id === c.unit_id)
        const b = u ? _buildings.find(b => b.id === u.building_id) : null
        return {
          status: c.status,
          unit: { unit_number: u?.unit_number ?? '', building: { name: b?.name ?? '' } },
        }
      }),
  }))
}

export function addTenant(data: TenantFormData): Tenant {
  const expires = new Date(); expires.setFullYear(expires.getFullYear() + 3)
  const t: Tenant = {
    id: uid(), owner_id: OID,
    name: data.name, phone: data.phone, email: data.email ?? null, memo: data.memo ?? null,
    is_active: true, data_expires_at: expires.toISOString(),
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }
  _tenants = [t, ..._tenants]
  return t
}

export function updateTenant(id: string, data: TenantFormData): void {
  _tenants = _tenants.map(t =>
    t.id === id ? { ...t, ...data, updated_at: new Date().toISOString() } : t
  )
}

export function deleteTenant(id: string): void {
  _tenants = _tenants.filter(t => t.id !== id)
  _contracts = _contracts.filter(c => c.tenant_id !== id)
  _payments = _payments.filter(p => p.tenant_id !== id)
}

// ─────────────────────────────────────────────
// Contracts
// ─────────────────────────────────────────────

export function getContracts(statusFilter?: string): Contract[] {
  const list = statusFilter
    ? _contracts.filter(c => c.status === statusFilter)
    : _contracts
  return list.map(enrichContract).sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export function getBuildingsForForm() {
  return _buildings.map(b => ({
    id: b.id,
    name: b.name,
    units: _units.filter(u => u.building_id === b.id).map(u => ({ id: u.id, unit_number: u.unit_number })),
  }))
}

export function getTenantsForForm() {
  return _tenants.filter(t => t.is_active).map(t => ({ id: t.id, name: t.name, phone: t.phone }))
}

export function addContract(data: ContractFormData): Contract {
  const id = uid()
  const u = _units.find(u => u.id === data.unit_id)
  const b = u ? _buildings.find(b => b.id === u.building_id) : null
  const t = _tenants.find(t => t.id === data.tenant_id)
  const c: Contract = {
    id, unit_id: data.unit_id, tenant_id: data.tenant_id, owner_id: OID,
    contract_type: data.contract_type,
    deposit: data.deposit, monthly_rent: data.monthly_rent, maintenance_fee: data.maintenance_fee,
    payment_day: data.payment_day, start_date: data.start_date, end_date: data.end_date,
    status: 'active', special_terms: data.special_terms ?? null, contract_file_url: null,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    unit: u ? { ...u, building: b ?? undefined } as Unit & { building: Building } : undefined,
    tenant: t,
  }
  _contracts = [c, ..._contracts]
  // 호실 상태를 occupied로 변경
  _units = _units.map(u => u.id === data.unit_id ? { ...u, status: 'occupied' } : u)
  return c
}

export function terminateContract(id: string): void {
  _contracts = _contracts.map(c =>
    c.id === id ? { ...c, status: 'terminated', updated_at: new Date().toISOString() } : c
  )
  const c = _contracts.find(c => c.id === id)
  if (c) _units = _units.map(u => u.id === c.unit_id ? { ...u, status: 'vacant' } : u)
}

// ─────────────────────────────────────────────
// Payments
// ─────────────────────────────────────────────

export function getPayments(year: number, month: number): Payment[] {
  return _payments
    .filter(p => p.payment_year === year && p.payment_month === month)
    .map(enrichPayment)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
}

export function markPaymentPaid(id: string): void {
  const today = new Date().toISOString().slice(0, 10)
  _payments = _payments.map(p =>
    p.id === id
      ? { ...p, status: 'paid', paid_date: today, amount_paid: p.amount_due, overdue_days: 0, updated_at: new Date().toISOString() }
      : p
  )
}

export function updatePaymentAmounts(
  id: string,
  rentAmount: number,
  maintenanceAmount: number,
  dueDate: string,
  memo: string,
): void {
  _payments = _payments.map(p =>
    p.id === id
      ? {
          ...p,
          rent_amount: rentAmount,
          maintenance_amount: maintenanceAmount,
          amount_due: rentAmount + maintenanceAmount,
          due_date: dueDate,
          memo: memo || null,
          updated_at: new Date().toISOString(),
        }
      : p
  )
}

export function markPaymentPartial(id: string, amount: number): void {
  const today = new Date().toISOString().slice(0, 10)
  _payments = _payments.map(p =>
    p.id === id
      ? { ...p, status: 'partial', paid_date: today, amount_paid: amount, updated_at: new Date().toISOString() }
      : p
  )
}

export function generatePayments(year: number, month: number): number {
  const active = _contracts.filter(c => c.status === 'active')
  let created = 0
  for (const c of active) {
    const existing = _payments.find(
      p => p.contract_id === c.id && p.payment_year === year && p.payment_month === month
    )
    if (existing) continue
    const lastDay = new Date(year, month, 0).getDate()
    const day = Math.min(c.payment_day, lastDay)
    const dueDate = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    const u = _units.find(u => u.id === c.unit_id)
    const b = u ? _buildings.find(b => b.id === u.building_id) : null
    const t = _tenants.find(t => t.id === c.tenant_id)
    const p = mkPayment(
      uid(), c.id, c.unit_id, c.tenant_id,
      year, month, dueDate, null,
      c.monthly_rent + c.maintenance_fee, 0, 'pending', 0,
      u?.unit_number ?? '', b?.name ?? '', t?.name ?? '', t?.phone ?? '',
      c.monthly_rent, c.maintenance_fee,
    )
    _payments = [..._payments, p]
    created++
  }
  return created
}

// ─────────────────────────────────────────────
// Expenses
// ─────────────────────────────────────────────

export function getExpenses(year: number): Expense[] {
  return _expenses
    .filter(e => e.expense_date.startsWith(String(year)))
    .sort((a, b) => b.expense_date.localeCompare(a.expense_date))
}

export function addExpense(data: ExpenseFormData): Expense {
  const b = data.building_id ? _buildings.find(b => b.id === data.building_id) : undefined
  const e: Expense = {
    id: uid(), owner_id: OID,
    building_id: data.building_id ?? null, unit_id: data.unit_id ?? null,
    category: data.category, description: data.description,
    amount: data.amount, expense_date: data.expense_date,
    receipt_url: null, is_deductible: data.is_deductible, memo: data.memo ?? null,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    building: b,
  }
  _expenses = [e, ..._expenses]
  return e
}

export function deleteExpense(id: string): void {
  _expenses = _expenses.filter(e => e.id !== id)
}

// ─────────────────────────────────────────────
// Tax
// ─────────────────────────────────────────────

export function getTaxData(year: number) {
  const paidPayments = _payments.filter(
    p => p.payment_year === year && p.status === 'paid'
  )
  const deductibleExpenses = _expenses.filter(
    e => e.expense_date.startsWith(String(year)) && e.is_deductible
  )
  const activeContracts = _contracts.filter(c => c.status === 'active')

  const totalRentIncome = paidPayments.reduce((s, p) => s + p.amount_paid, 0)
  const totalExpenses = deductibleExpenses.reduce((s, e) => s + e.amount, 0)
  const totalDeposit = activeContracts.reduce((s, c) => s + c.deposit, 0)

  const EXPENSE_LABELS: Record<string, string> = {
    repair: '수리비', maintenance: '관리비', insurance: '보험료',
    interest: '이자비용', tax: '세금/공과금', other: '기타',
  }
  const expensesByCategory = Object.entries(
    deductibleExpenses.reduce((acc: Record<string, number>, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount
      return acc
    }, {})
  ).map(([cat, amount]) => ({ category: EXPENSE_LABELS[cat] ?? cat, amount }))

  const paymentsByMonth = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    amount: paidPayments
      .filter(p => p.payment_month === i + 1)
      .reduce((s, p) => s + p.amount_paid, 0),
    unit: '',
  }))

  return {
    year, totalRentIncome, totalMaintenanceIncome: 0,
    totalExpenses, totalDeposit,
    deemedRent: Math.max(0, (totalDeposit - 300_000_000) * 0.6 * 0.036),
    payments: paymentsByMonth,
    expensesByCategory,
  }
}

// ─────────────────────────────────────────────
// Profile
// ─────────────────────────────────────────────

export function getMockProfile() {
  return { ..._profile }
}

export function updateMockProfile(data: Partial<typeof _profile>) {
  _profile = { ..._profile, ...data, updated_at: new Date().toISOString() }
}

// ─────────────────────────────────────────────
// Dashboard helpers
// ─────────────────────────────────────────────

export function getAllUnitsWithBuilding() {
  return _units.map(enrichUnit)
}

export function getActiveContracts() {
  return _contracts.filter(c => c.status === 'active').map(enrichContract)
}
