import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const columns = await db.column.findMany({
      orderBy: { order: 'asc' },
      include: {
        tasks: {
          orderBy: { order: 'asc' },
          include: {
            labels: { include: { label: true } },
          },
        },
      },
    })
    return NextResponse.json(columns)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch columns' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, color } = body

    const maxOrder = await db.column.findFirst({
      orderBy: { order: 'desc' },
      select: { order: true },
    })

    const column = await db.column.create({
      data: {
        title,
        color: color || '#6b7280',
        order: (maxOrder?.order ?? -1) + 1,
      },
      include: { tasks: { orderBy: { order: 'asc' }, include: { labels: { include: { label: true } } } } },
    })

    return NextResponse.json(column, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create column' }, { status: 500 })
  }
}