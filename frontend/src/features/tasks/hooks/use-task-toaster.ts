"use client"

import { useEffect } from 'react'
import { toast } from 'sonner'
import { getSocket } from '../../../lib/socket'

export function useTaskToaster() {
  useEffect(() => {
    const socket = getSocket('tasks')

    const handleStatus = (payload: {
      taskId: string
      status: 'queued' | 'processing' | 'completed' | 'failed'
      error?: string
    }) => {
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
  }, [])
}
