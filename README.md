# NurseYong Note — 간호용용 오답노트

> 간호사 국가고시 합격을 위한 개인 맞춤형 오답 관리 서비스

<br>

## 1. 프로젝트 소개

CODYSSEY AI/SW 기초 과정의 웹 기초와 프론트엔드
미션 1-2 프로젝트입니다.

간호학 전공 학생이 국가고시를 준비하면서 틀린 문제를
등록하고, 학습 및 복습 현황을 관리할 수 있는
React 기반 SPA를 구현했습니다.

- 개발자: 용용
- 배포 URL: https://nurseyong-note.vercel.app
- GitHub: https://github.com/yongstyongst/basic-1-2

<br>

## 2. 기술 스택

| 기술 | 버전 | 활용 목적 |
|---|---|---|
| React | 19.3.1 | UI 및 컴포넌트 구성 |
| Vite | 8.x | 개발 서버 및 빌드 |
| React Router | 7.18.8 | SPA 라우팅 |
| JavaScript | ES Module | 프로그래밍 언어 |
| Supabase JS | 2.120.1 | 원격 DB 및 인증 |
| PostgreSQL | Supabase | 오답 데이터 저장 |
| CSS | Pure CSS | 반응형 UI |
| ESLint | 10.x | 코드 품질 검사 |
| Vercel | - | 서비스 배포 |
| Git / GitHub | - | 버전 관리 |

버전은 package.json의 의존성 선언을 기준으로 작성했습니다.

<br>

## 3. 주요 기능

- 사용자 로그인 및 로그아웃
- 사용자별 오답 데이터 관리
- 오답 등록, 조회, 수정, 삭제
- 제목 및 과목 검색
- 복습 완료 여부 필터링
- 학습 현황 대시보드
- 복습 진행률 계산
- 로딩, 오류, 빈 데이터 상태 처리
- 필수값 검증 및 제출 상태 표시
- 반응형 화면 및 페이지 진입 애니메이션

<br>

## 4. 시스템 아키텍처

```mermaid
flowchart LR
    U[사용자] <--> R[React SPA]
    R <--> S[Supabase API]
    S <--> D[(PostgreSQL)]
    R <--> A[Supabase Auth]
    G[GitHub] --> V[Vercel]
    V --> R
```

별도의 백엔드 서버를 구축하지 않고,
Supabase의 데이터 API와 인증 기능을 활용했습니다.

<br>

## 5. 프로젝트 구조

```text
src/
├── components/
│   ├── Header.jsx
│   ├── Button.jsx
│   ├── Input.jsx
│   ├── NoteCard.jsx
│   ├── NoteForm.jsx
│   ├── Loading.jsx
│   ├── ErrorState.jsx
│   ├── EmptyState.jsx
│   ├── ProtectedRoute.jsx
│   ├── StatCard.jsx
│   └── StudyDashboard.jsx
├── pages/
│   ├── HomePage.jsx
│   ├── LoginPage.jsx
│   ├── NotesPage.jsx
│   ├── NoteDetailPage.jsx
│   ├── NoteCreatePage.jsx
│   ├── NoteEditPage.jsx
│   ├── AboutPage.jsx
│   └── NotFoundPage.jsx
├── context/
│   ├── AuthContext.js
│   └── AuthProvider.jsx
├── hooks/
│   ├── useAuth.js
│   ├── useNotes.js
│   └── useNoteDetail.js
├── layouts/
│   └── MainLayout.jsx
├── lib/
│   └── supabase.js
├── App.jsx
├── main.jsx
└── index.css
```

라우트 단위 화면, 재사용 UI, 데이터 조회,
전역 인증 상태를 각각의 역할에 따라 분리했습니다.

<br>

## 6. 라우팅 구조

| URL | 페이지 | 접근 권한 |
|---|---|---|
| `/` | 홈 및 학습 대시보드 | 공개 |
| `/login` | 로그인 | 공개 |
| `/notes` | 오답 목록 | 로그인 |
| `/notes/new` | 오답 등록 | 로그인 |
| `/notes/:id` | 오답 상세 | 로그인 |
| `/notes/:id/edit` | 오답 수정 | 로그인 |
| `/about` | 서비스 소개 | 공개 |
| `*` | Not Found | 공개 |

```mermaid
flowchart TD
    A[App] --> B[MainLayout]
    B --> C[HomePage]
    B --> D[LoginPage]
    B --> E[AboutPage]
    B --> F[ProtectedRoute]
    F --> G[NotesPage]
    G --> H[NoteDetailPage]
    F --> I[NoteCreatePage]
    H --> J[NoteEditPage]
    B --> K[NotFoundPage]
```

React Router의 BrowserRouter와 Outlet을 활용하여
공통 헤더를 유지하면서 본문 화면을 전환합니다.

<br>

## 7. 재사용 컴포넌트 설계

| 컴포넌트 | Props | 역할 |
|---|---|---|
| Header | title | 공통 헤더 |
| Button | children, variant, disabled, onClick | 공통 버튼 |
| Input | label, value, onChange, error | 입력 필드 |
| NoteCard | note | 오답 카드 |
| NoteForm | initialValues, onSubmit, submitLabel | 등록·수정 폼 |
| Loading | message | 로딩 표시 |
| ErrorState | message, onRetry | 오류 및 재시도 |
| EmptyState | message, children | 빈 상태 표시 |
| StatCard | label, value, theme | 학습 통계 카드 |

동일한 UI를 페이지마다 다시 작성하지 않고,
Props를 전달하여 재사용하도록 구성했습니다.

특히 NoteForm은 등록과 수정 페이지에서 공통으로
사용하며, 각각 다른 제출 이벤트를 전달받습니다.

```mermaid
flowchart TD
    A[NoteCreatePage] --> C[NoteForm]
    B[NoteEditPage] --> C
    C --> D[입력 및 유효성 검증]
    D --> E{전달받은 onSubmit}
    E --> F[Insert]
    E --> G[Update]
```

<br>

## 8. 상태 관리 설계

| 상태 | 관리 위치 | 관리 이유 |
|---|---|---|
| 폼 입력값 | NoteForm | 해당 폼에서만 필요 |
| 검색어 | NotesPage | 목록 화면 전용 |
| 복습 필터 | NotesPage | 목록 화면 전용 |
| 목록 데이터 | useNotes | 조회 로직 재사용 |
| 상세 데이터 | useNoteDetail | 상세·수정 화면 재사용 |
| 로그인 정보 | AuthContext | 여러 화면에서 공유 |
| 로딩 및 오류 | 커스텀 훅 | 비동기 요청 상태 관리 |

Props는 상위 컴포넌트가 하위 컴포넌트에 전달하는
데이터이며, State는 컴포넌트 내부에서 관리하는
변경 가능한 상태입니다.

### 이벤트와 리렌더링

```mermaid
flowchart LR
    A[사용자 이벤트] --> B[setState]
    B --> C[React 리렌더링]
    C --> D[화면 업데이트]
```

적용 사례:

1. 검색어 입력 → 검색어 State 변경 → 목록 재계산
2. 복습 필터 선택 → 필터 State 변경 → 목록 변경
3. 폼 입력 및 제출 → 유효성 검증 → 오류 또는 저장 결과 표시
4. 로그인 및 로그아웃 → 세션 변경 → 네비게이션 변경
5. 삭제 버튼 클릭 → 확인 상태 변경 → 삭제 확인 UI 표시

<br>

## 9. 비동기 처리

useEffect를 사용하여 컴포넌트가 마운트되거나
사용자 ID, 상세 ID, 재요청 번호 등이 변경될 때
데이터를 조회합니다.

```mermaid
flowchart TD
    A[데이터 조회 요청] --> B[Loading]
    B --> C[Supabase API]
    C --> D{조회 결과}
    D -->|오류| E[ErrorState]
    E -->|재시도| A
    D -->|데이터 없음| F[EmptyState]
    D -->|데이터 존재| G[NoteCard 또는 상세 화면]
```

useEffect의 정리 함수에서 이전 요청의 결과가
현재 화면 상태를 변경하지 않도록 처리했습니다.

<br>

## 10. CRUD 구현

| 기능 | Supabase 메서드 | 처리 결과 |
|---|---|---|
| Create | insert() | 오답 등록 후 목록 이동 |
| Read | select() | 목록 및 상세 조회 |
| Update | update() | 오답 수정 후 상세 이동 |
| Delete | delete() | 확인 후 삭제 및 목록 이동 |

모든 오답 데이터는 브라우저의 임시 저장소가 아닌
Supabase PostgreSQL에 저장합니다.

<br>

## 11. 데이터베이스 구조

테이블명: notes

| 컬럼 | 자료형 | 설명 |
|---|---|---|
| id | UUID | 오답 고유 식별자 |
| user_id | UUID | 사용자 식별자 |
| subject | TEXT | 간호학 과목 |
| title | TEXT | 오답 제목 |
| question | TEXT | 문제 내용 |
| my_answer | TEXT | 선택한 답 |
| correct_answer | TEXT | 정답 |
| explanation | TEXT | 해설 |
| is_reviewed | BOOLEAN | 복습 완료 여부 |
| created_at | TIMESTAMPTZ | 생성 일시 |
| updated_at | TIMESTAMPTZ | 수정 일시 |

<br>

## 12. 보안 및 인증

- Supabase Auth를 이용한 이메일·비밀번호 인증
- Context API를 이용한 로그인 상태 관리
- ProtectedRoute를 이용한 보호 라우트
- RLS를 통한 사용자별 접근 권한 제한
- 환경변수 파일 Git 추적 제외
- Publishable Key 사용
- Secret Key 및 DB 비밀번호 미포함

프론트엔드의 보호 라우트는 사용자 경험을 위한
접근 제어이며, 실제 데이터 접근 권한은
Supabase RLS 정책을 통해 검증합니다.

<br>

## 13. 성능 최적화

NotesPage에서 useMemo를 이용하여 검색 및
복습 상태 필터링 결과를 메모이제이션했습니다.

의존성 배열:

```javascript
[notes, search, filter]
```

해당 값이 변경되는 경우 필터링 결과를 다시 계산합니다.

현재 데이터 규모에서는 성능 개선 효과가 크지 않을
수 있으나 React의 메모이제이션 원리를 적용했습니다.

<br>

## 14. 보너스 과제 구현

필수 기능 외에도 전역 상태 관리, 메모이제이션을 통한 성능 최적화,
사용자 인증 및 보호 라우트를 구현했습니다.

| 보너스 항목 | 구현 기술 | 구현 내용 |
|---|---|---|
| 전역 상태 관리 | Context API, Custom Hook | 로그인 세션과 사용자 정보를 여러 컴포넌트에서 공유 |
| 성능 최적화 | useMemo | 오답 목록의 검색·복습 상태 필터링 결과 재사용 |
| 인증 및 접근 제어 | Supabase Auth, ProtectedRoute, RLS | 로그인 사용자만 오답 관리 페이지에 접근하고 자신의 데이터만 조회·변경 |

### 14-1. Context API를 활용한 전역 상태 관리

- AuthProvider에서 로그인 세션, 사용자 정보, 인증 로딩 상태를 관리합니다.
- Supabase의 `onAuthStateChange`를 구독하여 인증 상태 변경을 반영합니다.
- `useAuth` 커스텀 훅을 통해 필요한 컴포넌트에서 인증 정보를 공유하여 prop drilling을 줄입니다.

**구현 파일:** [AuthProvider.jsx](src/context/AuthProvider.jsx) · [AuthContext.js](src/context/AuthContext.js) · [useAuth.js](src/hooks/useAuth.js)

**확인 방법:** 로그인과 로그아웃 시 헤더 메뉴와 보호 페이지 접근 상태가 함께 변경되는지 확인합니다.

<br>

### 14-2. useMemo를 활용한 성능 최적화

- 오답 목록, 검색어, 복습 상태 필터를 의존성으로 지정합니다.
- 세 값이 변하지 않을 때 기존 필터링 결과를 재사용하여 불필요한 목록 재계산을 줄입니다.
- 데이터 규모에 따라 효과가 달라질 수 있으며, 별도의 성능 측정 수치는 제시하지 않습니다.

**구현 파일:** [NotesPage.jsx](src/pages/NotesPage.jsx)

**확인 방법:** 검색어와 복습 상태 필터가 모두 반영되는지 확인하고, 소스 코드에서 `useMemo` 및 의존성 배열을 검토합니다.

<br>

### 14-3. Supabase Auth를 활용한 사용자 인증

- 이메일과 비밀번호로 로그인하고 로그아웃할 수 있습니다.
- ProtectedRoute에서 인증 상태를 검사하고, 로그인하지 않은 사용자를 로그인 페이지로 이동시킵니다.
- 데이터베이스의 RLS 정책으로 로그인한 사용자가 자신의 오답만 조회·등록·수정·삭제하도록 제한합니다.

**구현 파일:** [LoginPage.jsx](src/pages/LoginPage.jsx) · [Header.jsx](src/components/Header.jsx) · [ProtectedRoute.jsx](src/components/ProtectedRoute.jsx) · [schema.sql](supabase/schema.sql)

**확인 방법:** 로그아웃 상태에서 `/notes`에 직접 접근하여 로그인 페이지로 이동하는지 확인합니다. 로그인 후에는 오답 관리 기능을 확인할 수 있으며, 두 개의 평가용 계정을 이용하면 사용자별 데이터 격리도 검증할 수 있습니다.

<br>

## 15. 반응형 디자인

| 브레이크포인트 | 주요 변경 사항 |
|---|---|
| 768px 이하 | 콘텐츠 및 헤더 여백 축소 |
| 480px 이하 | 통계 카드 1열 배치, 필터 세로 배치 |

화면 크기에 따라 콘텐츠의 가독성과 입력 편의성을
유지하기 위해 CSS 미디어 쿼리를 적용했습니다.

페이지 진입 애니메이션과
prefers-reduced-motion을 함께 적용했습니다.

<br>

## 16. 로컬 실행 방법

### 저장소 복제

```bash
git clone https://github.com/yongstyongst/basic-1-2.git
cd basic-1-2
npm install
```

### 환경변수 설정

프로젝트 최상위 폴더에 .env.local 파일을 생성합니다.

```dotenv
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

직접 구축한 Supabase 프로젝트를 사용할 경우에는
notes 테이블, CRUD 권한 및 RLS 정책을 구성하고
Authentication에서 사용자를 생성해야 합니다.

### 실행

```bash
npm run dev
```

접속 주소: http://localhost:5173

Windows PowerShell 환경에서 npm.ps1 실행이
제한된 경우 npm.cmd를 사용할 수 있습니다.

### 코드 검사 및 빌드

```bash
npm run lint
npm run build
npm run preview
```

<br>

## 17. 배포

Vercel과 GitHub 저장소를 연동했습니다.

- Framework: Vite
- Build Command: npm run build
- Output Directory: dist
- Production Branch: main

vercel.json의 rewrite 설정을 통해
SPA의 상세 경로에 직접 접속하거나 새로고침해도
React Router가 해당 경로를 처리하도록 구성했습니다.

<br>

## 18. 평가 방법

평가용 계정은 별도로 제공합니다.

1. 배포 주소 접속
2. 평가용 계정으로 로그인
3. 오답 등록 및 목록 조회
4. 오답 상세 조회
5. 오답 수정 및 복습 상태 변경
6. 검색 및 필터 기능 확인
7. 오답 삭제
8. 로그아웃 및 보호 라우트 확인
9. 잘못된 URL 접근 시 Not Found 확인

<br>

## 19. 향후 개선 사항

- 일반 사용자 회원가입 및 비밀번호 재설정
- 과목별 상세 학습 통계
- 오답 복습 주기 설정
- 다크모드
- CBT 방식의 오답 문제풀이
- 자동화 테스트 추가

<br>

## 20. 프로젝트 회고

간호학 학습에 활용할 수 있는 웹 서비스를 개발하면서
React의 컴포넌트 구조와 상태 관리,
비동기 데이터 처리 및 SPA 라우팅의 원리를 학습했습니다.

특히 사용자 이벤트가 상태 변경으로 이어지고,
변경된 상태가 화면에 반영되는 과정을
실제 서비스에서 구현할 수 있었습니다.