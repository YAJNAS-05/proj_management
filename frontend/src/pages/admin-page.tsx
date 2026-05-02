import { useQuery } from '@tanstack/react-query'
import { Shield, Users, CheckCircle2, TrendingUp } from 'lucide-react'
import { usersApi } from '@/api'
import { formatDate, getInitials } from '@/utils'
import { StatCard, Card, Avatar } from '~/components/ui'
import type { UserRole } from '@/types'

const ROLE_COLORS: Record<UserRole, string> = {
  SUPER_ADMIN:     'text-red-400 bg-red-400/10 border-red-400/20',
  ORG_ADMIN:       'text-orange-400 bg-orange-400/10 border-orange-400/20',
  PROJECT_MANAGER: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  MEMBER:          'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  VIEWER:          'text-slate-400 bg-slate-400/10 border-slate-400/20',
}

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  SUPER_ADMIN:     ['Full platform access', 'All organizations', 'Billing management'],
  ORG_ADMIN:       ['Create/delete workspaces', 'Manage all members', 'View all reports'],
  PROJECT_MANAGER: ['Create/edit projects', 'Assign members', 'Manage tasks'],
  MEMBER:          ['Log time', 'Update task status', 'Add comments'],
  VIEWER:          ['View projects', 'View tasks', 'Read-only access'],
}

export default function AdminPage() {
  const { data: users = [], isLoading } = useQuery({ queryKey: ['users', 'org'], queryFn: usersApi.orgUsers })

  const roleCount = users.reduce((acc, u) => { acc[u.role] = (acc[u.role] || 0) + 1; return acc }, {} as Record<string, number>)

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield className="w-6 h-6 text-indigo-400" /> Admin Console
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">User management and role-based access control</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Users" value={users.length} icon={<Users />} iconColor="text-indigo-400 bg-indigo-500/15" />
        <StatCard label="Active Users" value={users.filter(u => u.isActive).length} icon={<CheckCircle2 />} iconColor="text-emerald-400 bg-emerald-500/15" />
        <StatCard label="Admins" value={(roleCount['ORG_ADMIN'] || 0) + (roleCount['SUPER_ADMIN'] || 0)} icon={<Shield />} iconColor="text-orange-400 bg-orange-500/15" />
        <StatCard label="Members" value={roleCount['MEMBER'] || 0} icon={<TrendingUp />} iconColor="text-blue-400 bg-blue-500/15" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* User table */}
        <Card padding={false} className="lg:col-span-2 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2a2a35]">
            <h2 className="text-sm font-semibold text-white">Organization Members</h2>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-slate-500 text-sm">Loading...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2a2a35]">
                  {['User', 'Role', 'Status', 'Joined'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b border-[#1e1e26] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={user.fullName} size="sm" />
                        <div>
                          <div className="text-white text-xs font-medium">{user.fullName}</div>
                          <div className="text-[10px] text-slate-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${ROLE_COLORS[user.role]}`}>
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${user.isActive ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">{formatDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        {/* RBAC reference */}
        <Card>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Role Permissions</h3>
          <div className="space-y-4">
            {(Object.entries(ROLE_PERMISSIONS) as [UserRole, string[]][]).map(([role, perms]) => (
              <div key={role}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${ROLE_COLORS[role]}`}>
                    {role.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] text-slate-600">{roleCount[role] || 0} users</span>
                </div>
                <ul className="space-y-0.5 ml-1">
                  {perms.map(p => (
                    <li key={p} className="text-[10px] text-slate-500 flex items-center gap-1.5">
                      <span className="w-1 h-1 bg-slate-700 rounded-full" />{p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
