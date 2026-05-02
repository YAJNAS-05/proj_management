import { forwardRef, type ButtonHTMLAttributes } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "~/lib/utils"
const buttonVariants = cva("inline-flex items-center justify-center gap-2 font-medium rounded-lg border transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed text-sm", {
  variants: {
    variant: {
      primary:   "bg-indigo-500 hover:bg-indigo-600 text-white border-transparent",
      secondary: "bg-[#1e1e26] hover:bg-[#262632] text-slate-300 hover:text-white border-[#2a2a35]",
      ghost:     "bg-transparent hover:bg-white/5 text-slate-400 hover:text-white border-transparent",
      danger:    "bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20",
      outline:   "bg-transparent hover:bg-white/5 text-white border-[#2a2a35]",
    },
    size: { sm: "px-2.5 py-1 text-xs gap-1.5", md: "px-4 py-2 text-sm gap-2", lg: "px-5 py-2.5 text-sm gap-2", icon: "p-2" },
  },
  defaultVariants: { variant: "secondary", size: "md" },
})
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { loading?: boolean }
const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, loading, disabled, children, ...props }, ref) => (
  <button ref={ref} disabled={disabled || loading} className={cn(buttonVariants({ variant, size }), className)} {...props}>
    {loading && <svg className="animate-spin w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/></svg>}
    {children}
  </button>
))
Button.displayName = "Button"
export { Button, buttonVariants }
