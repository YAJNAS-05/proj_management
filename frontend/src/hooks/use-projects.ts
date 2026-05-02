import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { projectsApi, workspacesApi } from "@/api"
import type { Project } from "@/types"
export const useProjects   = () => useQuery({ queryKey: ["projects"],   queryFn: projectsApi.list,   staleTime: 60_000 })
export const useProject    = (id: string) => useQuery({ queryKey: ["project", id], queryFn: () => projectsApi.get(id), enabled: !!id })
export const useWorkspaces = () => useQuery({ queryKey: ["workspaces"], queryFn: workspacesApi.list, staleTime: 5 * 60_000 })
export function useCreateProject() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: projectsApi.create, onSuccess: () => { qc.invalidateQueries({ queryKey: ["projects"] }); toast.success("Project created!") }, onError: (e: any) => toast.error(e.response?.data?.message || "Failed") })
}
export function useUpdateProject(id: string) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (d: Partial<Project>) => projectsApi.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ["project", id] }); qc.invalidateQueries({ queryKey: ["projects"] }) }, onError: (e: any) => toast.error(e.response?.data?.message || "Failed") })
}
