import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import {
  sendAlimtalk,
  buildPaymentReminderMsg,
  buildOverdueMsg,
  KAKAO_TEMPLATES,
} from '@/lib/kakao'
import { differenceInDays } from 'date-fns'

export async function POST(request: Request) {
  const body = await request.json()
  const { paymentId, type } = body as { paymentId: string; type: 'manual' | 'reminder' | 'overdue' }

  if (!paymentId) {
    return NextResponse.json({ error: 'paymentId required' }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: payment, error } = await supabase
    .from('payments')
    .select(`
      *,
      unit:units(unit_number, building:buildings(name, address)),
      tenant:tenants(name, phone)
    `)
    .eq('id', paymentId)
    .single()

  if (error || !payment) {
    return NextResponse.json({ error: '납부 정보를 찾을 수 없습니다.' }, { status: 404 })
  }

  const unit = payment.unit as { unit_number: string; building: { name: string } } | null
  const tenant = payment.tenant as { name: string; phone: string } | null

  if (!tenant || !unit) {
    return NextResponse.json({ error: '임차인 또는 호실 정보 없음' }, { status: 400 })
  }

  const phone = tenant.phone.replace(/\D/g, '')
  const buildingName = unit.building?.name ?? ''
  const unitNumber = unit.unit_number ?? ''
  const today = new Date()
  const dueDate = new Date(payment.due_date)
  const diffDays = differenceInDays(today, dueDate)

  let templateCode: string
  let msg: string

  if (type === 'overdue' || diffDays > 0) {
    msg = buildOverdueMsg({
      unitNumber,
      buildingName,
      overdueDays: Math.max(diffDays, 1),
      amount: payment.amount_due - payment.amount_paid,
    })
    templateCode = diffDays >= 7
      ? KAKAO_TEMPLATES.OVERDUE_D7
      : KAKAO_TEMPLATES.OVERDUE_D1
  } else {
    msg = buildPaymentReminderMsg({
      unitNumber,
      buildingName,
      year: payment.payment_year,
      month: payment.payment_month,
      amount: payment.amount_due,
      bankName: '계좌',
      accountNumber: '정보확인',
      daysUntilDue: Math.max(-diffDays, 0),
    })
    templateCode = KAKAO_TEMPLATES.PAYMENT_REMINDER_D3
  }

  await sendAlimtalk({ phone, templateCode, variables: { msg } })

  await supabase.from('notification_logs').insert({
    owner_id: payment.owner_id,
    tenant_id: payment.tenant_id,
    payment_id: payment.id,
    type: 'kakao_alimtalk',
    template_code: type === 'manual' ? '수동발송' : templateCode,
    message: msg,
    recipient_phone: phone,
    status: 'sent',
  })

  return NextResponse.json({ ok: true, message: '알림톡 발송 완료' })
}
