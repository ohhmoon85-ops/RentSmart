'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Building2, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => router.push('/dashboard'), 500)
  }

  function handleKakaoLogin() {
    setLoading(true)
    setTimeout(() => router.push('/dashboard'), 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1A365D] to-[#2a4f8e] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <Building2 className="w-8 h-8 text-[#0D9488]" />
            <span className="text-2xl font-bold text-white">집주인노트</span>
          </Link>
          <p className="text-blue-200 text-sm mt-2">
            {mode === 'login' ? '임대 관리를 시작하세요' : '2분 만에 가입 완료'}
          </p>
        </div>

        {/* Demo banner */}
        <div className="bg-amber-400/20 border border-amber-300/30 rounded-xl px-4 py-2.5 mb-4 text-center">
          <p className="text-amber-200 text-xs">데모 모드 — 어떤 이메일/비밀번호로도 로그인 가능합니다</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Tab */}
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                  mode === m ? 'bg-white shadow text-[#1A365D]' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === 'login' ? '로그인' : '회원가입'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">이름</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="홍길동"
                  required
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-transparent"
                />
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">이메일</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  required
                  className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">비밀번호</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8자 이상"
                  required
                  minLength={8}
                  className="w-full border border-gray-200 rounded-lg pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1A365D] text-white py-3 rounded-lg font-semibold hover:bg-navy-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login' ? '로그인' : '가입하기'}
            </button>
          </form>

          {/* 소셜 로그인 */}
          <div className="mt-4">
            <div className="relative flex items-center my-4">
              <div className="flex-1 border-t border-gray-200" />
              <span className="mx-4 text-xs text-gray-400">또는</span>
              <div className="flex-1 border-t border-gray-200" />
            </div>
            <button
              onClick={handleKakaoLogin}
              disabled={loading}
              className="w-full bg-[#FEE500] text-[#191919] py-3 rounded-lg font-semibold hover:bg-yellow-300 transition-colors flex items-center justify-center gap-2 text-sm"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M12 3C6.477 3 2 6.477 2 11c0 2.9 1.64 5.45 4.13 6.97-.18.63-.66 2.3-.76 2.66-.12.46.17.46.35.33.15-.1 1.9-1.28 2.67-1.8.5.07 1.01.1 1.54.1 5.523 0 10-3.477 10-8S17.523 3 12 3z"/>
              </svg>
              카카오로 {mode === 'login' ? '로그인' : '가입'}
            </button>
          </div>

          {mode === 'login' && (
            <p className="text-center text-xs text-gray-400 mt-4">
              계정이 없으신가요?{' '}
              <button onClick={() => setMode('register')} className="text-[#0D9488] hover:underline font-medium">
                무료로 가입하기
              </button>
            </p>
          )}
        </div>

        <p className="text-center text-xs text-blue-200 mt-6">
          1~2실 영구 무료 · 카드 등록 불필요
        </p>
      </div>
    </div>
  )
}
