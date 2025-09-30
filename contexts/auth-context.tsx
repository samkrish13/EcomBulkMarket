"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { User } from "@/lib/types"

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: { email: string; password: string; name: string; role: User["role"] }) => Promise<boolean>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock users for demonstration
const mockUsers: User[] = [
  {
    id: "1",
    email: "vendor@example.com",
    name: "Fresh Farms Co.",
    role: "vendor",
    phone: "+91 9876543210",
    businessName: "Fresh Farms Co.",
    gstNumber: "29ABCDE1234F1Z5",
    rating: 4.5,
    totalOrders: 150,
    joinedDate: "2024-01-15",
    address: "Farm Road, Punjab, India",
  },
  {
    id: "2",
    email: "buyer@example.com",
    name: "Metro Wholesale",
    role: "buyer",
    phone: "+91 9876543211",
    businessName: "Metro Wholesale Distributors",
    gstNumber: "29FGHIJ5678K2L6",
    rating: 4.2,
    totalOrders: 89,
    joinedDate: "2024-02-10",
    address: "Market Street, Delhi, India",
  },
  {
    id: "3",
    email: "admin@example.com",
    name: "Admin User",
    role: "admin",
    joinedDate: "2024-01-01",
  },
]

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Normalize API base: prefer env, else fallback to local FastAPI dev server if present
  const apiBase = (process.env.NEXT_PUBLIC_API_BASE || "")
    .replace(/\/$/, "") || (typeof window !== "undefined" ? "http://127.0.0.1:8000" : "")

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem("currentUser")
    const storedToken = localStorage.getItem("authToken")
    if (storedUser) setUser(JSON.parse(storedUser))
    if (storedToken) setToken(storedToken)
    // If token exists, try to refresh user from backend
    if (storedToken) {
      // Try Next.js style first, then Python backend fallback
      const meUrls = [
        `${apiBase}/api/auth/me`,
        `/api/auth/me`,
      ]
      const tryFetch = async () => {
        for (const url of meUrls) {
          try {
            const res = await fetch(url, { headers: { Authorization: `Bearer ${storedToken}` } })
            if (res.ok) {
              const data = await res.json()
              // Node backend earlier returned { user, token }. Python returns user flattened.
              const u = data.user || data
              if (u?.id) {
                setUser({
                  ...u,
                  joinedDate: (u.joinedDate || u.joined_date || new Date().toISOString()).split("T")[0],
                })
                localStorage.setItem("currentUser", JSON.stringify(u))
                break
              }
            }
          } catch {
            // continue
          }
        }
      }
      tryFetch().finally(() => setLoading(false))
      return
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true)
    try {
  const res = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      if (res.ok) {
        const data = await res.json()
        const accessToken = data.access_token || data.token
        const u = data.user || data.userData || data.user_info || data.user
        if (accessToken && (u?.id || data.id)) {
          const finalUser = u?.id ? u : { id: data.id, email: data.email, name: data.name, role: data.role }
          setUser({ ...finalUser, joinedDate: (finalUser.joinedDate || new Date().toISOString()).split("T")[0] })
          setToken(accessToken)
          localStorage.setItem("currentUser", JSON.stringify(finalUser))
          localStorage.setItem("authToken", accessToken)
          setLoading(false)
          return true
        }
      }
    } catch (e) {
      // fallback to mock for dev
      const foundUser = mockUsers.find((u) => u.email === email)
      if (foundUser && password === "password") {
        setUser(foundUser)
        localStorage.setItem("currentUser", JSON.stringify(foundUser))
        setLoading(false)
        return true
      }
    }
    setLoading(false)
    return false
  }

  const register = async (userData: { email: string; password: string; name: string; role: User["role"] }): Promise<boolean> => {
    setLoading(true)
    try {
  const res = await fetch(`${apiBase}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      })
      if (res.ok) {
        const data = await res.json()
        const accessToken = data.access_token || data.token
        const u = data.user || data
        if (accessToken && u?.id) {
          setUser({ ...u, joinedDate: (u.joinedDate || new Date().toISOString()).split("T")[0] })
          setToken(accessToken)
            localStorage.setItem("currentUser", JSON.stringify(u))
            localStorage.setItem("authToken", accessToken)
            setLoading(false)
            return true
        }
      }
    } catch (e) {
      // fallback local mock
      const newUser: User = {
        id: Date.now().toString(),
        email: userData.email,
        name: userData.name,
        role: userData.role,
        joinedDate: new Date().toISOString().split("T")[0],
        rating: 0,
        totalOrders: 0,
      }
      setUser(newUser)
      localStorage.setItem("currentUser", JSON.stringify(newUser))
      setLoading(false)
      return true
    }
    setLoading(false)
    return false
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem("currentUser")
    localStorage.removeItem("authToken")
  }

  return <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
