'use client'

import { useState, useCallback } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from 'lucide-react'
import type { Task, Priority, LabelItem } from '@/store'

const COLORS = ['#6b7280','#3b82f6','#f59e0b','#10b981','#8b5cf6','#f43f5e','#06b6d4','#f97316']

// ── Task Dialog ──

type TaskForm = { title: string; description: string; priority: Priority; columnId: string; dueDate: string | null; labelIds: string[] }

export function TaskDialog({ open, onOpenChange, task, columnId, labels, onSubmit, isLoading }: {
  open: boolean; onOpenChange: (v: boolean) => void; task?: Task | null; columnId: string; labels: LabelItem[]; onSubmit: (d: TaskForm) => void; isLoading?: boolean
}) {
  const editing = !!task
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [newLabel, setNewLabel] = useState('')
  const [showNew, setShowNew] = useState(false)

  const reset = useCallback(() => {
    if (task) { setTitle(task.title); setDesc(task.description || ''); setPriority(task.priority as Priority); setDueDate(task.dueDate ? task.dueDate.split('T')[0] : ''); setPicked(task.labels.map((l) => l.label.id)) }
    else { setTitle(''); setDesc(''); setPriority('medium'); setDueDate(''); setPicked([]) }
    setNewLabel(''); setShowNew(false)
  }, [task])

  const openChanged = (v: boolean) => { if (v) reset(); onOpenChange(v) }
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim()) return; onSubmit({ title: title.trim(), description: desc.trim(), priority, columnId: task ? task.columnId : columnId, dueDate: dueDate || null, labelIds: picked }); openChanged(false) }

  return (
    <Dialog open={open} onOpenChange={openChanged}>
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold tracking-tight">{editing ? 'edit task' : 'new task'}</DialogTitle>
          <DialogDescription className="text-muted-foreground/60">{editing ? 'tweak whatever needs changing.' : 'what are we working on?'}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="t-title" className="text-xs font-semibold">what's this about?</Label><Input id="t-title" placeholder="e.g. fix the login bug..." value={title} onChange={(e) => setTitle(e.target.value)} autoFocus required /></div>
          <div className="space-y-2"><Label htmlFor="t-desc" className="text-xs font-semibold">any details?</Label><Textarea id="t-desc" placeholder="context, links, notes... (optional)" value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} className="resize-none" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>Priority</Label><Select value={priority} onValueChange={(v) => setPriority(v as Priority)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">chill</SelectItem><SelectItem value="medium">normal</SelectItem><SelectItem value="high">kinda important</SelectItem><SelectItem value="urgent">on fire</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="t-due" className="text-xs font-semibold">need it by?</Label><div className="relative"><Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input id="t-due" type="date" className="pl-9" value={dueDate} onChange={(e) => setDueDate(e.target.value)} min={new Date().toISOString().split('T')[0]} /></div></div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between"><Label>Labels</Label><Button type="button" variant="link" className="h-auto p-0 text-xs" onClick={() => setShowNew(!showNew)}>{showNew ? 'nevermind' : '+ make a new one'}</Button></div>
            {showNew && <div className="flex gap-2 mb-2"><Input placeholder="Label name..." value={newLabel} onChange={(e) => setNewLabel(e.target.value)} className="h-8 text-sm" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (newLabel.trim()) { setPicked((p) => [...p, `new-${newLabel.trim()}`]); setNewLabel(''); setShowNew(false) } } }} /></div>}
            {labels.length > 0 ? <div className="flex flex-wrap gap-1.5">{labels.map((l) => { const on = picked.includes(l.id); return <button key={l.id} type="button" onClick={() => setPicked((p) => on ? p.filter((x) => x !== l.id) : [...p, l.id])} className={`inline-flex items-center text-xs font-medium px-2 py-1 rounded-md transition-all duration-150 ${on ? 'text-white ring-2 ring-offset-1 ring-offset-background' : 'text-white/60 opacity-60 hover:opacity-100'}`} style={{ backgroundColor: l.color, ...(on ? { ringColor: l.color } : {}) }}>{l.name}{on && ' ✓'}</button> })}</div> : <p className="text-[11px] text-muted-foreground/40 italic">no labels yet — you can create one above</p>}
          </div>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => openChanged(false)} className="rounded-xl">nevermind</Button><Button type="submit" disabled={!title.trim() || isLoading} className="rounded-xl">{editing ? 'save changes' : 'add it'}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Column Dialog ──

export function ColumnDialog({ open, onOpenChange, onSubmit, isLoading }: {
  open: boolean; onOpenChange: (v: boolean) => void; onSubmit: (d: { title: string; color: string }) => void; isLoading?: boolean
}) {
  const [title, setTitle] = useState('')
  const [color, setColor] = useState('#6b7280')
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim()) return; onSubmit({ title: title.trim(), color }); onOpenChange(false); setTitle(''); setColor('#6b7280') }
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) { setTitle(''); setColor('#6b7280') } }}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader><DialogTitle className="text-lg font-bold tracking-tight">new column</DialogTitle><DialogDescription className="text-muted-foreground/60">add another stage to your workflow.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="c-title" className="text-xs font-semibold">what do you call it?</Label><Input id="c-title" placeholder="e.g. in review, blocked, testing..." value={title} onChange={(e) => setTitle(e.target.value)} autoFocus required /></div>
          <div className="space-y-2"><Label>Color</Label><div className="flex flex-wrap gap-2">{COLORS.map((c) => <button key={c} type="button" className={`w-8 h-8 rounded-full transition-all duration-150 ${color === c ? 'ring-2 ring-offset-2 ring-foreground scale-110' : 'hover:scale-105'}`} style={{ backgroundColor: c }} onClick={() => setColor(c)} />)}</div></div>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">nevermind</Button><Button type="submit" disabled={!title.trim() || isLoading} className="rounded-xl">create it</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}