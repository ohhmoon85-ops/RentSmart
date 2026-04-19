'use client'

import { useState, useCallback } from 'react'
import { Expense, ExpenseFormData, EXPENSE_CATEGORY_LABELS } from '@/types'
import { getExpenses, getBuildings, addExpense, deleteExpense } from '@/lib/mock-data'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Plus, Receipt, Trash2, Upload } from 'lucide-react'
import { format } from 'date-fns'

const CATEGORY_COLORS: Record<string, string> = {
  repair:      'bg-orange-50 text-orange-700',
  maintenance: 'bg-blue-50 text-blue-700',
  insurance:   'bg-purple-50 text-purple-700',
  interest:    'bg-red-50 text-red-700',
  tax:         'bg-gray-100 text-gray-700',
  other:       'bg-gray-50 text-gray-500',
}

export default function ExpensesPage() {
  const [year, setYear]           = useState(new Date().getFullYear() - 1) // 전년도 기본
  const [expenses, setExpenses]   = useState<Expense[]>(() => getExpenses(new Date().getFullYear() - 1))
  const [buildings]               = useState(() => getBuildings().map(b => ({ id: b.id, name: b.name })))
  const [showForm, setShowForm]   = useState(false)

  const refresh = useCallback(() => setExpenses(getExpenses(year)), [year])

  function changeYear(y: number) {
    setYear(y)
    setExpenses(getExpenses(y))
  }

  const totalDeductible = expenses.filter(e => e.is_deductible).reduce((s, e) => s + e.amount, 0)
  const byCategory = Object.entries(EXPENSE_CATEGORY_LABELS).map(([cat, label]) => ({
    cat, label, amount: expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0),
  })).filter(c => c.amount > 0)

  function handleDelete(id: string) {
    if (!confirm('경비를 삭제하시겠습니까?')) return
    deleteExpense(id)
    refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1A365D]">경비·영수증 관리</h1>
          <p className="text-gray-500 text-sm mt-1">세무신고 필요경비 기록</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={year} onChange={e => changeYear(parseInt(e.target.value))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}년</option>)}
          </select>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-[#1A365D] text-white px-4 py-2 rounded-lg text-sm font-medium">
            <Plus className="w-4 h-4" /> 경비 추가
          </button>
        </div>
      </div>

      <div className="bg-[#1A365D] rounded-xl p-5 text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">{year}년 경비 집계</h2>
          <span className="text-blue-200 text-sm">총 {expenses.length}건</span>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <div className="text-2xl font-bold text-[#0D9488]">{formatCurrency(totalDeductible)}</div>
            <div className="text-blue-200 text-xs mt-0.5">필요경비 인정액</div>
          </div>
          <div>
            <div className="text-2xl font-bold">{formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))}</div>
            <div className="text-blue-200 text-xs mt-0.5">총 지출액</div>
          </div>
        </div>
        {byCategory.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {byCategory.map(c => (
              <div key={c.cat} className="bg-white/10 rounded-lg px-3 py-1.5 text-xs">
                <span className="text-blue-200">{c.label}</span>
                <span className="text-white font-medium ml-1">{formatCurrency(c.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Receipt className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500">등록된 경비가 없습니다</p>
          <p className="text-sm text-gray-400 mt-1">수리비, 관리비 등 필요경비를 기록해 세금을 절약하세요</p>
          <button onClick={() => setShowForm(true)} className="mt-4 bg-[#1A365D] text-white px-5 py-2 rounded-lg text-sm font-medium">경비 등록하기</button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
          {expenses.map(expense => (
            <div key={expense.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/50">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Receipt className="w-4 h-4 text-gray-500" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{expense.description}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${CATEGORY_COLORS[expense.category]}`}>
                      {EXPENSE_CATEGORY_LABELS[expense.category]}
                    </span>
                    {(expense.building as { name: string } | undefined)?.name && (
                      <span className="text-xs text-gray-400">{(expense.building as { name: string }).name}</span>
                    )}
                    <span className="text-xs text-gray-400">{formatDate(expense.expense_date)}</span>
                  </div>
                  {!expense.is_deductible && <span className="text-xs text-gray-400">필요경비 미인정</span>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className={`font-semibold text-sm ${expense.is_deductible ? 'text-gray-900' : 'text-gray-400'}`}>
                    {formatCurrency(expense.amount)}
                  </div>
                </div>
                <button onClick={() => handleDelete(expense.id)} className="p-1.5 text-gray-300 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <ExpenseFormModal
          buildings={buildings}
          onClose={() => setShowForm(false)}
          onSave={() => { setShowForm(false); refresh() }}
        />
      )}
    </div>
  )
}

function ExpenseFormModal({ buildings, onClose, onSave }: {
  buildings: { id: string; name: string }[]
  onClose: () => void; onSave: () => void
}) {
  const [form, setForm] = useState<ExpenseFormData>({
    category: 'repair', description: '', amount: 0,
    expense_date: format(new Date(), 'yyyy-MM-dd'), is_deductible: true,
  })
  const [saving, setSaving]     = useState(false)
  const [fileName, setFileName] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      addExpense(form)
      setSaving(false)
      onSave()
    }, 300)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="font-semibold text-[#1A365D]">경비 등록</h2>
          <button onClick={onClose} className="text-gray-400">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">항목 <span className="text-red-500">*</span></label>
            <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required placeholder="예: 101호 보일러 수리" className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">분류 <span className="text-red-500">*</span></label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as ExpenseFormData['category'] })} className="input-field">
                {Object.entries(EXPENSE_CATEGORY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">금액 (원) <span className="text-red-500">*</span></label>
              <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: parseInt(e.target.value) || 0 })} required min={0} step={1000} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">지출일 <span className="text-red-500">*</span></label>
              <input type="date" value={form.expense_date} onChange={e => setForm({ ...form, expense_date: e.target.value })} required className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">건물</label>
              <select value={form.building_id ?? ''} onChange={e => setForm({ ...form, building_id: e.target.value || undefined })} className="input-field">
                <option value="">전체 공통</option>
                {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_deductible} onChange={e => setForm({ ...form, is_deductible: e.target.checked })} className="rounded" />
            <span className="text-sm text-gray-600">필요경비 인정 (세무신고 공제)</span>
          </label>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">영수증 첨부</label>
            <label className="flex items-center gap-2 border-2 border-dashed border-gray-200 rounded-lg p-4 cursor-pointer hover:border-teal-400 transition-colors">
              <Upload className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">{fileName || '파일 선택 (JPG, PNG, PDF)'}</span>
              <input type="file" accept="image/*,.pdf" onChange={e => setFileName(e.target.files?.[0]?.name ?? '')} className="hidden" />
            </label>
            <p className="text-xs text-gray-400 mt-1">데모 모드: 파일은 저장되지 않습니다</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">메모</label>
            <textarea value={form.memo ?? ''} onChange={e => setForm({ ...form, memo: e.target.value })} rows={2} className="input-field resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium text-gray-600">취소</button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              등록
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
