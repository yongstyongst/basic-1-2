import { createClient } from '@supabase/supabase-js';

// Supabase 선택 이유: PostgreSQL + Auth + Data API로 별도 백엔드 구축 없이
// 지속적 저장과 사용자별 CRUD를 구현하고 RLS로 접근 범위를 제한할 수 있다.
// 실제 연동 문제: PowerShell에 VITE_ 환경변수 설정을 명령어로 붙여넣어
// CommandNotFoundException 발생. 루트 .env.local에 기록하고 Vite를 재시작해 해결했다.
// Vercel은 로컬 .env.local을 가져오지 않으므로 Environment Variables에 별도 설정했다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase 환경변수가 설정되지 않았습니다.');
}

export const supabase = createClient(supabaseUrl, supabaseKey);