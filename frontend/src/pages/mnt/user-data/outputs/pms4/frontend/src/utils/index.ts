import { format, formatDistanceToNow } from 'date-fns'
export { cn } from '~/lib/utils'

export function formatDate(date: string | undefined | null, fmt = 'MMM d, yyyy'): string {
  if (!date) return '—'
  try { return format(new Date(date), fmt) } catch { return '—' }
}

export function formatRelative(date: string): string {
  try { return formatDistanceToNow(new Date(date), { addSuffix: true }) } catch { return '—' }
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds < 0) return '0m'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`
  return `${s}s`
}

export function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function getInitials(name: string): string {
  return name.split(' ').filter(Boolean).map(p => p[0]).join('').toUpperCase().slice(0, 2)
}

export function greeting(): string {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}
