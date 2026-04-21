'use client'

import { useWSStatus } from '../hooks'
import type { WSConnectionStatus } from '../types'

const STATUS_CONFIG: Record<WSConnectionStatus, { label: string; className: string }> = {
  connected: { label: '실시간 연결됨', className: 'bg-green-100 text-green-700' },
  connecting: { label: '연결 중…', className: 'bg-yellow-100 text-yellow-700' },
  disconnected: { label: '연결 끊김', className: 'bg-gray-100 text-gray-500' },
  error: { label: '연결 오류', className: 'bg-red-100 text-red-700' },
}

export function WSStatusBadge() {
  const status = useWSStatus()
  const { label, className } = STATUS_CONFIG[status]

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-current opacity-60'
        }`}
      />
      {label}
    </span>
  )
}
