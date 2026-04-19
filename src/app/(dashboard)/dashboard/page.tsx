'use client'

import {
  getAllUnitsWithBuilding, getPayments, getActiveContracts, getMockProfile,
} from '@/lib/mock-data'
import { formatCurrency, formatDate, calcDaysUntilExpiry } from '@/lib/utils'
import Link from 'next/link'
import { AlertTriangle, Clock, Home, TrendingUp, ArrowRight } from 'lucide-react'

export default function DashboardPage() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  const units = getAllUnitsWithBuilding()
  const payments = getPayments(year, month)
  const contracts = getActiveContracts()

  const totalUnits    = units.length
  const occupiedUnits = units.filter(u => u.status === 'occupied').length
  const vacantUnits   = units.filter(u => u.status === 'vacant').length
  const overduePayments = payments.filter(p => p.status === 'overdue' || (p.status === 'pending' && new Date(p.due_date) < now))
  const totalMonthly  = payments.reduce((s, p) => s + p.amount_due, 0)
  const collectedThis = payments.reduce((s, p) => s + p.amount_paid, 0)
  const expiringContracts = contracts.filter(c => {
    const d = calcDaysUntilExpiry(c.end_date)
    return d >= 0 && d <= 90
  })

  const stats = [
    {
      label: '전체 호실',
      value: totalUnits,
      sub: `입주 ${occupiedUnits} · 공실 ${vacantUnits}`,
      icon: <Home className="w-5 h-5" />,
      color: 'text-[#1A365D]', bg: 'bg-blue-50',
    },
    {
      label: '이달 수납률',
      value: totalMonthly > 0 ? `${Math.round((collectedThis / totalMonthly) * 100)}%` : '—',
      sub: `${formatCurrency(collectedThis)} / ${formatCurrency(totalMonthly)}`,
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-teal-600', bg: 'bg-teal-50',
    },
    {
      label: '연체 건수',
      value: overduePayments.length,
      sub: overduePayments.length > 0
        ? `미수금 ${formatCurrency(overduePayments.reduce((s, p) => s + (p.amount_due - p.amount_paid), 0))}`
        : '이달 연체 없음',
      icon: <AlertTriangle className="w-5 h-5" />,
      color: overduePayments.length > 0 ? 'text-red-600' : 'text-gray-400',
      bg:    overduePayments.length > 0 ? 'bg-red-50'   : 'bg-gray-50',
    },
    {
      label: '만료 임박',
      value: expiringContracts.length,
      sub: expiringContracts.length > 0 ? '90일 이내 계약 만료' : '이상 없음',
      icon: <Clock className="w-5 h-5" />,
      color: expiringContracts.length > 0 ? 'text-orange-600' : 'text-gray-400',
      bg:    expiringContracts.length > 0 ? 'bg-orange-50'    : 'bg-gray-50',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A365D]">대시보드</h1>
        <p className="text-gray-500 text-sm mt-1">{year}년 {month}월 임대 현황</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className={`w-9 h-9 ${s.bg} ${s.color} rounded-lg flex items-center justify-center mb-3`}>
              {s.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-0.5">{s.value}</div>
            <div className="text-xs font-medium text-gray-500">{s.label}</div>
            <div className="text-xs text-gray-400 mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h2 className="font-semibold text-[#1A365D]">호실 현황</h2>
            <Link href="/buildings" className="text-xs text-[#0D9488] hover:underline flex items-center gap-1">
              전체 보기 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
            {units.slice(0, 10).map(unit => (
              <div key={unit.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="text-sm font-medium text-gray-800">
                    {(unit.building as { name: string } | undefined)?.name} {unit.unit_number}호
                  </div>
                </div>
                <UnitStatusBadge status={unit.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h2 className="font-semibold text-[#1A365D]">{month}월 납부 현황</h2>
            <Link href="/payments" className="text-xs text-[#0D9488] hover:underline flex items-center gap-1">
              전체 보기 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
            {payments.map(p => (
              <div key={p.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="text-sm font-medium text-gray-800">
                    {(p.unit as { unit_number: string; building: { name: string } } | undefined)?.building?.name}{' '}
                    {(p.unit as { unit_number: string } | undefined)?.unit_number}호
                  </div>
                  <div className="text-xs text-gray-400">
                    {(p.tenant as { name: string } | undefined)?.name} · {formatCurrency(p.amount_due)}
                  </div>
                </div>
                <PaymentStatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {overduePayments.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-red-800">연체 발생 ({overduePayments.length}건)</h3>
          </div>
          <div className="space-y-2">
            {overduePayments.map(p => (
              <div key={p.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-red-100">
                <div>
                  <span className="text-sm font-medium text-gray-800">
                    {(p.unit as { unit_number: string; building: { name: string } } | undefined)?.building?.name}{' '}
                    {(p.unit as { unit_number: string } | undefined)?.unit_number}호
                  </span>
                  <span className="text-sm text-gray-500 ml-2">
                    {(p.tenant as { name: string } | undefined)?.name}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-red-700">{formatCurrency(p.amount_due - p.amount_paid)}</div>
                  <div className="text-xs text-red-500">납부일 {formatDate(p.due_date)}</div>
                </div>
              </div>
            ))}
          </div>
          <Link href="/payments" className="mt-3 inline-flex items-center gap-1 text-sm text-red-700 hover:underline font-medium">
            연체 관리하기 <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {expiringContracts.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-5 h-5 text-orange-600" />
            <h3 className="font-semibold text-orange-800">계약 만료 임박 ({expiringContracts.length}건)</h3>
          </div>
          <div className="space-y-2">
            {expiringContracts.map(c => {
              const days = calcDaysUntilExpiry(c.end_date)
              return (
                <div key={c.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-orange-100">
                  <div>
                    <span className="text-sm font-medium text-gray-800">
                      {(c.unit as { unit_number: string; building: { name: string } } | undefined)?.building?.name}{' '}
                      {(c.unit as { unit_number: string } | undefined)?.unit_number}호
                    </span>
                    <span className="text-sm text-gray-500 ml-2">
                      {(c.tenant as { name: string } | undefined)?.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${days <= 30 ? 'text-red-600' : 'text-orange-600'}`}>D-{days}</div>
                    <div className="text-xs text-gray-400">{formatDate(c.end_date)} 만료</div>
                  </div>
                </div>
              )
            })}
          </div>
          <Link href="/contracts" className="mt-3 inline-flex items-center gap-1 text-sm text-orange-700 hover:underline font-medium">
            계약 갱신 관리 <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}
    </div>
  )
}

function UnitStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    occupied: { label: '입주중',   className: 'bg-teal-50 text-teal-700 border border-teal-200' },
    vacant:   { label: '공실',     className: 'bg-gray-100 text-gray-600 border border-gray-200' },
    pending:  { label: '계약대기', className: 'bg-yellow-50 text-yellow-700 border border-yellow-200' },
  }
  const s = map[status] ?? map.vacant
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.className}`}>{s.label}</span>
}

function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    paid:    { label: '납부완료', className: 'bg-teal-50 text-teal-700 border border-teal-200' },
    pending: { label: '납부대기', className: 'bg-gray-100 text-gray-600 border border-gray-200' },
    overdue: { label: '연체중',   className: 'bg-red-50 text-red-700 border border-red-200' },
    partial: { label: '부분납부', className: 'bg-orange-50 text-orange-700 border border-orange-200' },
  }
  const s = map[status] ?? map.pending
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.className}`}>{s.label}</span>
}
