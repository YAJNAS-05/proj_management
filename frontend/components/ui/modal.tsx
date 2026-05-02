import { useEffect, type ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "~/lib/utils"
interface ModalProps { open: boolean; onClose: () => void; title?: string; children: ReactNode; size?: "sm"|"md"|"lg" }
const sizeMap = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl" }
export function Modal({ open, onClose, title, children, size = "md" }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={cn("w-full bg-[#16161a] border border-[#2a2a35] rounded-xl shadow-2xl", sizeMap[size])}>
        {title && (<div className="flex items-center justify-between px-5 py-4 border-b border-[#2a2a35]"><h2 className="text-base font-semibold text-white">{title}</h2><button onClick={onClose} className="p-1 text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-all"><X className="w-4 h-4"/></button></div>)}
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
export function ModalFooter({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-end gap-2 pt-4 mt-2 border-t border-[#2a2a35]", className)}>{children}</div>
}
