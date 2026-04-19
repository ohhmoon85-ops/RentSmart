import { NextResponse, type NextRequest } from 'next/server'

// 데모 모드: 인증 없이 모든 경로 접근 허용
export async function middleware(request: NextRequest) {
  // /login, / → 바로 dashboard로 리다이렉트
  const { pathname } = request.nextUrl
  if (pathname === '/login' || pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
