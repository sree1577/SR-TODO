"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"

export interface User {
  id: string
  email: string
  name: string
  role: "user" | "admin"
  createdAt: Date
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem("current-user")
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser)
      setUser({
        ...parsedUser,
        createdAt: new Date(parsedUser.createdAt),
      })
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const foundUser = users.find((u: any) => u.email === email && u.password === password)

    if (foundUser) {
      const userWithoutPassword = {
        id: foundUser.id,
        email: foundUser.email,
        name: foundUser.name,
        role: foundUser.role,
        createdAt: new Date(foundUser.createdAt),
      }

      setUser(userWithoutPassword)
      localStorage.setItem("current-user", JSON.stringify(userWithoutPassword))

      toast({
        title: "Login Successful",
        description: `Welcome back, ${foundUser.name}!`,
      })

      setIsLoading(false)
      return true
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid email or password",
        variant: "destructive",
      })
      setIsLoading(false)
      return false
    }
  }

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    setIsLoading(true)

    // Get existing users
    const users = JSON.parse(localStorage.getItem("users") || "[]")

    // Check if user already exists
    if (users.find((u: any) => u.email === email)) {
      toast({
        title: "Signup Failed",
        description: "User with this email already exists",
        variant: "destructive",
      })
      setIsLoading(false)
      return false
    }

    // Create new user
    const newUser = {
      id: crypto.randomUUID(),
      email,
      password, // In real app, this should be hashed
      name,
      role: users.length === 0 ? "admin" : "user", // First user is admin
      createdAt: new Date(),
    }

    users.push(newUser)
    localStorage.setItem("users", JSON.stringify(users))

    // Auto login after signup
    const userWithoutPassword = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      createdAt: newUser.createdAt,
    }

    setUser(userWithoutPassword)
    localStorage.setItem("current-user", JSON.stringify(userWithoutPassword))

    toast({
      title: "Account Created",
      description: `Welcome to TaskMaster Pro, ${name}!`,
    })

    setIsLoading(false)
    return true
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("current-user")
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    })
  }

  return <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
