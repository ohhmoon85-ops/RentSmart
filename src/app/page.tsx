import Link from 'next/link'
import {
  CheckCircle2, Clock, FileText, Bell, TrendingUp, Shield,
  ArrowRight, Building2, Users, CreditCard
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur border-b border-gray-100 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Building2 className="w-7 h-7 text-[#1A365D]" />
            <span className="text-xl font-bold text-[#1A365D]">집주인노트</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-[#1A365D] transition-colors"
            >
              로그인
            </Link>
            <Link
              href="/login"
              className="bg-[#1A365D] text-white text-sm px-4 py-2 rounded-lg hover:bg-navy-800 transition-colors"
            >
              무료로 시작하기
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 px-4 sm:px-6 bg-gradient-to-b from-[#1A365D] to-[#2a4f8e]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block bg-[#0D9488]/20 text-[#0D9488] text-sm font-medium px-3 py-1 rounded-full mb-6 border border-[#0D9488]/30">
            2~20실 개인 임대인을 위한 SaaS
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6 leading-tight">
            엑셀·카톡은 이제 그만.<br />
            <span className="text-[#0D9488]">5월 종소세까지 준비 완료</span>
          </h1>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            월세 입금 자동 확인 · 연체 카톡 알림 · 세무신고 자료 원클릭 생성
            <br />
            <strong className="text-white">호실당 ₩5,000</strong>으로 매달 수십 시간을 절감하세요
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/login"
              className="bg-[#0D9488] text-white px-8 py-3 rounded-xl font-semibold hover:bg-teal-700 transition-colors flex items-center justify-center gap-2"
            >
              무료로 시작하기 <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="bg-white/10 text-white border border-white/20 px-8 py-3 rounded-xl font-semibold hover:bg-white/20 transition-colors"
            >
              기능 살펴보기
            </a>
          </div>
          <p className="text-blue-200 text-sm mt-4">1~2실 영구 무료 · 카드 등록 불필요</p>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-[#1A365D] border-t border-white/10 py-6">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-3 gap-4 text-center">
          {[
            { value: '138만+', label: '개인 임대인 추정' },
            { value: '호실당 ₩5,000', label: '월 구독료' },
            { value: '연 ₩30만 절감', label: '세무사 대행료 대비' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-bold text-[#0D9488]">{s.value}</div>
              <div className="text-sm text-blue-200">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Pain Points */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1A365D] text-center mb-10">
            이런 불편함, 공감되시나요?
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              '매달 10~20명 입금 확인하느라 은행 앱 들락날락',
              '"오늘 월세가..." 임차인에게 말 꺼내기 민망한 상황',
              '5월 종소세 준비하느라 엑셀 작업에 밤 새우기',
              '수리비 영수증 잃어버려서 수백만원 공제 누락',
              '계약 만료 몰라서 묵시적 갱신으로 인상 기회 상실',
              '다가구 10실 엑셀 여러 개 관리하다 실수 연발',
            ].map((pain, i) => (
              <div key={i} className="flex items-start gap-3 bg-white p-4 rounded-xl border border-gray-100">
                <span className="text-[#C62828] mt-0.5 flex-shrink-0">✗</span>
                <span className="text-gray-700 text-sm">{pain}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1A365D] text-center mb-3">핵심 기능</h2>
          <p className="text-gray-500 text-center mb-12">3분 설정하고 평생 자동화</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <CreditCard className="w-6 h-6" />,
                title: '월세 입금 자동 확인',
                desc: '오픈뱅킹 연동으로 임차인 입금을 자동 매칭. 납부 확인 카톡까지 자동 발송.',
                color: 'text-teal-600',
                bg: 'bg-teal-50',
              },
              {
                icon: <Bell className="w-6 h-6" />,
                title: '연체 단계별 자동 알림',
                desc: 'D+1 리마인더 → D+7 공식 독촉까지 시스템이 대신 처리. 임대인은 D+14 이후만 개입.',
                color: 'text-red-600',
                bg: 'bg-red-50',
              },
              {
                icon: <FileText className="w-6 h-6" />,
                title: '세무신고 자료 원클릭',
                desc: '2월 사업장현황신고 + 5월 종합소득세 자료 자동 생성. 홈택스 입력값 그대로.',
                color: 'text-blue-600',
                bg: 'bg-blue-50',
              },
              {
                icon: <Clock className="w-6 h-6" />,
                title: '계약 만료·갱신 관리',
                desc: 'D-180·D-90·D-30 자동 알림. 묵시적 갱신 방지. 인상률 5% 한도 자동 계산.',
                color: 'text-orange-600',
                bg: 'bg-orange-50',
              },
              {
                icon: <TrendingUp className="w-6 h-6" />,
                title: '분리/종합과세 시뮬레이터',
                desc: '임대 수입 + 근로소득 입력 → 두 방식 예상세액 비교 → 유리한 쪽 자동 추천.',
                color: 'text-purple-600',
                bg: 'bg-purple-50',
              },
              {
                icon: <Shield className="w-6 h-6" />,
                title: '보증금 반환 관리',
                desc: '퇴거 체크리스트 + 공제액 자동 계산 + 반환 영수증 PDF 자동 발급.',
                color: 'text-navy-600',
                bg: 'bg-navy-50',
              },
            ].map((f) => (
              <div key={f.title} className="p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${f.bg} ${f.color} rounded-xl flex items-center justify-center mb-4`}>
                  {f.icon}
                </div>
                <h3 className="font-semibold text-[#1A365D] mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1A365D] text-center mb-3">요금제</h2>
          <p className="text-gray-500 text-center mb-12">세무사 대행료의 1/6 수준으로 시작</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                name: 'Free',
                price: '무료',
                sub: '영구 무료',
                features: ['1~2실', '기본 CRUD', '수동 입금 확인', '대시보드'],
                cta: '무료로 시작',
                highlighted: false,
              },
              {
                name: 'Starter',
                price: '₩14,900',
                sub: '/월 (3실 고정)',
                features: ['3실까지', '연체 자동 알림', '세무 자료', '카톡 알림톡'],
                cta: '시작하기',
                highlighted: false,
              },
              {
                name: 'Pro',
                price: '₩5,000',
                sub: '/호실·월 (4~20실)',
                features: ['전 기능', '오픈뱅킹 연동', '영수증 OCR', '분리/종합과세 시뮬레이터'],
                cta: '주력 플랜 시작',
                highlighted: true,
              },
              {
                name: 'Business',
                price: '₩3,500',
                sub: '/호실·월 (21실+)',
                features: ['Pro 전체', '부가세 신고', '전자계약서', '공인중개사 대행 모드'],
                cta: '문의하기',
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 border ${
                  plan.highlighted
                    ? 'border-[#0D9488] bg-[#0D9488] text-white shadow-lg scale-105'
                    : 'border-gray-200 bg-white'
                }`}
              >
                {plan.highlighted && (
                  <div className="text-xs font-semibold bg-white/20 text-white px-2 py-0.5 rounded-full inline-block mb-3">
                    주력 플랜
                  </div>
                )}
                <div className={`text-sm font-medium mb-1 ${plan.highlighted ? 'text-teal-100' : 'text-gray-500'}`}>
                  {plan.name}
                </div>
                <div className={`text-2xl font-bold mb-0.5 ${plan.highlighted ? 'text-white' : 'text-[#1A365D]'}`}>
                  {plan.price}
                </div>
                <div className={`text-xs mb-5 ${plan.highlighted ? 'text-teal-100' : 'text-gray-400'}`}>
                  {plan.sub}
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-white' : 'text-[#0D9488]'}`} />
                      <span className={plan.highlighted ? 'text-teal-50' : 'text-gray-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={`block text-center text-sm font-semibold py-2.5 rounded-lg transition-colors ${
                    plan.highlighted
                      ? 'bg-white text-[#0D9488] hover:bg-teal-50'
                      : 'bg-[#1A365D] text-white hover:bg-navy-800'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-400 mt-6">
            연간 결제 시 2개월 무료 · VAT 별도
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-[#1A365D] text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-4">지금 바로 시작하세요</h2>
          <p className="text-blue-200 mb-8">
            1~2실은 영구 무료. 카드 등록 없이 3분이면 첫 호실 등록 완료.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-[#0D9488] text-white px-8 py-3 rounded-xl font-semibold hover:bg-teal-700 transition-colors"
          >
            무료로 시작하기 <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-gray-400 text-sm">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#0D9488]" />
            <span className="text-white font-semibold">집주인노트</span>
            <span>| RentSmart</span>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">이용약관</a>
            <a href="#" className="hover:text-white transition-colors">개인정보처리방침</a>
            <a href="mailto:help@rentsmart.kr" className="hover:text-white transition-colors">고객지원</a>
          </div>
          <div className="text-xs">
            © 2026 집주인노트. 세무자료는 참고용이며 최종 신고는 본인/세무사 책임.
          </div>
        </div>
      </footer>
    </div>
  )
}
