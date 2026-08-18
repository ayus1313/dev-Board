'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { motion, AnimatePresence } from 'framer-motion'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Plus, MoreHorizontal, Trash2, Pencil } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { TaskCard } from './card'
import type { Column, Task } from '@/store'
import { useState } from 'react'
import { Input } from '@/components/ui/input'

const EMPTIES = ['nothing here yet', 'all clear!', 'take a breath', 'add something?', 'waiting for you...']

type ColProps = {
  column: Column
  onAddTask: (id: string) => void
  onEditTask: (t: Task) => void
  onDeleteTask: (colId: string, taskId: string) => void
  onDeleteColumn: (id: string) => void
  onRenameColumn: (id: string, title: string) => void
}

export function Column({ column, onAddTask, onEditTask, onDeleteTask, onDeleteColumn, onRenameColumn }: ColProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(column.title)
  const emptyMsg = EMPTIES[column.title.length % EMPTIES.length]

  const save = () => {
    if (editTitle.trim() && editTitle !== column.title) onRenameColumn(column.id, editTitle.trim())
    setEditing(false)
  }

  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col w-[280px] shrink-0 rounded-2xl border transition-all duration-300 overflow-hidden ${isOver ? 'border-dashed border-2 shadow-lg scale-[1.01]' : 'border-border/30 shadow-[0_1px_3px_rgba(0,0,0,0.03)]'} bg-card/50 backdrop-blur-sm dark:bg-card/30`}
      style={isOver ? { borderColor: column.color + '80' } : {}}>
      <div className="h-[3px] w-full" style={{ background: `linear-gradient(90deg, ${column.color}, ${column.color}88)` }} />
      <div className="flex items-center justify-between px-4 py-3 pb-1.5">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="w-3 h-3 rounded-lg shrink-0 shadow-sm" style={{ backgroundColor: column.color, boxShadow: `0 0 8px ${column.color}40` }} />
          {editing ? (
            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setEditTitle(column.title); setEditing(false) } }} className="h-7 text-[13px] font-bold px-1 rounded-lg" autoFocus />
          ) : (
            <h3 className="text-[13px] font-bold text-foreground/80 truncate tracking-tight">{column.title}</h3>
          )}
          <span className="text-[10px] text-muted-foreground/40 font-bold tabular-nums bg-muted/50 rounded-md px-1.5 py-0.5">{column.tasks.length}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg shrink-0 opacity-40 hover:opacity-100"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuItem onClick={() => { setEditTitle(column.title); setEditing(true) }} className="rounded-lg"><Pencil className="h-3.5 w-3.5 mr-2" /> rename</DropdownMenuItem>
            <DropdownMenuItem className="text-red-500 rounded-lg" onClick={() => onDeleteColumn(column.id)}><Trash2 className="h-3.5 w-3.5 mr-2" /> delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ScrollArea className="flex-1 px-3">
        <div ref={setNodeRef} className="flex flex-col gap-2.5 min-h-[3rem] pb-2 pt-1">
          <AnimatePresence mode="popLayout">
            {column.tasks.length === 0 ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col items-center justify-center py-10 text-muted-foreground/25 select-none">
                <div className="text-2xl mb-2 opacity-50">{column.title === 'Done' ? '🎉' : column.title === 'In Progress' ? '🔨' : '📌'}</div>
                <p className="text-[11px] font-medium italic">{emptyMsg}</p>
              </motion.div>
            ) : (
              <SortableContext items={column.tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                {column.tasks.map((task) => <TaskCard key={task.id} task={task} onEdit={onEditTask} onDelete={(taskId) => onDeleteTask(column.id, taskId)} />)}
              </SortableContext>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>
      <div className="p-2 pt-0">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground/40 hover:text-foreground/70 hover:bg-muted/50 h-8 text-[12px] font-medium rounded-xl" onClick={() => onAddTask(column.id)}><Plus className="h-3.5 w-3.5 mr-1" /> add task</Button>
      </div>
    </motion.div>
  )
}
