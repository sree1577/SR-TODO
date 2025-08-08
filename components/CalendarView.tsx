"use client"

import { useState } from "react"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useTasks } from "@/contexts/TaskContext"
import { format, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns"
import { CalendarDays, Clock, AlertTriangle, Filter } from "lucide-react"

export default function CalendarView() {
  const { filteredTasks } = useTasks()
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [showCompletedTasks, setShowCompletedTasks] = useState(true)

  const tasksWithDates = filteredTasks.filter((task) => task.dueDate)

  const getTasksForDate = (date: Date) => {
    const dateTasks = tasksWithDates.filter((task) => task.dueDate && isSameDay(task.dueDate, date))
    return showCompletedTasks ? dateTasks : dateTasks.filter((task) => !task.completed)
  }

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : []

  const priorityColors = {
    low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-300 dark:border-green-700",
    medium:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700",
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-300 dark:border-red-700",
  }

  // Get all days in current month
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Create a simplified map of dates that have tasks
  const dateTaskInfo = new Map()
  daysInMonth.forEach((date) => {
    const dayTasks = getTasksForDate(date)
    if (dayTasks.length > 0) {
      const pendingTasks = dayTasks.filter((t) => !t.completed)
      const highPriorityTasks = pendingTasks.filter((t) => t.priority === "high")
      const overdueTasks = pendingTasks.filter((t) => t.dueDate && new Date() > t.dueDate)

      dateTaskInfo.set(format(date, "yyyy-MM-dd"), {
        total: dayTasks.length,
        pending: pendingTasks.length,
        hasHigh: highPriorityTasks.length > 0,
        hasOverdue: overdueTasks.length > 0,
      })
    }
  })

  const isOverdue = (task: any) => {
    return task.dueDate && !task.completed && new Date() > task.dueDate
  }

  const isDueSoon = (task: any) => {
    return (
      task.dueDate &&
      !task.completed &&
      new Date() < task.dueDate &&
      task.dueDate.getTime() - new Date().getTime() < 24 * 60 * 60 * 1000
    )
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Calendar Section */}
      <div className="xl:col-span-2">
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5" />
                {format(currentMonth, "MMMM yyyy")}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCompletedTasks(!showCompletedTasks)}
                  className="bg-transparent"
                >
                  <Filter className="w-4 h-4 mr-1" />
                  {showCompletedTasks ? "Hide" : "Show"} Completed
                </Button>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Click on highlighted dates to view tasks • {tasksWithDates.length} tasks with due dates
            </p>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              className="rounded-md border-0 w-full"
              classNames={{
                months: "flex w-full flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 flex-1",
                month: "space-y-4 w-full flex flex-col",
                table: "w-full h-full border-collapse space-y-1",
                head_row: "flex w-full",
                head_cell:
                  "text-muted-foreground rounded-md w-full font-normal text-[0.8rem] flex-1 flex items-center justify-center h-8",
                row: "flex w-full mt-2",
                cell: "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 flex-1 h-12 flex items-center justify-center",
                day: "h-10 w-10 p-0 font-normal aria-selected:opacity-100 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center justify-center relative",
                day_selected:
                  "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                day_today: "bg-accent text-accent-foreground font-semibold",
                day_outside:
                  "text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",
                day_disabled: "text-muted-foreground opacity-50",
                day_hidden: "invisible",
              }}
              components={{
                DayContent: ({ date }) => {
                  const dateKey = format(date, "yyyy-MM-dd")
                  const taskInfo = dateTaskInfo.get(dateKey)
                  const isToday = isSameDay(date, new Date())
                  const isSelected = selectedDate && isSameDay(date, selectedDate)

                  return (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <span className={`${isToday ? "font-bold" : ""} ${isSelected ? "text-primary-foreground" : ""}`}>
                        {date.getDate()}
                      </span>
                      {taskInfo && (
                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 flex gap-0.5">
                          {taskInfo.hasOverdue && (
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500" title="Has overdue tasks" />
                          )}
                          {taskInfo.hasHigh && !taskInfo.hasOverdue && (
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-500" title="Has high priority tasks" />
                          )}
                          {!taskInfo.hasOverdue && !taskInfo.hasHigh && taskInfo.pending > 0 && (
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" title="Has pending tasks" />
                          )}
                          {taskInfo.total > taskInfo.pending && (
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500" title="Has completed tasks" />
                          )}
                        </div>
                      )}
                    </div>
                  )
                },
              }}
            />

            {/* Legend */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-gray-600 dark:text-gray-400">Overdue tasks</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className="text-gray-600 dark:text-gray-400">High priority</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-gray-600 dark:text-gray-400">Pending tasks</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-gray-600 dark:text-gray-400">Completed tasks</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Task Details Section */}
      <div className="xl:col-span-1">
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              {selectedDate ? format(selectedDate, "MMM d, yyyy") : "Select a date"}
            </CardTitle>
            {selectedDateTasks.length > 0 && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {selectedDateTasks.length} task{selectedDateTasks.length !== 1 ? "s" : ""} scheduled
              </p>
            )}
          </CardHeader>
          <CardContent>
            {selectedDateTasks.length === 0 ? (
              <div className="text-center py-8">
                <CalendarDays className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No tasks for this date</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                  Add tasks with due dates to see them here
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {selectedDateTasks
                  .sort((a, b) => {
                    // Sort: overdue first, then by time, then by priority
                    const aOverdue = isOverdue(a)
                    const bOverdue = isOverdue(b)

                    if (aOverdue && !bOverdue) return -1
                    if (!aOverdue && bOverdue) return 1

                    if (a.dueDate && b.dueDate) {
                      return a.dueDate.getTime() - b.dueDate.getTime()
                    }

                    const priorityOrder = { high: 3, medium: 2, low: 1 }
                    return priorityOrder[b.priority] - priorityOrder[a.priority]
                  })
                  .map((task) => (
                    <div
                      key={task.id}
                      className={`p-3 rounded-lg border transition-all duration-200 ${
                        task.completed
                          ? "bg-gray-50 dark:bg-gray-700/30 opacity-75 border-gray-200 dark:border-gray-600"
                          : isOverdue(task)
                            ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                            : isDueSoon(task)
                              ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800"
                              : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700/70"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${
                            task.completed
                              ? "bg-green-500"
                              : isOverdue(task)
                                ? "bg-red-500"
                                : isDueSoon(task)
                                  ? "bg-yellow-500"
                                  : "bg-gray-300"
                          }`}
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4
                              className={`font-medium text-sm leading-tight ${
                                task.completed
                                  ? "line-through text-gray-500 dark:text-gray-400"
                                  : "text-gray-900 dark:text-gray-100"
                              }`}
                            >
                              {task.title}
                            </h4>
                            {isOverdue(task) && <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                          </div>

                          {task.description && (
                            <p
                              className={`text-xs text-gray-600 dark:text-gray-300 mb-2 line-clamp-2 ${
                                task.completed && "line-through text-gray-400 dark:text-gray-500"
                              }`}
                            >
                              {task.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge className={`${priorityColors[task.priority]} text-xs px-1.5 py-0.5`}>
                              {task.priority}
                            </Badge>

                            {task.dueDate && (
                              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {format(task.dueDate, "h:mm a")}
                              </span>
                            )}

                            {task.tags.slice(0, 2).map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs px-1.5 py-0.5">
                                #{tag}
                              </Badge>
                            ))}

                            {task.tags.length > 2 && (
                              <span className="text-xs text-gray-400">+{task.tags.length - 2}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
