# Task Collaboration Hub — Architecture

## 기술 스택

| 항목 | 기술 |
|---|---|
| Framework | Next.js 16.2.2 (App Router) |
| React | 19.2.4 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Auth | custom JWT 세션 (jose) |
| Server State | React Query (TanStack Query) |
| Form | React Hook Form + Zod |
| Realtime | WebSocket |
| Virtualization | TanStack Virtual (100개 이상 목록) |
| Test (Unit/Component/Integration) | Vitest + Testing Library + MSW |
| Test (E2E) | Playwright |
| Database | Prisma ORM + SQLite (dev) / PostgreSQL (prod) |
| CI/CD | GitHub Actions |

---

## 폴더 구조

```
next-js-career-up/
├── src/
│   ├── proxy.ts                             # 라우트 인증 가드 (진입점)
│   │
│   ├── app/                                 # Next.js App Router (라우팅 전용)
│   │   ├── layout.tsx                       # 루트 레이아웃 (폰트, CSS, 전역 Provider)
│   │   ├── globals.css                      # Tailwind v4 전역 스타일
│   │   │
│   │   ├── (auth)/                          # 라우트 그룹: 비인증 페이지
│   │   │   ├── layout.tsx                   # 인증 전용 레이아웃 (사이드바 없음)
│   │   │   ├── login/page.tsx               # /login
│   │   │   └── signup/page.tsx              # /signup
│   │   │
│   │   ├── (dashboard)/                     # 라우트 그룹: 인증된 페이지
│   │   │   ├── layout.tsx                   # 대시보드 레이아웃 (사이드바, 네비게이션)
│   │   │   ├── tasks/
│   │   │   │   ├── page.tsx                 # /tasks
│   │   │   │   ├── loading.tsx              # Suspense 스켈레톤
│   │   │   │   ├── error.tsx                # 에러 바운더리 ('use client')
│   │   │   │   └── [id]/page.tsx            # /tasks/:id
│   │   │   └── workspace/
│   │   │       └── page.tsx                 # /workspace
│   │   │
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts  # 미사용 (custom JWT 세션)
│   │       ├── tasks/route.ts               # GET (목록), POST (생성)
│   │       ├── tasks/[id]/route.ts          # GET, PATCH, DELETE (단건)
│   │       ├── workspace/route.ts           # GET (조회), PATCH (수정)
│   │       ├── workspace/members/route.ts   # GET (멤버 목록), POST (초대)
│   │       ├── workspace/members/[memberId]/route.ts  # DELETE (멤버 제거)
│   │       └── ws/route.ts                  # SSE 스트림 (WS fallback)
│   │
│   ├── features/                            # 기능별 모듈 (핵심 비즈니스 로직)
│   │   ├── auth/
│   │   │   ├── proxy.ts                    # 세션 검사 헬퍼 (src/proxy.ts에서 호출)
│   │   │   ├── components/                  # LoginForm, SignupForm
│   │   │   ├── hooks/                       # useSession, useCurrentUser (stub)
│   │   │   ├── actions/                     # 'use server': login, signup, logout
│   │   │   ├── types/                       # User, Session, Role, LoginFormState, SignupFormState
│   │   │   └── tests/
│   │   │
│   │   ├── tasks/
│   │   │   ├── components/                  # TaskList, TaskCard, TaskForm, TaskDetail
│   │   │   ├── hooks/                       # useTasks, useTask, useCreateTask ...
│   │   │   ├── actions/                     # 'use server': createTask, updateTask, deleteTask
│   │   │   ├── types/                       # Task, TaskStatus, TaskPriority
│   │   │   └── tests/
│   │   │
│   │   ├── workspace/
│   │   │   ├── components/                  # WorkspaceSettings, MemberList, InviteForm
│   │   │   ├── hooks/                       # useWorkspace, useWorkspaceMembers, useInviteMember, useRemoveMember
│   │   │   ├── actions/                     # 'use server': updateWorkspaceSettings, inviteMember
│   │   │   ├── types/                       # Workspace, WorkspaceMember, WorkspaceRole, InviteInput
│   │   │   └── tests/
│   │   │
│   │   └── realtime/
│   │       ├── ws-service.ts                # WebSocket 싱글톤 서비스 (자동 재연결)
│   │       ├── components/                  # RealtimeProvider, WSStatusBadge
│   │       ├── hooks/                       # useWebSocket, useRealtimeTasks, useWSStatus
│   │       └── types/                       # WSMessage, WSConnectionStatus, 이벤트 타입들
│   │
│   ├── components/
│   │   └── ui/                              # 공용 UI 컴포넌트 (Button, Input, Modal ...)
│   │
│   ├── hooks/                               # 공용 훅 (useDebounce, useMediaQuery ...)
│   │
│   └── lib/
│       ├── auth.ts                          # DAL — verifySession(), getUser()
│       ├── query-client.ts                  # React Query 클라이언트 설정
│       └── utils.ts                         # cn(), formatDate() 등 유틸
│
├── CLAUDE.md                                # AI 에이전트용 프로젝트 규칙
├── AGENTS.md                                # AI 에이전트 경고 (Next.js 버전 주의)
├── next.config.ts
├── tsconfig.json                            # @/* → src/* 경로 별칭
└── package.json
```

---

## 아키텍처 원칙

### 1. 라우팅과 로직의 분리

`src/app/`은 **라우팅 전용**이다. 페이지 파일(`page.tsx`)은 얇게 유지하고, 실제 UI와 로직은 `src/features/`에서 가져온다.

```
app/(dashboard)/tasks/page.tsx   ← 라우트 진입점만 담당
        ↓ import
features/tasks/components/       ← 실제 UI 컴포넌트
features/tasks/hooks/            ← React Query 훅
features/tasks/actions/          ← Server Actions
```

### 2. Server Component vs Client Component

Next.js 16에서 모든 컴포넌트는 기본적으로 **Server Component**다.

| 사용 상황 | 선택 |
|---|---|
| 데이터 패칭, DB 접근, 비밀키 사용 | Server Component (기본값) |
| useState, useEffect, 이벤트 핸들러 | `'use client'` 추가 |
| 폼 제출, 데이터 변경 | Server Action (`'use server'`) |

```tsx
// Server Component — 기본값, 지시어 불필요
export default async function TasksPage() {
  const tasks = await fetchTasks() // 서버에서 직접 DB 접근 가능
  return <TaskList tasks={tasks} />
}

// Client Component — 인터랙션 필요 시
'use client'
export function TaskCard({ task }: { task: Task }) {
  const [open, setOpen] = useState(false)
  // ...
}
```

### 3. 데이터 변경 — Server Actions

Next.js 16의 데이터 변경은 **Server Functions**(`'use server'`)으로 처리한다. REST API 엔드포인트 없이 서버 함수를 직접 호출한다.

```ts
// features/tasks/actions/index.ts
'use server'

import { revalidatePath } from 'next/cache'

export async function createTask(formData: FormData) {
  const session = await verifySession()
  if (!session?.user) throw new Error('Unauthorized')

  // DB 저장 ...

  revalidatePath('/tasks') // Next.js 캐시 무효화
}
```

> **주의:** `params`와 `cookies()`는 Next.js 16에서 **Promise**를 반환한다. 반드시 `await` 해야 한다.
>
> ```ts
> // v16 필수 패턴
> export default async function Page({ params }: { params: Promise<{ id: string }> }) {
>   const { id } = await params
> }
> ```

### 4. 인증 흐름

```
요청
  ↓
src/proxy.ts                   # 모든 요청을 가로챔
  ↓
features/auth/proxy.ts         # 세션 쿠키 검증
  ↓ (미인증)        ↓ (인증됨)
/login 리다이렉트   (dashboard) 진입 허용
```

- 인증 가드는 **proxy.ts**에서만 처리. 클라이언트 리다이렉트 금지.
- 역할(Role) 체크 우선순위: Server Component → API Route → Client fallback

### 5. 실시간 (WebSocket)

```
app/(dashboard)/layout.tsx
  └─ <RealtimeProvider>            ← 대시보드 진입 시 WS 연결 시작 (1회)
        │
        ▼
features/realtime/ws-service.ts   ← WS 싱글톤 (연결 1개 유지, 자동 재연결)
        │
        ▼ 이벤트 수신 (task:created | task:updated | task:deleted)
features/realtime/hooks/          ← useRealtimeTasks()
        │
        ▼
queryClient.invalidateQueries()   ← 캐시 무효화 → UI 자동 갱신
```

**SSE fallback:** `GET /api/ws` — Next.js App Router는 WS 업그레이드를 지원하지 않으므로, 서버 → 클라이언트 단방향 스트림(SSE)을 fallback으로 제공한다. 실제 양방향 WS 서버는 별도 프로세스로 운영한다.

> **규칙:** WS 이벤트 수신 시 캐시를 **직접 수정하지 않는다**. 반드시 `invalidateQueries()`로 서버 재요청을 트리거한다.

### 6. 성능 규칙

| 상황 | 적용 규칙 |
|---|---|
| 목록 아이템 100개 초과 | TanStack Virtual 가상화 필수 |
| 라우트 단위 코드 분할 | `dynamic()` 동적 임포트 사용 |
| 성능 최적화 전 | React DevTools Profiler로 측정 먼저 |

### 7. 테스트 전략

| 레이어 | 도구 | 대상 |
|---|---|---|
| Unit | Vitest + `renderHook` | 커스텀 훅 |
| Component | Testing Library + `user-event` | UI 컴포넌트 |
| Integration | React Query + MSW | API 연동 |
| E2E | Playwright | 실제 브라우저 유저 플로우 |

> `fireEvent` 대신 `user-event` 사용. 구현 세부사항(내부 상태, DOM 구조)은 테스트하지 않는다.

### 8. DB 레이어 (Prisma)

```
src/lib/prisma.ts         ← PrismaClient 싱글톤 (dev HMR 안전)
prisma/schema.prisma      ← 모델 정의 (User, Task, Workspace, WorkspaceMember)
prisma/seed.ts            ← 개발용 시드 데이터
```

- 개발: SQLite (`file:./dev.db`)
- 운영: PostgreSQL (`DATABASE_URL` 환경변수)
- 인메모리 placeholder(`src/lib/db.ts`)는 Prisma 연동 후 제거

### 9. CI/CD

```
.github/workflows/ci.yml
  ├─ lint       (ESLint)
  ├─ type-check (tsc --noEmit)
  ├─ test       (vitest run)
  └─ e2e        (playwright test)   ← Phase 11 완료 후 활성화
```

- `push` / `pull_request` to `main`, `feature/*` 브랜치에서 트리거

---

## 데이터 흐름 요약

```
사용자 액션
    │
    ├─ 읽기 ──→ Server Component (async fetch)
    │              └─ 느린 데이터 → <Suspense> + loading.tsx
    │
    └─ 쓰기 ──→ Server Action ('use server')
                   ├─ verifySession() 세션 검증
                   ├─ DB 변경
                   └─ revalidatePath / revalidateTag
                          └─ UI 자동 갱신
```

---

## 경로 별칭

`tsconfig.json`의 `@/*`는 `src/`를 가리킨다.

```ts
import { auth } from '@/lib/auth'              // src/lib/auth.ts
import { useTasks } from '@/features/tasks/hooks' // src/features/tasks/hooks/index.ts
import { Button } from '@/components/ui'        // src/components/ui/index.ts
```
