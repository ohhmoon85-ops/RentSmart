'use client'

import { useState, useCallback } from 'react'
import { Payment, PaymentStatus } from '@/types'
import { getPayments, markPaymentPaid, markPaymentPartial, generatePayments, getMockProfile, updatePaymentAmounts } from '@/lib/mock-data'
import { formatCurrency, formatDate, calcOverdueDays } from '@/lib/utils'
import { PaymentStatusBadge } from '@/components/ui/StatusBadge'
import { ModalOverlay } from '@/components/ui/ModalOverlay'
import {
  CreditCard, CheckCircle2, AlertTriangle, Clock,
  Loader2, ChevronLeft, ChevronRight, Send, Printer, FileText, Receipt, Pencil,
} from 'lucide-react'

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
  const unit    = payment.unit    as { unit_number: string; building: { name: string } } | undefined
  const tenant  = payment.tenant  as { name: string; phone: string } | undefined
  const overdueDays = payment.status === 'overdue' || (payment.status === 'pending' && new Date(payment.due_date) < new Date())
    ? calcOverdueDays(payment.due_date, payment.paid_date)
    : 0

  const [showPartialForm, setShowPartialForm] = useState(false)
  const [partialAmount, setPartialAmount]     = useState(payment.amount_due)
  const [showReceipt, setShowReceipt]         = useState(false)
  const [showInvoice, setShowInvoice]         = useState(false)
  const [showEdit, setShowEdit]               = useState(false)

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
    <>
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
            <div className="text-right flex items-start gap-2">
              <div>
                <div className="font-semibold text-gray-900 text-sm">{formatCurrency(payment.amount_due)}</div>
                {payment.rent_amount > 0 && (
                  <div className="text-xs text-gray-400">
                    월세 {formatCurrency(payment.rent_amount)}
                    {payment.maintenance_amount > 0 && ` + 관리비 ${formatCurrency(payment.maintenance_amount)}`}
                  </div>
                )}
                {payment.amount_paid > 0 && payment.amount_paid < payment.amount_due && (
                  <div className="text-xs text-orange-600">납부 {formatCurrency(payment.amount_paid)}</div>
                )}
              </div>
              {payment.status !== 'paid' && (
                <button
                  onClick={() => setShowEdit(true)}
                  className="p-1 text-gray-300 hover:text-[#1A365D] hover:bg-gray-100 rounded transition-colors"
                  title="청구금액 수정"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <PaymentStatusBadge status={payment.status} />
            <div className="flex items-center gap-1.5">
              {payment.status === 'paid' ? (
                <button
                  onClick={() => setShowReceipt(true)}
                  className="text-xs border border-teal-200 text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md hover:bg-teal-100 flex items-center gap-1"
                >
                  <FileText className="w-3 h-3" /> 영수증
                </button>
              ) : (
                <>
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
                    onClick={() => setShowInvoice(true)}
                    className="text-xs border border-[#1A365D]/30 text-[#1A365D] bg-blue-50 px-2.5 py-1 rounded-md hover:bg-blue-100 flex items-center gap-1"
                    title="임대료 청구서"
                  >
                    <Receipt className="w-3 h-3" /> 청구서
                  </button>
                  <button
                    onClick={sendKakaoAlert}
                    className="text-xs border border-gray-200 text-gray-600 px-2.5 py-1 rounded-md hover:bg-gray-50 flex items-center gap-1"
                    title="카톡 알림 발송"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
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

      {showReceipt && (
        <ReceiptModal payment={payment} onClose={() => setShowReceipt(false)} />
      )}
      {showInvoice && (
        <InvoiceModal payment={payment} onClose={() => setShowInvoice(false)} />
      )}
      {showEdit && (
        <PaymentEditModal payment={payment} onClose={() => setShowEdit(false)} onSave={() => { setShowEdit(false); onRefresh() }} />
      )}
    </>
  )
}

function PaymentEditModal({ payment, onClose, onSave }: {
  payment: Payment; onClose: () => void; onSave: () => void
}) {
  const unit   = payment.unit   as { unit_number: string; building: { name: string } } | undefined
  const tenant = payment.tenant as { name: string } | undefined

  const [rentAmount,   setRentAmount]   = useState(payment.rent_amount)
  const [maintAmount,  setMaintAmount]  = useState(payment.maintenance_amount)
  const [dueDate,      setDueDate]      = useState(payment.due_date)
  const [memo,         setMemo]         = useState(payment.memo ?? '')

  const total = rentAmount + maintAmount

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    updatePaymentAmounts(payment.id, rentAmount, maintAmount, dueDate, memo)
    onSave()
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm mx-4 overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-[#1A365D]">청구금액 수정</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {unit?.building?.name} {unit?.unit_number}호 · {tenant?.name} · {payment.payment_year}년 {payment.payment_month}월
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">월세 (원)</label>
            <input
              type="number" value={rentAmount}
              onChange={e => setRentAmount(parseInt(e.target.value) || 0)}
              min={0} step={10000} className="input-field"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">관리비 (원)</label>
            <input
              type="number" value={maintAmount}
              onChange={e => setMaintAmount(parseInt(e.target.value) || 0)}
              min={0} step={10000} className="input-field"
            />
          </div>
          <div className="bg-blue-50 rounded-lg px-4 py-2.5 flex justify-between items-center">
            <span className="text-sm font-semibold text-gray-700">청구 합계</span>
            <span className="font-bold text-[#1A365D]">{formatCurrency(total)}</span>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">납부 기한</label>
            <input
              type="date" value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              required className="input-field"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">메모</label>
            <input
              type="text" value={memo}
              onChange={e => setMemo(e.target.value)}
              className="input-field" placeholder="특이사항 입력 (선택)"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium text-gray-600">취소</button>
            <button type="submit" className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium">저장</button>
          </div>
        </form>
      </div>
    </ModalOverlay>
  )
}

function ReceiptModal({ payment, onClose }: { payment: Payment; onClose: () => void }) {
  const unit     = payment.unit     as { unit_number: string; building: { name: string; address?: string } } | undefined
  const tenant   = payment.tenant   as { name: string; phone: string } | undefined
  const contract = payment.contract as { monthly_rent: number; maintenance_fee: number } | undefined

  const monthlyRent    = contract?.monthly_rent    ?? 0
  const maintenanceFee = contract?.maintenance_fee ?? 0

  function handlePrint() {
    const el = document.getElementById('receipt-print-area')
    if (!el) return
    const win = window.open('', '_blank', 'width=400,height=600')
    if (!win) return
    win.document.write(`
      <html><head><title>납부 영수증</title>
      <style>
        body { font-family: -apple-system, 'Noto Sans KR', sans-serif; margin: 0; padding: 24px; }
        .header { background: #1A365D; color: white; text-align: center; padding: 20px; border-radius: 8px 8px 0 0; }
        .body { padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
        .row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
        .total { background: #f0fdfa; border-radius: 8px; padding: 12px 16px; display: flex; justify-content: space-between; font-weight: bold; margin-top: 12px; }
        .footer { text-align: center; font-size: 11px; color: #9ca3af; margin-top: 16px; }
      </style></head><body>${el.innerHTML}</body></html>
    `)
    win.document.close()
    win.focus()
    win.print()
    win.close()
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm mx-4 overflow-hidden shadow-2xl">
        <div id="receipt-print-area">
          {/* 헤더 */}
          <div className="bg-[#1A365D] px-6 py-5 text-center text-white">
            <div className="text-xs text-blue-300 tracking-widest mb-1">납 부 영 수 증</div>
            <div className="font-bold text-xl">집주인노트</div>
            <div className="text-blue-200 text-sm mt-1">{payment.payment_year}년 {payment.payment_month}월 임대료</div>
          </div>

          {/* 내용 */}
          <div className="px-6 py-5 space-y-3">
            <ReceiptRow label="임차인" value={tenant?.name ?? '-'} />
            <ReceiptRow label="연락처" value={tenant?.phone ?? '-'} />
            <ReceiptRow label="건물·호실" value={`${unit?.building?.name ?? ''} ${unit?.unit_number ?? ''}호`} />
            <ReceiptRow label="납부 예정일" value={formatDate(payment.due_date)} />
            <ReceiptRow label="납부 확인일" value={payment.paid_date ? formatDate(payment.paid_date) : '-'} />

            <div className="border-t border-gray-100 pt-3 space-y-2">
              {monthlyRent > 0 && <ReceiptRow label="월세" value={formatCurrency(monthlyRent)} />}
              {maintenanceFee > 0 && <ReceiptRow label="관리비" value={formatCurrency(maintenanceFee)} />}
            </div>

            <div className="bg-teal-50 border border-teal-100 rounded-xl px-4 py-3 flex justify-between items-center">
              <span className="font-semibold text-gray-700">합 계</span>
              <span className="font-bold text-[#1A365D] text-lg">{formatCurrency(payment.amount_paid || payment.amount_due)}</span>
            </div>

            <div className="text-center text-xs text-gray-400 pt-1">
              발급일: {formatDate(new Date().toISOString().slice(0, 10))}
            </div>
          </div>
        </div>

        {/* 버튼 */}
        <div className="px-6 pb-5 flex gap-2 border-t border-gray-50 pt-4">
          <button
            onClick={handlePrint}
            className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-navy-800"
          >
            <Printer className="w-4 h-4" /> 인쇄
          </button>
          <button
            onClick={() => alert(`[데모 모드] ${tenant?.name ?? ''}님께 납부 영수증을 카톡으로 발송했습니다.`)}
            className="flex-1 bg-[#FEE500] text-[#191919] py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-yellow-300"
          >
            카톡 발송
          </button>
          <button onClick={onClose} className="px-3 border border-gray-200 rounded-lg text-gray-400 hover:text-gray-600 text-sm">
            닫기
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

function InvoiceModal({ payment, onClose }: { payment: Payment; onClose: () => void }) {
  const unit    = payment.unit   as { unit_number: string; building: { name: string; address?: string } } | undefined
  const tenant  = payment.tenant as { name: string; phone: string } | undefined
  const profile = getMockProfile()

  const monthlyRent    = payment.rent_amount
  const maintenanceFee = payment.maintenance_amount
  const total          = payment.amount_due

  function handlePrint() {
    const el = document.getElementById('invoice-print-area')
    if (!el) return
    const win = window.open('', '_blank', 'width=480,height=680')
    if (!win) return
    win.document.write(`
      <html><head><title>임대료 청구서</title>
      <style>
        body { font-family: -apple-system, 'Noto Sans KR', sans-serif; margin: 0; padding: 24px; }
        .header { background: #1A365D; color: white; text-align: center; padding: 20px; border-radius: 8px 8px 0 0; }
        .body { padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
        .row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        th { background: #f3f4f6; padding: 8px 10px; text-align: left; font-size: 12px; }
        th:last-child, td:last-child { text-align: right; }
        td { padding: 8px 10px; border-bottom: 1px solid #f3f4f6; }
        tr:last-child td { background: #eff6ff; font-weight: bold; color: #1A365D; }
        .account { background: #f8fafc; border-radius: 8px; padding: 12px 16px; margin-top: 12px; font-size: 13px; }
        .footer { text-align: center; font-size: 11px; color: #9ca3af; margin-top: 16px; }
      </style></head><body>${el.innerHTML}</body></html>
    `)
    win.document.close()
    win.focus()
    win.print()
    win.close()
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm mx-4 overflow-hidden shadow-2xl">
        <div id="invoice-print-area">
          {/* 헤더 */}
          <div className="bg-[#1A365D] px-6 py-5 text-center text-white">
            <div className="text-xs text-blue-300 tracking-widest mb-1">임 대 료 청 구 서</div>
            <div className="font-bold text-xl">집주인노트</div>
            <div className="text-blue-200 text-sm mt-1">{payment.payment_year}년 {payment.payment_month}월분</div>
          </div>

          {/* 수신 / 건물 */}
          <div className="px-6 py-5 space-y-3">
            <ReceiptRow label="수신" value={`${tenant?.name ?? '-'} 님`} />
            <ReceiptRow label="연락처" value={tenant?.phone ?? '-'} />
            <ReceiptRow label="건물·호실" value={`${unit?.building?.name ?? ''} ${unit?.unit_number ?? ''}호`} />
            <ReceiptRow label="납부 기한" value={formatDate(payment.due_date)} />

            {/* 청구 내역 표 */}
            <div className="border-t border-gray-100 pt-3">
              <div className="text-xs font-semibold text-gray-500 mb-2">청구 내역</div>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-600 rounded-tl-lg">항목</th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-600">단가</th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-600 rounded-tr-lg">청구금액</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="px-3 py-2.5 text-gray-700">월세</td>
                    <td className="px-3 py-2.5 text-right text-gray-500">{formatCurrency(monthlyRent)}</td>
                    <td className="px-3 py-2.5 text-right font-medium text-gray-900">{formatCurrency(monthlyRent)}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="px-3 py-2.5 text-gray-700">관리비</td>
                    <td className="px-3 py-2.5 text-right text-gray-500">{formatCurrency(maintenanceFee)}</td>
                    <td className="px-3 py-2.5 text-right font-medium text-gray-900">{formatCurrency(maintenanceFee)}</td>
                  </tr>
                  <tr className="bg-blue-50">
                    <td className="px-3 py-3 font-bold text-[#1A365D] rounded-bl-lg">청구 합계</td>
                    <td className="px-3 py-3"></td>
                    <td className="px-3 py-3 text-right font-bold text-[#1A365D] text-base rounded-br-lg">{formatCurrency(total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 납부 계좌 */}
            <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 space-y-1">
              <div className="text-xs font-semibold text-gray-500 mb-1">납부 계좌</div>
              <div className="text-sm text-gray-700">임대인: {profile.full_name ?? '집주인'}</div>
              <div className="text-sm font-medium text-gray-900">국민은행 123-456-789012 (예금주: {profile.full_name ?? '집주인'})</div>
            </div>

            <div className="text-center text-xs text-gray-400 pt-1">
              발급일: {formatDate(new Date().toISOString().slice(0, 10))}
            </div>
          </div>
        </div>

        {/* 버튼 */}
        <div className="px-6 pb-5 flex gap-2 border-t border-gray-50 pt-4">
          <button
            onClick={handlePrint}
            className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-navy-800"
          >
            <Printer className="w-4 h-4" /> 인쇄
          </button>
          <button
            onClick={() => alert(`[데모 모드] ${tenant?.name ?? ''}님께 ${payment.payment_year}년 ${payment.payment_month}월 청구서를 카톡으로 발송했습니다.`)}
            className="flex-1 bg-[#FEE500] text-[#191919] py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-yellow-300"
          >
            카톡 발송
          </button>
          <button onClick={onClose} className="px-3 border border-gray-200 rounded-lg text-gray-400 hover:text-gray-600 text-sm">
            닫기
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-0.5">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-800">{value}</span>
    </div>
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
