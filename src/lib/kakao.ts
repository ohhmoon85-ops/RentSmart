// 카카오 비즈메시지 (알림톡) 발송 유틸리티

interface AlimtalkParams {
  phone: string        // 수신자 전화번호 (01012345678)
  templateCode: string // 카카오 알림톡 템플릿 코드
  variables: Record<string, string> // 템플릿 변수
}

interface KakaoResponse {
  success: boolean
  message_id?: string
  error?: string
}

// ---- 알림톡 템플릿 코드 (카카오 비즈니스 등록 후 발급) ------
export const KAKAO_TEMPLATES = {
  PAYMENT_REMINDER_D3:  'RENT_D3',   // D-3 납부 예정 알림
  PAYMENT_DUE_DAY:      'RENT_D0',   // 납부일 당일 알림
  OVERDUE_D1:           'RENT_OD1',  // 연체 1일 (임차인)
  OVERDUE_D3_OWNER:     'RENT_OD3O', // 연체 3일 (임대인)
  OVERDUE_D7:           'RENT_OD7',  // 연체 7일 공식독촉 (임차인)
  OVERDUE_D14_OWNER:    'RENT_OD14', // 연체 14일 법적안내 (임대인)
  PAYMENT_RECEIPT:      'RENT_PAY',  // 납부 완료 영수증 (임차인)
  CONTRACT_EXPIRE_D180: 'CONT_D180', // 계약만료 D-180
  CONTRACT_EXPIRE_D90:  'CONT_D90',  // 계약만료 D-90
  CONTRACT_EXPIRE_D30:  'CONT_D30',  // 계약만료 D-30
} as const

// ---- 알림톡 발송 (서버사이드 전용) --------------------------
export async function sendAlimtalk(params: AlimtalkParams): Promise<KakaoResponse> {
  const apiKey = process.env.KAKAO_BIZM_API_KEY
  const senderKey = process.env.KAKAO_SENDER_KEY

  if (!apiKey || !senderKey) {
    console.warn('[Kakao] API 키 미설정 — 발송 스킵')
    return { success: false, error: 'API 키 미설정' }
  }

  try {
    // 카카오 비즈메시지 API 엔드포인트 (솔라피 등 중계사 사용 권장)
    // 실제 운영 시 솔라피(https://solapi.com) 또는 KakaoTalk 비즈메시지 직접 연동
    const response = await fetch('https://api.solapi.com/messages/v4/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `HMAC-SHA256 apiKey=${apiKey}, date=${new Date().toISOString()}, salt=random_salt, signature=computed_hmac`,
      },
      body: JSON.stringify({
        message: {
          to: params.phone,
          from: process.env.KAKAO_SENDER_NUMBER,
          kakaoOptions: {
            pfId: senderKey,
            templateId: params.templateCode,
            variables: params.variables,
          },
        },
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      return { success: false, error }
    }

    const data = await response.json()
    return { success: true, message_id: data.groupId }
  } catch (err) {
    console.error('[Kakao] 발송 오류:', err)
    return { success: false, error: String(err) }
  }
}

// ---- 알림 메시지 템플릿 빌더 --------------------------------
export function buildPaymentReminderMsg(params: {
  unitNumber: string
  buildingName: string
  year: number
  month: number
  amount: number
  bankName: string
  accountNumber: string
  daysUntilDue: number
}) {
  const { unitNumber, buildingName, year, month, amount, bankName, accountNumber, daysUntilDue } = params
  const amountStr = new Intl.NumberFormat('ko-KR').format(amount)
  if (daysUntilDue === 0) {
    return `[집주인노트] ${buildingName} ${unitNumber}호 ${year}년 ${month}월 월세 납부일입니다.\n\n납부금액: ₩${amountStr}\n계좌: ${bankName} ${accountNumber}\n\n납부 후 자동 확인됩니다.`
  }
  return `[집주인노트] ${buildingName} ${unitNumber}호\n\n${daysUntilDue}일 후 월세 납부 예정입니다.\n\n${year}년 ${month}월 납부금액: ₩${amountStr}\n계좌: ${bankName} ${accountNumber}`
}

export function buildOverdueMsg(params: {
  unitNumber: string
  buildingName: string
  overdueDays: number
  amount: number
  isOfficial?: boolean
}) {
  const { unitNumber, buildingName, overdueDays, amount, isOfficial } = params
  const amountStr = new Intl.NumberFormat('ko-KR').format(amount)

  if (overdueDays === 1) {
    return `[집주인노트] ${buildingName} ${unitNumber}호\n\n월세 납부가 확인되지 않았습니다.\n이미 납부하셨다면 잠시 후 자동 반영됩니다.\n\n미납금액: ₩${amountStr}`
  }
  if (isOfficial && overdueDays >= 7) {
    return `[집주인노트] ${buildingName} ${unitNumber}호\n\n월세 납부일로부터 ${overdueDays}일이 경과하였습니다.\n\n미납금액: ₩${amountStr}\n\n빠른 시일 내 납부 부탁드립니다.\n계속 미납 시 법적 절차가 진행될 수 있습니다.`
  }
  return `[집주인노트] ${buildingName} ${unitNumber}호 월세 ${overdueDays}일 연체\n미납금액: ₩${amountStr}`
}

export function buildPaymentReceiptMsg(params: {
  unitNumber: string
  buildingName: string
  year: number
  month: number
  amount: number
  paidDate: string
}) {
  const { unitNumber, buildingName, year, month, amount, paidDate } = params
  const amountStr = new Intl.NumberFormat('ko-KR').format(amount)
  return `[집주인노트] ${buildingName} ${unitNumber}호\n\n${year}년 ${month}월 월세 입금 확인되었습니다.\n\n납부금액: ₩${amountStr}\n납부일: ${paidDate}\n\n감사합니다.`
}
