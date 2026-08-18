import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, priority, columnId, dueDate, labelIds } = body

    const maxOrder = await db.task.findFirst({
      where: { columnId },
      orderBy: { order: 'desc' },
      select: { order: true },
    })

    const task = await db.task.create({
      data: {
        title,
        description: description || null,
        priority: priority || 'medium',
        columnId,
        order: (maxOrder?.order ?? -1) + 1,
        dueDate: dueDate ? new Date(dueDate) : null,
        labels: labelIds?.length
          ? {
              create: labelIds.map((labelId: string) => ({ labelId })),
            }
          : undefined,
      },
      include: { labels: { include: { label: true } } },
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { id, title, description, priority, columnId, order, dueDate, labelIds } = body

    if (!id) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    // If labelIds provided, sync them
    if (labelIds !== undefined) {
      await db.taskLabel.deleteMany({ where: { taskId: id } })
      if (labelIds.length > 0) {
        await db.taskLabel.createMany({
          data: labelIds.map((labelId: string) => ({ taskId: id, labelId })),
        })
      }
    }

    const task = await db.task.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(priority !== undefined && { priority }),
        ...(columnId !== undefined && { columnId }),
        ...(order !== undefined && { order }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
      include: { labels: { include: { label: true } } },
    })

    return NextResponse.json(task)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}
