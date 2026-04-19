'use client'

import { useState, useCallback, useRef } from 'react'
import { Tenant, TenantFormData } from '@/types'
import { getTenants, addTenant, updateTenant, deleteTenant } from '@/lib/mock-data'
import { formatPhone } from '@/lib/utils'
import { ModalOverlay } from '@/components/ui/ModalOverlay'
import { Plus, Users, Phone, Mail, Edit2, Trash2, Loader2, Search, Upload, FileSpreadsheet, X, CheckCircle2 } from 'lucide-react'
import * as XLSX from 'xlsx'

type TenantRow = Tenant & {
  contracts: { status: string; unit: { unit_number: string; building: { name: string } } }[]
}

type ImportRow = { name: string; phone: string; email: string; memo: string; valid: boolean }

export default function TenantsPage() {
  const [tenants, setTenants]     = useState<TenantRow[]>(() => getTenants())
  const [showForm, setShowForm]   = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [editTenant, setEditTenant] = useState<Tenant | null>(null)
  const [search, setSearch]       = useState('')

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
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 border border-[#1A365D] text-[#1A365D] px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#1A365D]/5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" /> 엑셀 일괄 등록
          </button>
          <button
            onClick={() => { setShowForm(true); setEditTenant(null) }}
            className="flex items-center gap-2 bg-[#1A365D] text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> 임차인 추가
          </button>
        </div>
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
          <div className="flex items-center justify-center gap-3 mt-4">
            <button onClick={() => setShowForm(true)} className="bg-[#1A365D] text-white px-5 py-2 rounded-lg text-sm font-medium">임차인 추가하기</button>
            <button onClick={() => setShowImport(true)} className="border border-[#1A365D] text-[#1A365D] px-5 py-2 rounded-lg text-sm font-medium">엑셀로 일괄 등록</button>
          </div>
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
      {showImport && (
        <TenantImportModal
          onClose={() => setShowImport(false)}
          onSave={() => { setShowImport(false); refresh() }}
        />
      )}
    </div>
  )
}

// ── 단일 임차인 등록 모달 ──────────────────────────────────────────────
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
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4">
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
    </ModalOverlay>
  )
}

// ── 엑셀 일괄 등록 모달 ────────────────────────────────────────────────
function TenantImportModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const [isDragging, setIsDragging] = useState(false)
  const [preview, setPreview]       = useState<ImportRow[]>([])
  const [fileName, setFileName]     = useState('')
  const [error, setError]           = useState('')
  const [importing, setImporting]   = useState(false)
  const [done, setDone]             = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function parseExcel(file: File) {
    setError('')
    if (file.name.match(/\.pdf$/i)) {
      setError('PDF 파일은 직접 파싱이 불가능합니다. 엑셀(.xlsx) 형식을 사용해주세요.\n\n양식: A열=이름, B열=연락처, C열=이메일, D열=메모')
      return
    }
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      setError('.xlsx 또는 .xls 파일만 지원합니다.')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb   = XLSX.read(e.target?.result, { type: 'binary' })
        const ws   = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 })

        // 헤더 행 자동 감지: 첫 행에 숫자가 없으면 헤더로 간주
        const startRow = typeof rows[0]?.[0] === 'string' && isNaN(Number(rows[0][0])) ? 1 : 0
        const parsed: ImportRow[] = rows
          .slice(startRow)
          .filter((r: string[]) => r[0])
          .map((r: string[]) => ({
            name:  String(r[0] ?? '').trim(),
            phone: String(r[1] ?? '').trim(),
            email: String(r[2] ?? '').trim(),
            memo:  String(r[3] ?? '').trim(),
            valid: Boolean(String(r[0] ?? '').trim() && String(r[1] ?? '').trim()),
          }))

        if (parsed.length === 0) { setError('데이터가 없습니다. 파일 내용을 확인해주세요.'); return }
        setPreview(parsed)
        setFileName(file.name)
      } catch {
        setError('파일을 읽을 수 없습니다. 손상되지 않은 .xlsx 파일을 사용해주세요.')
      }
    }
    reader.readAsBinaryString(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) parseExcel(file)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) parseExcel(file)
  }

  function handleImport() {
    const valid = preview.filter(r => r.valid)
    setImporting(true)
    setTimeout(() => {
      valid.forEach(r => addTenant({
        name:  r.name,
        phone: r.phone,
        email: r.email || undefined,
        memo:  r.memo  || undefined,
      }))
      setImporting(false)
      setDone(true)
      setTimeout(() => onSave(), 1000)
    }, 500)
  }

  const validCount = preview.filter(r => r.valid).length

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 className="font-semibold text-[#1A365D]">엑셀 일괄 등록</h2>
            <p className="text-xs text-gray-400 mt-0.5">열 순서: 이름 · 연락처 · 이메일 · 메모</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* 엑셀 양식 안내 */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <p className="text-xs text-blue-700 font-medium mb-2">엑셀 파일 형식 안내</p>
            <div className="grid grid-cols-4 gap-1 text-xs">
              {['A열: 이름*', 'B열: 연락처*', 'C열: 이메일', 'D열: 메모'].map(col => (
                <div key={col} className="bg-white rounded px-2 py-1 text-center text-blue-600 border border-blue-100">{col}</div>
              ))}
            </div>
            <p className="text-xs text-blue-500 mt-2">* 필수 항목 · 첫 행이 헤더(이름, 연락처 등)면 자동으로 건너뜁니다</p>
          </div>

          {/* 드래그 앤 드롭 영역 */}
          {preview.length === 0 && (
            <div
              onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-[#0D9488] bg-teal-50'
                  : 'border-gray-200 hover:border-[#0D9488] hover:bg-gray-50'
              }`}
            >
              <Upload className={`w-10 h-10 mx-auto mb-3 transition-colors ${isDragging ? 'text-[#0D9488]' : 'text-gray-300'}`} />
              <p className="text-sm font-medium text-gray-600">
                {isDragging ? '여기에 놓으세요!' : '엑셀 파일을 드래그하거나 클릭하여 선택'}
              </p>
              <p className="text-xs text-gray-400 mt-1">.xlsx, .xls 형식 지원</p>
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}

          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm text-red-700 whitespace-pre-line">{error}</p>
              <button onClick={() => setError('')} className="mt-2 text-xs text-red-500 hover:underline">닫기</button>
            </div>
          )}

          {/* 미리보기 테이블 */}
          {preview.length > 0 && !done && (
            <>
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-700">
                  미리보기 — {validCount}명 등록 가능
                  {preview.length - validCount > 0 && (
                    <span className="text-red-500 ml-1">({preview.length - validCount}행 오류)</span>
                  )}
                </div>
                <button
                  onClick={() => { setPreview([]); setFileName('') }}
                  className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> 다시 선택
                </button>
              </div>
              <div className="text-xs text-gray-400">{fileName}</div>
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-gray-500 font-medium w-6">#</th>
                      <th className="px-3 py-2 text-left text-gray-500 font-medium">이름</th>
                      <th className="px-3 py-2 text-left text-gray-500 font-medium">연락처</th>
                      <th className="px-3 py-2 text-left text-gray-500 font-medium hidden sm:table-cell">이메일</th>
                      <th className="px-3 py-2 text-center text-gray-500 font-medium">상태</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {preview.slice(0, 20).map((row, i) => (
                      <tr key={i} className={row.valid ? '' : 'bg-red-50'}>
                        <td className="px-3 py-2 text-gray-400">{i + 1}</td>
                        <td className="px-3 py-2 font-medium text-gray-800">{row.name || <span className="text-red-400">없음</span>}</td>
                        <td className="px-3 py-2 text-gray-600">{row.phone || <span className="text-red-400">없음</span>}</td>
                        <td className="px-3 py-2 text-gray-400 hidden sm:table-cell">{row.email || '-'}</td>
                        <td className="px-3 py-2 text-center">
                          {row.valid
                            ? <span className="text-teal-600">✓</span>
                            : <span className="text-red-500 text-xs">이름·연락처 필수</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 20 && (
                  <div className="px-3 py-2 text-xs text-gray-400 bg-gray-50 text-center">
                    외 {preview.length - 20}건 더 있음
                  </div>
                )}
              </div>
            </>
          )}

          {/* 완료 상태 */}
          {done && (
            <div className="py-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-teal-500 mx-auto mb-3" />
              <p className="font-semibold text-gray-800">{validCount}명 등록 완료!</p>
              <p className="text-sm text-gray-400 mt-1">임차인 목록으로 이동합니다...</p>
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        {preview.length > 0 && !done && (
          <div className="px-6 pb-5 flex gap-3 border-t border-gray-50 pt-4">
            <button onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm font-medium text-gray-600">취소</button>
            <button
              onClick={handleImport}
              disabled={importing || validCount === 0}
              className="flex-1 bg-[#1A365D] text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {importing && <Loader2 className="w-4 h-4 animate-spin" />}
              {validCount}명 일괄 등록
            </button>
          </div>
        )}
      </div>
    </ModalOverlay>
  )
}
