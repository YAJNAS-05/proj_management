import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap, Mail, Lock, User, Building2 } from 'lucide-react'
import { Button } from '~/components/ui'
import { Input } from '~/components/ui'
import { useAuth } from '@/hooks/use-auth'

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', organizationName: '' })
  const { register, isRegisterPending } = useAuth()

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const fields = [
    { key: 'fullName',         label: 'Full Name',     icon: User,      placeholder: 'John Doe',          type: 'text'     },
    { key: 'organizationName', label: 'Organization',   icon: Building2, placeholder: 'Acme Corp',          type: 'text'     },
    { key: 'email',            label: 'Email',          icon: Mail,      placeholder: 'you@company.com',    type: 'email'    },
    { key: 'password',         label: 'Password',       icon: Lock,      placeholder: '••••••••',           type: 'password' },
  ] as const

  return (
    <div className="min-h-screen bg-[#0f0f11] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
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
          <h1 className="text-xl font-bold text-white mb-1">Create account</h1>
          <p className="text-sm text-slate-500 mb-6">Start managing projects in seconds</p>

          <div className="space-y-4">
            {fields.map(({ key, label, icon: Icon, placeholder, type }) => (
              <div key={key} className="relative">
                <Icon className="absolute left-3 top-9 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  type={type}
                  className="pl-9"
                  placeholder={placeholder}
                  value={(form as any)[key]}
                  onChange={set(key)}
                  label={label}
                />
              </div>
            ))}

            <Button
              variant="primary"
              className="w-full justify-center py-2.5"
              onClick={() => register(form)}
              loading={isRegisterPending}
              disabled={!form.fullName || !form.email || !form.password}
            >
              Create account
            </Button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
