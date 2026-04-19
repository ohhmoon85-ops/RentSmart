'use client'

import { useState, useCallback } from 'react'
import { Contract, ContractFormData, CONTRACT_TYPE_LABELS } from '@/types'
import {
  getContracts, getBuildingsForForm, getTenantsForForm,
  addContract, terminateContract,
} from '@/lib/mock-data'
import { formatCurrency, formatDate, calcDaysUntilExpiry, getExpiryUrgency } from '@/lib/utils'
import { Plus, FileText, Calendar, Loader2, AlertTriangle, Clock } from 'lucide-react'
import { format } from 'date-fns'

export default function ContractsPage() {
  const [contracts, setContracts]   = useState<Contract[]>(() => getContracts())
  const [buildings]                  = useState(() => getBuildingsForForm())
  const [tenants]                    = useState(() => getTenantsForForm())
  const [showForm, setShowForm]      = useState(false)
  const [filter, setFilter]          = useState<'all' | 'active' | 'expiring' | 'expired'>('all')

  const refresh = useCallback(() => setContracts(getContracts()), [])

  const filtered = contracts.filter(c => {
    if (filter === 'active')   return c.status === 'active'
    if (filter === 'expiring') { const d = calcDaysUntilExpiry(c.end_date); return c.status === 'active' && d >= 0 && d <= 90 }
    if (filter === 'expired')  return c.status === 'expired' || c.status === 'terminated'
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A365D]">계약 관리</h1>
          <p className="text-gray-500 text-sm mt-1">활성 계약 {contracts.filter(c => c.status === 'active').length}건</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-[#1A365D] text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus className="w-4 h-4" /> 계약 등록
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[
          { value: 'all',      label: '전체' },
          { value: 'active',   label: '활성' },
          { value: 'expiring', label: '만료임박 (90일)' },
          { value: 'expired',  label: '만료/해지' },
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.value ? 'bg-[#1A365D] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500">등록된 계약이 없습니다</p>
          <button onClick={() => setShowForm(true)} className="mt-4 bg-[#1A365D] text-white px-5 py-2 rounded-lg text-sm font-medium">계약 등록하기</button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => <ContractCard key={c.id} contract={c} onRefresh={refresh} />)}
        </div>
      )}

      {showForm && (
        <ContractFormModal
          buildings={buildings}
          tenants={tenants}
          onClose={() => setShowForm(false)}
          onSave={() => { setShowForm(false); refresh() }}
        />
      )}
    </div>
  )
}

function ContractCard({ contract, onRefresh }: { contract: Contract; onRefresh: () => void }) {
  const unit   = contract.unit   as { unit_number: string; building: { name: string } } | undefined
  const tenant = contract.tenant as { name: string; phone: string } | undefined

  const daysLeft = contract.status === 'active' ? calcDaysUntilExpiry(contract.end_date) : null
  const urgency  = daysLeft !== null ? getExpiryUrgency(contract.end_date) : null

  const urgencyStyles = {
    critical: 'border-red-200 bg-red-50',
    warning:  'border-orange-200 bg-orange-50/30',
    notice:   'border-yellow-200 bg-yellow-50/20',
    normal:   'border-gray-100 bg-white',
  }

  function handleTerminate() {
    if (!confirm('계약을 해지 처리하시겠습니까?')) return
    terminateContract(contract.id)
    onRefresh()
  }

  return (
    <div className={`rounded-xl border shadow-sm p-5 ${urgency ? urgencyStyles[urgency] : 'border-gray-100 bg-white'}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-[#1A365D]/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5 text-[#1A365D]" />
          </div>
          <div>
            <div className="font-semibold text-gray-900">{unit?.building?.name} {unit?.unit_number}호</div>
            <div className="text-sm text-gray-600 mt-0.5">{tenant?.name} · {tenant?.phone}</div>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className="text-xs bg-[#1A365D]/10 text-[#1A365D] px-2 py-0.5 rounded">{CONTRACT_TYPE_LABELS[contract.contract_type]}</span>
              {contract.deposit > 0 && <span className="text-xs text-gray-500">보증금 {formatCurrency(contract.deposit)}</span>}
              {contract.monthly_rent > 0 && <span className="text-xs text-gray-500">월세 {formatCurrency(contract.monthly_rent)}</span>}
              {contract.maintenance_fee > 0 && <span className="text-xs text-gray-500">관리비 {formatCurrency(contract.maintenance_fee)}</span>}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400 mt-1.5">
              <Calendar className="w-3 h-3" />
              {formatDate(contract.start_date)} ~ {formatDate(contract.end_date)}
              {contract.payment_day && <span className="ml-1">· 매월 {contract.payment_day}일 납부</span>}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <ContractStatusBadge status={contract.status} />
          {daysLeft !== null && daysLeft <= 90 && (
            <div className={`flex items-center gap-1 text-xs font-medium ${daysLeft <= 30 ? 'text-red-600' : 'text-orange-600'}`}>
              {daysLeft <= 30 ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              D-{daysLeft}
            </div>
          )}
          {contract.status === 'active' && (
            <button onClick={handleTerminate} className="text-xs text-gray-400 hover:text-red-600 hover:underline">해지 처리</button>
          )}
        </div>
      </div>
    </div>
  )
}

function ContractStatusBadge({ status }: { status: string }) {
  const map: Record<string, string>    = { active: 'bg-teal-50 text-teal-700 border border-teal-200', expired: 'bg-gray-100 text-gray-600', terminated: 'bg-red-50 text-red-700 border border-red-200' }
  const labels: Record<string, string> = { active: '활성', expired: '만료', terminated: '해지' }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? map.expired}`}>{labels[status] ?? status}</span>
}

function ContractFormModal({ buildings, tenants, onClose, onSave }: {
  buildings: { id: string; name: string; units: { id: string; unit_number: string }[] }[]
  tenants: { id: string; name: string; phone: string }[]
  onClose: () => void; onSave: () => void
}) {
  const today        = format(new Date(), 'yyyy-MM-dd')
  const twoYearsLater = format(new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')

  const [form, setForm]                   = useState<ContractFormData>({
    unit_id: '', tenant_id: '', contract_type: 'monthly',
    deposit: 0, monthly_rent: 0, maintenance_fee: 0,
    payment_day: 1, start_date: today, end_date: twoYearsLater,
  })
  const [selectedBuilding, setSelectedBuilding] = useState('')
  const [saving, setSaving]               = useState(false)
  const [error, setError]                 = useState('')

  const units = buildings.find(b => b.id === selectedBuilding)?.units ?? []

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.unit_id || !form.tenant_id) { setError('호실과 임차인을 선택하세요'); return }
    setSaving(true)
    setTimeout(() => {
      addContract(form)
      setSaving(false)
      onSave()
    }, 300)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="font-semibold text-[#1A365D]">계약 등록</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">건물 <span className="text-red-500">*</span></label>
            <select value={selectedBuilding} onChange={e => { setSelectedBuilding(e.target.value); setForm({ ...form, unit_id: '' }) }} className="input-field">
              <option value="">건물 선택</option>
              {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">호실 <span className="text-red-500">*</span></label>
            <select value={form.unit_id} onChange={e => setForm({ ...form, unit_id: e.target.value })} className="input-field" disabled={!selectedBuilding}>
              <option value="">호실 선택</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.unit_number}호</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">임차인 <span className="text-red-500">*</span></label>
            <select value={form.tenant_id} onChange={e => setForm({ ...form, tenant_id: e.target.value })} className="input-field">
              <option value="">임차인 선택</option>
              {tenants.map(t => <option key={t.id} value={t.id}>{t.name} ({t.phone})</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">계약 유형</label>
            <select value={form.contract_type} onChange={e => setForm({ ...form, contract_type: e.target.value as ContractFormData['contract_type'] })} className="input-field">
              <option value="monthly">월세</option>
              <option value="jeonse">전세</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium text-gray-700 block mb-1.5">보증금 (원)</label>
              <input type="number" value={form.deposit} onChange={e => setForm({ ...form, deposit: parseInt(e.target.value) || 0 })} className="input-field" min={0} step={10000} /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1.5">월세 (원)</label>
              <input type="number" value={form.monthly_rent} onChange={e => setForm({ ...form, monthly_rent: parseInt(e.target.value) || 0 })} className="input-field" min={0} step={10000} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium text-gray-700 block mb-1.5">관리비 (원)</label>
              <input type="number" value={form.maintenance_fee} onChange={e => setForm({ ...form, maintenance_fee: parseInt(e.target.value) || 0 })} className="input-field" min={0} step={10000} /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1.5">납부일 (매월 N일)</label>
              <input type="number" value={form.payment_day} onChange={e => setForm({ ...form, payment_day: parseInt(e.target.value) || 1 })} className="input-field" min={1} max={31} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium text-gray-700 block mb-1.5">계약 시작일 <span className="text-red-500">*</span></label>
              <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} required className="input-field" /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1.5">계약 만료일 <span className="text-red-500">*</span></label>
              <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} required className="input-field" /></div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">특약 사항</label>
            <textarea value={form.special_terms ?? ''} onChange={e => setForm({ ...form, special_terms: e.target.value })} rows={2} className="input-field resize-none" />
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium text-gray-600">취소</button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}등록
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
