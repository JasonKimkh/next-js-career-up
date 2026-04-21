# Task Collaboration Hub — 구현 진행도

> 상태 표시: `[ ]` 미시작 · `[~]` 진행 중 · `[x]` 완료 · `[!]` 블로커/이슈

---

## 전체 현황

| 피처 | 진행률 | 상태 |
|---|---|---|
| 0. 프로젝트 셋업 | 100% | `[x]` |
| 1. Auth 기반 | 100% | `[x]` |
| 2. Tasks CRUD | 100% | `[x]` |
| 3. Multi-step Form | 100% | `[x]` |
| 4. Realtime (WebSocket) | 100% | `[x]` |
| 5. Performance | 0% | `[ ]` |
| 6. Tests | 0% | `[ ]` |

---

## Phase 0 — 프로젝트 셋업

### 0-1. 환경 구성
- [x] `npm install` — 의존성 설치
- [x] `src/` 폴더 구조 생성 (feature-based)
- [x] `tsconfig.json` 경로 별칭 설정 (`@/*` → `src/*`)
- [x] 기존 `app/` → `src/app/` 마이그레이션
- [x] `ARCHITECTURE.md` 작성
- [x] `PROGRESS.md` 작성 (이 문서)

### 0-2. 알려진 v16 Breaking Changes (코딩 전 필독)
- [x] `params` / `cookies()` 는 **Promise** → 반드시 `await`
- [x] `middleware.ts` **deprecated** → `proxy.ts` 로 교체
- [x] Turbopack이 기본 번들러 (webpack config 있으면 빌드 실패)
- [x] 동기 Request API 완전 제거 (비동기만 허용)

---

## Phase 1 — Auth 기반

> **목표:** 이메일/비밀번호 로그인, JWT 세션 쿠키, 라우트 보호
> **승인됨:** 2026-04-07
> **의존성 미설치:** `jose`, `zod` → 구현 전 설치 필요

### 1-1. 패키지 설치
- [x] `jose` 설치 — JWT encrypt/decrypt (Edge 호환)
- [x] `zod` 설치 — Server Action 폼 유효성 검사

### 1-2. 타입 정의
- [x] `src/features/auth/types/index.ts`
  - [x] `Role` — `'admin' | 'member' | 'guest'`
  - [x] `User` — id, email, name, role
  - [x] `SessionPayload` — userId, role, expiresAt (JWT payload)
  - [x] `AuthSession` — verifySession 반환 타입
  - [x] `LoginFormState` — useActionState 상태 타입

### 1-3. 세션 라이브러리
- [x] `src/lib/session.ts`
  - [x] `encrypt(payload)` — jose SignJWT, HS256, 7일 만료
  - [x] `decrypt(token)` — jose jwtVerify, 실패 시 null 반환
  - [x] `createSession(userId, role)` — encrypt 후 `await cookies()` 로 HttpOnly 쿠키 설정
  - [x] `updateSession()` — 만료 시간 갱신 (슬라이딩 세션)
  - [x] `deleteSession()` — 쿠키 삭제

### 1-4. DAL (Data Access Layer)
- [x] `src/lib/auth.ts`
  - [x] `import 'server-only'` 선언
  - [x] `verifySession()` — `React.cache` 래핑, 쿠키 → decrypt → 미인증 시 redirect
  - [x] `getUser()` — `React.cache` 래핑, verifySession 호출 후 user 반환 (placeholder)

### 1-5. Server Actions
- [x] `src/features/auth/actions/index.ts`
  - [x] `login(state, formData)` — Zod 유효성 검사 → 자격증명 확인(placeholder) → createSession → redirect `/tasks`
  - [x] `logout()` — deleteSession → redirect `/login`

### 1-6. 라우트 보호 (proxy)
- [x] `src/features/auth/proxy.ts` — 세션 검사 헬퍼 (proxy.ts에서 호출)
- [x] `src/proxy.ts` — `/tasks`, `/workspace` 보호, 미인증 시 `/login` 리다이렉트
- [x] `src/middleware.ts` 삭제 (deprecated)
- [x] `src/features/auth/middleware.ts` 삭제 (deprecated)

### 1-7. API 라우트 정리
- [x] `src/app/api/auth/[...nextauth]/route.ts` — NextAuth 미사용으로 placeholder 정리

### 1-8. 로그인 UI
- [x] `src/features/auth/components/LoginForm.tsx`
  - [x] `'use client'` 선언
  - [x] email / password 입력 필드 (Tailwind 스타일)
  - [x] `useActionState(login, undefined)` 연결
  - [x] 로딩 중 버튼 비활성화 (`pending`)
  - [x] 필드별 에러 메시지 표시
- [x] `src/app/(auth)/login/page.tsx` — LoginForm 렌더링

### 1-9. 환경 변수
- [x] `.env.local` 생성
  - [x] `SESSION_SECRET` — 32바이트 랜덤 키

### 1-10. ARCHITECTURE.md 업데이트
- [x] Auth 섹션: NextAuth 제거 → custom JWT 세션 반영
- [x] `middleware` → `proxy` 용어 교체

---

## Phase 2 — Tasks CRUD

> **목표:** 태스크 생성/조회/수정/삭제, React Query 캐시 관리
> **선행 조건:** Phase 1 완료

### 2-1. 패키지 설치
- [x] `@tanstack/react-query` 설치
- [x] `@tanstack/react-query-devtools` 설치 (dev)
- [x] `@tanstack/react-virtual` 설치 (TaskList 100개 초과 가상화 규칙)

### 2-2. React Query 셋업
- [x] `src/lib/query-client.ts` — QueryClient 설정 (staleTime 1분, retry 1)
- [x] `src/components/providers.tsx` — Client Component 래퍼 (QueryClientProvider + DevTools)
- [x] `src/app/layout.tsx` — Providers로 children 래핑

### 2-3. 타입 정의
- [x] `src/features/tasks/types/index.ts`
  - [x] `TaskStatus` — `'todo' | 'in_progress' | 'done'`
  - [x] `TaskPriority` — `'low' | 'medium' | 'high'`
  - [x] `Task` — id, title, description, status, priority, assigneeId, workspaceId, createdAt, updatedAt
  - [x] `CreateTaskInput` / `UpdateTaskInput` / `TaskFormState`

### 2-4. Server Actions
- [x] `src/features/tasks/actions/index.ts`
  - [x] `createTask(state, formData)` — verifySession → Zod 검사 → DB(placeholder) → `revalidatePath('/tasks')`
  - [x] `updateTask(id, state, formData)` — verifySession → 존재 확인 → 업데이트 → revalidate
  - [x] `deleteTask(id)` — verifySession → 삭제 → revalidate
  - [x] `getTaskByIdAction(id)` / `getTasksAction()` — verifySession → 조회
- [x] `src/lib/db.ts` — 인메모리 태스크 스토어 (DB 연동 전 placeholder, 시드 데이터 5건)

### 2-5. React Query Hooks
- [x] `src/features/tasks/hooks/index.ts`
  - [x] `useTasks()` — GET `/api/tasks`, queryKey: `['tasks']`
  - [x] `useTask(id)` — GET `/api/tasks/:id`
  - [x] `useCreateTask()` — POST mutation, onSuccess: invalidateQueries
  - [x] `useUpdateTask()` — PATCH mutation, optimistic update + rollback on error
  - [x] `useDeleteTask()` — DELETE mutation, onSuccess: invalidateQueries

### 2-6. API Route Handlers
- [x] `src/app/api/tasks/route.ts` — GET (목록), POST (생성)
- [x] `src/app/api/tasks/[id]/route.ts` — GET (단건), PATCH (수정), DELETE (삭제)

### 2-7. UI 컴포넌트
- [x] `src/features/tasks/components/TaskCard.tsx` — 단일 태스크 카드 (상태 배지, 우선순위)
- [x] `src/features/tasks/components/TaskList.tsx` — 태스크 목록 (100개 초과 시 TanStack Virtual 가상화)
- [x] `src/features/tasks/components/TaskDetail.tsx` — 태스크 상세 + 인라인 수정 폼
- [x] `src/features/tasks/components/CreateTaskForm.tsx` — 태스크 생성 토글 폼 (Server Action 연결)
- [x] `src/app/(dashboard)/tasks/page.tsx` — TaskList 렌더링
- [x] `src/app/(dashboard)/tasks/[id]/page.tsx` — TaskDetail 렌더링

### 2-8. 공용 UI
- [x] `src/components/ui/Button.tsx` — variant(primary/secondary/danger/ghost), size, loading 상태
- [x] `src/components/ui/Input.tsx` — label, error 메시지 지원
- [x] `src/components/ui/Badge.tsx` — 상태/우선순위 표시용
- [x] `src/lib/utils.ts` — `cn()`, `formatDate()` 구현

---

## Phase 3 — Multi-step Form

> **목표:** 태스크 생성 멀티스텝 폼 (React Hook Form + Zod)
> **선행 조건:** Phase 2 완료

### 3-1. 패키지 설치
- [x] `react-hook-form` 설치
- [x] `@hookform/resolvers` 설치 (Zod 연동)

### 3-2. Zod 스키마
- [x] `src/features/tasks/types/schemas.ts`
  - [x] Step 1 스키마 — 기본 정보 (title, description, priority)
  - [x] Step 2 스키마 — 담당자, 마감일
  - [x] Step 3 스키마 — 검토 및 확인 (review only, 별도 필드 없음)
  - [x] 전체 폼 스키마 (`fullTaskSchema` = step1 + step2 merge)

### 3-3. 폼 컴포넌트
- [x] `src/features/tasks/components/TaskFormStep1.tsx` — 기본 정보
- [x] `src/features/tasks/components/TaskFormStep2.tsx` — 담당자/마감일
- [x] `src/features/tasks/components/TaskFormStep3.tsx` — 미리보기/확인
- [x] `src/features/tasks/components/TaskFormWizard.tsx` — 스텝 관리, 진행 표시줄, 이전/다음

### 3-4. 폼 상태 관리
- [x] `src/features/tasks/hooks/useTaskForm.ts` — RHF useForm, 스텝별 trigger

---

## Phase 4 — Realtime (WebSocket)

> **목표:** 태스크 변경사항 실시간 반영
> **선행 조건:** Phase 2 완료
> **완료:** 2026-04-21

### 4-1. WebSocket 서버 / SSE fallback
- [x] `src/app/api/ws/route.ts` — SSE(Server-Sent Events) 스트림 구현 (Next.js App Router는 WS 업그레이드 미지원, SSE로 대체)
- [x] 인증 확인 후 스트림 전송, 20초 keep-alive 주석

### 4-2. 타입 정의
- [x] `src/features/realtime/types/index.ts`
  - [x] `WSEventType` — `task:created | task:updated | task:deleted | workspace:updated | ping | pong`
  - [x] `WSBaseEvent`, `TaskCreatedEvent`, `TaskUpdatedEvent`, `TaskDeletedEvent`, `WorkspaceUpdatedEvent`
  - [x] `WSMessage` — discriminated union
  - [x] `WSConnectionStatus` — `connecting | connected | disconnected | error`

### 4-3. WS 싱글톤 서비스
- [x] `src/features/realtime/ws-service.ts`
  - [x] `WebSocketService` 클래스, 모듈 레벨 `wsService` 싱글톤 export
  - [x] Exponential backoff 재연결 (1s 시작 → 최대 30s)
  - [x] 25초 간격 ping/pong 연결 유지
  - [x] `subscribe` / `onStatusChange` 구독/해제 인터페이스

### 4-4. Hooks
- [x] `src/features/realtime/hooks/index.ts`
  - [x] `useWebSocket(url)` — WS 연결 시작, 연결 상태 반환
  - [x] `useRealtimeTasks()` — task 이벤트 수신 시 `queryClient.invalidateQueries` 호출
  - [x] `useWSStatus()` — 새 연결 없이 상태만 읽기

### 4-5. UI 연동
- [x] `src/features/realtime/components/RealtimeProvider.tsx` — 대시보드 레이아웃에 WS 연결 제공
- [x] `src/features/realtime/components/WSStatusBadge.tsx` — 연결 상태 인디케이터 (애니메이션 점)
- [x] `src/app/(dashboard)/layout.tsx` — `RealtimeProvider` 래핑
- [x] `src/app/(dashboard)/tasks/page.tsx` — `WSStatusBadge` 헤더에 배치

---

## Phase 5 — Performance

> **목표:** 코드 스플리팅, 캐싱 최적화 (가상화는 Phase 2에서 선완료)
> **선행 조건:** Phase 2, 4 완료

### 5-1. 가상화 (Phase 2에서 선완료)
- [x] `@tanstack/react-virtual` 설치
- [x] `TaskList` — 100개 초과 시 TanStack Virtual 자동 적용 (`VIRTUALIZE_THRESHOLD = 100`)

### 5-2. 코드 스플리팅
- [ ] `TaskFormWizard` — `dynamic()` 으로 지연 로딩 (모달 형태 → 초기 번들에서 제외)
- [ ] `TaskDetail` — 라우트 레벨 dynamic import

### 5-3. Next.js 캐싱
- [ ] 태스크 목록 API — `use cache` 디렉티브 적용 검토
- [ ] 태스크 라우트 — instant navigation 설정

### 5-4. 측정
- [ ] React DevTools Profiler로 최적화 전/후 렌더링 횟수 비교 기록

---

## Phase 6 — Tests

> **목표:** 핵심 훅·컴포넌트·통합 테스트 커버리지
> **선행 조건:** Phase 1~4 완료

### 6-1. 패키지 설치
- [ ] `vitest` 설치
- [ ] `@testing-library/react` 설치
- [ ] `@testing-library/user-event` 설치
- [ ] `msw` 설치 — API 모킹
- [ ] `@vitejs/plugin-react` 설치

### 6-2. 테스트 환경 설정
- [ ] `vitest.config.ts` 작성
- [ ] `src/tests/setup.ts` — MSW 서버 설정, cleanup

### 6-3. Auth 테스트
- [ ] `src/features/auth/tests/session.test.ts` — encrypt/decrypt 유닛 테스트
- [ ] `src/features/auth/tests/login-form.test.tsx` — LoginForm 렌더링, 제출, 에러 표시

### 6-4. Tasks 테스트
- [ ] `src/features/tasks/tests/use-tasks.test.ts` — useTasks 훅 (MSW 모킹)
- [ ] `src/features/tasks/tests/task-list.test.tsx` — TaskList 렌더링, 가상화 임계값
- [ ] `src/features/tasks/tests/task-form.test.tsx` — 멀티스텝 폼 스텝 이동, 유효성 검사

### 6-5. Realtime 테스트
- [ ] `src/features/realtime/tests/ws-service.test.ts` — 싱글톤, 재연결 로직

---

## 이슈 / 결정 로그

| 날짜 | 항목 | 내용 |
|---|---|---|
| 2026-04-07 | NextAuth 미설치 | `next-auth` 패키지 없음 확인. `jose` 기반 custom JWT 세션으로 대체 결정. |
| 2026-04-07 | `middleware` deprecated | v16에서 `proxy.ts` 로 교체. `src/middleware.ts` 삭제 필요. |
| 2026-04-07 | `params` / `cookies()` async | v16 breaking change. 모든 dynamic route page에서 `await params` 필수. |
| 2026-04-07 | Turbopack 기본 활성화 | v16부터 `next dev` / `next build` 기본으로 Turbopack 사용. |
| 2026-04-13 | react-virtual Phase 2 선설치 | CLAUDE.md 규칙("100개 초과 → 가상화 필수")에 따라 TaskList에 즉시 적용. Phase 5에서 재측정만 진행. |
| 2026-04-13 | 인메모리 DB 모듈 싱글톤 | `src/lib/db.ts` 모듈 변수로 태스크 저장. HMR/재시작 시 초기화됨. 실제 DB 연동 시 교체 대상. |
| 2026-04-15 | proxy.ts 함수명 수정 | `middleware` → `proxy` 로 export명 교체. v16 Turbopack이 `proxy` 또는 default export만 인식. |
| 2026-04-15 | Task 타입에 dueDate 추가 | Step 2에서 마감일 입력을 받기 위해 `Task`, `CreateTaskInput`에 `dueDate?: string \| null` 추가. |
| 2026-04-21 | Next.js App Router WS 미지원 | App Router는 HTTP→WS 업그레이드를 지원하지 않음. `/api/ws` 라우트를 SSE fallback으로 구현. 실제 WS 서버는 별도 프로세스(ws 패키지 등) 필요. |
| 2026-04-21 | WS 싱글톤 클라이언트 설계 | 컴포넌트 리렌더링마다 새 연결이 열리는 것을 방지하기 위해 모듈 레벨 싱글톤 패턴 채택. `wsService` 인스턴스는 앱 생명주기 동안 유지. |
| 2026-04-21 | RealtimeProvider 위치 결정 | WS 연결은 대시보드 레이아웃에서 1번만 시작. `useRealtimeTasks`는 connected 상태일 때만 마운트해 불필요한 구독 방지. |

---

## 업데이트 방법

```
[ ]  →  [~]  작업 시작 시
[~]  →  [x]  작업 완료 시
[ ]  →  [!]  블로커 발생 시 (이슈 로그에 내용 추가)
```
