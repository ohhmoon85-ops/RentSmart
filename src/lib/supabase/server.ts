// 데모 모드: Supabase 미연결 — 실제 배포 후 활성화
export function createClient() {
  throw new Error('Supabase not connected in demo mode')
}
