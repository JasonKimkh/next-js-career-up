# 학습 가이드 — Task Collaboration Hub

이 프로젝트에서 다루는 핵심 개념과 패턴을 기능별로 정리한 문서입니다.

---

## 목차

1. [Feature-based 폴더 구조](#1-feature-based-폴더-구조)
2. [Auth — NextAuth.js + Middleware](#2-auth--nextauthjs--middleware)
3. [Server State — TanStack Query](#3-server-state--tanstack-query)
4. [Multi-step Form — React Hook Form + Zod](#4-multi-step-form--react-hook-form--zod)
5. [Realtime — WebSocket 싱글톤](#5-realtime--websocket-싱글톤)
6. [Performance — TanStack Virtual](#6-performance--tanstack-virtual)
7. [Testing — Vitest + MSW](#7-testing--vitest--msw)

---

## 1. Feature-based 폴더 구조

```
src/features/
├── auth/
│   ├── components/   # UI (LoginForm)
│   ├── hooks/        # 커스텀 훅
│   ├── actions/      # Server Actions
│   ├── types/        # TypeScript 타입
│   └── tests/
├── tasks/
└── realtime/
```

**왜 feature-based인가?**

- 관련 코드가 한 폴더에 모여 있어서 기능 단위로 읽고 수정할 수 있다.
- `components/ui/`, `lib/`, `hooks/` 같은 공용 코드는 `src/` 최상위에 둔다.
- 기능이 커지면 독립적으로 분리(모노레포 패키지 등)하기 쉽다.

---

## 2. Auth — NextAuth.js + Middleware

### 핵심 파일
- `src/lib/auth.ts` — NextAuth 설정
- `src/lib/session.ts` — 세션 조회 헬퍼
- `src/middleware.ts` (또는 `src/proxy.ts`) — 라우트 보호

### 패턴: Middleware 라우트 보호

```ts
// middleware.ts
export function middleware(request: NextRequest) {
  const session = getSession(request)
  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
}
```

**왜 미들웨어인가?**

| 방법 | 문제점 |
|---|---|
| 클라이언트 리다이렉트 | 렌더링 후 이동 → 깜빡임, 보안 취약 |
| Server Component 체크 | 페이지마다 중복 코드 |
| **Middleware** | 요청 레벨에서 차단 → 깜빡임 없음, 한 곳에서 관리 |

### 패턴: 역할 체크 우선순위

```
Server Component > API Route > Client fallback
```

서버에서 먼저 체크할수록 안전하다. 클라이언트 체크는 UX 보조 수단에 불과하다.

---

## 3. Server State — TanStack Query

### 핵심 파일
- `src/features/tasks/hooks/index.ts`

### 패턴: Query Key 구조

```ts
['tasks']          // 목록
['tasks', id]      // 단건
```

계층 구조를 맞추면 `invalidateQueries({ queryKey: ['tasks'] })`로
목록과 단건을 한 번에 무효화할 수 있다.

### 패턴: Optimistic Update

`useUpdateTask`는 낙관적 업데이트(Optimistic Update)를 구현한다.

```ts
onMutate: async ({ id, input }) => {
  // 1. 진행 중인 리페치 취소 (덮어쓰기 방지)
  await queryClient.cancelQueries({ queryKey: ['tasks', id] })

  // 2. 현재 캐시값 스냅샷
  const previous = queryClient.getQueryData<Task>(['tasks', id])

  // 3. 캐시를 즉시 업데이트 (UI가 바로 반응)
  queryClient.setQueryData<Task>(['tasks', id], { ...previous, ...input })

  return { previous }  // rollback용 컨텍스트
},
onError: (_err, { id }, context) => {
  // 실패 시 스냅샷으로 롤백
  if (context?.previous) queryClient.setQueryData(['tasks', id], context.previous)
},
onSettled: (_data, _err, { id }) => {
  // 성공/실패 관계없이 서버 데이터로 동기화
  queryClient.invalidateQueries({ queryKey: ['tasks', id] })
},
```

**흐름:** UI 즉시 반응 → 서버 요청 → 실패 시 롤백 → 완료 후 서버 데이터로 동기화

### 패턴: enabled 옵션

```ts
export function useTask(id: string) {
  return useQuery({
    queryKey: ['tasks', id],
    queryFn: () => fetchJson(`/api/tasks/${id}`),
    enabled: Boolean(id),  // id가 없으면 쿼리 실행 안 함
  })
}
```

---

## 4. Multi-step Form — React Hook Form + Zod

### 핵심 파일
- `src/features/tasks/types/schemas.ts` — Zod 스키마
- `src/features/tasks/hooks/useTaskForm.ts` — 폼 상태 관리

### 패턴: 스텝별 스키마 분리

```ts
// 스텝별 스키마를 따로 정의
const step1Schema = z.object({ title: z.string().min(1), priority: z.enum([...]) })
const step2Schema = z.object({ assigneeId: z.string().optional(), dueDate: z.string().optional() })

// 전체 스키마는 merge
const fullTaskSchema = step1Schema.merge(step2Schema)
```

`useForm`은 `fullTaskSchema`를 resolver로 받고,
`goNext()`에서는 현재 스텝의 필드만 `form.trigger()`로 부분 검증한다.

```ts
async function goNext() {
  let valid = false
  if (currentStep === 1) {
    // step1 필드만 검증
    valid = await form.trigger(Object.keys(step1Schema.shape) as (keyof TaskWizardData)[])
  } else if (currentStep === 2) {
    valid = await form.trigger(Object.keys(step2Schema.shape) as (keyof TaskWizardData)[])
  } else {
    valid = true  // 마지막 스텝(리뷰)은 검증 없음
  }
  if (valid) setCurrentStep((s) => Math.min(s + 1, TOTAL_STEPS))
}
```

**핵심:** `form.trigger(fields)` — 지정한 필드만 검증, 전체 submit 없이 스텝 이동 가능.

### 패턴: mode: 'onTouched'

```ts
useForm({ mode: 'onTouched' })
```

- `onChange`: 타이핑할 때마다 검증 → 너무 공격적
- `onSubmit`: 제출할 때만 검증 → 멀티스텝에선 늦음
- `onTouched`: 필드를 떠날 때 검증 → 가장 자연스러운 UX

---

## 5. Realtime — WebSocket 싱글톤

### 핵심 파일
- `src/features/realtime/ws-service.ts`
- `src/features/realtime/hooks/index.ts`

### 패턴: 싱글톤 서비스

```ts
class WebSocketService { /* ... */ }

// 모듈 로드 시 한 번만 생성
export const wsService = new WebSocketService()
```

**왜 싱글톤인가?**
- 컴포넌트가 리렌더링될 때마다 `new WebSocket()`을 호출하면 연결이 폭발적으로 늘어난다.
- 싱글톤은 앱 전체에서 하나의 연결만 유지한다.

### 패턴: Exponential Backoff 재연결

```ts
private scheduleReconnect(): void {
  this.retryTimer = setTimeout(() => {
    this.retryDelay = Math.min(this.retryDelay * 2, MAX_RETRY_DELAY_MS) // 1s → 2s → 4s → ... → 30s
    this.openConnection()
  }, this.retryDelay)
}
```

서버 장애 시 클라이언트가 과도하게 재연결을 시도하지 않도록 지수 백오프를 사용한다.

### 패턴: WS 이벤트 → invalidateQueries (캐시 직접 쓰기 금지)

```ts
// hooks/index.ts
wsService.subscribe((message) => {
  if (message.type === 'task:created' || 'task:updated' || 'task:deleted') {
    // 캐시를 직접 쓰지 않고 무효화만 한다
    queryClient.invalidateQueries({ queryKey: ['tasks'] })
  }
})
```

**왜 직접 쓰지 않는가?**
- WS 메시지는 부분 데이터일 수 있다.
- `invalidateQueries`는 서버에서 최신 전체 데이터를 다시 가져오므로 항상 일관성이 보장된다.
- 캐시 직접 조작은 버그 유발 가능성이 높다.

### 패턴: 훅 역할 분리

| 훅 | 역할 |
|---|---|
| `useWebSocket(url)` | 연결 시작 + 상태 반환. 레이아웃 최상단에 한 번만 |
| `useRealtimeTasks()` | WS 이벤트 구독 → task 캐시 무효화 |
| `useWSStatus()` | 현재 연결 상태만 읽기. 연결 시작 안 함 |

---

## 6. Performance — TanStack Virtual

### 핵심 파일
- `src/features/tasks/components/TaskList.tsx`

### 패턴: 조건부 가상화

```ts
const VIRTUALIZE_THRESHOLD = 100

const shouldVirtualize = (tasks?.length ?? 0) > VIRTUALIZE_THRESHOLD

const rowVirtualizer = useVirtualizer({
  count: tasks?.length ?? 0,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 120,
  enabled: shouldVirtualize,  // 100개 이하면 비활성화
})
```

**왜 100개 기준인가?**
- 100개 미만은 브라우저가 충분히 빠르게 렌더링한다.
- 가상화는 스크롤 위치 추적 오버헤드가 있으므로 불필요하게 쓰면 오히려 손해다.
- CLAUDE.md 규칙: "Lists over 100 items must use virtualization"

### 가상화 작동 원리

DOM에는 현재 뷰포트에 보이는 항목만 렌더링한다. 나머지는 절대 위치(`translateY`)로 자리만 잡아둔다.

```tsx
<div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
  {rowVirtualizer.getVirtualItems().map((virtualItem) => (
    <div
      style={{
        position: 'absolute',
        transform: `translateY(${virtualItem.start}px)`,  // 스크롤 위치에 따라 계산
      }}
    >
      <TaskCard task={tasks[virtualItem.index]} />
    </div>
  ))}
</div>
```

---

## 7. Testing — Vitest + MSW

### 테스트 3계층

| 계층 | 도구 | 목적 |
|---|---|---|
| Unit | `renderHook` + Vitest | 커스텀 훅 로직 단독 검증 |
| Component | Testing Library + `user-event` | 렌더링 + 사용자 인터랙션 |
| Integration | React Query + MSW | 네트워크 포함 전체 흐름 |

### 패턴: QueryClient 테스트 격리

테스트마다 새 `QueryClient`를 만들어야 캐시가 오염되지 않는다.

```ts
// src/tests/utils.tsx
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,   // 테스트에서 재시도 없이 즉시 실패
        staleTime: 0,   // 캐시 없이 항상 최신 데이터 요청
      },
    },
  })
}
```

### 패턴: MSW로 API 모킹

실제 fetch를 호출하지만 네트워크 레벨에서 MSW가 가로챈다.
구현 세부사항이 아니라 동작(HTTP 요청/응답)을 테스트하므로 리팩토링에 강하다.

```ts
// 기본 핸들러는 handlers.ts에 정의
// 특정 테스트에서만 덮어쓰기:
server.use(
  http.delete('/api/tasks/:id', () => new HttpResponse(null, { status: 500 }))
)
// afterEach에서 server.resetHandlers()로 자동 복원
```

### 패턴: WSService 모킹

```ts
vi.mock('../ws-service', () => ({
  wsService: {
    getStatus: vi.fn(() => currentStatus),
    onStatusChange: vi.fn((listener) => {
      statusListeners.add(listener)
      listener(currentStatus)          // 즉시 현재 상태 전달
      return () => statusListeners.delete(listener)  // cleanup 함수 반환
    }),
  },
}))
```

실제 WebSocket 없이 `emitStatus('connected')`로 상태 변화를 시뮬레이션한다.

### 원칙: 구현 세부사항을 테스트하지 않는다

```ts
// 나쁜 예 — 내부 상태 직접 확인
expect(component.state.isLoading).toBe(true)

// 좋은 예 — 사용자가 보는 것 확인
expect(screen.getByText('로딩 중...')).toBeInTheDocument()
expect(screen.getByRole('button', { name: '태스크 삭제' })).toBeDisabled()
```

---

## 핵심 원칙 요약

| 원칙 | 적용 |
|---|---|
| 단일 연결 | WebSocket 싱글톤 |
| 서버가 진실의 근원 | WS 이벤트 → `invalidateQueries` (캐시 직접 쓰기 금지) |
| 측정 후 최적화 | 가상화는 100개 초과일 때만 |
| 서버에서 보호 | Middleware 라우트 보호 (클라이언트 리다이렉트 금지) |
| 동작을 테스트 | 구현 세부사항이 아닌 사용자 관점에서 검증 |
