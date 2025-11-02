'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User } from '@/features/users/models/user.model'
import type {
  LoginDto,
  RegisterDto,
  RecoveryPasswordDto,
  UpdatePasswordTokenDto,
} from '../dtos'
import * as authService from '../services/auth.service'
import type { AuthResponse } from '../models/auth-response.model'

interface AuthContextValue {
  user: User | null
  login: (payload: LoginDto) => Promise<void>
  register: (payload: RegisterDto) => Promise<void>
  logout: () => Promise<void>
  recovery: (payload: RecoveryPasswordDto) => Promise<void>
  reset: (payload: UpdatePasswordTokenDto) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
    if (token) {
      authService
        .getProfile()
        .then((u) => setUser(u))
        .catch(() => setUser(null))
    }
  }, [])

  const handleAuthResponse = async (promise: Promise<AuthResponse>) => {
    const data = await promise
    if (data.user) {
      setUser(data.user)
    } else {
      try {
        const profile = await authService.getProfile()
        setUser(profile)
      } catch (e) {
        setUser(null)
      }
    }
  }

  const login = async (payload: LoginDto) => {
    await handleAuthResponse(authService.login(payload))
  }

  const register = async (payload: RegisterDto) => {
    await handleAuthResponse(authService.register(payload))
  }

  const logout = async () => {
    await authService.logout()
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('token')
    }
    setUser(null)
  }

  const recovery = async (payload: RecoveryPasswordDto) => {
    await authService.recovery(payload)
  }

  const reset = async (payload: UpdatePasswordTokenDto) => {
    await authService.reset(payload)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, recovery, reset }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
