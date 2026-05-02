import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from "react"
import { cn } from "~/lib/utils"
const base = "w-full bg-[#0f0f11] border border-[#2a2a35] text-white rounded-lg px-3 py-2 text-sm placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 disabled:opacity-50 transition-colors"
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> { label?: string; error?: string }
const Input = forwardRef<HTMLInputElement, InputProps>(({ className, label, error, ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>}
    <input ref={ref} className={cn(base, error && "border-red-500/50", className)} {...props} />
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
))
Input.displayName = "Input"
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { label?: string; error?: string }
const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, label, error, ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>}
    <textarea ref={ref} className={cn(base, "resize-none", error && "border-red-500/50", className)} {...props} />
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
))
Textarea.displayName = "Textarea"
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> { label?: string }
const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, label, children, ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>}
    <select ref={ref} className={cn(base, "appearance-none cursor-pointer", className)} {...props}>{children}</select>
  </div>
))
Select.displayName = "Select"
export { Input, Textarea, Select }
