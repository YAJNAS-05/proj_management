import type { ReactNode } from "react"
import { cn } from "~/lib/utils"

export function Card({ children, className, hover, padding = true, onClick }: { children: ReactNode; className?: string; hover?: boolean; padding?: boolean; onClick?: () => void }) {
  return <div className={cn("bg-[#16161a] border border-[#2a2a35] rounded-xl", hover && "hover:border-indigo-500/30 transition-colors cursor-pointer", padding && "p-5", className)} onClick={onClick}>{children}</div>
}
function getInitials(name: string) { return name.split(" ").filter(Boolean).map(p => p[0]).join("").toUpperCase().slice(0, 2) }
const sizeMap: Record<string, string> = { xs: "w-5 h-5 text-[9px]", sm: "w-7 h-7 text-xs", md: "w-9 h-9 text-sm", lg: "w-12 h-12 text-base" }
export function Avatar({ name, size = "sm", className }: { name: string; size?: string; className?: string }) {
  return <div className={cn("bg-indigo-500/20 border border-indigo-500/30 rounded-full flex items-center justify-center font-bold text-indigo-400 shrink-0", sizeMap[size], className)}>{getInitials(name)}</div>
}
export function Spinner({ className }: { className?: string }) {
  return <svg className={cn("animate-spin text-indigo-400", className ?? "w-6 h-6")} viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/></svg>
}
export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center justify-center py-16 text-center"><div className="text-slate-700 mb-3 [&>svg]:w-12 [&>svg]:h-12 [&>svg]:mx-auto">{icon}</div><h3 className="text-white font-medium mb-1">{title}</h3>{description && <p className="text-sm text-slate-500 mb-4 max-w-xs">{description}</p>}{action}</div>
}
export function StatCard({ label, value, sub, icon, iconColor = "text-indigo-400 bg-indigo-500/15" }: { label: string; value: string|number; sub?: string; icon: ReactNode; iconColor?: string }) {
  return <Card><div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-3 [&>svg]:w-4 [&>svg]:h-4", iconColor)}>{icon}</div><div className="text-2xl font-bold text-white tabular-nums">{value}</div><div className="text-xs text-slate-500 mt-0.5">{label}</div>{sub && <div className="text-[10px] text-slate-600 mt-0.5">{sub}</div>}</Card>
}
