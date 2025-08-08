"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "./AuthContext"

export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  priority: "low" | "medium" | "high"
  dueDate?: Date
  tags: string[]
  createdAt: Date
  updatedAt: Date
  timerDuration?: number // in minutes
  timerStarted?: Date
  userId: string // Add user association
}

export interface TaskFilters {
  status: "all" | "completed" | "pending"
  priority: "all" | "low" | "medium" | "high"
  sortBy: "dueDate" | "priority" | "createdAt" | "title"
  sortOrder: "asc" | "desc"
  searchTerm: string
  selectedTags: string[]
}

interface TaskContextType {
  tasks: Task[]
  filters: TaskFilters
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt" | "userId">) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTask: (id: string) => void
  setFilters: (filters: Partial<TaskFilters>) => void
  filteredTasks: Task[]
  reorderTasks: (startIndex: number, endIndex: number) => void
  getAllTags: () => string[]
  getAllUserTasks: () => { userId: string; userName: string; tasks: Task[] }[] // Admin function
}

const TaskContext = createContext<TaskContextType | undefined>(undefined)

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [filters, setFiltersState] = useState<TaskFilters>({
    status: "all",
    priority: "all",
    sortBy: "dueDate",
    sortOrder: "asc",
    searchTerm: "",
    selectedTags: [],
  })
  const { toast } = useToast()

  // Load tasks from localStorage on mount and when user changes
  useEffect(() => {
    if (user) {
      const savedTasks = localStorage.getItem("todo-tasks")
      if (savedTasks) {
        const allTasks = JSON.parse(savedTasks).map((task: any) => ({
          ...task,
          createdAt: new Date(task.createdAt),
          updatedAt: new Date(task.updatedAt),
          dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
          timerStarted: task.timerStarted ? new Date(task.timerStarted) : undefined,
        }))

        // Filter tasks for current user (unless admin viewing all)
        const userTasks = user.role === "admin" ? allTasks : allTasks.filter((task: Task) => task.userId === user.id)
        setTasks(userTasks)
      }
    } else {
      setTasks([])
    }
  }, [user])

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    if (user) {
      // Get all tasks from localStorage
      const savedTasks = localStorage.getItem("todo-tasks")
      const allTasks = savedTasks ? JSON.parse(savedTasks) : []

      // Update tasks for current user
      const otherUserTasks = allTasks.filter((task: Task) => task.userId !== user.id)
      const currentUserTasks = tasks.filter((task) => task.userId === user.id)

      const updatedAllTasks = [...otherUserTasks, ...currentUserTasks]
      localStorage.setItem("todo-tasks", JSON.stringify(updatedAllTasks))
    }
  }, [tasks, user])

  // Check for overdue tasks and send notifications
  useEffect(() => {
    if (!user) return

    const checkOverdueTasks = () => {
      const now = new Date()
      const userTasks = tasks.filter((task) => task.userId === user.id)

      userTasks.forEach((task) => {
        if (task.dueDate && !task.completed && task.dueDate < now) {
          const notifiedKey = `notified-overdue-${task.id}`
          if (!localStorage.getItem(notifiedKey)) {
            toast({
              title: "Task Overdue!",
              description: `"${task.title}" is overdue`,
              variant: "destructive",
            })

            if (Notification.permission === "granted") {
              new Notification("Task Overdue!", {
                body: `"${task.title}" is overdue`,
                icon: "/favicon.ico",
              })
            }

            localStorage.setItem(notifiedKey, "true")
          }
        }
      })
    }

    const interval = setInterval(checkOverdueTasks, 60000)
    return () => clearInterval(interval)
  }, [tasks, toast, user])

  // Request notification permission
  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  const addTask = useCallback(
    (taskData: Omit<Task, "id" | "createdAt" | "updatedAt" | "userId">) => {
      if (!user) return

      const newTask: Task = {
        ...taskData,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: user.id,
      }
      setTasks((prev) => [...prev, newTask])
      toast({
        title: "Task Added",
        description: `"${newTask.title}" has been added to your list`,
      })
    },
    [toast, user],
  )

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates, updatedAt: new Date() } : task)))
  }, [])

  const deleteTask = useCallback(
    (id: string) => {
      const task = tasks.find((t) => t.id === id)
      setTasks((prev) => prev.filter((task) => task.id !== id))
      if (task) {
        toast({
          title: "Task Deleted",
          description: `"${task.title}" has been removed`,
        })
      }
    },
    [tasks, toast],
  )

  const toggleTask = useCallback(
    (id: string) => {
      const task = tasks.find((t) => t.id === id)
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, completed: !task.completed, updatedAt: new Date() } : task)),
      )
      if (task) {
        toast({
          title: task.completed ? "Task Reopened" : "Task Completed",
          description: `"${task.title}" marked as ${task.completed ? "pending" : "completed"}`,
        })
      }
    },
    [tasks, toast],
  )

  const setFilters = useCallback((newFilters: Partial<TaskFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...newFilters }))
  }, [])

  const reorderTasks = useCallback((startIndex: number, endIndex: number) => {
    setTasks((prev) => {
      const result = Array.from(prev)
      const [removed] = result.splice(startIndex, 1)
      result.splice(endIndex, 0, removed)
      return result
    })
  }, [])

  const getAllTags = useCallback(() => {
    const userTasks = user ? tasks.filter((task) => task.userId === user.id) : tasks
    const allTags = userTasks.flatMap((task) => task.tags)
    return Array.from(new Set(allTags)).sort()
  }, [tasks, user])

  const getAllUserTasks = useCallback(() => {
    if (!user || user.role !== "admin") return []

    const savedTasks = localStorage.getItem("todo-tasks")
    if (!savedTasks) return []

    const allTasks = JSON.parse(savedTasks).map((task: any) => ({
      ...task,
      createdAt: new Date(task.createdAt),
      updatedAt: new Date(task.updatedAt),
      dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    }))

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const userTasksMap = new Map<string, Task[]>()

    allTasks.forEach((task: Task) => {
      if (!userTasksMap.has(task.userId)) {
        userTasksMap.set(task.userId, [])
      }
      userTasksMap.get(task.userId)!.push(task)
    })

    return Array.from(userTasksMap.entries()).map(([userId, tasks]) => {
      const user = users.find((u: any) => u.id === userId)
      return {
        userId,
        userName: user ? user.name : "Unknown User",
        tasks,
      }
    })
  }, [user])

  // Filter and sort tasks for current user
  const userTasks = user ? tasks.filter((task) => task.userId === user.id) : []

  const filteredTasks = userTasks
    .filter((task) => {
      if (filters.status === "completed" && !task.completed) return false
      if (filters.status === "pending" && task.completed) return false
      if (filters.priority !== "all" && task.priority !== filters.priority) return false
      if (
        filters.searchTerm &&
        !task.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) &&
        !task.description.toLowerCase().includes(filters.searchTerm.toLowerCase())
      )
        return false
      if (filters.selectedTags.length > 0 && !filters.selectedTags.some((tag) => task.tags.includes(tag))) return false
      return true
    })
    .sort((a, b) => {
      let comparison = 0

      switch (filters.sortBy) {
        case "dueDate":
          if (!a.dueDate && !b.dueDate) comparison = 0
          else if (!a.dueDate) comparison = 1
          else if (!b.dueDate) comparison = -1
          else comparison = a.dueDate.getTime() - b.dueDate.getTime()
          break
        case "priority":
          const priorityOrder = { high: 3, medium: 2, low: 1 }
          comparison = priorityOrder[b.priority] - priorityOrder[a.priority]
          break
        case "createdAt":
          comparison = a.createdAt.getTime() - b.createdAt.getTime()
          break
        case "title":
          comparison = a.title.localeCompare(b.title)
          break
      }

      return filters.sortOrder === "desc" ? -comparison : comparison
    })

  return (
    <TaskContext.Provider
      value={{
        tasks: userTasks,
        filters,
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
        setFilters,
        filteredTasks,
        reorderTasks,
        getAllTags,
        getAllUserTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  )
}

export function useTasks() {
  const context = useContext(TaskContext)
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider")
  }
  return context
}
