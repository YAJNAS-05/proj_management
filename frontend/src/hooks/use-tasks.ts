import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { tasksApi, timerApi } from "@/api"
import type { Task, TaskStatus } from "@/types"
export const useProjectTasks = (pid: string) => useQuery({ queryKey: ["tasks", pid], queryFn: () => tasksApi.byProject(pid), enabled: !!pid })
export const useTask         = (id: string)  => useQuery({ queryKey: ["task", id],   queryFn: () => tasksApi.get(id),         enabled: !!id })
export const useTaskComments = (id: string)  => useQuery({ queryKey: ["comments", id], queryFn: () => tasksApi.comments(id),  enabled: !!id })
export const useTaskSessions = (id: string)  => useQuery({ queryKey: ["sessions", id], queryFn: () => timerApi.taskSessions(id), enabled: !!id })
export function useCreateTask(projectId: string) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (d: Partial<Task>) => tasksApi.create(projectId, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ["tasks", projectId] }); toast.success("Task created!") }, onError: (e: any) => toast.error(e.response?.data?.message || "Failed") })
}
export function useUpdateTaskStatus(projectId: string) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) => tasksApi.updateStatus(taskId, status), onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks", projectId] }) })
}
export function useAddComment(taskId: string) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (content: string) => tasksApi.addComment(taskId, content), onSuccess: () => { qc.invalidateQueries({ queryKey: ["comments", taskId] }); toast.success("Comment added") } })
}
export const useTaskTimers = useTaskSessions
