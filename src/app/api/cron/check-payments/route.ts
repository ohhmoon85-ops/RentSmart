import { NextResponse } from 'next/server'

// Vercel Cron: 매일 오전 9시 KST (자정 UTC)
// vercel.json: { "crons": [{ "path": "/api/cron/check-payments", "schedule": "0 0 * * *" }] }
// 데모 모드: Supabase 미연결 상태 — 실제 배포 후 활성화

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({
    ok: true,
    processed: 0,
    notified: 0,
    message: '데모 모드 — Supabase 연동 후 활성화됩니다.',
    date: new Date().toISOString().slice(0, 10),
  })
}
