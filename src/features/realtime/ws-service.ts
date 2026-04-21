// WebSocket singleton service — manages a single shared WS connection for the app.
// Singleton pattern prevents multiple connections on re-renders.
// Per CLAUDE.md: React Query's invalidateQueries is used on WS events,
// not manual cache writes, to keep server/client state in sync.

import type { WSMessage, WSEventListener, WSConnectionStatus } from './types'

const INITIAL_RETRY_DELAY_MS = 1_000
const MAX_RETRY_DELAY_MS = 30_000
const PING_INTERVAL_MS = 25_000

class WebSocketService {
  private ws: WebSocket | null = null
  private listeners = new Set<WSEventListener>()
  private statusListeners = new Set<(status: WSConnectionStatus) => void>()
  private status: WSConnectionStatus = 'disconnected'
  private retryDelay = INITIAL_RETRY_DELAY_MS
  private retryTimer: ReturnType<typeof setTimeout> | null = null
  private pingTimer: ReturnType<typeof setInterval> | null = null
  private url: string | null = null
  private shouldReconnect = false

  connect(url: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) return

    this.url = url
    this.shouldReconnect = true
    this.openConnection()
  }

  disconnect(): void {
    this.shouldReconnect = false
    this.clearTimers()
    this.ws?.close(1000, 'Client disconnecting')
    this.ws = null
    this.setStatus('disconnected')
  }

  subscribe(listener: WSEventListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  onStatusChange(listener: (status: WSConnectionStatus) => void): () => void {
    this.statusListeners.add(listener)
    listener(this.status)
    return () => this.statusListeners.delete(listener)
  }

  getStatus(): WSConnectionStatus {
    return this.status
  }

  private openConnection(): void {
    if (!this.url) return

    this.setStatus('connecting')

    try {
      this.ws = new WebSocket(this.url)
    } catch {
      this.scheduleReconnect()
      return
    }

    this.ws.onopen = () => {
      this.retryDelay = INITIAL_RETRY_DELAY_MS
      this.setStatus('connected')
      this.startPing()
    }

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const message = JSON.parse(event.data as string) as WSMessage
        if (message.type === 'ping') {
          this.ws?.send(JSON.stringify({ type: 'pong' }))
          return
        }
        this.listeners.forEach((fn) => fn(message))
      } catch {
        // Malformed message — ignore
      }
    }

    this.ws.onerror = () => {
      this.setStatus('error')
    }

    this.ws.onclose = (event: CloseEvent) => {
      this.clearPing()
      if (event.code !== 1000 && this.shouldReconnect) {
        this.setStatus('disconnected')
        this.scheduleReconnect()
      } else {
        this.setStatus('disconnected')
      }
    }
  }

  private scheduleReconnect(): void {
    if (!this.shouldReconnect) return

    this.retryTimer = setTimeout(() => {
      this.retryDelay = Math.min(this.retryDelay * 2, MAX_RETRY_DELAY_MS)
      this.openConnection()
    }, this.retryDelay)
  }

  private startPing(): void {
    this.pingTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, PING_INTERVAL_MS)
  }

  private clearPing(): void {
    if (this.pingTimer !== null) {
      clearInterval(this.pingTimer)
      this.pingTimer = null
    }
  }

  private clearTimers(): void {
    this.clearPing()
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer)
      this.retryTimer = null
    }
  }

  private setStatus(next: WSConnectionStatus): void {
    if (this.status === next) return
    this.status = next
    this.statusListeners.forEach((fn) => fn(next))
  }
}

// Singleton instance — created once at module load time.
export const wsService = new WebSocketService()
