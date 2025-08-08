"use client"

import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd"
import { useTasks } from "@/contexts/TaskContext"
import TaskItem from "./TaskItem"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"

export default function TaskList() {
  const { filteredTasks, reorderTasks } = useTasks()

  const handleDragEnd = (result: any) => {
    if (!result.destination) return
    reorderTasks(result.source.index, result.destination.index)
  }

  if (filteredTasks.length === 0) {
    return (
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <CheckCircle2 className="w-16 h-16 text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">No tasks found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-center">
            Add a new task or adjust your filters to see your tasks here.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="tasks">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
            {filteredTasks.map((task, index) => (
              <Draggable key={task.id} draggableId={task.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`transition-transform ${snapshot.isDragging ? "rotate-2 scale-105" : ""}`}
                  >
                    <TaskItem task={task} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  )
}
