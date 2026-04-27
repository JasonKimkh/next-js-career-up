// Unit tests for useWSStatus hook
// Mocks wsService to isolate the hook from the real WebSocket.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useWSStatus } from '../hooks'

// --- Mock wsService singleton ---
const statusListeners = new Set<(status: string) => void>()
let currentStatus = 'disconnected'

vi.mock('../ws-service', () => ({
  wsService: {
    getStatus: vi.fn(() => currentStatus),
    onStatusChange: vi.fn((listener: (status: string) => void) => {
      statusListeners.add(listener)
      listener(currentStatus)
      return () => statusListeners.delete(listener)
    }),
    connect: vi.fn(),
  },
}))

function emitStatus(next: string) {
  currentStatus = next
  statusListeners.forEach((fn) => fn(next))
}

describe('useWSStatus', () => {
  beforeEach(() => {
    statusListeners.clear()
    currentStatus = 'disconnected'
  })

  it('returns the initial status from wsService', () => {
    const { result } = renderHook(() => useWSStatus())
    expect(result.current).toBe('disconnected')
  })

  it('updates when wsService emits a new status', () => {
    const { result } = renderHook(() => useWSStatus())

    act(() => { emitStatus('connected') })

    expect(result.current).toBe('connected')
  })

  it('reflects error status', () => {
    const { result } = renderHook(() => useWSStatus())

    act(() => { emitStatus('error') })

    expect(result.current).toBe('error')
  })

  it('unsubscribes on unmount', () => {
    const { result, unmount } = renderHook(() => useWSStatus())

    act(() => { emitStatus('connected') })
    expect(result.current).toBe('connected')

    unmount()

    // After unmount, status updates should not throw
    act(() => { emitStatus('disconnected') })
    expect(statusListeners.size).toBe(0)
  })
})
