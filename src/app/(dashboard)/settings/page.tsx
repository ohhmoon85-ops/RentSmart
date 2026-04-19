'use client'

import { useState } from 'react'
import { getMockProfile, updateMockProfile, getBuildings } from '@/lib/mock-data'
import { User, Bell, Shield, Download, Upload, CheckCircle2 } from 'lucide-react'

type ExtProfile = {
  id: string; full_name: string | null; phone: string | null
  business_type: string | null; tax_id: string | null; address: string | null
}

export default function SettingsPage() {
  const raw = getMockProfile()
  const [profile] = useState<ExtProfile>({
    id: raw.id, full_name: raw.full_name, phone: raw.phone,
    business_type: (raw as Record<string, unknown>).business_type as string ?? 'individual',
    tax_id: (raw as Record<string, unknown>).tax_id as string ?? '',
    address: (raw as Record<string, unknown>).address as string ?? '',
  })
  const [form, setForm]     = useState<ExtProfile>({ ...profile })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)
  const [activeTab, setActiveTab] = useState<'profile' | 'export' | 'notifications'>('profile')

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      updateMockProfile({ full_name: form.full_name ?? undefined, phone: form.phone ?? undefined })
      setSaving(false); setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }, 400)
  }

  function handleExport(type: string) {
    alert(`[데모 모드] ${type} 엑셀 다운로드\n실제 배포 후 파일로 다운로드 됩니다.`)
  }

  const tabs = [
    { id: 'profile',       label: '내 정보',       icon: User },
    { id: 'export',        label: '데이터 내보내기', icon: Download },
    { id: 'notifications', label: '알림 설정',      icon: Bell },
  ] as const

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-[#1A365D]">설정</h1>
        <p className="text-gray-500 text-sm mt-1">계정 및 앱 설정</p>
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 flex-1 justify-center py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'bg-white text-[#1A365D] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-semibold text-[#1A365D] mb-5 flex items-center gap-2">
            <User className="w-5 h-5" /> 임대인 정보
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">이름</label>
                <input value={form.full_name ?? ''} onChange={e => setForm({ ...form, full_name: e.target.value })} className="input-field" placeholder="홍길동" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">연락처</label>
                <input value={form.phone ?? ''} onChange={e => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="010-0000-0000" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">사업자 구분</label>
                <select value={form.business_type ?? ''} onChange={e => setForm({ ...form, business_type: e.target.value })} className="input-field">
                  <option value="">선택</option>
                  <option value="individual">개인 (비사업자)</option>
                  <option value="registered">등록 임대사업자</option>
                  <option value="general">일반 사업자</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">주민/사업자 번호</label>
                <input value={form.tax_id ?? ''} onChange={e => setForm({ ...form, tax_id: e.target.value })} className="input-field" placeholder="000000-0000000" type="password" autoComplete="off" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">주소</label>
              <input value={form.address ?? ''} onChange={e => setForm({ ...form, address: e.target.value })} className="input-field" placeholder="서울시 강남구..." />
            </div>
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#1A365D] text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
              {saved && <CheckCircle2 className="w-4 h-4" />}
              {saved ? '저장 완료!' : saving ? '저장 중...' : '저장'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'export' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-semibold text-[#1A365D] mb-2 flex items-center gap-2">
            <Download className="w-5 h-5" /> 데이터 내보내기
          </h2>
          <p className="text-sm text-gray-500 mb-5">{new Date().getFullYear()}년 데이터를 엑셀로 다운로드합니다.</p>
          <div className="space-y-3">
            {[
              { type: 'payments', label: '월세 수납 내역', desc: '연도별 수납 현황 전체' },
              { type: 'expenses', label: '경비·영수증 내역', desc: '세무신고용 필요경비 목록' },
              { type: 'tenants',  label: '임차인 목록',    desc: '전체 임차인 정보' },
              { type: 'contracts',label: '계약 목록',      desc: '활성·만료 계약 전체' },
            ].map(item => (
              <div key={item.type} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50">
                <div>
                  <div className="font-medium text-gray-800 text-sm">{item.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleExport(item.label)}
                  className="flex items-center gap-1.5 text-xs bg-[#0D9488] text-white px-3 py-1.5 rounded-lg hover:bg-teal-700"
                >
                  <Download className="w-3 h-3" /> 다운로드
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100">
            <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
              <Upload className="w-4 h-4" /> 임차인 일괄 등록 (엑셀 임포트)
            </h3>
            <p className="text-xs text-gray-500 mb-3">엑셀 파일의 열: 이름, 연락처, 이메일, 메모</p>
            <label className="flex items-center gap-2 border-2 border-dashed border-gray-200 rounded-lg p-4 cursor-pointer hover:border-teal-400 transition-colors">
              <Upload className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">엑셀 파일 선택 (.xlsx)</span>
              <input type="file" accept=".xlsx,.xls" onChange={() => alert('[데모 모드] 실제 배포 후 임포트가 가능합니다.')} className="hidden" />
            </label>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-semibold text-[#1A365D] mb-5 flex items-center gap-2">
            <Bell className="w-5 h-5" /> 알림톡 발송 설정
          </h2>
          <div className="space-y-4">
            {[
              { label: 'D-3 납부 예정 알림',  desc: '납부일 3일 전 임차인에게 발송',   on: true  },
              { label: 'D0 납부일 당일 알림', desc: '납부일 당일 임차인에게 발송',     on: true  },
              { label: 'D+1 연체 알림',       desc: '연체 1일차 부드러운 독촉 발송',  on: true  },
              { label: 'D+3 임대인 알림',     desc: '연체 3일차 임대인에게 알림',     on: true  },
              { label: 'D+7 공식 독촉',       desc: '연체 7일차 공식 독촉 발송',      on: false },
              { label: 'D+14 법적 안내',      desc: '연체 14일차 법적 대응 안내',     on: false },
              { label: '계약 만료 D-30 알림', desc: '계약 만료 30일 전 알림',         on: true  },
              { label: '계약 만료 D-90 알림', desc: '계약 만료 90일 전 갱신 안내',    on: true  },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div>
                  <div className="text-sm font-medium text-gray-800">{item.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{item.desc}</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked={item.on} className="sr-only peer" />
                  <div className="w-10 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0D9488]"></div>
                </label>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-amber-50 rounded-lg text-xs text-amber-700">
            알림 설정은 카카오 비즈메시지 연동 후 적용됩니다. (데모 모드)
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4" /> 개인정보 보호
        </h2>
        <p className="text-sm text-gray-500">
          임차인 개인정보는 등록일로부터 <strong>3년 후 자동 파기</strong>됩니다.
          계약 종료 후에는 법적 의무 보존 기간 내에서만 보관됩니다.
        </p>
        <p className="text-xs text-gray-400 mt-2">개인정보처리방침 · 서비스 이용약관</p>
      </div>
    </div>
  )
}
