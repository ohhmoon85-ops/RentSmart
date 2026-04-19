import { NextResponse } from 'next/server'

// 데모 모드: Supabase 미연결 — 항상 대시보드로 리다이렉트
export async function GET(request: Request) {
  const { origin, searchParams } = new URL(request.url)
  const next = searchParams.get('next') ?? '/dashboard'
  return NextResponse.redirect(`${origin}${next}`)
}
