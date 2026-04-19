import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, differenceInDays, addMonths, isBefore, isAfter } from 'date-fns'
import { ko } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ---- 금액 포맷 -----------------------------------------------
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatNumber(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount)
}

// 억/만 단위 축약 표시
export function formatCurrencyShort(amount: number): string {
  if (amount >= 100_000_000) {
    return `${(amount / 100_000_000).toFixed(1)}억`
  }
  if (amount >= 10_000) {
    return `${(amount / 10_000).toFixed(0)}만`
  }
  return formatCurrency(amount)
}

// ---- 날짜 포맷 -----------------------------------------------
export function formatDate(date: string | Date): string {
  return format(new Date(date), 'yyyy.MM.dd', { locale: ko })
}

export function formatDateKo(date: string | Date): string {
  return format(new Date(date), 'yyyy년 M월 d일', { locale: ko })
}

export function formatMonth(year: number, month: number): string {
  return `${year}년 ${month}월`
}

// ---- 연체일 계산 --------------------------------------------
export function calcOverdueDays(dueDate: string, paidDate?: string | null): number {
  const due = new Date(dueDate)
  const reference = paidDate ? new Date(paidDate) : new Date()
  const diff = differenceInDays(reference, due)
  return Math.max(0, diff)
}

// ---- 계약 만료 D-day -----------------------------------------
export function calcDaysUntilExpiry(endDate: string): number {
  return differenceInDays(new Date(endDate), new Date())
}

export function getExpiryUrgency(endDate: string): 'critical' | 'warning' | 'notice' | 'normal' {
  const days = calcDaysUntilExpiry(endDate)
  if (days <= 30)  return 'critical'
  if (days <= 90)  return 'warning'
  if (days <= 180) return 'notice'
  return 'normal'
}

// ---- 납부 예정일 생성 ----------------------------------------
export function generateDueDate(year: number, month: number, paymentDay: number): Date {
  const date = new Date(year, month - 1, paymentDay)
  // 월 마지막 날 처리
  if (date.getMonth() !== month - 1) {
    return new Date(year, month, 0) // 월말
  }
  return date
}

// ---- 간주임대료 계산 -----------------------------------------
// 3주택+ 보증금 합계 3억 초과 시: (보증금 합계 - 3억) × 60% × 정기예금이율
export function calcDeemedRent(
  totalDeposit: number,
  savingsRate = 0.036 // 2024년 기준 국세청 고시 이율 (3.6%)
): number {
  const threshold = 300_000_000 // 3억
  if (totalDeposit <= threshold) return 0
  return Math.floor((totalDeposit - threshold) * 0.6 * savingsRate)
}

// ---- 분리과세 vs 종합과세 비교 --------------------------------
// isRegistered=true: 등록 임대사업자 필요경비율 60%, false: 미등록 50%
export function calcSeparateTax(rentalIncome: number, isRegistered = false): number {
  const expenseRatio = isRegistered ? 0.6 : 0.5
  const taxableIncome = rentalIncome * (1 - expenseRatio)
  const basicDeduction = 2_000_000
  return Math.max(0, Math.floor((taxableIncome - basicDeduction) * 0.14))
}

// ---- 전화번호 포맷 ------------------------------------------
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return phone
}

// ---- 페이지네이션 ------------------------------------------
export function getPaginationRange(page: number, pageSize: number) {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  return { from, to }
}
