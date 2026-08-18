import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, color, order } = body

    const column = await db.column.update({
      where: { id },
      data: { ...(title && { title }), ...(color && { color }), ...(order !== undefined && { order }) },
      include: { tasks: { orderBy: { order: 'asc' }, include: { labels: { include: { label: true } } } } },
    })

    return NextResponse.json(column)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update column' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.column.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete column' }, { status: 500 })
  }
}
