import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { tasks } = body as {
      tasks: { id: string; columnId: string; order: number }[]
    }

    await db.$transaction(
      tasks.map((task) =>
        db.task.update({
          where: { id: task.id },
          data: { columnId: task.columnId, order: task.order },
        })
      )
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to reorder tasks' }, { status: 500 })
  }
}
