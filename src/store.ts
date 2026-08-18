import { create } from 'zustand'

export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface LabelItem {
  id: string
  name: string
  color: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  priority: Priority
  columnId: string
  order: number
  dueDate: string | null
  createdAt: string
  updatedAt: string
  labels: { label: LabelItem }[]
}

export interface Column {
  id: string
  title: string
  order: number
  color: string
  createdAt: string
  updatedAt: string
  tasks: Task[]
}

interface KanbanState {
  columns: Column[]
  labels: LabelItem[]
  isLoading: boolean
  searchQuery: string
  priorityFilter: Priority | 'all'
  setColumns: (columns: Column[]) => void
  setLabels: (labels: LabelItem[]) => void
  setSearchQuery: (q: string) => void
  setPriorityFilter: (p: Priority | 'all') => void
  addColumn: (column: Column) => void
  updateColumn: (id: string, data: Partial<Column>) => void
  removeColumn: (id: string) => void
  addTask: (columnId: string, task: Task) => void
  updateTask: (columnId: string, taskId: string, data: Partial<Task>) => void
  removeTask: (columnId: string, taskId: string) => void
  moveTask: (taskId: string, fromColumnId: string, toColumnId: string, toOrder: number) => void
  reorderTasks: (updates: { id: string; columnId: string; order: number }[]) => void
  setLoading: (loading: boolean) => void
  getFilteredColumns: () => Column[]
}

export const useStore = create<KanbanState>((set, get) => ({
  columns: [],
  labels: [],
  isLoading: true,
  searchQuery: '',
  priorityFilter: 'all',
  setColumns: (columns) => set({ columns }),
  setLabels: (labels) => set({ labels }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
  addColumn: (column) => set((s) => ({ columns: [...s.columns, column] })),
  updateColumn: (id, data) => set((s) => ({
    columns: s.columns.map((c) => (c.id === id ? { ...c, ...data } : c)),
  })),
  removeColumn: (id) => set((s) => ({ columns: s.columns.filter((c) => c.id !== id) })),
  addTask: (columnId, task) => set((s) => ({
    columns: s.columns.map((c) =>
      c.id === columnId ? { ...c, tasks: [...c.tasks, task] } : c
    ),
  })),
  updateTask: (columnId, taskId, data) => set((s) => ({
    columns: s.columns.map((c) =>
      c.id === columnId
        ? { ...c, tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, ...data } : t)) }
        : c
    ),
  })),
  removeTask: (columnId, taskId) => set((s) => ({
    columns: s.columns.map((c) =>
      c.id === columnId ? { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) } : c
    ),
  })),
  moveTask: (taskId, fromColumnId, toColumnId, toOrder) => set((s) => {
    const task = s.columns.find((c) => c.id === fromColumnId)?.tasks.find((t) => t.id === taskId)
    if (!task) return s
    const updatedTask = { ...task, columnId: toColumnId, order: toOrder }
    const sourceCol = s.columns.map((c) =>
      c.id === fromColumnId ? { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) } : c
    )
    return {
      columns: sourceCol.map((c) => {
        if (c.id === toColumnId) {
          const tasks = [...c.tasks]
          tasks.splice(toOrder, 0, updatedTask)
          return { ...c, tasks }
        }
        return c
      }),
    }
  }),
  reorderTasks: (updates) => set((s) => ({
    columns: s.columns.map((col) => {
      const colUpdates = updates.filter((u) => u.columnId === col.id)
      if (colUpdates.length === 0) return col
      const taskMap = new Map(col.tasks.map((t) => [t.id, t]))
      colUpdates.forEach((u) => {
        const task = taskMap.get(u.id)
        if (task) taskMap.set(u.id, { ...task, columnId: u.columnId, order: u.order })
      })
      return { ...col, tasks: Array.from(taskMap.values()).sort((a, b) => a.order - b.order) }
    }),
  })),
  setLoading: (isLoading) => set({ isLoading }),
  getFilteredColumns: () => {
    const { columns, searchQuery, priorityFilter } = get()
    if (!searchQuery && priorityFilter === 'all') return columns
    return columns.map((col) => ({
      ...col,
      tasks: col.tasks.filter((t) => {
        const matchSearch = !searchQuery ||
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          t.labels.some((l) => l.label.name.toLowerCase().includes(searchQuery.toLowerCase()))
        const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter
        return matchSearch && matchPriority
      }),
    }))
  },
}))