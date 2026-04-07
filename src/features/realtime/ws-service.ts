// WebSocket singleton service — manages a single shared WS connection for the app.
// Singleton pattern prevents multiple connections on re-renders.
// Per CLAUDE.md: React Query's invalidateQueries is used on WS events,
// not manual cache writes, to keep server/client state in sync.

export {}
