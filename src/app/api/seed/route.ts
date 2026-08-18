import { seedKanban } from '@/seed'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    await seedKanban()
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to seed' }, { status: 500 })
  }
}
