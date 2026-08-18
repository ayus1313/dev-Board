'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import { GripVertical, Pencil, Trash2, Calendar, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Task, Priority } from '@/store'
import { formatDistanceToNow, format, isPast, isToday } from 'date-fns'

const DOT: Record<Priority, string> = {
  low: 'bg-stone-300 dark:bg-stone-600',
  medium: 'bg-amber-400',
  high: 'bg-orange-500',
  urgent: 'bg-red-500 animate-pulse',
}

export function TaskCard({ task, onEdit, onDelete }: { task: Task; onEdit: (t: Task) => void; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id, data: { type: 'task', task } })

  const style = { transform: CSS.Transform.toString(transform), transition }
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate))
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate))
  const accent = task.labels[0]?.label.color || (task.priority === 'urgent' ? '#ef4444' : task.priority === 'high' ? '#f97316' : 'transparent')

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: isDragging ? 0.4 : 1, y: 0, scale: isDragging ? 0.98 : 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}>
      <div ref={setNodeRef} style={style} className={`group relative cursor-grab active:cursor-grabbing rounded-2xl bg-card/80 backdrop-blur-sm border border-border/40 hover:border-border/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.3)] transition-all duration-200 overflow-hidden ${isDragging ? 'ring-2 ring-primary/20' : ''}`}>
        <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl" style={{ backgroundColor: accent }} />
        <div className="p-3 pl-4">
          <div className="flex items-start gap-2">
            <button className="mt-0.5 text-muted-foreground/20 hover:text-muted-foreground/60 transition-colors shrink-0" {...attributes} {...listeners}>
              <GripVertical className="h-3.5 w-3.5" />
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-start gap-2 mb-1">
                <span className={`mt-[7px] h-[6px] w-[6px] rounded-full shrink-0 ${DOT[task.priority as Priority]}`} />
                <h4 className="text-[13px] font-semibold leading-snug text-foreground/90">{task.title}</h4>
              </div>
              {task.description && <p className="text-[11px] text-muted-foreground/60 leading-relaxed line-clamp-2 mb-2 pl-[18px]">{task.description}</p>}
              {task.labels.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2 pl-[18px]">
                  {task.labels.map(({ label }) => (
                    <span key={label.id} className="inline-flex items-center text-[9px] font-bold uppercase tracking-wide px-2 py-[3px] rounded-lg text-white/90" style={{ backgroundColor: label.color + 'cc' }}>{label.name}</span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between pl-[18px]">
                <div className="flex items-center gap-2.5">
                  {task.dueDate && (
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${isOverdue ? 'text-red-500 dark:text-red-400' : isDueToday ? 'text-amber-500' : 'text-muted-foreground/40'}`}>
                      <Calendar className="h-3 w-3" />{isDueToday ? 'today' : format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  )}
                  <span className="text-[10px] text-muted-foreground/30 font-medium">{formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}</span>
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  <Button variant="ghost" size="icon" className="h-6 w-6 rounded-lg" onClick={(e) => { e.stopPropagation(); onEdit(task) }}><Pencil className="h-3 w-3" /></Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}><Trash2 className="h-3 w-3" /></Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
