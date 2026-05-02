import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts'
import { projectsApi, reportsApi } from '@/api'
import { formatDuration } from '@/utils'
import { Card, StatCard } from '~/components/ui'
import { Clock, CheckCircle2, TrendingUp, BarChart3 } from 'lucide-react'
import { Select } from '~/components/ui'

const COLORS = ['#6366f1', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444']

const TOOLTIP_STYLE = {
  contentStyle: {
    background: '#16161a', border: '1px solid #2a2a35',
    borderRadius: '8px', fontSize: '12px', color: '#fff',
  },
  cursor: { fill: 'rgba(255,255,255,0.03)' },
}

export default function ReportsPage() {
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: projectsApi.list })

  const projectId = selectedProjectId || projects[0]?.id

  const { data: timeData } = useQuery({
    queryKey: ['reports', 'time', projectId],
    queryFn: () => reportsApi.timeTracking(projectId),
    enabled: !!projectId,
  })
  const { data: taskData } = useQuery({
    queryKey: ['reports', 'tasks', projectId],
    queryFn: () => reportsApi.taskCompletion(projectId),
    enabled: !!projectId,
  })

  const pieData = taskData ? [
    { name: 'To Do',       value: Number(taskData.todoCount        || 0) },
    { name: 'In Progress', value: Number(taskData.in_progressCount || 0) },
    { name: 'In Review',   value: Number(taskData.in_reviewCount   || 0) },
    { name: 'Done',        value: Number(taskData.doneCount        || 0) },
    { name: 'Cancelled',   value: Number(taskData.cancelledCount   || 0) },
  ].filter(d => d.value > 0) : []

  const totalTasks = pieData.reduce((a, d) => a + d.value, 0)
  const totalSecs  = Number(timeData?.totalSeconds || 0)

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports</h1>
          <p className="text-sm text-slate-500 mt-0.5">Project analytics and insights</p>
        </div>
        <div className="w-52">
          <Select value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)}>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
        </div>
      </div>

      {!projectId ? (
        <div className="text-center py-16 text-slate-500 text-sm">Select a project to view reports</div>
      ) : (
        <div className="space-y-5">
          {/* Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Logged"  value={timeData?.formattedTotal as string || '0h 00m'} icon={<Clock />}        iconColor="text-indigo-400 bg-indigo-500/15" />
            <StatCard label="Total Hours"   value={`${timeData?.totalHours ?? 0}h`}                icon={<TrendingUp />}   iconColor="text-emerald-400 bg-emerald-500/15" />
            <StatCard label="Total Tasks"   value={String(totalTasks)}                              icon={<BarChart3 />}    iconColor="text-blue-400 bg-blue-500/15" />
            <StatCard label="Done Tasks"    value={String(taskData?.doneCount ?? 0)}               icon={<CheckCircle2 />} iconColor="text-purple-400 bg-purple-500/15" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Task Status Pie */}
            <Card>
              <h3 className="text-sm font-semibold text-white mb-4">Task Status Breakdown</h3>
              {pieData.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-sm">No task data</div>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip {...TOOLTIP_STYLE} />
                    <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>

            {/* Time summary */}
            <Card>
              <h3 className="text-sm font-semibold text-white mb-4">Time Tracking Summary</h3>
              <div className="space-y-4">
                <div className="bg-[#0f0f11] rounded-xl p-5 text-center border border-[#1e1e26]">
                  <div className="text-3xl font-bold text-indigo-400 font-mono">
                    {timeData?.formattedTotal as string || '0h 00m 00s'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Total time logged</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#0f0f11] rounded-lg p-3 text-center border border-[#1e1e26]">
                    <div className="text-lg font-bold text-white">{timeData?.totalHours as number ?? 0}h</div>
                    <div className="text-xs text-slate-500">Decimal hours</div>
                  </div>
                  <div className="bg-[#0f0f11] rounded-lg p-3 text-center border border-[#1e1e26]">
                    <div className="text-lg font-bold text-emerald-400">{totalTasks}</div>
                    <div className="text-xs text-slate-500">Total tasks</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Bar chart */}
          {pieData.length > 0 && (
            <Card>
              <h3 className="text-sm font-semibold text-white mb-4">Tasks by Status</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={pieData} barSize={40}>
                  <XAxis dataKey="name" tick={{ fill: '#8b8b9e', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8b8b9e', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
