import { create } from "zustand"
import type { TimerSession } from "@/types"
interface TimerState {
  activeSession: TimerSession | null; elapsed: number
  tickInterval: ReturnType<typeof setInterval> | null
  setActiveSession: (s: TimerSession | null) => void
  startTick: () => void; stopTick: () => void
}
export const useTimerStore = create<TimerState>((set, get) => ({
  activeSession: null, elapsed: 0, tickInterval: null,
  setActiveSession: (session) => {
    get().stopTick()
    if (session && session.state === "RUNNING") {
      const base = session.totalDurationSeconds
      const since = session.startedAt ? Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000) : 0
      set({ activeSession: session, elapsed: base + since })
      get().startTick()
    } else { set({ activeSession: session, elapsed: session?.totalDurationSeconds ?? 0 }) }
  },
  startTick: () => { const id = setInterval(() => set(s => ({ elapsed: s.elapsed + 1 })), 1000); set({ tickInterval: id }) },
  stopTick: () => { const { tickInterval } = get(); if (tickInterval) { clearInterval(tickInterval); set({ tickInterval: null }) } },
}))
