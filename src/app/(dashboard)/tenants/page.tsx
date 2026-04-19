'use client'

import { useState, useCallback } from 'react'
import { Tenant, TenantFormData } from '@/types'
import { getTenants, addTenant, updateTenant, deleteTenant } from '@/lib/mock-data'
import { formatPhone } from '@/lib/utils'
import { Plus, Users, Phone, Mail, Edit2, Trash2, Loader2, Search } from 'lucide-react'

type TenantRow = Tenant & {
  contracts: { status: string; unit: { unit_number: string; building: { name: string } } }[]
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<TenantRow[]>(() => getTenants())
  const [showForm, setShowForm] = useState(false)
  const [editTenant, setEditTenant] = useState<Tenant | null>(null)
  const [search, setSearch] = useState('')

  const refresh = useCallback(() => setTenants(getTenants()), [])

  const filtered = tenants.filter(t => t.name.includes(search) || t.phone.includes(search))

  function handleDelete(id: string) {
    if (!confirm('임차인 정보를 삭제하시겠습니까? 관련 계약 데이터도 함께 삭제됩니다.')) return
    deleteTenant(id)
    refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A365D]">임차인 관리</h1>
          <p className="text-gray-500 text-sm mt-1">총 {tenants.length}명</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditTenant(null) }}
          className="flex items-center gap-2 bg-[#1A365D] text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> 임차인 추가
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="이름 또는 전화번호 검색"
          className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Users className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500">등록된 임차인이 없습니다</p>
          <button onClick={() => setShowForm(true)} className="mt-4 bg-[#1A365D] text-white px-5 py-2 rounded-lg text-sm font-medium">임차인 추가하기</button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
          {filtered.map(tenant => {
            const activeContract = tenant.contracts?.find(c => c.status === 'active')
            return (
              <div key={tenant.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#1A365D]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-semibold text-[#1A365D]">{tenant.name.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{tenant.name}</div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Phone className="w-3 h-3" />{formatPhone(tenant.phone)}
                      </span>
                      {tenant.email && (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Mail className="w-3 h-3" />{tenant.email}
                        </span>
                      )}
                    </div>
                    {activeContract && (
                      <div className="text-xs text-teal-600 mt-0.5">
                        {activeContract.unit?.building?.name} {activeContract.unit?.unit_number}호 입주중
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {activeContract
                    ? <span className="text-xs bg-teal-50 text-teal-700 border border-teal-200 px-2 py-0.5 rounded-full">입주중</span>
                    : <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">퇴거</span>
                  }
                  <button onClick={() => { setEditTenant(tenant); setShowForm(true) }} className="p-1.5 text-gray-400 hover:text-[#1A365D] hover:bg-gray-100 rounded">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(tenant.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showForm && (
        <TenantFormModal
          tenant={editTenant}
          onClose={() => { setShowForm(false); setEditTenant(null) }}
          onSave={() => { setShowForm(false); setEditTenant(null); refresh() }}
        />
      )}
    </div>
  )
}

function TenantFormModal({ tenant, onClose, onSave }: {
  tenant: Tenant | null; onClose: () => void; onSave: () => void
}) {
  const [form, setForm] = useState<TenantFormData>({
    name: tenant?.name ?? '', phone: tenant?.phone ?? '',
    email: tenant?.email ?? '', memo: tenant?.memo ?? '',
  })
  const [saving, setSaving] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      if (tenant) updateTenant(tenant.id, form)
      else addTenant(form)
      setSaving(false)
      onSave()
    }, 300)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-[#1A365D]">{tenant ? '임차인 수정' : '임차인 등록'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">이름 <span className="text-red-500">*</span></label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="홍길동" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">전화번호 <span className="text-red-500">*</span></label>
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required placeholder="010-0000-0000" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">이메일</label>
            <input type="email" value={form.email ?? ''} onChange={e => setForm({ ...form, email: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">메모</label>
            <textarea value={form.memo ?? ''} onChange={e => setForm({ ...form, memo: e.target.value })} rows={2} className="input-field resize-none" />
          </div>
          <p className="text-xs text-gray-400">개인정보는 3년 후 자동 파기됩니다 (개인정보보호법)</p>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium text-gray-600">취소</button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}{tenant ? '수정' : '등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
