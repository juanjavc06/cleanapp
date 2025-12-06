"use client"

import { io, Socket } from 'socket.io-client'

const sockets = new Map<string, Socket>()

function buildWsUrl(namespace?: string) {
  const base = process.env.NEXT_PUBLIC_API_WS_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
  const ns = namespace ? (namespace.startsWith('/') ? namespace : `/${namespace}`) : ''
  return `${base}${ns}`
}

export function getSocket(namespace?: string): Socket {
  const key = namespace || '__root__'
  const existing = sockets.get(key)
  if (existing) return existing

  const url = buildWsUrl(namespace)
  const socket = io(url, {
    withCredentials: true,
  })
  sockets.set(key, socket)
  return socket
}
