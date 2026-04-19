'use client'

import { useState, useCallback } from 'react'
import { Payment, PaymentStatus, PAYMENT_STATUS_LABELS } from '@/types'
import { getPayments, markPaymentPaid, markPaymentPartial, generatePayments } from '@/lib/mock-data'
import { formatCurrency, formatDate, calcOverdueDays } from '@/lib/utils'
import {
  CreditCard, CheckCircle2, AlertTriangle, Clock,
  Loader2, ChevronLeft, ChevronRight, Send
} from 'lucide-react'
import { format } from 'date-fns'

export default function PaymentsPage() {
  const now = new Date()
  const [year, setYear]   = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [payments, setPayments] = useState<Payment[]>(() => getPayments(now.getFullYear(), now.getMonth() + 1))
  const [filter, setFilter]     = useState<'all' | PaymentStatus>('all')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const refresh = useCallback(() => setPayments(getPayments(year, month)), [year, month])

  function prevMonth() {
    const newYear = month === 1 ? year - 1 : year
    const newMonth = month === 1 ? 12 : month - 1
    setYear(newYear); setMonth(newMonth)
    setPayments(getPayments(newYear, newMonth))
  }
  function nextMonth() {
    const newYear = month === 12 ? year + 1 : year
    const newMonth = month === 12 ? 1 : month + 1
    setYear(newYear); setMonth(newMonth)
    setPayments(getPayments(newYear, newMonth))
  }

  const filtered = filter === 'all' ? payments : payments.filter(p => p.status === filter)
  const stats = {
    total:        payments.reduce((s, p) => s + p.amount_due, 0),
    paid:         payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount_paid, 0),
    overdue:      payments.filter(p => p.status === 'overdue').reduce((s, p) => s + (p.amount_due - p.amount_paid), 0),
    pending:      payments.filter(p => p.status === 'pending').length,
    overdueCount: payments.filter(p => p.status === 'overdue').length,
  }

  function markAsPaid(payment: Payment) {
    setUpdatingId(payment.id)
    setTimeout(() => {
      markPaymentPaid(payment.id)
      setUpdatingId(null)
      refresh()
    }, 300)
  }

  function handleGeneratePayments() {
    const created = generatePayments(year, month)
    alert(`${created}건의 납부 레코드를 생성했습니다.`)
    refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1A365D]">월세 관리</h1>
          <p className="text-gray-500 text-sm mt-1">수납 현황 및 연체 관리</p>
        </div>
        <button
          onClick={handleGeneratePayments}
          className="flex items-center gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700"
        >
          <CreditCard className="w-4 h-4" /> 이달 납부 생성
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center justify-between">
        <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <span className="font-bold text-[#1A365D] text-lg">{year}년 {month}월</span>
        <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <SummaryCard label="이달 청구"  value={formatCurrency(stats.total)}   color="text-[#1A365D]" />
        <SummaryCard label="수납 완료"  value={formatCurrency(stats.paid)}    color="text-teal-600" />
        <SummaryCard label="연체 금액"  value={formatCurrency(stats.overdue)} color={stats.overdueCount > 0 ? 'text-red-600' : 'text-gray-400'} />
        <SummaryCard label="납부 대기"  value={`${stats.pending}건`}          color="text-gray-600" />
      </div>

      <div className="flex gap-2 flex-wrap">
        {[
          { value: 'all',     label: '전체' },
          { value: 'pending', label: '납부대기' },
          { value: 'paid',    label: '납부완료' },
          { value: 'overdue', label: '연체중' },
          { value: 'partial', label: '부분납부' },
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.value ? 'bg-[#1A365D] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
            {tab.value !== 'all' && (
              <span className="ml-1 text-xs opacity-70">{payments.filter(p => p.status === tab.value).length}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <CreditCard className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500">납부 데이터가 없습니다</p>
          <p className="text-sm text-gray-400 mt-1">활성 계약이 있으면 &quot;이달 납부 생성&quot; 버튼을 눌러보세요</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
          {filtered.map(payment => (
            <PaymentRow
              key={payment.id}
              payment={payment}
              isUpdating={updatingId === payment.id}
              onMarkPaid={() => markAsPaid(payment)}
              onRefresh={refresh}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function PaymentRow({ payment, isUpdating, onMarkPaid, onRefresh }: {
  payment: Payment; isUpdating: boolean; onMarkPaid: () => void; onRefresh: () => void
}) {
  const unit   = payment.unit   as { unit_number: string; building: { name: string } } | undefined
  const tenant = payment.tenant as { name: string; phone: string } | undefined
  const overdueDays = payment.status === 'overdue' || (payment.status === 'pending' && new Date(payment.due_date) < new Date())
    ? calcOverdueDays(payment.due_date, payment.paid_date)
    : 0

  const [showPartialForm, setShowPartialForm] = useState(false)
  const [partialAmount, setPartialAmount]     = useState(payment.amount_due)

  function sendKakaoAlert() {
    alert(`[데모 모드] ${tenant?.name ?? ''}님께 납부 알림을 발송했습니다.`)
  }

  function handlePartialPay(e: React.FormEvent) {
    e.preventDefault()
    markPaymentPartial(payment.id, partialAmount)
    setShowPartialForm(false)
    onRefresh()
  }

  return (
    <div className={`px-5 py-4 hover:bg-gray-50/50 transition-colors ${overdueDays > 0 ? 'bg-red-50/30' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
            payment.status === 'paid' ? 'bg-teal-50' : overdueDays > 0 ? 'bg-red-50' : 'bg-gray-50'
          }`}>
            {payment.status === 'paid' ? <CheckCircle2 className="w-5 h-5 text-teal-600" />
              : overdueDays > 0 ? <AlertTriangle className="w-5 h-5 text-red-500" />
              : <Clock className="w-5 h-5 text-gray-400" />}
          </div>
          <div>
            <div className="font-medium text-gray-900 text-sm">{unit?.building?.name} {unit?.unit_number}호</div>
            <div className="text-xs text-gray-500 mt-0.5">{tenant?.name} · {tenant?.phone}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              납부예정: {formatDate(payment.due_date)}
              {payment.paid_date && ` → 납부: ${formatDate(payment.paid_date)}`}
              {overdueDays > 0 && <span className="text-red-600 font-medium ml-1">({overdueDays}일 연체)</span>}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <div className="text-right">
            <div className="font-semibold text-gray-900 text-sm">{formatCurrency(payment.amount_due)}</div>
            {payment.amount_paid > 0 && payment.amount_paid < payment.amount_due && (
              <div className="text-xs text-orange-600">납부 {formatCurrency(payment.amount_paid)}</div>
            )}
          </div>
          <PaymentStatusBadge status={payment.status} />
          {payment.status !== 'paid' && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onMarkPaid} disabled={isUpdating}
                className="text-xs bg-teal-600 text-white px-2.5 py-1 rounded-md hover:bg-teal-700 disabled:opacity-50 flex items-center gap-1"
              >
                {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                입금 확인
              </button>
              <button
                onClick={() => setShowPartialForm(!showPartialForm)}
                className="text-xs border border-gray-200 text-gray-600 px-2.5 py-1 rounded-md hover:bg-gray-50"
              >
                부분납부
              </button>
              <button
                onClick={sendKakaoAlert}
                className="text-xs border border-gray-200 text-gray-600 px-2.5 py-1 rounded-md hover:bg-gray-50 flex items-center gap-1"
                title="카톡 알림 발송"
              >
                <Send className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {showPartialForm && (
        <form onSubmit={handlePartialPay} className="mt-3 flex items-center gap-2 bg-orange-50 rounded-lg p-3">
          <span className="text-xs text-gray-600 whitespace-nowrap">납부금액:</span>
          <input
            type="number" value={partialAmount}
            onChange={e => setPartialAmount(parseInt(e.target.value) || 0)}
            max={payment.amount_due} min={0} step={10000}
            className="flex-1 border border-gray-200 rounded px-2 py-1 text-sm"
          />
          <button type="submit" className="text-xs bg-orange-600 text-white px-3 py-1.5 rounded-md hover:bg-orange-700">저장</button>
          <button type="button" onClick={() => setShowPartialForm(false)} className="text-xs text-gray-400">취소</button>
        </form>
      )}
    </div>
  )
}

function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    paid:    'bg-teal-50 text-teal-700 border border-teal-200',
    pending: 'bg-gray-100 text-gray-600',
    overdue: 'bg-red-50 text-red-700 border border-red-200',
    partial: 'bg-orange-50 text-orange-700 border border-orange-200',
  }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? map.pending}`}>
      {PAYMENT_STATUS_LABELS[status as PaymentStatus] ?? status}
    </span>
  )
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
      <div className={`text-lg font-bold ${color}`}>{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  )
}
