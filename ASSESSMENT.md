# 미션 1-2 평가 근거 — NurseYong Note

과제명: 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기

배포: https://nurseyong-note.vercel.app  
검증 기록: [실제 배포 환경 CRUD 검증](docs/deployment-crud-verification.md)  
상세 설명 및 개념도: [README.md](README.md)

## 1~5. 필수 기능과 배포 검증

| 평가 | 실제 구현 및 근거 |
|---|---|
| #1 라우팅 | [App.jsx](src/App.jsx): 8개 경로. `/` 홈, `/about` 서비스 소개, `/login` 로그인, `/notes` 목록, `/notes/new` 등록, `/notes/:id` 상세, `/notes/:id/edit` 수정, `*` 404. MainLayout의 Outlet에서 본문 교체, ProtectedRoute에서 인증 검사. |
| #2 CRUD | [NoteCreatePage](src/pages/NoteCreatePage.jsx) insert → 목록, [useNotes](src/hooks/useNotes.js) select → 목록, [useNoteDetail](src/hooks/useNoteDetail.js) select → 상세/수정, [NoteEditPage](src/pages/NoteEditPage.jsx) update → 상세, [NoteDetailPage](src/pages/NoteDetailPage.jsx) delete → 목록. |
| #3 상태 UI | [NotesPage](src/pages/NotesPage.jsx), [NoteDetailPage](src/pages/NoteDetailPage.jsx), [NoteEditPage](src/pages/NoteEditPage.jsx), [StudyDashboard](src/components/StudyDashboard.jsx): 로딩/오류/빈 상태 공통 컴포넌트, 성공 시 데이터 표시. |
| #4 폼 | [NoteForm.jsx](src/components/NoteForm.jsx): 과목·제목·문제·정답 검증, 필드별 errors. 검증 실패 시 API 호출하지 않음. submitting으로 중복 제출 방지 UI 및 저장 중 표시, 요청 실패 시 submitError로 저장 오류 표시. |
| #5 배포 | Vercel Production에서 2026-12-18 실제 로그인 후 CRUD 4단계 검증 완료. [검증 상세 기록 및 캡처](docs/deployment-crud-verification.md). 등록 후 목록 1→2개, 상세 새로고침 후 내용 동일, 제목 수정 및 복습 완료 표시, 삭제 후 전체 1개 유지 및 테스트 제목 검색 결과 없음. |

## #6·#10. 커스텀 훅을 분리한 이유

- [useNotes.js](src/hooks/useNotes.js): 오답 목록 SELECT, notes/loading/error, 재요청 refetch를 한 곳에 캡슐화했습니다. NotesPage와 StudyDashboard에서 동일하게 호출하므로 목록 조회 및 오류 처리의 중복을 줄입니다. 각 호출은 독립적인 훅 상태를 가지며 UI는 반환값에 맞춰 표시만 담당합니다.
- [useNoteDetail.js](src/hooks/useNoteDetail.js): URL의 id 및 로그인 userId로 단일 오답을 조회합니다. NoteDetailPage와 NoteEditPage가 같은 조회·로딩·오류·재시도 로직을 공유합니다. 화면 코드는 상세 표시와 수정 제출에 집중합니다. 사용자·오답 ID 변경 시 이전 결과가 표시되지 않도록 key를 비교합니다.
- [useAuth.js](src/hooks/useAuth.js): AuthContext의 세션/사용자/로딩 상태 접근을 공통화합니다. Provider 누락 오류도 같은 방식으로 처리합니다.

## #7·#8·#9. 역할 분리와 재사용 컴포넌트

| 위치 | 책임 |
|---|---|
| src/pages | 라우트별 화면·이벤트·CRUD 제출/이동 |
| src/components | 반복 UI·폼·상태 표현 |
| src/hooks | 데이터 조회 및 인증 접근 로직·상태 |
| src/context | AuthProvider의 전역 인증 상태 |
| src/layouts | 공통 Header, Outlet, Footer |
| src/lib | Supabase 클라이언트 설정 |

재사용 가능한 UI 컴포넌트 9개와 실제 사용처:

| 컴포넌트 | 사용처·분리 이유 |
|---|---|
| Header | MainLayout에서 모든 경로 공통 헤더 유지 |
| Button | NoteForm 및 NoteDetailPage 등에서 변형·비활성화·클릭 처리 재사용 |
| Input | NoteForm의 제목, 문제, 정답, 해설 등 서로 다른 입력 필드에 props 전달 |
| NoteCard | NotesPage와 StudyDashboard의 오답 카드 |
| NoteForm | NoteCreatePage·NoteEditPage의 공통 입력/검증, onSubmit만 다르게 주입 |
| Loading | HomePage, NotesPage, NoteDetailPage, NoteEditPage, StudyDashboard |
| ErrorState | NotesPage, NoteDetailPage, NoteEditPage, StudyDashboard의 오류/재시도 |
| EmptyState | NotesPage, NoteDetailPage, NoteEditPage, StudyDashboard의 데이터 없음 |
| StatCard | StudyDashboard에서 전체·복습 필요·복습 완료 통계 표시 |

## #11. Props와 State 차이 및 상태 위치

**Props**는 부모가 자식에게 전달하는 값·함수이며 자식이 직접 변경하지 않습니다. **State**는 컴포넌트가 보관하는 상태로 setter로 갱신하면 다시 렌더링됩니다.

- [NoteForm](src/components/NoteForm.jsx)의 `values/errors/submitting/submitError`가 폼 state입니다. [Input](src/components/Input.jsx)에는 `value/onChange/error`를 props로 전달합니다. 입력 이벤트는 부모 `handleChange → setValues`를 호출해 state를 갱신하고, 다음 렌더에서 값이 자식에게 내려옵니다. 여러 필드의 공동 검증을 위해 부모 폼에 상태를 둡니다.
- [NotesPage](src/pages/NotesPage.jsx)의 `search/filter`는 목록 전용 state입니다. setter 호출 후 `useMemo`가 목록·검색어·필터에 맞게 결과를 계산하고 NoteCard에 note를 props로 전달합니다.
- [AuthProvider](src/context/AuthProvider.jsx)의 `session/loading`은 인증에 의존하는 헤더·보호 라우트·조회 훅에서 공유하므로 Context로 제공합니다. 단방향 값 전달, 이벤트 콜백을 통한 상태 변경입니다.

## #12. useEffect의 실행 시점과 의존성

- [useNotes.js](src/hooks/useNotes.js): 최초 마운트 이후 또는 `[userId, requestId]` 변경 시 실행합니다. userId가 없으면 요청하지 않습니다. userId 변경은 사용자별 조회, requestId 증가는 refetch에 의한 재조회입니다. 검색어/필터 변경은 기존 데이터를 계산하므로 조회 Effect 의존성이 아닙니다.
- [useNoteDetail.js](src/hooks/useNoteDetail.js): `[id, userId, key, requestId]`가 변경될 때 단일 오답을 다시 조회합니다. id와 userId가 있어야 요청합니다.
- 두 조회 훅 모두 cleanup에서 `active = false`로 설정합니다. 의존성이 바뀌기 전 또는 언마운트 시 이전 Effect 결과의 state 반영을 막습니다. 실제 네트워크 취소는 아닙니다.
- AuthProvider의 `useEffect(..., [])`는 인증 변경 구독을 설정하며 cleanup에서 unsubscribe 합니다.

## #13·#14. 비동기 상태와 렌더링 변화

| 상태 | 조건과 렌더링 |
|---|---|
| 로딩 | loading=true → Loading |
| 실패 | loading=false, error 존재 → ErrorState, 재시도 refetch |
| 빈 상태 | 성공했지만 목록 0개, 검색 결과 0개 또는 상세 note가 null → EmptyState |
| 성공 | 조회 결과 존재 → NotesPage NoteCard 목록, NoteDetailPage 상세 내용 |

[NotesPage.jsx](src/pages/NotesPage.jsx)에서 검색어 입력 → setSearch → filteredNotes와 목록 변경, 필터 선택 → setFilter → 목록 변경. [NoteForm.jsx](src/components/NoteForm.jsx)에서 유효성 검증 실패 → setErrors → 메시지 표시, 정상 제출 → setSubmitting(true) → 버튼/필드 비활성화. [NoteDetailPage.jsx](src/pages/NoteDetailPage.jsx)에서 삭제 버튼 → setConfirmDelete(true) → 확인 UI 렌더링. 모두 state 변경에 따른 조건부 렌더링 사례입니다.

## #15. 라우팅 → 컴포넌트 → 상태 → 이벤트 → 렌더링

오답 등록 실제 기능 흐름:

1. Header의 NavLink 클릭 → App.jsx의 `/notes/new` 매칭 → ProtectedRoute 인증 → MainLayout의 Outlet에서 NoteCreatePage 렌더링.
2. NoteCreatePage가 NoteForm에 `onSubmit={handleCreate}`를 props로 전달.
3. NoteForm의 Input 입력 → onChange → handleChange → setValues → 입력 state 갱신 → 새 값 렌더링.
4. 저장 버튼 → handleSubmit → validate → errors 표시 또는 submitting 활성화.
5. 성공적인 유효성 검사 → onSubmit(payload) → NoteCreatePage.handleCreate → Supabase insert. 요청 실패는 폼 submitError로 표시.
6. 저장 성공 → navigate('/notes') → NotesPage 렌더링 → useNotes의 useEffect가 select 요청 → notes/loading 상태 갱신 → NoteCard 목록 렌더링. 화면 문서 전체를 다시 로드하지 않고 본문이 전환됩니다.

## #16. Supabase 선택 이유 및 실제 연동 어려움

**선택 이유:** LocalStorage는 기기별 저장이라 기기 간 공유 및 사용자별 서버 접근 제어에 부족합니다. 별도의 백엔드 구축은 인증·서버·DB 운영 부담이 있습니다. Supabase는 PostgreSQL, 데이터 API, Auth를 함께 제공하고 RLS로 로그인한 사용자 자신의 오답만 접근하도록 제한할 수 있어 React 과제의 CRUD와 인증 구현에 적합했습니다.

**실제 연동 어려움 1:** PowerShell에 `VITE_SUPABASE_URL=...`과 `VITE_SUPABASE_PUBLISHABLE_KEY=...`을 명령어처럼 입력해 `CommandNotFoundException`이 발생했습니다. 설정 파일 문법과 셸 명령어를 혼동했습니다. React + Vite 설정을 선택하고 프로젝트 루트에 `.env.local`을 생성·저장한 뒤 개발 서버를 재시작했습니다. [supabase.js](src/lib/supabase.js)는 import.meta.env로 값을 읽어 createClient를 호출하고 누락 시 명시적인 오류를 냅니다. 이후 로컬 로그인 성공을 확인했습니다.

**실제 연동 어려움 2:** Git에서 제외하는 `.env.local` 값은 Vercel에 자동 전달되지 않습니다. Vercel 프로젝트의 Environment Variables에 같은 변수명을 별도 설정하고 배포했습니다. 실제 배포 사이트에서 로그인 및 CRUD를 검증했습니다.

[.env.example](.env.example), [.gitignore](.gitignore), [supabase.js](src/lib/supabase.js), [schema.sql](supabase/schema.sql)이 관련 근거입니다. RLS는 SELECT/INSERT/UPDATE/DELETE 모두 auth.uid()와 user_id를 비교하며 anon 권한을 제거했습니다. 다른 계정 간 권한 격리와 강제 네트워크 오류는 이번 실제 실행 검증 범위에 포함하지 않았습니다.
