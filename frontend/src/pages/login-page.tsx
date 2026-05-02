import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { Button } from '~/components/ui'
import { Input } from '~/components/ui'
import { useAuth } from '@/hooks/use-auth'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const { login, isLoginPending } = useAuth()

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div className="min-h-screen bg-[#0f0f11] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-bold text-white">PMS</div>
            <div className="text-xs text-slate-500">Enterprise Platform</div>
          </div>
        </div>

        <div className="bg-[#16161a] border border-[#2a2a35] rounded-xl p-6">
          <h1 className="text-xl font-bold text-white mb-1">Sign in</h1>
          <p className="text-sm text-slate-500 mb-6">Welcome back to your workspace</p>

          <div className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                type="email"
                className="pl-9"
                placeholder="you@company.com"
                value={form.email}
                onChange={set('email')}
                label="Email"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-9 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                type={showPass ? 'text' : 'password'}
                className="pl-9 pr-10"
                placeholder="••••••••"
                value={form.password}
                onChange={set('password')}
                label="Password"
                onKeyDown={e => e.key === 'Enter' && login(form)}
              />
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-9 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button
              variant="primary"
              className="w-full justify-center py-2.5"
              onClick={() => login(form)}
              loading={isLoginPending}
              disabled={!form.email || !form.password}
            >
              Sign in
            </Button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-4">
          No account?{' '}
          <Link to="/register" className="text-indigo-400 hover:text-indigo-300">Create one</Link>
        </p>
      </div>
    </div>
  )
}
