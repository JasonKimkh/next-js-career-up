// Realtime hooks — connect components to live WS events.
// On WS message: call queryClient.invalidateQueries() — never write to cache directly.

'use client'

import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { wsService } from '../ws-service'
import type { WSConnectionStatus, WSMessage } from '../types'

/**
 * Connects to the WebSocket server and returns the current connection status.
 * Place this hook once near the top of the component tree (e.g. dashboard layout).
 */
export function useWebSocket(url: string): WSConnectionStatus {
  const [status, setStatus] = useState<WSConnectionStatus>(() => wsService.getStatus())

  useEffect(() => {
    wsService.connect(url)
    const unsubscribe = wsService.onStatusChange(setStatus)
    return unsubscribe
    // We intentionally don't disconnect on unmount — the singleton keeps the
    // connection alive for the app's lifetime.
  }, [url])

  return status
}

/**
 * Subscribes to task-related WS events and invalidates the React Query cache
 * so components refetch fresh data automatically.
 */
export function useRealtimeTasks(): void {
  const queryClient = useQueryClient()

  useEffect(() => {
    const unsubscribe = wsService.subscribe((message: WSMessage) => {
      if (
        message.type === 'task:created' ||
        message.type === 'task:updated' ||
        message.type === 'task:deleted'
      ) {
        // Invalidate the task list
        queryClient.invalidateQueries({ queryKey: ['tasks'] })

        // Also invalidate the specific task if we have its id
        if ('payload' in message && 'taskId' in message.payload) {
          queryClient.invalidateQueries({ queryKey: ['tasks', message.payload.taskId] })
        }
      }
    })

    return unsubscribe
  }, [queryClient])
}

/**
 * Returns the current WS connection status without triggering a new connection.
 * Useful for status indicators.
 */
export function useWSStatus(): WSConnectionStatus {
  const [status, setStatus] = useState<WSConnectionStatus>(() => wsService.getStatus())

  useEffect(() => {
    return wsService.onStatusChange(setStatus)
  }, [])

  return status
}
