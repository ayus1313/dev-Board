'use client'

import { useState, useEffect } from 'react'
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors, type DragStartEvent, type DragEndEvent, type DragOverEvent } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Moon, Sun, Search, X, Sparkles } from 'lucide-react'
import { Column } from './column'
import { TaskCard } from './card'
import { TaskDialog, ColumnDialog } from './dialogs'
import { useStore, type Task, type Priority } from '@/store'
import { toast } from 'sonner'
import { useTheme } from 'next-themes'

export default function Board() {
  const { columns, labels, isLoading, searchQuery, priorityFilter, setColumns, setLabels, setSearchQuery, setPriorityFilter, addColumn, updateColumn, removeColumn, addTask, updateTask, removeTask, moveTask, setLoading, getFilteredColumns } = useStore()
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [taskOpen, setTaskOpen] = useState(false)
  const [colOpen, setColOpen] = useState(false)
  const [selCol, setSelCol] = useState('')
  const [editTask, setEditTask] = useState<Task | null>(null)
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const isDark = mounted && theme === 'dark'

  useEffect(() => {
    (async () => {
      setLoading(true)
      try {
        await fetch('/api/seed', { method: 'POST' })
        const [c, l] = await Promise.all([fetch('/api/columns').then((r) => r.json()), fetch('/api/labels').then((r) => r.json())])
        setColumns(c); setLabels(l)
      } catch { toast.error('Hmm, something went wrong...') } finally { setLoading(false) }
    })()
  }, [setColumns, setLabels, setLoading])

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))
  const onDragStart = (e: DragStartEvent) => { const t = columns.flatMap((c) => c.tasks).find((t) => t.id === e.active.id); if (t) setActiveTask(t) }
  const onDragOver = (e: DragOverEvent) => {
    const { active, over } = e; if (!over) return
    const aId = active.id as string, oId = over.id as string
    const src = columns.find((c) => c.tasks.some((t) => t.id === aId))
    const tgt = columns.find((c) => c.id === oId || c.tasks.some((t) => t.id === oId))
    if (!src || !tgt || src.id === tgt.id) return
    const task = src.tasks.find((t) => t.id === aId); if (!task) return
    const overTask = tgt.tasks.find((t) => t.id === oId)
    moveTask(aId, src.id, tgt.id, overTask ? tgt.tasks.indexOf(overTask) : tgt.tasks.length)
  }
  const onDragEnd = async () => {
    setActiveTask(null)
    const updates: { id: string; columnId: string; order: number }[] = []
    columns.forEach((c) => c.tasks.forEach((t, i) => updates.push({ id: t.id, columnId: c.id, order: i })))
    try { await fetch('/api/tasks/reorder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tasks: updates }) }) } catch { /* silent */ }
  }

  const createTask = async (d: { title: string; description: string; priority: Priority; columnId: string; dueDate: string | null; labelIds: string[] }) => {
    try {
      const ids: string[] = []
      for (const lid of d.labelIds) {
        if (lid.startsWith('new-')) {
          const colors = ['#ef4444','#3b82f6','#ec4899','#f97316','#06b6d4','#8b5cf6','#eab308']
          const r = await fetch('/api/labels', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: lid.replace('new-',''), color: colors[Math.floor(Math.random()*colors.length)] }) })
          const lb = await r.json(); ids.push(lb.id); setLabels([...labels, lb])
        } else ids.push(lid)
      }
      const r = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, labelIds: ids }) })
      addTask(d.columnId, await r.json()); toast.success('nice, task added!')
    } catch { toast.error("oops, couldn't create that") }
  }
  const updateTask_ = async (d: { title: string; description: string; priority: Priority; columnId: string; dueDate: string | null; labelIds: string[] }) => {
    if (!editTask) return
    try { const r = await fetch('/api/tasks', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editTask.id, ...d }) }); updateTask(editTask.columnId, editTask.id, await r.json()); toast.success('updated!'); setEditTask(null) } catch { toast.error("couldn't save changes") }
  }
  const deleteTask = async (colId: string, taskId: string) => { try { await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' }); removeTask(colId, taskId); toast.success('gone!') } catch { toast.error("couldn't delete") } }
  const createCol = async (d: { title: string; color: string }) => { try { const r = await fetch('/api/columns', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); addColumn(await r.json()); toast.success('new column added!') } catch { toast.error("couldn't add column") } }
  const deleteCol = async (id: string) => { try { await fetch(`/api/columns/${id}`, { method: 'DELETE' }); removeColumn(id); toast.success('column removed') } catch { toast.error("couldn't delete") } }
  const renameCol = async (id: string, title: string) => { try { const r = await fetch(`/api/columns/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }) }); updateColumn(id, { title: (await r.json()).title }) } catch { toast.error("couldn't rename") } }

  const total = columns.reduce((s, c) => s + c.tasks.length, 0)
  const done = columns.find((c) => c.title === 'Done')?.tasks.length || 0
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const filtered = getFilteredColumns()
  const hasFilter = searchQuery || priorityFilter !== 'all'

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-[80vh] gap-3">
      <div className="relative"><div className="h-10 w-10 rounded-2xl border-2 border-dashed border-muted-foreground/20 animate-pulse" /><Sparkles className="absolute inset-0 m-auto h-5 w-5 text-muted-foreground/40" /></div>
      <p className="text-sm text-muted-foreground/60">getting things ready...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="flex flex-col gap-2.5 px-5 md:px-7 py-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-rose-400 shadow-md shadow-orange-200/50 dark:shadow-orange-900/20">
                <span className="text-white text-lg leading-none font-black select-none">D</span>
              </div>
              <div>
                <h1 className="text-[15px] font-extrabold leading-none tracking-tight">my dev board</h1>
                <p className="text-[11px] text-muted-foreground/70 mt-1 font-medium">{total} thing{total !== 1 ? 's' : ''} to do &middot; {done} shipped</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl hover:bg-muted/80" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label="Toggle theme">{mounted && (isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />)}{!mounted && <div className="h-4 w-4" />}</Button>
              <Button onClick={() => setColOpen(true)} size="sm" className="gap-1.5 rounded-xl shadow-sm"><Plus className="h-3.5 w-3.5" /><span className="hidden sm:inline text-[13px]">new column</span></Button>
            </div>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative flex-1 min-w-[160px] max-w-[260px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
              <Input placeholder="find something..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="h-8 pl-8 pr-8 text-[13px] rounded-lg bg-muted/50 border-border/40 focus-visible:bg-card" />
              {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground"><X className="h-3.5 w-3.5" /></button>}
            </div>
            <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as Priority | 'all')}>
              <SelectTrigger className="h-8 w-[120px] text-[13px] rounded-lg bg-muted/50 border-border/40"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">everything</SelectItem><SelectItem value="urgent">urgent only</SelectItem><SelectItem value="high">high & up</SelectItem><SelectItem value="medium">medium</SelectItem><SelectItem value="low">chill</SelectItem></SelectContent>
            </Select>
            {labels.length > 0 && <div className="hidden md:flex items-center gap-1">{labels.slice(0, 5).map((l) => <span key={l.id} className="h-2 w-2 rounded-sm" style={{ backgroundColor: l.color }} title={l.name} />)}</div>}
            <div className="flex items-center gap-2 ml-auto">
              <div className="hidden sm:flex items-center gap-2.5">
                <span className="text-[10px] text-muted-foreground/50 font-semibold uppercase tracking-wider">ship rate</span>
                <div className="w-20 h-1.5 bg-muted/80 rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, #f59e0b, #ef4444, #ec4899)' }} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
                </div>
                <span className="text-[11px] font-bold tabular-nums" style={{ color: '#e85d04' }}>{pct}%</span>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6 overflow-x-auto">
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
          <SortableContext items={columns.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
            <div className="flex gap-5 h-[calc(100vh-9.5rem)]">{filtered.map((col) => <Column key={col.id} column={col} onAddTask={(id) => { setEditTask(null); setSelCol(id); setTaskOpen(true) }} onEditTask={(t) => { setEditTask(t); setTaskOpen(true) }} onDeleteTask={deleteTask} onDeleteColumn={deleteCol} onRenameColumn={renameCol} />)}</div>
          </SortableContext>
          <DragOverlay>{activeTask && <div className="w-[280px] rotate-[1.5deg] opacity-90 scale-[1.02]"><TaskCard task={activeTask} onEdit={() => {}} onDelete={() => {}} /></div>}</DragOverlay>
        </DndContext>
        {hasFilter && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50"><Badge variant="secondary" className="shadow-xl gap-2 px-3 py-1.5 rounded-full text-xs font-medium"><span>showing filtered results</span><button onClick={() => { setSearchQuery(''); setPriorityFilter('all') }} className="hover:bg-muted rounded-full p-0.5 transition-colors"><X className="h-3 w-3" /></button></Badge></motion.div>}
      </main>
      <TaskDialog open={taskOpen} onOpenChange={(v) => { setTaskOpen(v); if (!v) setEditTask(null) }} task={editTask} columnId={selCol} labels={labels} onSubmit={editTask ? updateTask_ : createTask} />
      <ColumnDialog open={colOpen} onOpenChange={setColOpen} onSubmit={createCol} />
    </div>
  )
}
