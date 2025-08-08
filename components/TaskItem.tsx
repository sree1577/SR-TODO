"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Edit2, Trash2, Calendar, Tag, Clock, AlertTriangle, Save, X, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTasks, type Task } from "@/contexts/TaskContext"
import TaskTimer from "./TaskTimer"
import { cn } from "@/lib/utils"

interface TaskItemProps {
  task: Task
}

export default function TaskItem({ task }: TaskItemProps) {
  const { updateTask, deleteTask, toggleTask } = useTasks()
  const [isEditing, setIsEditing] = useState(false)
  const [showTimer, setShowTimer] = useState(false)
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 16) : "",
    tags: task.tags.join(", "),
  })

  const priorityColors = {
    low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  const priorityIcons = {
    low: "🟢",
    medium: "🟡",
    high: "🔴",
  }

  const isOverdue = task.dueDate && !task.completed && new Date() > task.dueDate
  const isDueSoon =
    task.dueDate &&
    !task.completed &&
    new Date() < task.dueDate &&
    task.dueDate.getTime() - new Date().getTime() < 24 * 60 * 60 * 1000 // 24 hours

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  const handleSave = () => {
    const updatedTask = {
      title: editData.title.trim(),
      description: editData.description.trim(),
      priority: editData.priority,
      dueDate: editData.dueDate ? new Date(editData.dueDate) : undefined,
      tags: editData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
    }

    updateTask(task.id, updatedTask)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditData({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 16) : "",
      tags: task.tags.join(", "),
    })
    setIsEditing(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={cn(
          "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20 transition-all duration-200 hover:shadow-lg",
          task.completed && "opacity-75",
          isOverdue && "border-red-300 dark:border-red-700",
          isDueSoon && "border-yellow-300 dark:border-yellow-700",
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Drag handle */}
            <div className="flex flex-col items-center gap-2 pt-1">
              <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />
              <Checkbox checked={task.completed} onCheckedChange={() => toggleTask(task.id)} />
            </div>

            <div className="flex-1 min-w-0">
              {isEditing ? (
                <div className="space-y-3">
                  <Input
                    value={editData.title}
                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                    placeholder="Task title..."
                    className="font-medium"
                  />

                  <Textarea
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    placeholder="Description..."
                    rows={2}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={editData.priority}
                      onValueChange={(value: "low" | "medium" | "high") =>
                        setEditData({ ...editData, priority: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">🟢 Low Priority</SelectItem>
                        <SelectItem value="medium">🟡 Medium Priority</SelectItem>
                        <SelectItem value="high">🔴 High Priority</SelectItem>
                      </SelectContent>
                    </Select>

                    <Input
                      type="datetime-local"
                      value={editData.dueDate}
                      onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                    />
                  </div>

                  <Input
                    value={editData.tags}
                    onChange={(e) => setEditData({ ...editData, tags: e.target.value })}
                    placeholder="Tags (comma separated)..."
                  />

                  <div className="flex gap-2">
                    <Button onClick={handleSave} size="sm" className="flex items-center gap-1">
                      <Save className="w-3 h-3" />
                      Save
                    </Button>
                    <Button
                      onClick={handleCancel}
                      size="sm"
                      variant="outline"
                      className="flex items-center gap-1 bg-transparent"
                    >
                      <X className="w-3 h-3" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h3
                        className={cn(
                          "font-semibold text-gray-900 dark:text-gray-100",
                          task.completed && "line-through text-gray-500 dark:text-gray-400",
                        )}
                      >
                        {task.title}
                      </h3>

                      {task.description && (
                        <p
                          className={cn(
                            "text-sm text-gray-600 dark:text-gray-300 mt-1",
                            task.completed && "line-through text-gray-400 dark:text-gray-500",
                          )}
                        >
                          {task.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {task.timerDuration && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowTimer(!showTimer)}
                          className="h-8 w-8 p-0"
                        >
                          <Clock className="w-4 h-4" />
                        </Button>
                      )}

                      <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)} className="h-8 w-8 p-0">
                        <Edit2 className="w-4 h-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteTask(task.id)}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Badge className={priorityColors[task.priority]}>
                      {priorityIcons[task.priority]} {task.priority}
                    </Badge>

                    {task.dueDate && (
                      <Badge
                        variant="outline"
                        className={cn(
                          "flex items-center gap-1",
                          isOverdue && "border-red-300 text-red-600 dark:border-red-700 dark:text-red-400",
                          isDueSoon && "border-yellow-300 text-yellow-600 dark:border-yellow-700 dark:text-yellow-400",
                        )}
                      >
                        {isOverdue && <AlertTriangle className="w-3 h-3" />}
                        <Calendar className="w-3 h-3" />
                        {formatDate(task.dueDate)}
                      </Badge>
                    )}

                    {task.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  {showTimer && task.timerDuration && (
                    <div className="mt-3">
                      <TaskTimer task={task} />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
