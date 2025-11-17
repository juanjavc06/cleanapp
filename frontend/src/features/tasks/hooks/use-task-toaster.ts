"use client"

import { useEffect } from 'react'
import { toast } from 'sonner'
import { getTasksSocket } from '../lib/tasks-socket'

interface UseTaskToasterProps {
  projectId?: string | null
}

export function useTaskToaster({ projectId }: UseTaskToasterProps) {
  useEffect(() => {
    if (!projectId) return

    const socket = getTasksSocket()

    const handleStatus = (payload: {
      taskId: string
      projectId?: string
      status: 'queued' | 'processing' | 'completed' | 'failed'
      error?: string
    }) => {
      if (!payload.projectId || payload.projectId !== projectId) return

      if (payload.status === 'processing' || payload.status === 'queued') {
        toast.loading('Creando proyecto...', { id: payload.taskId })
      }

      if (payload.status === 'completed') {
        toast.dismiss(payload.taskId)
        toast.success('Proyecto creado correctamente')
      }

      if (payload.status === 'failed') {
        toast.dismiss(payload.taskId)
        toast.error(payload.error || 'Error al crear el proyecto')
      }
    }

    socket.on('task-status', handleStatus)

    return () => {
      socket.off('task-status', handleStatus)
    }
  }, [projectId])
}
