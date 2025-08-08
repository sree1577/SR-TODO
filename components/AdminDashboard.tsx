"use client"

import { useState } from "react"
import { Users, CheckCircle2, Clock, AlertTriangle, BarChart3 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useTasks } from "@/contexts/TaskContext"
import { useAuth } from "@/contexts/AuthContext"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AdminDashboard() {
  const { getAllUserTasks } = useTasks()
  const { user } = useAuth()
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  if (!user || user.role !== "admin") {
    return (
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Access Denied</h3>
            <p className="text-gray-600 dark:text-gray-400">You need admin privileges to view this page.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const allUserTasks = getAllUserTasks()
  const selectedUserData = selectedUserId ? allUserTasks.find((u) => u.userId === selectedUserId) : null

  // Calculate overall statistics
  const totalUsers = allUserTasks.length
  const totalTasks = allUserTasks.reduce((sum, user) => sum + user.tasks.length, 0)
  const completedTasks = allUserTasks.reduce((sum, user) => sum + user.tasks.filter((t) => t.completed).length, 0)
  const overdueTasks = allUserTasks.reduce(
    (sum, user) => sum + user.tasks.filter((t) => t.dueDate && !t.completed && new Date() > t.dueDate).length,
    0,
  )

  const priorityColors = {
    low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalUsers}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalTasks}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{completedTasks}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{overdueTasks}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="users">All Users</TabsTrigger>
          <TabsTrigger value="details">User Details</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                User Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {allUserTasks.map((userData) => {
                  const userCompletedTasks = userData.tasks.filter((t) => t.completed).length
                  const userOverdueTasks = userData.tasks.filter(
                    (t) => t.dueDate && !t.completed && new Date() > t.dueDate,
                  ).length
                  const completionRate =
                    userData.tasks.length > 0 ? Math.round((userCompletedTasks / userData.tasks.length) * 100) : 0

                  return (
                    <div
                      key={userData.userId}
                      className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700/70 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">{userData.userName}</h4>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                            <span>{userData.tasks.length} tasks</span>
                            <span>{userCompletedTasks} completed</span>
                            {userOverdueTasks > 0 && (
                              <span className="text-red-600 dark:text-red-400">{userOverdueTasks} overdue</span>
                            )}
                            <span className="text-blue-600 dark:text-blue-400">{completionRate}% done</span>
                          </div>

                          {completionRate > 0 && (
                            <div className="mt-2 w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${completionRate}%` }}
                              />
                            </div>
                          )}
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedUserId(userData.userId)}
                          className="bg-transparent"
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  )
                })}

                {allUserTasks.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">No users found</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          {!selectedUserData ? (
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">Select a user to view their tasks</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{selectedUserData.userName}'s Tasks</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedUserId(null)}
                    className="bg-transparent"
                  >
                    Back to Users
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {selectedUserData.tasks.map((task) => {
                    const isOverdue = task.dueDate && !task.completed && new Date() > task.dueDate

                    return (
                      <div
                        key={task.id}
                        className={`p-3 border rounded-lg ${
                          task.completed
                            ? "bg-gray-50 dark:bg-gray-700/30 opacity-75"
                            : "bg-gray-50 dark:bg-gray-700/50"
                        } ${isOverdue ? "border-red-300 dark:border-red-700" : "border-gray-200 dark:border-gray-600"}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <h5
                              className={`font-medium text-sm ${
                                task.completed
                                  ? "line-through text-gray-500 dark:text-gray-400"
                                  : "text-gray-900 dark:text-gray-100"
                              }`}
                            >
                              {task.title}
                            </h5>

                            {task.description && (
                              <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">{task.description}</p>
                            )}

                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <Badge className={`${priorityColors[task.priority]} text-xs`}>{task.priority}</Badge>

                              {task.dueDate && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  Due: {new Date(task.dueDate).toLocaleDateString()}
                                </span>
                              )}

                              {task.tags.map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  #{tag}
                                </Badge>
                              ))}

                              {isOverdue && (
                                <Badge variant="destructive" className="text-xs">
                                  Overdue
                                </Badge>
                              )}
                            </div>
                          </div>

                          <div
                            className={`w-3 h-3 rounded-full flex-shrink-0 ${
                              task.completed ? "bg-green-500" : isOverdue ? "bg-red-500" : "bg-gray-300"
                            }`}
                          />
                        </div>
                      </div>
                    )
                  })}

                  {selectedUserData.tasks.length === 0 && (
                    <div className="text-center py-8">
                      <CheckCircle2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500 dark:text-gray-400">No tasks found for this user</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
