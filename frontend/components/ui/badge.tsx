import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "~/lib/utils"
import type { ReactNode } from "react"
const badgeVariants = cva("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border", {
  variants: { variant: { default: "text-slate-400 bg-slate-400/10 border-slate-400/20", success: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", warning: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20", danger: "text-red-400 bg-red-400/10 border-red-400/20", info: "text-blue-400 bg-blue-400/10 border-blue-400/20", brand: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" } },
  defaultVariants: { variant: "default" },
})
interface BadgeProps extends VariantProps<typeof badgeVariants> { children: ReactNode; className?: string }
function Badge({ children, variant, className }: BadgeProps) { return <span className={cn(badgeVariants({ variant }), className)}>{children}</span> }
export { Badge, badgeVariants }
