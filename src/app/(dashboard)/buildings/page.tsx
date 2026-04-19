'use client'

import { useState, useCallback } from 'react'
import { Building, Unit, BuildingFormData, UnitFormData, BUILDING_TYPE_LABELS } from '@/types'
import {
  getBuildings, addBuilding, updateBuilding, deleteBuilding,
  addUnit, deleteUnit,
} from '@/lib/mock-data'
import { Plus, Building2, ChevronDown, ChevronUp, Edit2, Trash2, Home, MapPin, Loader2 } from 'lucide-react'

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState(() => getBuildings())
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showBuildingForm, setShowBuildingForm] = useState(false)
  const [showUnitForm, setShowUnitForm] = useState<string | null>(null)
  const [editBuilding, setEditBuilding] = useState<Building | null>(null)

  const refresh = useCallback(() => setBuildings(getBuildings()), [])

  const totalUnits   = buildings.reduce((s, b) => s + (b.units?.length ?? 0), 0)
  const occupiedUnits = buildings.reduce((s, b) => s + (b.units?.filter(u => u.status === 'occupied').length ?? 0), 0)

  function handleDeleteBuilding(id: string) {
    if (!confirm('건물을 삭제하면 모든 호실과 계약 데이터가 함께 삭제됩니다. 계속하시겠습니까?')) return
    deleteBuilding(id)
    refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A365D]">건물·호실 관리</h1>
          <p className="text-gray-500 text-sm mt-1">
            건물 {buildings.length}동 · 호실 {totalUnits}개 · 입주 {occupiedUnits}개
          </p>
        </div>
        <button
          onClick={() => { setShowBuildingForm(true); setEditBuilding(null) }}
          className="flex items-center gap-2 bg-[#1A365D] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-navy-800 transition-colors"
        >
          <Plus className="w-4 h-4" /> 건물 추가
        </button>
      </div>

      {buildings.length === 0 ? (
        <EmptyBuildings onAdd={() => setShowBuildingForm(true)} />
      ) : (
        <div className="space-y-4">
          {buildings.map(building => (
            <BuildingCard
              key={building.id}
              building={building}
              expanded={expandedId === building.id}
              onToggle={() => setExpandedId(expandedId === building.id ? null : building.id)}
              onEdit={() => { setEditBuilding(building); setShowBuildingForm(true) }}
              onDelete={() => handleDeleteBuilding(building.id)}
              onAddUnit={() => setShowUnitForm(building.id)}
              onRefresh={refresh}
            />
          ))}
        </div>
      )}

      {showBuildingForm && (
        <BuildingFormModal
          building={editBuilding}
          onClose={() => { setShowBuildingForm(false); setEditBuilding(null) }}
          onSave={() => { setShowBuildingForm(false); setEditBuilding(null); refresh() }}
        />
      )}
      {showUnitForm && (
        <UnitFormModal
          buildingId={showUnitForm}
          buildings={buildings}
          onClose={() => setShowUnitForm(null)}
          onSave={() => { setShowUnitForm(null); refresh() }}
        />
      )}
    </div>
  )
}

function BuildingCard({ building, expanded, onToggle, onEdit, onDelete, onAddUnit, onRefresh }: {
  building: Building & { units: Unit[] }
  expanded: boolean; onToggle: () => void; onEdit: () => void
  onDelete: () => void; onAddUnit: () => void; onRefresh: () => void
}) {
  const occupied = building.units?.filter(u => u.status === 'occupied').length ?? 0
  const total    = building.units?.length ?? 0

  function handleDeleteUnit(unitId: string) {
    if (!confirm('호실을 삭제하시겠습니까?')) return
    deleteUnit(unitId)
    onRefresh()
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors" onClick={onToggle}>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-[#1A365D]/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-[#1A365D]" />
          </div>
          <div>
            <div className="font-semibold text-gray-900">{building.name}</div>
            <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
              <MapPin className="w-3 h-3" />{building.address}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs text-gray-500">{BUILDING_TYPE_LABELS[building.building_type]}</span>
              <span className="text-xs bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded">{occupied}/{total}실 입주</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={e => { e.stopPropagation(); onEdit() }} className="p-1.5 text-gray-400 hover:text-[#1A365D] hover:bg-gray-100 rounded">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={e => { e.stopPropagation(); onDelete() }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded">
            <Trash2 className="w-4 h-4" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-50">
          <div className="px-5 py-3 flex items-center justify-between bg-gray-50">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">호실 목록</span>
            <button onClick={onAddUnit} className="flex items-center gap-1 text-xs text-[#0D9488] hover:underline font-medium">
              <Plus className="w-3 h-3" /> 호실 추가
            </button>
          </div>
          {building.units && building.units.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {building.units.map(unit => (
                <div key={unit.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Home className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-800">{unit.unit_number}호</div>
                      <div className="text-xs text-gray-400">
                        {unit.floor && `${unit.floor}층`}{unit.area_sqm && ` · ${unit.area_sqm}㎡`}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <UnitStatusBadge status={unit.status} />
                    <button onClick={() => handleDeleteUnit(unit.id)} className="p-1 text-gray-300 hover:text-red-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-sm text-gray-400">
              등록된 호실이 없습니다.
              <button onClick={onAddUnit} className="ml-1 text-[#0D9488] hover:underline">호실 추가하기</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function UnitStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { occupied: 'bg-teal-50 text-teal-700 border border-teal-200', vacant: 'bg-gray-100 text-gray-600', pending: 'bg-yellow-50 text-yellow-700 border border-yellow-200' }
  const labels: Record<string, string> = { occupied: '입주중', vacant: '공실', pending: '계약대기' }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? map.vacant}`}>{labels[status] ?? '공실'}</span>
}

function EmptyBuildings({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
      <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-4" />
      <h3 className="font-semibold text-gray-700 mb-2">건물을 등록해보세요</h3>
      <p className="text-sm text-gray-400 mb-6">다가구, 오피스텔, 상가 등 보유 건물을 등록하고 호실별로 관리하세요.</p>
      <button onClick={onAdd} className="bg-[#1A365D] text-white px-6 py-2.5 rounded-lg text-sm font-medium">첫 건물 등록하기</button>
    </div>
  )
}

function BuildingFormModal({ building, onClose, onSave }: {
  building: Building | null; onClose: () => void; onSave: () => void
}) {
  const [form, setForm] = useState<BuildingFormData>({
    name: building?.name ?? '', address: building?.address ?? '',
    address_detail: building?.address_detail ?? '',
    building_type: building?.building_type ?? 'multi',
    total_units: building?.total_units ?? 1, memo: building?.memo ?? '',
  })
  const [generateUnits, setGenerateUnits] = useState(!building)
  const [saving, setSaving] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      if (building) updateBuilding(building.id, form)
      else addBuilding(form, generateUnits)
      setSaving(false)
      onSave()
    }, 300)
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-[#1A365D]">{building ? '건물 수정' : '건물 등록'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <FormField label="건물명" required>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="예: 강남 원룸" required className="input-field" />
          </FormField>
          <FormField label="주소" required>
            <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="도로명 주소" required className="input-field" />
          </FormField>
          <FormField label="상세주소">
            <input value={form.address_detail ?? ''} onChange={e => setForm({ ...form, address_detail: e.target.value })} placeholder="동·호수 등" className="input-field" />
          </FormField>
          <FormField label="건물유형" required>
            <select value={form.building_type} onChange={e => setForm({ ...form, building_type: e.target.value as BuildingFormData['building_type'] })} className="input-field">
              {Object.entries(BUILDING_TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </FormField>
          <FormField label="총 호실 수">
            <input type="number" value={form.total_units} onChange={e => setForm({ ...form, total_units: parseInt(e.target.value) || 1 })} min={1} max={200} className="input-field" />
          </FormField>
          {!building && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={generateUnits} onChange={e => setGenerateUnits(e.target.checked)} className="rounded" />
              <span className="text-sm text-gray-600">호실 {form.total_units}개 자동 생성 (101호부터)</span>
            </label>
          )}
          <FormField label="메모">
            <textarea value={form.memo ?? ''} onChange={e => setForm({ ...form, memo: e.target.value })} rows={2} className="input-field resize-none" />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium text-gray-600">취소</button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}{building ? '수정' : '등록'}
            </button>
          </div>
        </form>
      </div>
    </ModalOverlay>
  )
}

function UnitFormModal({ buildingId, buildings, onClose, onSave }: {
  buildingId: string; buildings: Building[]; onClose: () => void; onSave: () => void
}) {
  const [form, setForm] = useState<UnitFormData>({ building_id: buildingId, unit_number: '', unit_type: 'residential' })
  const [saving, setSaving] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => { addUnit(form); setSaving(false); onSave() }, 300)
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-[#1A365D]">호실 추가</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <FormField label="건물">
            <select value={form.building_id} onChange={e => setForm({ ...form, building_id: e.target.value })} className="input-field">
              {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </FormField>
          <FormField label="호실 번호" required>
            <input value={form.unit_number} onChange={e => setForm({ ...form, unit_number: e.target.value })} placeholder="예: 101" required className="input-field" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="층">
              <input type="number" value={form.floor ?? ''} onChange={e => setForm({ ...form, floor: parseInt(e.target.value) || undefined })} className="input-field" />
            </FormField>
            <FormField label="전용면적 (㎡)">
              <input type="number" value={form.area_sqm ?? ''} onChange={e => setForm({ ...form, area_sqm: parseFloat(e.target.value) || undefined })} className="input-field" />
            </FormField>
          </div>
          <FormField label="용도">
            <select value={form.unit_type} onChange={e => setForm({ ...form, unit_type: e.target.value as 'residential' | 'commercial' })} className="input-field">
              <option value="residential">주거용</option>
              <option value="commercial">상업용</option>
            </select>
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium text-gray-600">취소</button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}추가
            </button>
          </div>
        </form>
      </div>
    </ModalOverlay>
  )
}

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div onClick={e => e.stopPropagation()}>{children}</div>
    </div>
  )
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 block mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}
