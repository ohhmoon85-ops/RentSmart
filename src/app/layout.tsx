import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '집주인노트 — 엑셀·카톡은 이제 그만',
  description: '개인 임대인을 위한 월세 관리·연체 알림·세무신고 자료 자동화 SaaS. 호실당 ₩5,000으로 시작하세요.',
  keywords: '월세관리, 임대관리, 종합소득세, 임대소득세, 집주인, 임대인, 연체관리',
  openGraph: {
    title: '집주인노트',
    description: '월세 입금 자동 확인, 연체 카톡 알림, 5월 종소세 자료 원클릭',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
