# 📒 인턴 업무일지

매일 업무를 기록하는 개인용 사이트입니다. Next.js(Vercel) + Supabase(DB·로그인).

## 기능
- 이메일 + 비밀번호로 로그인, 본인 기록만 보임 (Supabase RLS)
- 하루에 프로젝트별로 여러 건 기록: 오늘 한 일 / 주요 수치 / 배운 점 / 어려웠던 점 / 내일 할 일 / 근무 시간 / 태그
- 입력을 멈추면 1.5초 뒤 자동 저장
- 새 기록을 추가하면 같은 프로젝트의 직전 '내일 할 일'을 '오늘 한 일' 초안으로 불러옴
- 날짜별 목록 + 검색
- **기간 요약**: 날짜나 기간을 고르면 Claude가 핵심 성과·주요 수치·프로젝트별 진행을 정리 (`ANTHROPIC_API_KEY` 필요)
- Claude 채팅에서 "오늘 업무일지 마무리해줘" → Supabase 커넥터로 바로 기록 (🤖 표시)

## 설정
1. Supabase SQL Editor에서 `supabase/migrations/0001_work_entries.sql` 실행 (이미 적용됨)
2. Vercel에서 이 저장소를 Import하고 환경변수 등록
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `ANTHROPIC_API_KEY` (선택, 기간 요약용)
3. Supabase > Authentication > URL Configuration
   - Site URL: Vercel 주소
   - Redirect URLs: `https://<vercel 주소>/auth/callback`
4. 본인 이메일로 한 번 로그인한 뒤, Authentication > Sign In / Providers 에서 "Allow new users to sign up"을 끄면 나만 쓰는 사이트가 됩니다

## 로컬 실행
```bash
cp .env.example .env.local   # 값 입력
npm install
npm run dev
```
