"use client"

import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getTasksSocket(): Socket {
  if (!socket) {
    const url = process.env.NEXT_PUBLIC_API_WS_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
    socket = io(`${url}/tasks`, {
      withCredentials: true,
    })
  }
  return socket
}
