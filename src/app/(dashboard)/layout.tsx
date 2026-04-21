// Dashboard layout — shared shell for all authenticated pages.
// Will contain the sidebar, top nav, and any auth-gated providers.
// Middleware (src/middleware.ts) handles the redirect guard before this renders.

import { RealtimeProvider } from '@/features/realtime/components/RealtimeProvider'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RealtimeProvider>
      <div className="flex h-full">
        {/* <Sidebar /> */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </RealtimeProvider>
  )
}
