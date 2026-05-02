import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { timerApi } from "@/api"
import { useTimerStore } from "@/store/timer-store"
export const useMyTimers     = () => useQuery({ queryKey: ["timer","my"], queryFn: timerApi.my })
export const useTaskSessions2 = (id: string) => useQuery({ queryKey: ["sessions", id], queryFn: () => timerApi.taskSessions(id), enabled: !!id })
export function useStartTimer(taskId: string) {
  const qc = useQueryClient(); const { setActiveSession } = useTimerStore()
  return useMutation({ mutationFn: (d?: { notes?: string; billable?: boolean }) => timerApi.start(taskId, d), onSuccess: s => { setActiveSession(s); qc.invalidateQueries({ queryKey: ["timer"] }); toast.success("Timer started!") }, onError: (e: any) => toast.error(e.response?.data?.message || "Failed") })
}
export function usePauseTimer() {
  const qc = useQueryClient(); const { activeSession, setActiveSession } = useTimerStore()
  return useMutation({ mutationFn: () => timerApi.pause(activeSession!.id), onSuccess: s => { setActiveSession(s); qc.invalidateQueries({ queryKey: ["timer"] }); toast("Timer paused") } })
}
export function useResumeTimer() {
  const qc = useQueryClient(); const { activeSession, setActiveSession } = useTimerStore()
  return useMutation({ mutationFn: () => timerApi.resume(activeSession!.id), onSuccess: s => { setActiveSession(s); qc.invalidateQueries({ queryKey: ["timer"] }); toast.success("Timer resumed!") } })
}
export function useStopTimer() {
  const qc = useQueryClient(); const { activeSession, setActiveSession } = useTimerStore()
  return useMutation({ mutationFn: () => timerApi.stop(activeSession!.id), onSuccess: () => { setActiveSession(null); qc.invalidateQueries({ queryKey: ["timer"] }); toast.success("Timer stopped!") } })
}
