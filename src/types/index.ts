// ============================================================
// 집주인노트 (RentSmart) - 공통 타입 정의
// ============================================================

export type PlanType = 'free' | 'starter' | 'pro' | 'business'
export type BuildingType = 'multi' | 'apartment' | 'officetel' | 'commercial'
export type UnitStatus = 'occupied' | 'vacant' | 'pending'
export type ContractType = 'monthly' | 'jeonse'
export type ContractStatus = 'active' | 'expired' | 'terminated'
export type PaymentStatus = 'pending' | 'paid' | 'partial' | 'overdue'
export type ExpenseCategory = 'repair' | 'maintenance' | 'insurance' | 'interest' | 'tax' | 'other'

// ---- Profile ------------------------------------------------
export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  plan: PlanType
  unit_count: number
  created_at: string
  updated_at: string
}

// ---- Building -----------------------------------------------
export interface Building {
  id: string
  owner_id: string
  name: string
  address: string
  address_detail: string | null
  building_type: BuildingType
  total_units: number
  memo: string | null
  created_at: string
  updated_at: string
  // joined
  units?: Unit[]
}

// ---- Unit ---------------------------------------------------
export interface Unit {
  id: string
  building_id: string
  owner_id: string
  unit_number: string
  floor: number | null
  area_sqm: number | null
  unit_type: 'residential' | 'commercial'
  status: UnitStatus
  memo: string | null
  created_at: string
  updated_at: string
  // joined
  building?: Building
  active_contract?: Contract & { tenant: Tenant }
}

// ---- Tenant -------------------------------------------------
export interface Tenant {
  id: string
  owner_id: string
  name: string
  phone: string
  email: string | null
  memo: string | null
  is_active: boolean
  data_expires_at: string | null
  created_at: string
  updated_at: string
  // joined
  active_contract?: Contract
}

// ---- Contract -----------------------------------------------
export interface Contract {
  id: string
  unit_id: string
  tenant_id: string
  owner_id: string
  contract_type: ContractType
  deposit: number
  monthly_rent: number
  maintenance_fee: number
  payment_day: number
  start_date: string
  end_date: string
  status: ContractStatus
  special_terms: string | null
  contract_file_url: string | null
  created_at: string
  updated_at: string
  // joined
  unit?: Unit & { building: Building }
  tenant?: Tenant
}

// ---- Payment ------------------------------------------------
export interface Payment {
  id: string
  contract_id: string
  unit_id: string
  tenant_id: string
  owner_id: string
  payment_year: number
  payment_month: number
  due_date: string
  paid_date: string | null
  amount_due: number
  amount_paid: number
  rent_amount: number
  maintenance_amount: number
  status: PaymentStatus
  overdue_days: number
  memo: string | null
  notified_d_minus3: boolean
  notified_d0: boolean
  notified_d_plus1: boolean
  notified_d_plus3: boolean
  notified_d_plus7: boolean
  notified_d_plus14: boolean
  created_at: string
  updated_at: string
  // joined
  contract?: Contract
  unit?: Unit & { building: Building }
  tenant?: Tenant
}

// ---- Expense ------------------------------------------------
export interface Expense {
  id: string
  owner_id: string
  building_id: string | null
  unit_id: string | null
  category: ExpenseCategory
  description: string
  amount: number
  expense_date: string
  receipt_url: string | null
  is_deductible: boolean
  memo: string | null
  created_at: string
  updated_at: string
  // joined
  building?: Building
  unit?: Unit
}

// ---- Dashboard Stats ----------------------------------------
export interface DashboardStats {
  total_units: number
  occupied_units: number
  vacant_units: number
  pending_units: number
  total_monthly_rent: number
  collected_this_month: number
  overdue_count: number
  overdue_amount: number
  expiring_soon_count: number    // 계약 만료 90일 이내
}

// ---- Tax Data (세무자료 페이지) ----------------------------
export interface TaxData {
  year: number
  totalRentIncome: number
  totalMaintenanceIncome: number
  totalExpenses: number
  totalDeposit: number
  deemedRent: number
  payments: { month: number; amount: number; unit: string }[]
  expensesByCategory: { category: string; amount: number }[]
}

// ---- Form Types ---------------------------------------------
export interface BuildingFormData {
  name: string
  address: string
  address_detail?: string
  building_type: BuildingType
  total_units: number
  memo?: string
}

export interface UnitFormData {
  building_id: string
  unit_number: string
  floor?: number
  area_sqm?: number
  unit_type: 'residential' | 'commercial'
  memo?: string
}

export interface TenantFormData {
  name: string
  phone: string
  email?: string
  memo?: string
}

export interface ContractFormData {
  unit_id: string
  tenant_id: string
  contract_type: ContractType
  deposit: number
  monthly_rent: number
  maintenance_fee: number
  payment_day: number
  start_date: string
  end_date: string
  special_terms?: string
}

export interface PaymentUpdateData {
  paid_date?: string
  amount_paid: number
  status: PaymentStatus
  memo?: string
}

export interface ExpenseFormData {
  building_id?: string
  unit_id?: string
  category: ExpenseCategory
  description: string
  amount: number
  expense_date: string
  is_deductible: boolean
  memo?: string
}

// ---- API Response -------------------------------------------
export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
}

// ---- Korean Labels ------------------------------------------
export const BUILDING_TYPE_LABELS: Record<BuildingType, string> = {
  multi: '다가구/원룸',
  apartment: '아파트',
  officetel: '오피스텔',
  commercial: '상가/사무실',
}

export const UNIT_STATUS_LABELS: Record<UnitStatus, string> = {
  occupied: '입주중',
  vacant: '공실',
  pending: '계약대기',
}

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  monthly: '월세',
  jeonse: '전세',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: '납부대기',
  paid: '납부완료',
  partial: '부분납부',
  overdue: '연체중',
}

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  repair: '수리비',
  maintenance: '관리비',
  insurance: '보험료',
  interest: '이자비용',
  tax: '세금/공과금',
  other: '기타',
}
