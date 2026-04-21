// Realtime types — message shapes for WebSocket events.
// All WS messages follow the discriminated union pattern on `type`.

export type WSEventType =
  | 'task:created'
  | 'task:updated'
  | 'task:deleted'
  | 'workspace:updated'
  | 'ping'
  | 'pong'

export interface WSBaseEvent {
  type: WSEventType
  workspaceId: string
  timestamp: string
}

export interface TaskCreatedEvent extends WSBaseEvent {
  type: 'task:created'
  payload: { taskId: string }
}

export interface TaskUpdatedEvent extends WSBaseEvent {
  type: 'task:updated'
  payload: { taskId: string }
}

export interface TaskDeletedEvent extends WSBaseEvent {
  type: 'task:deleted'
  payload: { taskId: string }
}

export interface WorkspaceUpdatedEvent extends WSBaseEvent {
  type: 'workspace:updated'
  payload: { workspaceId: string }
}

export interface PingEvent {
  type: 'ping'
}

export interface PongEvent {
  type: 'pong'
}

export type WSMessage =
  | TaskCreatedEvent
  | TaskUpdatedEvent
  | TaskDeletedEvent
  | WorkspaceUpdatedEvent
  | PingEvent
  | PongEvent

export type WSEventListener = (message: WSMessage) => void

export type WSConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error'
