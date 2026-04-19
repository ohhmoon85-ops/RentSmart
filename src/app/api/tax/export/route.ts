import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { format } from 'date-fns'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const year = parseInt(searchParams.get('year') ?? String(new Date().getFullYear()))
  const type = searchParams.get('type') ?? 'summary' // 'summary' | 'status' | 'income'

  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [{ data: payments }, { data: expenses }, { data: contracts }, { data: profile }] =
    await Promise.all([
      supabase
        .from('payments')
        .select('*, unit:units(unit_number, building:buildings(name))')
        .eq('owner_id', user.id)
        .eq('status', 'paid')
        .gte('paid_date', `${year}-01-01`)
        .lte('paid_date', `${year}-12-31`),
      supabase
        .from('expenses')
        .select('*')
        .eq('owner_id', user.id)
        .eq('is_deductible', true)
        .gte('expense_date', `${year}-01-01`)
        .lte('expense_date', `${year}-12-31`),
      supabase
        .from('contracts')
        .select('*, unit:units(unit_number, building:buildings(name)), tenant:tenants(name)')
        .eq('owner_id', user.id)
        .or(`start_date.lte.${year}-12-31,end_date.gte.${year}-01-01`),
      supabase.from('profiles').select('*').eq('id', user.id).single(),
    ])

  const totalRent = payments?.reduce((s, p) => s + p.amount_due, 0) ?? 0
  const totalExpense = expenses?.reduce((s, e) => s + e.amount, 0) ?? 0
  const netIncome = totalRent - totalExpense

  const todayStr = format(new Date(), 'yyyy년 MM월 dd일')

  // Build HTML document styled for printing/PDF
  const htmlContent = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>${year}년 임대소득 세무자료</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Malgun Gothic', sans-serif; font-size: 11px; color: #1a1a1a; padding: 30px; }
    h1 { font-size: 18px; text-align: center; margin-bottom: 6px; }
    .subtitle { text-align: center; color: #666; margin-bottom: 20px; font-size: 10px; }
    .info-row { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 10px; color: #666; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th { background: #1A365D; color: white; padding: 7px 10px; text-align: left; font-size: 10px; }
    td { padding: 6px 10px; border-bottom: 1px solid #eee; font-size: 10px; }
    tr:nth-child(even) td { background: #f9f9f9; }
    .section-title { font-size: 13px; font-weight: bold; margin: 20px 0 8px; color: #1A365D; border-left: 3px solid #0D9488; padding-left: 8px; }
    .summary-box { background: #f0f4f8; border: 1px solid #cbd5e0; border-radius: 6px; padding: 14px; margin-bottom: 20px; }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 6px; }
    .summary-label { color: #555; }
    .summary-value { font-weight: bold; }
    .net { font-size: 13px; color: #1A365D; }
    .disclaimer { margin-top: 30px; padding: 10px; background: #fffbeb; border: 1px solid #f59e0b; border-radius: 4px; font-size: 9px; color: #92400e; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    @media print { body { padding: 10px; } }
  </style>
</head>
<body>
  <h1>${year}년 임대소득 세무자료</h1>
  <p class="subtitle">집주인노트 | 참고용 자료 — 최종 신고는 본인 또는 세무사 책임</p>
  <div class="info-row">
    <span>임대인: ${(profile as { full_name?: string } | null)?.full_name ?? user.email}</span>
    <span>출력일: ${todayStr}</span>
  </div>

  <div class="section-title">소득 요약</div>
  <div class="summary-box">
    <div class="summary-row"><span class="summary-label">총 임대수입</span><span class="summary-value">${totalRent.toLocaleString()}원</span></div>
    <div class="summary-row"><span class="summary-label">필요경비 합계</span><span class="summary-value">${totalExpense.toLocaleString()}원</span></div>
    <div class="summary-row net"><span class="summary-label" style="font-size:13px;font-weight:bold">순 임대소득</span><span class="summary-value" style="color:#0D9488">${netIncome.toLocaleString()}원</span></div>
  </div>

  ${type !== 'income' ? `
  <div class="section-title">월별 임대수입 내역</div>
  <table>
    <thead><tr><th>건물·호실</th><th>납부연월</th><th>납부일</th><th class="text-right">금액</th></tr></thead>
    <tbody>
      ${(payments ?? []).map(p => {
        const u = p.unit as { unit_number: string; building: { name: string } } | null
        return `<tr>
          <td>${u?.building?.name ?? ''} ${u?.unit_number ?? ''}호</td>
          <td class="text-center">${p.payment_year}년 ${p.payment_month}월</td>
          <td class="text-center">${p.paid_date ?? ''}</td>
          <td class="text-right">${p.amount_due.toLocaleString()}원</td>
        </tr>`
      }).join('')}
      <tr><td colspan="3" style="font-weight:bold;text-align:right">합계</td><td class="text-right" style="font-weight:bold">${totalRent.toLocaleString()}원</td></tr>
    </tbody>
  </table>
  ` : ''}

  <div class="section-title">필요경비 내역</div>
  <table>
    <thead><tr><th>항목</th><th>분류</th><th>지출일</th><th class="text-right">금액</th></tr></thead>
    <tbody>
      ${(expenses ?? []).map(e => `<tr>
        <td>${e.description}</td>
        <td>${e.category}</td>
        <td class="text-center">${e.expense_date}</td>
        <td class="text-right">${e.amount.toLocaleString()}원</td>
      </tr>`).join('')}
      <tr><td colspan="3" style="font-weight:bold;text-align:right">합계</td><td class="text-right" style="font-weight:bold">${totalExpense.toLocaleString()}원</td></tr>
    </tbody>
  </table>

  ${type === 'status' ? `
  <div class="section-title">사업장 현황 (계약 목록)</div>
  <table>
    <thead><tr><th>건물·호실</th><th>임차인</th><th>계약시작</th><th>계약종료</th><th class="text-right">월세</th><th class="text-right">보증금</th></tr></thead>
    <tbody>
      ${(contracts ?? []).map(c => {
        const u = c.unit as { unit_number: string; building: { name: string } } | null
        const t = c.tenant as { name: string } | null
        return `<tr>
          <td>${u?.building?.name ?? ''} ${u?.unit_number ?? ''}호</td>
          <td>${t?.name ?? ''}</td>
          <td class="text-center">${c.start_date}</td>
          <td class="text-center">${c.end_date}</td>
          <td class="text-right">${c.monthly_rent.toLocaleString()}원</td>
          <td class="text-right">${c.deposit.toLocaleString()}원</td>
        </tr>`
      }).join('')}
    </tbody>
  </table>
  ` : ''}

  <div class="disclaimer">
    ⚠ 본 자료는 집주인노트가 제공하는 참고용 자료입니다. 실제 세무신고는 반드시 본인 또는 세무사의 책임 하에 진행하시기 바랍니다.
    세법 개정 및 개인별 상황에 따라 실제 납부세액이 다를 수 있습니다.
  </div>
</body>
</html>`

  return new NextResponse(htmlContent, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="${year}_tax_report.html"`,
    },
  })
}
