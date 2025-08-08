"use client"

import { useState, useEffect, useRef } from "react"
import { Play, Pause, Square, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useTasks, type Task } from "@/contexts/TaskContext"
import { useToast } from "@/hooks/use-toast"

interface TaskTimerProps {
  task: Task
}

export default function TaskTimer({ task }: TaskTimerProps) {
  const { updateTask } = useTasks()
  const { toast } = useToast()
  const [timeLeft, setTimeLeft] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [totalTime, setTotalTime] = useState((task.timerDuration || 25) * 60) // Default 25 minutes
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setTimeLeft(totalTime)
  }, [totalTime])

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            toast({
              title: "Timer Finished!",
              description: `Time's up for "${task.title}"`,
            })

            // Browser notification
            if (Notification.permission === "granted") {
              new Notification("Timer Finished!", {
                body: `Time's up for "${task.title}"`,
                icon: "/favicon.ico",
              })
            }

            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, timeLeft, task.title, toast])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleStart = () => {
    setIsRunning(true)
    updateTask(task.id, { timerStarted: new Date() })
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleStop = () => {
    setIsRunning(false)
    setTimeLeft(totalTime)
  }

  const handleReset = () => {
    setIsRunning(false)
    setTimeLeft(totalTime)
  }

  const progress = ((totalTime - timeLeft) / totalTime) * 100

  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-3">
      <div className="text-center">
        <div className="text-2xl font-mono font-bold text-gray-900 dark:text-gray-100">{formatTime(timeLeft)}</div>
        <div className="text-sm text-gray-500 dark:text-gray-400">{task.timerDuration} minute timer</div>
      </div>

      <Progress value={progress} className="h-2" />

      <div className="flex justify-center gap-2">
        {!isRunning ? (
          <Button onClick={handleStart} size="sm" className="flex items-center gap-2" disabled={timeLeft === 0}>
            <Play className="w-4 h-4" />
            Start
          </Button>
        ) : (
          <Button onClick={handlePause} size="sm" variant="outline" className="flex items-center gap-2 bg-transparent">
            <Pause className="w-4 h-4" />
            Pause
          </Button>
        )}

        <Button onClick={handleStop} size="sm" variant="outline" className="flex items-center gap-2 bg-transparent">
          <Square className="w-4 h-4" />
          Stop
        </Button>

        <Button onClick={handleReset} size="sm" variant="outline" className="flex items-center gap-2 bg-transparent">
          <RotateCcw className="w-4 h-4" />
          Reset
        </Button>
      </div>
    </div>
  )
}
