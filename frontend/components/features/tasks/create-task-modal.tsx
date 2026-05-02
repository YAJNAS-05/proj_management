import { useState } from 'react'
import { Modal, ModalFooter, Button, Input, Select } from '~/components/ui'
import { useCreateTask } from '@/hooks/use-tasks'
import type { TaskStatus, Priority } from '@/types'

interface Props {
  open: boolean
  onClose: () => void
  projectId: string
  defaultStatus?: TaskStatus
}

export function CreateTaskModal({ open, onClose, projectId, defaultStatus = 'TODO' }: Props) {
  const [form, setForm] = useState({
    title: '', status: defaultStatus,
    priority: 'MEDIUM' as Priority, dueDate: '',
  })
  const create = useCreateTask(projectId)

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = () => {
    if (!form.title.trim()) return
    create.mutate(form as any, {
      onSuccess: () => { onClose(); setForm(f => ({ ...f, title: '', dueDate: '' })) }
    })
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Task">
      <div className="space-y-4">
        <Input
          label="Title *"
          placeholder="What needs to be done?"
          value={form.title}
          onChange={set('title')}
          autoFocus
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Status" value={form.status} onChange={set('status')}>
            {['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'].map(s =>
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            )}
          </Select>
          <Select label="Priority" value={form.priority} onChange={set('priority')}>
            {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(p => <option key={p} value={p}>{p}</option>)}
          </Select>
        </div>
        <Input label="Due Date" type="date" value={form.dueDate} onChange={set('dueDate')} />
      </div>
      <ModalFooter>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSubmit} loading={create.isPending} disabled={!form.title.trim()}>
          Create Task
        </Button>
      </ModalFooter>
    </Modal>
  )
}
