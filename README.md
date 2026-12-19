# NurseYong Note — 간호용용 오답노트

> 간호사 국가고시 합격을 위한 개인 맞춤형 오답 관리 서비스

<br>

## 1. 프로젝트 소개

CODYSSEY AI/SW 기초 과정의 웹 기초와 프론트엔드
미션 1-2 프로젝트입니다.

**과제명:** 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기

간호학 전공 학생이 국가고시를 준비하면서 틀린 문제를
등록하고, 학습 및 복습 현황을 관리할 수 있는
React 기반 SPA를 구현했습니다.

- 개발자: 용용
- 배포 URL: https://nurseyong-note.vercel.app
- GitHub: https://github.com/yongstyongst/basic-1-2

<br>

### 핵심 학습 및 평가 근거

[16개 평가 항목별 구현 근거 요약 (ASSESSMENT.md)](ASSESSMENT.md) · [실제 배포 CRUD 검증](docs/deployment-crud-verification.md)

| 평가 핵심 | 실제 구현 및 분리 이유 |
|---|---|
| 커스텀 훅 (#6·#10) | [useNotes](src/hooks/useNotes.js)는 목록·대시보드, [useNoteDetail](src/hooks/useNoteDetail.js)은 상세·수정 화면에서 조회, 로딩, 오류, 재시도를 공통화해 중복을 줄임. UI와 데이터 로직을 분리. |
| Props와 State (#11) | [NoteForm](src/components/NoteForm.jsx)이 values/errors를 state로 관리하고 [Input](src/components/Input.jsx)에 value/onChange를 props로 전달. 입력 이벤트 → 부모 setValues → 다시 렌더링. 검색·필터는 NotesPage, 인증은 AuthProvider의 Context에 둠. |
| useEffect (#12) | 최초 마운트 후 및 의존성 변경 시 조회. useNotes의 `[userId, requestId]`로 사용자 변경·재시도에 대응, useNoteDetail은 id와 key도 포함. cleanup에서 active=false로 이전 응답 반영 방지. 검색·필터는 API 재요청 없음. |
| 기능 전체 흐름 (#15) | App의 /notes/new → NoteCreatePage → NoteForm 렌더 → onChange/setValues → handleSubmit/validate → Supabase insert → navigate('/notes') → useNotes 조회 → NoteCard 렌더링. |
| Supabase (#16) | 인증·PostgreSQL·Data API·RLS로 기기 간 저장 및 사용자별 관리. PowerShell에서 VITE 설정값을 명령어로 입력하여 CommandNotFoundException 발생 → .env.local 파일에 저장하고 Vite 재시작 → 로컬 로그인 확인. Vercel에는 환경변수 별도 등록 후 배포 및 CRUD 검증. |

<br>

## 2. 핵심 과제 구현 — SPA와 부드러운 화면 전환

**미션 1-2 과제: 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기**

이 프로젝트의 핵심은 단순히 여러 페이지를 만드는 것이 아니라,
React Router를 사용하여 브라우저 문서 전체를 다시 불러오지 않고
사용자의 메뉴 선택에 따라 화면을 전환하는 SPA(Single Page Application)를 구현하는 것입니다.
여기에 CSS 진입 애니메이션을 적용하여 자연스러운 전환 효과를 제공합니다.

<br>

### 2-1. SPA와 MPA의 차이

![MPA는 페이지 이동 시 새 HTML 문서를 요청해 전체 화면을 다시 로드하고, NurseYong Note의 SPA는 React Router로 URL을 변경하고 공통 헤더와 푸터를 유지한 채 본문을 교체합니다.](docs/images/spa-mpa-comparison.png)

| 비교 항목 | MPA | SPA (본 프로젝트) |
|---|---|---|
| 페이지 이동 | 새 HTML 문서 요청 | 클라이언트 라우팅 |
| 화면 갱신 | 문서 전체를 다시 로드 | 현재 앱에서 필요한 화면을 변경 |
| 공통 레이아웃 | 페이지 이동 시 다시 구성 | Header와 Footer 유지 |
| 데이터 처리 | 구현 방식에 따라 서버에서 제공 | 필요한 데이터를 Supabase API로 비동기 조회 |

SPA도 최초 접속 시 HTML과 JavaScript 등의 파일을 불러오며,
화면에 필요한 오답 데이터는 별도로 서버에 요청합니다.
따라서 SPA는 서버 통신이 없는 방식이 아니라,
메뉴 이동 시 문서 전체를 다시 로드하지 않는 방식입니다.

<br>

### 2-2. 화면 전환 시 유지되는 영역과 변경되는 영역

로그인한 사용자가 홈에서 오답노트 메뉴를 선택하는 상황입니다.

![홈에서 오답노트 메뉴를 클릭하면 공통 MainLayout의 Header와 Footer는 유지되고, Outlet에 표시되는 HomePage가 NotesPage로 바뀝니다. 활성 메뉴 표시도 변경됩니다.](docs/images/spa-layout-transition.png)

회색 영역의 공통 레이아웃은 유지되고, 파란색 영역의 본문이 바뀝니다.
헤더의 활성 메뉴 표시처럼 필요한 상태는 함께 갱신됩니다.

| 구현 파일 | 핵심 코드 | 역할 |
|---|---|---|
| [Header.jsx](src/components/Header.jsx) | NavLink | 메뉴 이동 및 활성 경로 표시 |
| [App.jsx](src/App.jsx) | BrowserRouter, Routes, Route | URL에 맞는 페이지 구성 |
| [MainLayout.jsx](src/layouts/MainLayout.jsx) | Outlet | 공통 레이아웃 내부에 현재 페이지 표시 |
| [ProtectedRoute.jsx](src/components/ProtectedRoute.jsx) | Navigate, Outlet | 인증 상태에 따른 접근 제어 |

<br>

### 2-3. 클릭부터 화면 변경까지

```mermaid
sequenceDiagram
    actor U as 사용자
    participant H as Header (NavLink)
    participant R as React Router
    participant L as MainLayout (Outlet)
    participant P as NotesPage
    participant S as Supabase

    U->>H: 오답노트 메뉴 클릭
    H->>R: /notes로 이동
    Note over R: 로그인 상태 확인 (ProtectedRoute)
    R->>L: 매칭된 페이지 반영
    L->>P: 오답노트 본문 표시
    Note over P: CSS 진입 애니메이션 시작
    P->>S: 오답 목록 비동기 조회
    S-->>P: 데이터 또는 오류 응답
    P-->>U: 목록·빈 상태·오류 화면 표시
```

React Router는 경로에 맞는 컴포넌트를 렌더링하고,
Supabase에서 가져온 데이터는 별도의 상태 갱신을 통해 화면에 반영합니다.

<br>

### 2-4. CSS로 구현한 부드러운 페이지 진입 효과

```mermaid
flowchart LR
    A["시작 · 0ms<br/>opacity: 0<br/>아래로 8px"] --> B["진입 중<br/>투명도 증가<br/>위로 이동"] --> C["완료 · 300ms<br/>opacity: 1<br/>원래 위치"]
    classDef step fill:#eaf3ff,stroke:#2563eb,color:#173d7a
    class A,B,C step
```

[src/index.css](src/index.css#L102-L118)에 적용된 실제 코드입니다.

```css
.container > section {
  animation: pageIn 0.3s ease-out;
}

@keyframes pageIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

- `opacity`: 투명한 상태에서 선명하게 표시합니다.
- `translateY`: 아래로 이동해 있던 본문을 원래 위치로 전환합니다.
- `0.3s ease-out`: 짧은 시간 동안 점차 감속하는 움직임을 적용합니다.
- `prefers-reduced-motion`: 사용자가 모션 감소를 설정하면 애니메이션과 전환 효과를 비활성화합니다.

현재 구현은 새 본문의 진입 애니메이션이며, 이전 화면의 퇴장 애니메이션은 포함하지 않습니다.
라우팅과 시각적 애니메이션은 별도의 기능으로 구현되어 있습니다.

<br>

### 2-5. 평가자가 직접 확인하는 방법

1. [배포 주소](https://nurseyong-note.vercel.app)에 접속합니다.
2. 홈 → 서비스 소개 → 홈 메뉴를 차례대로 클릭합니다.
3. 주소는 변경되지만 공통 헤더와 푸터가 유지되는지 확인합니다.
4. 본문이 아래에서 위로 부드럽게 등장하는지 확인합니다.
5. 평가용 계정으로 로그인한 후 오답노트와 오답 등록 페이지에서도 화면 전환을 확인합니다.
6. 개발자 도구의 Network 탭에서 메뉴 이동 시 새로운 Document 요청이 발생하지 않는지 확인합니다. API 요청은 발생할 수 있습니다.

<br>

## 3. 기술 스택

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

## 4. 주요 기능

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

## 5. 시스템 아키텍처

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

### 5-1. Supabase를 선택한 이유

오답노트에는 기기 간 데이터 공유, 지속적인 데이터 저장, 로그인 사용자별 오답 관리가 필요했습니다. 이번 과제에서는 인증과 PostgreSQL 데이터베이스, 데이터 API를 함께 제공하는 Supabase를 선택했습니다.

| 대안 | 검토한 장단점 |
|---|---|
| LocalStorage | 구현이 단순하지만 브라우저별 저장이므로 기기 간 데이터 공유와 서버 기반 권한 제어를 별도로 구현해야 함 |
| 별도 백엔드 직접 구축 | 서버와 인증, 데이터베이스를 직접 제어할 수 있지만 이번 프론트엔드 과제에서 추가 구축·운영 부담이 큼 |
| Supabase (선택) | PostgreSQL, Auth, Data API를 연결해 CRUD 및 로그인 구현에 집중할 수 있으며 RLS로 사용자별 접근 권한을 제어할 수 있음 |

오답의 과목, 제목, 문제, 정답, 복습 상태는 notes 테이블에서 관리하며 user_id로 사용자와 연결했습니다.

<br>

### 5-2. Supabase 연동 과정에서 겪은 어려움과 해결

#### 실제 사례 1 — 환경변수 입력 위치 오류

**문제:** Supabase Connect에서 제공한 Vite 환경변수 두 줄을 VS Code의 설정 파일이 아니라 PowerShell 터미널에 붙여넣어 `CommandNotFoundException`이 발생했습니다.

당시 입력 형태(실제 값 제외):

```text
VITE_SUPABASE_URL=프로젝트_URL
VITE_SUPABASE_PUBLISHABLE_KEY=프로젝트_키
```

**원인:** 위 형식은 Vite 환경변수 파일에 기록해야 하는 설정값이며 PowerShell 명령어가 아닙니다. 또한 Supabase Connect의 Next.js용 설정 대신 프로젝트에 맞는 React + Vite 설정을 선택해야 했습니다.

**해결 과정:**

1. 프로젝트 최상위 경로에 `.env.local` 파일을 생성했습니다.
2. VS Code에서 파일을 열어 React + Vite용 프로젝트 URL과 Publishable Key를 각각 입력하고 저장했습니다.
3. [supabase.js](src/lib/supabase.js)에서 `import.meta.env.VITE_SUPABASE_URL`, `import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY`를 읽어 `createClient()`로 연결했습니다.
4. 환경변수가 누락되면 명확한 오류를 표시하도록 하고 개발 서버를 다시 실행했습니다.
5. Supabase Authentication에서 테스트 사용자를 생성한 후 로컬 앱에서 로그인하고 오답노트 화면에 접근되는 것을 확인했습니다.

**학습한 점:** 환경변수 파일과 쉘 명령어의 차이, Vite 환경변수 접두사, 설정 후 개발 서버 재시작의 필요성을 이해했습니다.

#### 실제 사례 2 — 로컬과 배포 환경의 설정 분리

로컬의 `.env.local`은 Git에서 추적하지 않기 때문에 Vercel에서 GitHub 저장소를 가져올 때 동일한 설정이 자동으로 전달되지 않습니다. Vercel 프로젝트 생성 시 Environment Variables 항목에 Vite에서 사용하는 두 변수명을 설정하여 배포하고, Production 배포 완료 화면과 배포 주소의 홈 화면을 확인했습니다.

- [.gitignore](.gitignore): .env, .env.* 제외 및 .env.example 예외 허용
- [.env.example](.env.example): 필요한 환경변수 이름만 제공
- [supabase.js](src/lib/supabase.js): 환경변수 기반 클라이언트 생성
- [schema.sql](supabase/schema.sql): notes 테이블, authenticated CRUD 권한, 사용자별 RLS 정책

Publishable Key는 브라우저에서 사용하는 공개 가능한 키입니다. Vite의 VITE_ 변수는 브라우저 번들에 포함될 수 있으므로 Secret Key, service_role 키, DB 비밀번호는 프론트엔드에 넣지 않습니다. 데이터베이스의 RLS 정책으로 실제 사용자별 접근 범위를 제한합니다.

**학습한 점:** 배포 환경과 로컬 환경의 설정을 구분하고, 데이터 접근 권한은 서버 측 정책으로 검증해야 함을 이해했습니다. 배포 완료 화면과 홈 화면 접속만으로 CRUD 전체 성공을 판단하지 않고, 배포 사이트에서 별도로 CRUD 동작을 검증합니다.

<br>

## 6. 프로젝트 구조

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

## 7. 라우팅 구조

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
    F --> H[NoteDetailPage]
    F --> I[NoteCreatePage]
    F --> J[NoteEditPage]
    B --> K[NotFoundPage]
```

React Router의 BrowserRouter와 Outlet을 활용하여
공통 헤더를 유지하면서 본문 화면을 전환합니다.

<br>

## 8. 재사용 컴포넌트 설계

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

## 9. 상태 관리 설계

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

## 10. 비동기 처리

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

## 11. CRUD 구현

| 기능 | Supabase 메서드 | 처리 결과 |
|---|---|---|
| Create | insert() | 오답 등록 후 목록 이동 |
| Read | select() | 목록 및 상세 조회 |
| Update | update() | 오답 수정 후 상세 이동 |
| Delete | delete() | 확인 후 삭제 및 목록 이동 |

모든 오답 데이터는 브라우저의 임시 저장소가 아닌
Supabase PostgreSQL에 저장합니다.

<br>

## 12. 데이터베이스 구조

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

## 13. 보안 및 인증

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

## 14. 성능 최적화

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

## 15. 보너스 과제 구현

필수 기능 외에도 전역 상태 관리, 메모이제이션을 통한 성능 최적화,
사용자 인증 및 보호 라우트를 구현했습니다.

| 보너스 항목 | 구현 기술 | 구현 내용 |
|---|---|---|
| 전역 상태 관리 | Context API, Custom Hook | 로그인 세션과 사용자 정보를 여러 컴포넌트에서 공유 |
| 성능 최적화 | useMemo | 오답 목록의 검색·복습 상태 필터링 결과 재사용 |
| 인증 및 접근 제어 | Supabase Auth, ProtectedRoute, RLS | 로그인 사용자만 오답 관리 페이지에 접근하고 자신의 데이터만 조회·변경 |

<br>

### 15-1. Context API를 활용한 전역 상태 관리

- AuthProvider에서 로그인 세션, 사용자 정보, 인증 로딩 상태를 관리합니다.
- Supabase의 `onAuthStateChange`를 구독하여 인증 상태 변경을 반영합니다.
- `useAuth` 커스텀 훅을 통해 필요한 컴포넌트에서 인증 정보를 공유하여 prop drilling을 줄입니다.

**구현 파일:** [AuthProvider.jsx](src/context/AuthProvider.jsx) · [AuthContext.js](src/context/AuthContext.js) · [useAuth.js](src/hooks/useAuth.js)

**확인 방법:** 로그인과 로그아웃 시 헤더 메뉴와 보호 페이지 접근 상태가 함께 변경되는지 확인합니다.

<br>

### 15-2. useMemo를 활용한 성능 최적화

- 오답 목록, 검색어, 복습 상태 필터를 의존성으로 지정합니다.
- 세 값이 변하지 않을 때 기존 필터링 결과를 재사용하여 불필요한 목록 재계산을 줄입니다.
- 데이터 규모에 따라 효과가 달라질 수 있으며, 별도의 성능 측정 수치는 제시하지 않습니다.

**구현 파일:** [NotesPage.jsx](src/pages/NotesPage.jsx)

**확인 방법:** 검색어와 복습 상태 필터가 모두 반영되는지 확인하고, 소스 코드에서 `useMemo` 및 의존성 배열을 검토합니다.

<br>

### 15-3. Supabase Auth를 활용한 사용자 인증

- 이메일과 비밀번호로 로그인하고 로그아웃할 수 있습니다.
- ProtectedRoute에서 인증 상태를 검사하고, 로그인하지 않은 사용자를 로그인 페이지로 이동시킵니다.
- 데이터베이스의 RLS 정책으로 로그인한 사용자가 자신의 오답만 조회·등록·수정·삭제하도록 제한합니다.

**구현 파일:** [LoginPage.jsx](src/pages/LoginPage.jsx) · [Header.jsx](src/components/Header.jsx) · [ProtectedRoute.jsx](src/components/ProtectedRoute.jsx) · [schema.sql](supabase/schema.sql)

**확인 방법:** 로그아웃 상태에서 `/notes`에 직접 접근하여 로그인 페이지로 이동하는지 확인합니다. 로그인 후에는 오답 관리 기능을 확인할 수 있으며, 두 개의 평가용 계정을 이용하면 사용자별 데이터 격리도 검증할 수 있습니다.

<br>

## 16. 반응형 디자인

| 브레이크포인트 | 주요 변경 사항 |
|---|---|
| 768px 이하 | 콘텐츠 및 헤더 여백 축소 |
| 480px 이하 | 통계 카드 1열 배치, 필터 세로 배치 |

화면 크기에 따라 콘텐츠의 가독성과 입력 편의성을
유지하기 위해 CSS 미디어 쿼리를 적용했습니다.

페이지 진입 애니메이션과
prefers-reduced-motion을 함께 적용했습니다.

<br>

## 17. 로컬 실행 방법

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

## 18. 배포

Vercel과 GitHub 저장소를 연동했습니다.

- Framework: Vite
- Build Command: npm run build
- Output Directory: dist
- Production Branch: main

vercel.json의 rewrite 설정을 통해
SPA의 상세 경로에 직접 접속하거나 새로고침해도
React Router가 해당 경로를 처리하도록 구성했습니다.

<br>

## 19. 평가 방법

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

### 19-1. Production 배포 환경 실제 실행 검증

**검증일:** 2026-12-18 (KST)  
**검증 주소:** [https://nurseyong-note.vercel.app](https://nurseyong-note.vercel.app)  
**검증 방식:** 사용자가 직접 로그인한 브라우저에서 실제 UI를 조작하여 임시 오답을 생성하고, 상세 조회·수정·삭제한 뒤 결과를 확인했습니다. 로컬 개발 서버가 아닌 Vercel Production 환경에서 진행했습니다.

| 기능 | 실행 경로 및 실제 확인 결과 | 결과 |
|---|---|---|
| Create (등록) | `/notes/new`에서 테스트 오답 저장 → `/notes` 이동 → 목록 총 1개에서 2개로 증가, 새 제목과 복습 필요 상태 표시 | 성공 |
| Read (조회) | 목록 카드 클릭 → `/notes/:id`에서 입력한 과목·제목·문제·답·해설 확인 → 상세 URL을 새로고침해도 동일한 데이터 유지 | 성공 |
| Update (수정) | `/notes/:id/edit`에서 제목 뒤에 ' - 수정 완료' 추가 및 복습 완료 체크 → 저장 후 상세 화면에서 변경된 제목과 복습 완료 상태 확인 | 성공 |
| Delete (삭제) | 상세 화면에서 삭제 → 확인 → 목록 이동 → 전체 2개에서 기존 1개로 복귀. 테스트 제목 검색 시 '검색 조건에 맞는 오답이 없습니다.' 표시. 삭제한 상세 URL에서도 '해당 오답을 찾을 수 없습니다.' 확인 | 성공 |
| 입력 검증 | 빈 폼에서 저장 클릭 → 과목·제목·문제·정답 필수 입력 오류 표시 | 성공 |
| 검색·필터 | 테스트 제목과 복습 완료 필터 선택 → 수정한 오답 1개 표시 | 성공 |
| SPA 직접 접근 및 404 | 상세 경로 새로고침 정상 표시, `/evaluation-not-found` 직접 접근 시 '404 - 페이지를 찾을 수 없습니다.' 표시 | 성공 |

**검증 결론:** 배포 환경에서 오답 CRUD 4단계의 실제 UI 동작 및 저장 데이터 재조회가 모두 확인되었습니다. 테스트용 오답만 삭제했으며 기존 오답 1개는 그대로 유지되었습니다. 로그인 후 동작을 확인했으며, 로그아웃, 다른 계정 간 RLS 격리 및 인위적인 네트워크 장애 실험은 이번 실행 검증 범위에 포함하지 않았습니다.

<br>

### 19-2. 배포 사이트 CRUD 실제 동작 화면

다음은 2026-12-18 Vercel 실제 배포 환경에서 테스트 오답을 생성한 후 순서대로 검증하며 촬영한 화면입니다. 각 이미지를 클릭하면 원본 크기로 볼 수 있습니다.

<br>

#### Create — 오답 등록

등록 완료 후 목록으로 이동하고, 검색을 통해 신규 오답과 **복습 필요** 상태를 확인했습니다.

![Create — 오답 등록 성공 및 목록 확인](docs/images/verification/create.jpg)

<br>

#### Read — 오답 상세 조회

상세 URL을 새로고침한 뒤에도 저장된 과목, 제목, 문제, 답, 해설이 그대로 조회되었습니다.

![Read — 상세 조회 및 새로고침 후 데이터 유지](docs/images/verification/read.jpg)

<br>

#### Update — 오답 수정

제목에 ' - 수정 완료'를 추가하고 복습 상태를 변경한 뒤, 상세 화면에서 **복습 완료** 상태를 확인했습니다.

![Update — 제목 및 복습 상태 수정 완료](docs/images/verification/update.jpg)

<br>

#### Delete — 오답 삭제

[삭제 확인 화면](docs/images/verification/delete-confirm.jpg)에서 삭제를 진행한 뒤, 목록에서 테스트 제목을 다시 검색하여 **검색 조건에 맞는 오답이 없습니다** 문구를 확인했습니다. 기존 오답 1개는 유지되었으며, [삭제된 오답의 상세 URL 재접근](docs/images/verification/deleted-detail.jpg)에서도 데이터가 없음을 확인했습니다.

![Delete — 삭제 후 검색 결과 없음](docs/images/verification/deleted.jpg)

<br>

**[실행 검증 상세 기록 및 실제 화면 캡처 9장](docs/deployment-crud-verification.md)**

평가 시스템에서도 실행 근거를 읽을 수 있도록 검증 결과를 마크다운 텍스트로 기록했으며, 화면 캡처는 보조 증거로 첨부했습니다.

<br>

## 20. 향후 개선 사항

- 일반 사용자 회원가입 및 비밀번호 재설정
- 과목별 상세 학습 통계
- 오답 복습 주기 설정
- 다크모드
- CBT 방식의 오답 문제풀이
- 자동화 테스트 추가

<br>

## 21. 프로젝트 회고

간호학 학습에 활용할 수 있는 웹 서비스를 개발하면서
React의 컴포넌트 구조와 상태 관리,
비동기 데이터 처리 및 SPA 라우팅의 원리를 학습했습니다.

특히 사용자 이벤트가 상태 변경으로 이어지고,
변경된 상태가 화면에 반영되는 과정을
실제 서비스에서 구현할 수 있었습니다.

<br>

## 22. 과제 학습 목표별 구현 및 평가 설명

CODYSSEY 미션 1-2의 다섯 가지 학습 목표를 실제 NurseYong Note 구현 사례와 연결하여 정리했습니다.
각 그림은 화면 캡처가 아닌 코드 구조와 동작 원리를 설명하기 위한 개념도입니다.

<br>

### 22-1. 컴포넌트는 왜 필요하고, 어떤 기준으로 분리했는가?

![오답 등록과 수정 페이지가 공통 NoteForm을 사용하며, NoteForm은 Input과 Button을 재사용하는 구조.](docs/images/learning-components.png)

| 분리 기준 | 적용 사례 | 기대 효과 |
|---|---|---|
| 화면 단위 | HomePage, NotesPage, NoteCreatePage, NoteEditPage | 페이지별 역할 분리 |
| 반복 사용 | NoteForm, Input, Button, NoteCard | 중복 코드 감소 |
| 공통 상태 표시 | Loading, ErrorState, EmptyState | 일관된 사용자 경험 |
| 로직 분리 | useNotes, useNoteDetail, useAuth | 데이터 조회·인증 로직 재사용 |

**평가 설명**

> 오답 등록과 수정에는 동일한 항목의 입력 양식이 필요하기 때문에 NoteForm이라는 공통 컴포넌트로 분리했습니다. 입력 필드와 버튼도 별도로 구성하여 반복 사용합니다. 기능의 역할과 반복 사용 여부, 변경 범위를 기준으로 컴포넌트를 분리했기 때문에 중복을 줄이고 유지보수를 쉽게 할 수 있습니다.

**관련 파일:** [NoteCreatePage.jsx](src/pages/NoteCreatePage.jsx) · [NoteEditPage.jsx](src/pages/NoteEditPage.jsx) · [NoteForm.jsx](src/components/NoteForm.jsx) · [Input.jsx](src/components/Input.jsx) · [Button.jsx](src/components/Button.jsx)

**핵심 키워드:** 재사용성, 역할 분리, 유지보수성

<br>

### 22-2. Props와 State의 차이 및 상태의 위치

![NoteForm이 State를 관리하고 value와 onChange를 Input에 Props로 전달하며, 입력 이벤트가 부모의 상태 변경 함수로 연결되는 모습.](docs/images/learning-props-state.png)

| 구분 | Props | State |
|---|---|---|
| 의미 | 부모에게서 전달받는 값이나 함수 | 컴포넌트가 관리하는 상태 |
| 변경 | 전달받은 컴포넌트에서 직접 변경하지 않음 | 상태 설정 함수를 통해 갱신 |
| 실제 적용 | Input의 value, onChange | NoteForm의 values, errors |
| 흐름 | 부모에서 자식으로 전달 | 상태 갱신 후 다시 렌더링 |

**상태를 배치한 기준**

| 상태 | 관리 위치 | 배치 이유 |
|---|---|---|
| 폼 입력값, 검증 오류, 제출 여부 | NoteForm | 폼 내부에서 관리할 정보 |
| 검색어, 복습 필터 | NotesPage | 목록 화면에서 사용하는 정보 |
| 오답 목록, 로딩, 오류 | useNotes | 조회 로직과 관련 상태를 함께 관리 |
| 로그인 세션, 사용자 정보 | AuthProvider / AuthContext | 여러 페이지와 헤더에서 공유 |

**평가 설명**

> 입력값은 부모인 NoteForm에서 State로 관리하고, 자식 Input에는 값과 이벤트 처리 함수를 Props로 전달했습니다. 사용자가 입력하면 자식에서 부모의 handleChange가 호출되어 setValues로 상태가 변경되고, 다시 렌더링된 값이 자식에게 전달됩니다. 여러 자식에서 필요한 값은 공통 부모에 두고, 앱 전반에서 필요한 인증 상태는 Context에 두었습니다.

React의 데이터 전달은 하향 흐름이며, 자식은 전달받은 콜백을 호출해 부모의 상태 변경을 요청합니다. Props 자체를 직접 변경하지 않습니다.

**관련 파일:** [NoteForm.jsx](src/components/NoteForm.jsx) · [Input.jsx](src/components/Input.jsx) · [NotesPage.jsx](src/pages/NotesPage.jsx) · [AuthProvider.jsx](src/context/AuthProvider.jsx)

**핵심 키워드:** 단방향 데이터 흐름, 제어 컴포넌트(Controlled Component), 상태의 배치

<br>

### 22-3. useEffect의 실행 시점과 데이터 요청

![useNotes에서 useEffect가 사용자 ID와 요청 번호에 따라 Supabase 데이터를 조회하고, 결과를 State에 반영하는 과정과 정리 함수의 역할.](docs/images/learning-useeffect.png)

[useNotes.js](src/hooks/useNotes.js)의 의존성 배열은 다음과 같습니다.

```javascript
[userId, requestId]
```

| 상황 | 동작 |
|---|---|
| 최초 마운트 및 사용자 ID 확인 | 사용자 ID가 존재하면 데이터를 조회 |
| userId 변경 | 변경된 사용자의 데이터 다시 조회 |
| 재시도 버튼 클릭 | requestId 증가 → useEffect 재실행 |
| 검색어 변경 | 기존 notes를 필터링, API 재요청 없음 |
| 복습 필터 변경 | 기존 notes를 필터링, API 재요청 없음 |
| 컴포넌트 제거 또는 Effect 재실행 | 정리 함수에서 active = false 처리 |

**평가 설명**

> useEffect는 렌더링 결과가 DOM에 반영된 후 외부 데이터 요청을 실행하는 데 사용했습니다. useNotes에서는 userId와 requestId를 의존성으로 지정해서 사용자가 변경되거나 재시도할 때 다시 조회하도록 구현했습니다. 검색어와 복습 필터는 이미 가져온 데이터를 대상으로 계산하기 때문에 별도 데이터 요청이 발생하지 않습니다.

정리 함수에서 `active = false`를 설정하여 이전 요청이 완료되더라도 더 이상 유효하지 않은 결과가 현재 상태에 반영되지 않도록 했습니다. 이 방식은 실제 네트워크 요청을 취소하는 방식과는 다릅니다.

**관련 파일:** [useNotes.js](src/hooks/useNotes.js) · [useNoteDetail.js](src/hooks/useNoteDetail.js) · [NotesPage.jsx](src/pages/NotesPage.jsx)

**핵심 키워드:** 의존성 배열, 비동기 데이터 조회, Cleanup

<br>

### 22-4. 비동기 흐름에서 로딩·성공·실패·빈 상태 표현

![NotesPage의 네 가지 UI 상태: Loading, Success, Error, Empty. 각 상태는 조건부 렌더링에 따라 서로 다른 컴포넌트로 표현됩니다.](docs/images/learning-async-states.png)

| 상태 | 조건 및 표시 방식 | 구현 컴포넌트 |
|---|---|---|
| 로딩 | loading이 true이면 로딩 메시지 표시 | Loading |
| 성공 | 조회 성공 및 조건에 맞는 오답 존재 | NoteCard 목록 |
| 실패 | error 값이 있으면 오류 메시지와 재시도 표시 | ErrorState |
| 빈 상태 | 등록된 오답 없음 또는 검색·필터 결과 없음 | EmptyState |

**평가 설명**

> 데이터 요청은 즉시 완료되지 않으므로 로딩, 성공, 실패, 빈 상태를 구분했습니다. NotesPage에서는 로딩 여부와 오류, 데이터 개수를 차례로 검사하여 각 상태에 맞는 UI를 조건부 렌더링합니다. 실패한 경우 재시도할 수 있고, 데이터가 없는 경우 등록을 안내하며, 검색 결과만 없는 상황에는 검색 조건 초기화 기능을 제공합니다.

**관련 파일:** [NotesPage.jsx](src/pages/NotesPage.jsx) · [Loading.jsx](src/components/Loading.jsx) · [ErrorState.jsx](src/components/ErrorState.jsx) · [EmptyState.jsx](src/components/EmptyState.jsx) · [NoteCard.jsx](src/components/NoteCard.jsx)

**핵심 키워드:** 비동기 처리, 조건부 렌더링, 사용자 경험

<br>

### 22-5. 하나의 기능으로 연결하는 React 전체 동작 과정

오답 등록에 성공하는 상황을 예시로 라우팅, 컴포넌트, State, 이벤트, 비동기 처리와 렌더링을 연결했습니다.

![오답 등록 기능의 전체 과정: 라우팅, NoteForm 렌더링, 입력 이벤트와 상태 변경, 유효성 검증, Supabase 저장, 목록 이동 및 조회, 새 오답 카드 렌더링.](docs/images/learning-feature-flow.png)

| 단계 | 실제 구현 내용 |
|---|---|
| 라우팅 | /notes/new 경로에서 NoteCreatePage 표시 |
| 컴포넌트 | NoteForm을 공통 입력 양식으로 사용 |
| 상태 및 이벤트 | onChange → handleChange → setValues |
| 제출 이벤트 | handleSubmit → validate → onSubmit |
| 비동기 저장 | Supabase insert() |
| 저장 성공 | navigate('/notes')로 목록 페이지 이동 |
| 목록 조회 및 렌더링 | useNotes의 useEffect 실행 → State 변경 → NoteCard 표시 |

**평가 설명**

> 사용자가 오답 등록 메뉴를 클릭하면 React Router가 해당 페이지를 표시합니다. NoteForm에서는 사용자 입력 이벤트를 통해 State를 변경합니다. 저장 버튼을 누르면 유효성 검사를 거쳐 Supabase에 비동기로 데이터를 저장하고, 성공하면 목록 페이지로 이동합니다. 목록 화면에서는 useEffect로 최신 데이터를 조회하고 조회 결과에 따라 새롭게 등록된 오답을 카드로 표시합니다.

유효성 검사에 실패하면 요청을 보내지 않고 검증 오류를 표시합니다. 저장에 실패하면 NoteForm의 제출 오류 상태를 표시하며 목록으로 이동하지 않습니다.

**관련 파일:** [App.jsx](src/App.jsx) · [NoteCreatePage.jsx](src/pages/NoteCreatePage.jsx) · [NoteForm.jsx](src/components/NoteForm.jsx) · [useNotes.js](src/hooks/useNotes.js) · [NotesPage.jsx](src/pages/NotesPage.jsx)

**핵심 키워드:** 라우팅 → 컴포넌트 → 상태와 이벤트 → 비동기 처리 → 렌더링

<br>

### 학습 목표별 구현 요약

| 과제 학습 목표 | 실제 구현 사례 |
|---|---|
| 컴포넌트의 필요성과 분리 기준 | 공통 NoteForm, Input, Button과 페이지 분리 |
| Props와 State의 차이 및 배치 | 제어 컴포넌트와 Context의 공유 상태 |
| useEffect와 의존성 | useNotes, useNoteDetail에서 데이터 조회 |
| 로딩·성공·실패·빈 상태 | 각 조회 상태에 따른 조건부 렌더링 |
| 하나의 기능으로 전체 흐름 연결 | 오답 등록 → DB 저장 → 목록 갱신 |

이 다섯 가지 학습 목표는 단순한 개념 정리가 아니라 프로젝트에서 실제 구현한 기능을 기준으로 설명할 수 있도록 구성했습니다.
