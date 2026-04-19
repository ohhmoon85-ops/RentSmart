import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import * as XLSX from 'xlsx'

// GET: 데이터 내보내기
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') ?? 'payments' // payments | expenses | tenants | contracts

  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const wb = XLSX.utils.book_new()

  if (type === 'payments') {
    const year = parseInt(searchParams.get('year') ?? String(new Date().getFullYear()))
    const { data } = await supabase
      .from('payments')
      .select('*, unit:units(unit_number, building:buildings(name)), tenant:tenants(name, phone)')
      .eq('owner_id', user.id)
      .gte('due_date', `${year}-01-01`)
      .lte('due_date', `${year}-12-31`)
      .order('due_date', { ascending: true })

    const rows = (data ?? []).map(p => {
      const u = p.unit as { unit_number: string; building: { name: string } } | null
      const t = p.tenant as { name: string; phone: string } | null
      return {
        '건물명': u?.building?.name ?? '',
        '호실': `${u?.unit_number ?? ''}호`,
        '임차인': t?.name ?? '',
        '연락처': t?.phone ?? '',
        '납부연도': p.payment_year,
        '납부월': p.payment_month,
        '납부예정일': p.due_date,
        '납부일': p.paid_date ?? '',
        '청구금액': p.amount_due,
        '납부금액': p.amount_paid,
        '미납금액': p.amount_due - p.amount_paid,
        '상태': p.status,
        '연체일수': p.overdue_days ?? 0,
      }
    })

    const ws = XLSX.utils.json_to_sheet(rows)
    ws['!cols'] = [12, 8, 10, 14, 8, 6, 12, 12, 12, 12, 12, 8, 8].map(w => ({ wch: w }))
    XLSX.utils.book_append_sheet(wb, ws, `${year}년 월세수납`)

  } else if (type === 'expenses') {
    const year = parseInt(searchParams.get('year') ?? String(new Date().getFullYear()))
    const { data } = await supabase
      .from('expenses')
      .select('*, building:buildings(name)')
      .eq('owner_id', user.id)
      .gte('expense_date', `${year}-01-01`)
      .lte('expense_date', `${year}-12-31`)
      .order('expense_date', { ascending: true })

    const rows = (data ?? []).map(e => ({
      '지출일': e.expense_date,
      '항목': e.description,
      '분류': e.category,
      '건물': (e.building as { name: string } | null)?.name ?? '공통',
      '금액': e.amount,
      '필요경비인정': e.is_deductible ? 'O' : 'X',
      '메모': e.memo ?? '',
    }))

    const ws = XLSX.utils.json_to_sheet(rows)
    ws['!cols'] = [12, 20, 10, 14, 12, 10, 20].map(w => ({ wch: w }))
    XLSX.utils.book_append_sheet(wb, ws, `${year}년 경비내역`)

  } else if (type === 'tenants') {
    const { data } = await supabase
      .from('tenants')
      .select('*, contracts(status, monthly_rent, deposit, unit:units(unit_number, building:buildings(name)))')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })

    const rows = (data ?? []).map(t => {
      const activeContract = (t.contracts as { status: string; monthly_rent: number; deposit: number; unit: { unit_number: string; building: { name: string } } }[] | null)
        ?.find(c => c.status === 'active')
      return {
        '이름': t.name,
        '연락처': t.phone,
        '이메일': t.email ?? '',
        '건물': activeContract?.unit?.building?.name ?? '',
        '호실': activeContract ? `${activeContract.unit?.unit_number}호` : '',
        '월세': activeContract?.monthly_rent ?? '',
        '보증금': activeContract?.deposit ?? '',
        '계약상태': activeContract ? '활성' : '없음',
        '등록일': (t.created_at ?? '').slice(0, 10),
      }
    })

    const ws = XLSX.utils.json_to_sheet(rows)
    ws['!cols'] = [10, 14, 20, 14, 8, 10, 12, 8, 12].map(w => ({ wch: w }))
    XLSX.utils.book_append_sheet(wb, ws, '임차인 목록')

  } else if (type === 'contracts') {
    const { data } = await supabase
      .from('contracts')
      .select('*, unit:units(unit_number, building:buildings(name)), tenant:tenants(name, phone)')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })

    const rows = (data ?? []).map(c => {
      const u = c.unit as { unit_number: string; building: { name: string } } | null
      const t = c.tenant as { name: string; phone: string } | null
      return {
        '건물': u?.building?.name ?? '',
        '호실': `${u?.unit_number ?? ''}호`,
        '임차인': t?.name ?? '',
        '연락처': t?.phone ?? '',
        '계약유형': c.contract_type,
        '보증금': c.deposit,
        '월세': c.monthly_rent,
        '관리비': c.maintenance_fee,
        '납부일': `${c.payment_day}일`,
        '계약시작': c.start_date,
        '계약종료': c.end_date,
        '상태': c.status,
      }
    })

    const ws = XLSX.utils.json_to_sheet(rows)
    ws['!cols'] = [14, 8, 10, 14, 8, 12, 10, 10, 6, 12, 12, 8].map(w => ({ wch: w }))
    XLSX.utils.book_append_sheet(wb, ws, '계약 목록')

  } else {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  }

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  const filename = `집주인노트_${type}_${new Date().toISOString().slice(0, 10)}.xlsx`

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
    },
  })
}

// POST: 엑셀 임포트 (임차인/계약 일괄 등록)
export async function POST(request: Request) {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const type = formData.get('type') as string | null

  if (!file) return NextResponse.json({ error: '파일이 없습니다.' }, { status: 400 })

  const buffer = Buffer.from(await file.arrayBuffer())
  const wb = XLSX.read(buffer, { type: 'buffer', cellDates: true })
  const ws = wb.Sheets[wb.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[]

  if (!rows.length) return NextResponse.json({ error: '데이터가 없습니다.' }, { status: 400 })

  let inserted = 0
  const errors: string[] = []

  if (type === 'tenants') {
    for (const row of rows) {
      const name = String(row['이름'] ?? row['name'] ?? '')
      const phone = String(row['연락처'] ?? row['phone'] ?? '').replace(/\D/g, '')
      if (!name || !phone) { errors.push(`이름/연락처 누락: ${JSON.stringify(row)}`); continue }

      const { error } = await supabase.from('tenants').insert({
        owner_id: user.id,
        name,
        phone,
        email: String(row['이메일'] ?? row['email'] ?? '') || null,
        memo: String(row['메모'] ?? row['memo'] ?? '') || null,
        data_expires_at: new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000).toISOString(),
      })
      if (error) errors.push(`${name}: ${error.message}`)
      else inserted++
    }
  } else {
    return NextResponse.json({ error: '지원하지 않는 임포트 타입입니다. type=tenants 만 지원' }, { status: 400 })
  }

  return NextResponse.json({ ok: true, inserted, errors })
}
