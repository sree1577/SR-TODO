"use client"

import { useState } from "react"
import { TaskProvider } from "@/contexts/TaskContext"
import { ThemeProvider } from "@/contexts/ThemeContext"
import { AuthProvider, useAuth } from "@/contexts/AuthContext"
import AuthForm from "@/components/AuthForm"
import Header from "@/components/Header"
import TaskForm from "@/components/TaskForm"
import TaskList from "@/components/TaskList"
import TaskFilters from "@/components/TaskFilters"
import CalendarView from "@/components/CalendarView"
import VoiceInput from "@/components/VoiceInput"
import AdminDashboard from "@/components/AdminDashboard"
import { Toaster } from "@/components/ui/toaster"

function TodoAppContent() {
  const { user, isLoading } = useAuth()
  const [currentView, setCurrentView] = useState<"list" | "calendar" | "admin">("list")

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthForm />
  }

  return (
    <TaskProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Header currentView={currentView} setCurrentView={setCurrentView} />

          {currentView === "admin" ? (
            <div className="mt-8">
              <AdminDashboard />
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {/* Top row: Task Form, Voice Input, and Filters side by side */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <TaskForm />
                <VoiceInput />
                <TaskFilters />
              </div>

              {/* Main content area */}
              <div className="w-full">{currentView === "list" ? <TaskList /> : <CalendarView />}</div>
            </div>
          )}
        </div>
        <Toaster />
      </div>
    </TaskProvider>
  )
}

export default function TodoApp() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TodoAppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}
