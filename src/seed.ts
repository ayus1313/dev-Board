import { db } from '@/lib/db'

const DEFAULT_COLUMNS = [
  { title: 'Backlog', color: '#6b7280', order: 0 },
  { title: 'To Do', color: '#3b82f6', order: 1 },
  { title: 'In Progress', color: '#f59e0b', order: 2 },
  { title: 'Review', color: '#8b5cf6', order: 3 },
  { title: 'Done', color: '#10b981', order: 4 },
]

const DEFAULT_LABELS = [
  { name: 'Bug', color: '#ef4444' },
  { name: 'Feature', color: '#3b82f6' },
  { name: 'Design', color: '#ec4899' },
  { name: 'Backend', color: '#f97316' },
  { name: 'Frontend', color: '#06b6d4' },
  { name: 'Documentation', color: '#8b5cf6' },
  { name: 'Performance', color: '#eab308' },
  { name: 'Security', color: '#dc2626' },
]

const DEFAULT_TASKS = [
  // Backlog
  { title: 'Research competitor features', description: 'Analyze top 3 competitors and document key features', priority: 'low' as const, columnTitle: 'Backlog', order: 0, labelNames: ['Documentation'], dueDaysFromNow: null },
  { title: 'Write API documentation', description: 'Document all REST endpoints with examples', priority: 'medium' as const, columnTitle: 'Backlog', order: 1, labelNames: ['Documentation', 'Backend'], dueDaysFromNow: null },
  // To Do
  { title: 'Design database schema', description: 'Create ERD for the new module', priority: 'high' as const, columnTitle: 'To Do', order: 0, labelNames: ['Backend', 'Design'], dueDaysFromNow: 3 },
  { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment', priority: 'medium' as const, columnTitle: 'To Do', order: 1, labelNames: ['Feature'], dueDaysFromNow: 5 },
  { title: 'Create user onboarding flow', description: 'Design and implement step-by-step onboarding for new users', priority: 'high' as const, columnTitle: 'To Do', order: 2, labelNames: ['Frontend', 'Design'], dueDaysFromNow: 7 },
  { title: 'Optimize image loading', description: 'Implement lazy loading and WebP conversion for all images', priority: 'medium' as const, columnTitle: 'To Do', order: 3, labelNames: ['Performance', 'Frontend'], dueDaysFromNow: 2 },
  // In Progress
  { title: 'Build authentication system', description: 'Implement JWT-based auth with refresh tokens', priority: 'urgent' as const, columnTitle: 'In Progress', order: 0, labelNames: ['Backend', 'Security'], dueDaysFromNow: 1 },
  { title: 'Implement search functionality', description: 'Full-text search with filters and pagination', priority: 'medium' as const, columnTitle: 'In Progress', order: 1, labelNames: ['Feature', 'Backend'], dueDaysFromNow: 4 },
  // Review
  { title: 'Fix navigation bug', description: 'Mobile nav menu not closing on route change', priority: 'high' as const, columnTitle: 'Review', order: 0, labelNames: ['Bug', 'Frontend'], dueDaysFromNow: 0 },
  // Done
  { title: 'Set up project repository', description: 'Initialize repo with ESLint, Prettier, and Husky', priority: 'low' as const, columnTitle: 'Done', order: 0, labelNames: ['Documentation'], dueDaysFromNow: null },
  { title: 'Design system components', description: 'Create reusable Button, Input, and Card components', priority: 'medium' as const, columnTitle: 'Done', order: 1, labelNames: ['Design', 'Frontend'], dueDaysFromNow: null },
]

export async function seedKanban() {
  const existingColumns = await db.column.count()
  if (existingColumns > 0) return

  // Create labels
  const labelMap = new Map<string, string>()
  for (const lbl of DEFAULT_LABELS) {
    const created = await db.label.create({ data: lbl })
    labelMap.set(lbl.name, created.id)
  }

  // Create columns
  for (const col of DEFAULT_COLUMNS) {
    await db.column.create({ data: col })
  }

  // Create tasks
  for (const task of DEFAULT_TASKS) {
    const column = await db.column.findFirst({ where: { title: task.columnTitle } })
    if (!column) continue

    const dueDate = task.dueDaysFromNow !== null
      ? new Date(Date.now() + task.dueDaysFromNow * 86400000)
      : null

    const labelIds = task.labelNames
      .map((n) => labelMap.get(n))
      .filter((id): id is string => !!id)

    await db.task.create({
      data: {
        title: task.title,
        description: task.description,
        priority: task.priority,
        columnId: column.id,
        order: task.order,
        dueDate,
        labels: labelIds.length
          ? { create: labelIds.map((labelId) => ({ labelId })) }
          : undefined,
      },
    })
  }
}