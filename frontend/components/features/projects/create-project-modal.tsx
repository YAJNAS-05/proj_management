import { useState } from 'react'
import { Modal, ModalFooter, Button, Input, Textarea, Select } from '~/components/ui'
import { useCreateProject, useWorkspaces } from '@/hooks/use-projects'
import { PROJECT_COLORS } from '@/constants'
import { cn } from '~/lib/utils'
import type { Priority, ProjectStatus } from '@/types'

interface Props { open: boolean; onClose: () => void }

export function CreateProjectModal({ open, onClose }: Props) {
  const [form, setForm] = useState({
    name: '', description: '', workspaceId: '',
    priority: 'MEDIUM' as Priority,
    status: 'ACTIVE' as ProjectStatus,
    color: PROJECT_COLORS[0], dueDate: '',
  })

  const { data: workspaces = [] } = useWorkspaces()
  const create = useCreateProject()

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = () => {
    if (!form.name.trim()) return
    const workspaceId = form.workspaceId || workspaces[0]?.id
    if (!workspaceId) return
    create.mutate({ ...form, workspaceId }, {
      onSuccess: () => { onClose(); setForm(f => ({ ...f, name: '', description: '' })) }
    })
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Project">
      <div className="space-y-4">
        <Input label="Name *" placeholder="e.g. Website Redesign" value={form.name} onChange={set('name')} autoFocus />
        <Textarea label="Description" placeholder="What is this project about?" rows={2} value={form.description} onChange={set('description')} />

        {workspaces.length > 0 && (
          <Select label="Workspace" value={form.workspaceId} onChange={set('workspaceId')}>
            {workspaces.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
          </Select>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Select label="Priority" value={form.priority} onChange={set('priority')}>
            {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(p => <option key={p} value={p}>{p}</option>)}
          </Select>
          <Input label="Due Date" type="date" value={form.dueDate} onChange={set('dueDate')} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">Colour</label>
          <div className="flex gap-2 flex-wrap">
            {PROJECT_COLORS.map(c => (
              <button
                key={c} type="button"
                onClick={() => setForm(f => ({ ...f, color: c }))}
                className={cn('w-7 h-7 rounded-lg transition-all', form.color === c && 'ring-2 ring-white ring-offset-2 ring-offset-surface-card scale-110')}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
      </div>
      <ModalFooter>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSubmit} loading={create.isPending} disabled={!form.name.trim()}>
          Create Project
        </Button>
      </ModalFooter>
    </Modal>
  )
}
