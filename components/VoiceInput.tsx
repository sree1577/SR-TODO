"use client"

import { useState, useRef } from "react"
import { Mic, MicOff, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTasks } from "@/contexts/TaskContext"
import { useToast } from "@/hooks/use-toast"
import type SpeechRecognition from "speech-recognition"

export default function VoiceInput() {
  const { addTask } = useTasks()
  const { toast } = useToast()
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const startListening = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      toast({
        title: "Not Supported",
        description: "Speech recognition is not supported in this browser",
        variant: "destructive",
      })
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = "en-US"

    recognition.onstart = () => {
      setIsListening(true)
      setTranscript("")
    }

    recognition.onresult = (event) => {
      const result = event.results[0][0].transcript
      setTranscript(result)

      // Parse the voice input to create a task
      parseVoiceInput(result)
    }

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error)
      toast({
        title: "Voice Recognition Error",
        description: "Could not process voice input. Please try again.",
        variant: "destructive",
      })
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
    recognitionRef.current = recognition
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
  }

  const parseVoiceInput = (input: string) => {
    const lowerInput = input.toLowerCase()

    // Extract priority
    let priority: "low" | "medium" | "high" = "medium"
    if (lowerInput.includes("high priority") || lowerInput.includes("urgent")) {
      priority = "high"
    } else if (lowerInput.includes("low priority")) {
      priority = "low"
    }

    // Extract tags
    const tags: string[] = []
    const tagMatches = input.match(/#(\w+)/g)
    if (tagMatches) {
      tags.push(...tagMatches.map((tag) => tag.substring(1)))
    }

    // Common work-related keywords
    if (lowerInput.includes("work") || lowerInput.includes("office") || lowerInput.includes("meeting")) {
      tags.push("work")
    }
    if (lowerInput.includes("personal") || lowerInput.includes("home")) {
      tags.push("personal")
    }

    // Clean up the title by removing priority and tag indicators
    const title = input
      .replace(/high priority|low priority|medium priority|urgent/gi, "")
      .replace(/#\w+/g, "")
      .trim()

    if (title) {
      addTask({
        title,
        description: `Added via voice input: "${input}"`,
        completed: false,
        priority,
        tags,
      })

      toast({
        title: "Task Added via Voice",
        description: `"${title}" has been added to your list`,
      })
    }
  }

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.8
      utterance.pitch = 1
      speechSynthesis.speak(utterance)
    }
  }

  return (
    <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/20 dark:border-gray-700/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="w-5 h-5" />
          Voice Input
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button
            onClick={isListening ? stopListening : startListening}
            variant={isListening ? "destructive" : "default"}
            className="flex-1"
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4 mr-2" />
                Stop Listening
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 mr-2" />
                Start Voice Input
              </>
            )}
          </Button>

          <Button
            variant="outline"
            onClick={() => speakText("Voice input is ready. Say your task with priority and tags.")}
          >
            <Volume2 className="w-4 h-4" />
          </Button>
        </div>

        {transcript && (
          <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-300">Heard: "{transcript}"</p>
          </div>
        )}

        <div className="text-xs text-gray-500 dark:text-gray-400">
          <p>Try saying: "Add high priority meeting with client #work"</p>
          <p>Or: "Buy groceries low priority #personal"</p>
        </div>
      </CardContent>
    </Card>
  )
}
