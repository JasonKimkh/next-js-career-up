import { NextResponse } from 'next/server'

// In-memory store reference — replace with real DB
// This is a simplified version; a real app would share the store
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ memberId: string }> }
) {
  const { memberId } = await params
  // Placeholder — real implementation deletes from DB
  return NextResponse.json({ deleted: memberId })
}
