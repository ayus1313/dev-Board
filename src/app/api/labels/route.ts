import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const labels = await db.label.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(labels)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch labels' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, color } = body
    const label = await db.label.create({ data: { name, color: color || '#6b7280' } })
    return NextResponse.json(label, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create label' }, { status: 500 })
  }
}
