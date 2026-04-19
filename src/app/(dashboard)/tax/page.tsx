'use client'

import { useState, useCallback } from 'react'
import { getTaxData } from '@/lib/mock-data'
import { formatCurrency, calcDeemedRent, calcSeparateTax } from '@/lib/utils'
import { Calculator, FileText, Download, Info, ChevronDown, ChevronUp } from 'lucide-react'

interface TaxData {
  year: number
  totalRentIncome: number
  totalMaintenanceIncome: number
  totalExpenses: number
  totalDeposit: number
  deemedRent: number
  payments: { month: number; amount: number; unit: string }[]
  expensesByCategory: { category: string; amount: number }[]
}

export default function TaxPage() {
  const [year, setYear]           = useState(new Date().getFullYear() - 1)
  const [taxData, setTaxData]     = useState<TaxData>(() => getTaxData(new Date().getFullYear() - 1))
  const [otherIncome, setOtherIncome]   = useState(0)
  const [showDetails, setShowDetails]   = useState<'income' | 'expense' | null>(null)
  const [isRegistered, setIsRegistered] = useState(false)

  const changeYear = useCallback((y: number) => {
    setYear(y)
    setTaxData(getTaxData(y))
  }, [])

  const grossIncome      = taxData.totalRentIncome + taxData.deemedRent
  const separateTax      = calcSeparateTax(grossIncome)
  const netForCombined   = Math.max(0, grossIncome - taxData.totalExpenses - 2_000_000)
  const combinedWithOther = otherIncome + netForCombined
  const combinedTax      = calcCombinedTax(combinedWithOther) - calcCombinedTax(otherIncome)

  function exportToHTML(type: string) {
    alert(`[데모 모드] ${year}년 ${type === 'business_status' ? '사업장현황신고' : '종합소득세'} 자료 다운로드\n실제 배포 후 PDF 파일로 다운로드 됩니다.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1A365D]">세무 자료</h1>
          <p className="text-gray-500 text-sm mt-1">2월 사업장현황신고 · 5월 종합소득세 자동 생성</p>
        </div>
        <select value={year} onChange={e => changeYear(parseInt(e.target.value))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
          {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}년 귀속</option>)}
        </select>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          본 자료는 <strong>세무신고 참고용</strong>이며, 세무 대행이 아닙니다.
          최종 신고는 본인 또는 세무사에게 확인하세요. (세무사법 준수)
        </p>
      </div>

      {/* 수입 집계 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <button
          className="w-full flex items-center justify-between px-5 py-4"
          onClick={() => setShowDetails(showDetails === 'income' ? null : 'income')}
        >
          <h2 className="font-semibold text-[#1A365D]">임대 수입 집계</h2>
          {showDetails === 'income' ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        <div className="px-5 pb-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <TaxItem label="월세 수입"   value={formatCurrency(taxData.totalRentIncome)} />
          <TaxItem label="간주임대료" value={formatCurrency(taxData.deemedRent)}
            tooltip={`보증금 합계 ${formatCurrency(taxData.totalDeposit)} × 60% × 3.6%`} />
          <TaxItem label="총 임대수입" value={formatCurrency(grossIncome)} highlight />
        </div>
        {showDetails === 'income' && (
          <div className="border-t border-gray-50 px-5 py-4">
            <p className="text-xs font-medium text-gray-500 mb-3">월별 수입 내역</p>
            <div className="grid grid-cols-6 gap-2">
              {taxData.payments.map(p => (
                <div key={p.month} className="text-center">
                  <div className="text-xs text-gray-400">{p.month}월</div>
                  <div className={`text-xs font-medium mt-0.5 ${p.amount > 0 ? 'text-gray-800' : 'text-gray-300'}`}>
                    {p.amount > 0 ? `${Math.round(p.amount / 10000)}만` : '-'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 필요경비 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <button
          className="w-full flex items-center justify-between px-5 py-4"
          onClick={() => setShowDetails(showDetails === 'expense' ? null : 'expense')}
        >
          <h2 className="font-semibold text-[#1A365D]">필요경비 집계</h2>
          {showDetails === 'expense' ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        <div className="px-5 pb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">필요경비 합계</span>
            <span className="font-semibold text-gray-900">{formatCurrency(taxData.totalExpenses)}</span>
          </div>
        </div>
        {showDetails === 'expense' && taxData.expensesByCategory.length > 0 && (
          <div className="border-t border-gray-50 px-5 py-4 space-y-2">
            {taxData.expensesByCategory.map(e => (
              <div key={e.category} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{e.category}</span>
                <span className="text-sm font-medium text-gray-800">{formatCurrency(e.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 분리/종합 시뮬레이터 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="font-semibold text-[#1A365D] mb-4 flex items-center gap-2">
          <Calculator className="w-5 h-5" /> 분리 vs 종합과세 시뮬레이터
        </h2>
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 block mb-1.5">근로소득 등 다른 소득 (연간, 원)</label>
          <input
            type="number" value={otherIncome}
            onChange={e => setOtherIncome(parseInt(e.target.value) || 0)}
            step={1000000} className="input-field w-full sm:w-64" placeholder="0"
          />
        </div>
        <label className="flex items-center gap-2 mb-4">
          <input type="checkbox" checked={isRegistered} onChange={e => setIsRegistered(e.target.checked)} className="rounded" />
          <span className="text-sm text-gray-600">등록 임대사업자 (필요경비율 60% 적용)</span>
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className={`rounded-xl p-4 border-2 ${separateTax <= combinedTax ? 'border-[#0D9488] bg-teal-50' : 'border-gray-100 bg-gray-50'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">분리과세 (14%)</span>
              {separateTax <= combinedTax && <span className="text-xs bg-[#0D9488] text-white px-2 py-0.5 rounded-full font-medium">추천</span>}
            </div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(separateTax)}</div>
            <div className="text-xs text-gray-500 mt-1">
              과세표준: {formatCurrency(Math.max(0, grossIncome * (isRegistered ? 0.4 : 0.5) - 2_000_000))}
            </div>
          </div>
          <div className={`rounded-xl p-4 border-2 ${combinedTax < separateTax ? 'border-[#0D9488] bg-teal-50' : 'border-gray-100 bg-gray-50'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">종합과세</span>
              {combinedTax < separateTax && <span className="text-xs bg-[#0D9488] text-white px-2 py-0.5 rounded-full font-medium">추천</span>}
            </div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(Math.max(0, combinedTax))}</div>
            <div className="text-xs text-gray-500 mt-1">임대소득분 추가세액 (다른소득 합산 시)</div>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">* 단순 추정치이며 실제 세액은 공제·감면 항목에 따라 다를 수 있습니다.</p>
      </div>

      {/* 홈택스 입력값 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="font-semibold text-[#1A365D] mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" /> 홈택스 입력 값 (복사용)
        </h2>
        <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm space-y-2">
          <CopyRow label="수입금액"   value={taxData.totalRentIncome} />
          <CopyRow label="간주임대료" value={taxData.deemedRent} />
          <CopyRow label="총 수입금액" value={grossIncome} />
          <CopyRow label="필요경비"   value={taxData.totalExpenses} />
          <CopyRow label="소득금액"   value={Math.max(0, grossIncome - taxData.totalExpenses)} />
        </div>
      </div>

      {/* 다운로드 */}
      <div className="grid sm:grid-cols-2 gap-4">
        <button
          onClick={() => exportToHTML('business_status')}
          className="flex items-center justify-center gap-2 bg-[#1A365D] text-white p-4 rounded-xl font-semibold hover:bg-navy-800 transition-colors"
        >
          <Download className="w-5 h-5" />
          <div className="text-left">
            <div>사업장현황신고 자료 PDF</div>
            <div className="text-xs text-blue-200 font-normal">매년 2월 10일까지</div>
          </div>
        </button>
        <button
          onClick={() => exportToHTML('income_tax')}
          className="flex items-center justify-center gap-2 bg-[#0D9488] text-white p-4 rounded-xl font-semibold hover:bg-teal-700 transition-colors"
        >
          <Download className="w-5 h-5" />
          <div className="text-left">
            <div>종합소득세 신고 자료 PDF</div>
            <div className="text-xs text-teal-100 font-normal">매년 5월 31일까지</div>
          </div>
        </button>
      </div>
    </div>
  )
}

function TaxItem({ label, value, highlight, tooltip }: {
  label: string; value: string; highlight?: boolean; tooltip?: string
}) {
  return (
    <div className={`rounded-lg p-3 ${highlight ? 'bg-[#1A365D]/5 border border-[#1A365D]/20' : 'bg-gray-50'}`}>
      <div className="text-xs text-gray-500 flex items-center gap-1">
        {label}
        {tooltip && <span title={tooltip} className="cursor-help text-gray-400">ⓘ</span>}
      </div>
      <div className={`font-bold mt-1 ${highlight ? 'text-[#1A365D] text-lg' : 'text-gray-800'}`}>{value}</div>
    </div>
  )
}

function CopyRow({ label, value }: { label: string; value: number }) {
  function copy() { navigator.clipboard.writeText(String(Math.round(value))) }
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-500">{label}</span>
      <button onClick={copy} className="text-[#1A365D] font-semibold hover:text-teal-600 transition-colors" title="클릭하여 복사">
        {Math.round(value).toLocaleString('ko-KR')}원
      </button>
    </div>
  )
}

function calcCombinedTax(income: number): number {
  if (income <= 0) return 0
  const brackets = [
    { limit: 14_000_000,    rate: 0.06, deduction: 0 },
    { limit: 50_000_000,    rate: 0.15, deduction: 1_260_000 },
    { limit: 88_000_000,    rate: 0.24, deduction: 5_760_000 },
    { limit: 150_000_000,   rate: 0.35, deduction: 15_440_000 },
    { limit: 300_000_000,   rate: 0.38, deduction: 19_940_000 },
    { limit: 500_000_000,   rate: 0.40, deduction: 25_940_000 },
    { limit: 1_000_000_000, rate: 0.42, deduction: 35_940_000 },
    { limit: Infinity,      rate: 0.45, deduction: 65_940_000 },
  ]
  for (const b of brackets) {
    if (income <= b.limit) return Math.floor(income * b.rate - b.deduction)
  }
  return Math.floor(income * 0.45 - 65_940_000)
}
