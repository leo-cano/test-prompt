"use client"

import type React from "react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import ReactMarkdown from "react-markdown"

type ActivityType =
  | "build_phrase"
  | "complete_phrase"
  | "multiple_choice_radio"
  | "multiple_choice_checkbox"
  | "compare_answers"
  | "open_ended"
  | "flashcard"

interface PromptHistoryItem {
  id: string
  prompt: string
  activity: ActivityType
  timestamp: number
  preview: string
}

const activityOptions = [
  { value: "build_phrase", label: "Build Phrase" },
  { value: "complete_phrase", label: "Complete Phrase" },
  { value: "multiple_choice_radio", label: "Multiple Choice Radio" },
  { value: "multiple_choice_checkbox", label: "Multiple Choice Checkbox" },
  { value: "compare_answers", label: "Compare Answers" },
  { value: "open_ended", label: "Open Ended" },
  { value: "flashcard", label: "Flashcard" },
]

export default function TestingPage() {
  const [prompt, setPrompt] = useState("")
  const [activity, setActivity] = useState<ActivityType>("multiple_choice_radio")
  const [response, setResponse] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copySuccess, setCopySuccess] = useState<string | null>(null)
  const [promptHistory, setPromptHistory] = useState<PromptHistoryItem[]>([])
  const [showPromptHistory, setShowPromptHistory] = useState(false)

  // Cargar historial de prompts al montar el componente
  useEffect(() => {
    const savedHistory = localStorage.getItem('prompt-history')
    if (savedHistory) {
      try {
        setPromptHistory(JSON.parse(savedHistory))
      } catch (err) {
        console.error('Error loading prompt history:', err)
      }
    }
  }, [])

  // Guardar prompt en historial
  const savePromptToHistory = (promptText: string, activityType: ActivityType, isAutoSave = false) => {
    if (!promptText.trim()) return

    // Evitar duplicados recientes (mismo prompt y activity en los últimos 5 minutos)
    const recentDuplicate = promptHistory.find(item => 
      item.prompt === promptText && 
      item.activity === activityType && 
      Date.now() - item.timestamp < 5 * 60 * 1000
    )
    
    if (recentDuplicate && isAutoSave) return

    const newItem: PromptHistoryItem = {
      id: Date.now().toString(),
      prompt: promptText,
      activity: activityType,
      timestamp: Date.now(),
      preview: `${activityType} - ${promptText.substring(0, 50)}${promptText.length > 50 ? '...' : ''}`
    }

    const updatedHistory = [newItem, ...promptHistory].slice(0, 20) // Mantener últimos 20
    setPromptHistory(updatedHistory)
    localStorage.setItem('prompt-history', JSON.stringify(updatedHistory))
  }

  // Cargar prompt desde historial
  const loadPromptFromHistory = (item: PromptHistoryItem) => {
    setPrompt(item.prompt)
    setActivity(item.activity)
    setShowPromptHistory(false)
  }

  // Limpiar historial de prompts
  const clearPromptHistory = () => {
    setPromptHistory([])
    localStorage.removeItem('prompt-history')
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopySuccess(type)
      setTimeout(() => setCopySuccess(null), 2000)
    } catch (err) {
      console.error('Error copying to clipboard:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setResponse("")

    try {
      const res = await fetch("/api/testing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          activity,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: "Error desconocido" }))
        throw new Error(errorData.error || `Error: ${res.status} ${res.statusText}`)
      }

      const data = await res.json()
      setResponse(JSON.stringify(data, null, 2))
      
      // Auto-guardar prompt si la respuesta fue exitosa
      savePromptToHistory(prompt, activity, true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-4xl font-bold">API Testing Interface</h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPromptHistory(!showPromptHistory)}
              className="flex items-center gap-2"
            >
              📝 Prompts ({promptHistory.length})
            </Button>
            <Link href="/preview">
              <Button variant="outline">Ver Preview de Actividades</Button>
            </Link>
          </div>
        </div>

        {/* Sección de Historial de Prompts */}
        {showPromptHistory && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Historial de Prompts</CardTitle>
              <CardDescription>
                {promptHistory.length > 0 
                  ? `Historial de los últimos ${promptHistory.length} prompts utilizados`
                  : "No hay prompts guardados aún"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {promptHistory.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearPromptHistory}
                      className="text-destructive hover:text-destructive"
                    >
                      Limpiar Historial
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {promptHistory.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between rounded-lg border p-3 hover:bg-muted/50"
                      >
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">
                              {activityOptions.find(opt => opt.value === item.activity)?.label || item.activity}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(item.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {item.prompt}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadPromptFromHistory(item)}
                          className="ml-3"
                        >
                          Cargar
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No hay prompts guardados. Los prompts se guardan automáticamente cuando envías una solicitud exitosa.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle>Request Configuration</CardTitle>
              <CardDescription>Configure your API request parameters</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="activity">Activity Type</Label>
                  <Select value={activity} onValueChange={(value) => setActivity(value as ActivityType)}>
                    <SelectTrigger id="activity">
                      <SelectValue placeholder="Select activity type" />
                    </SelectTrigger>
                    <SelectContent>
                      {activityOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prompt">Prompt</Label>
                  <Textarea
                    id="prompt"
                    placeholder="Enter your prompt here..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={10}
                    className="font-mono text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => savePromptToHistory(prompt, activity)}
                    disabled={!prompt.trim()}
                    className="flex-shrink-0"
                  >
                    💾 Guardar
                  </Button>
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? "Sending..." : "Send Request"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Response Section */}
          <Card>
            <CardHeader>
              <CardTitle>Response</CardTitle>
              <CardDescription>API response will appear here</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="rounded-lg bg-destructive/10 p-4 text-destructive">
                  <p className="font-semibold">Error:</p>
                  <p>{error}</p>
                </div>
              )}

              {response && (
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-muted-foreground">JSON Response:</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(response, 'json')}
                        className="h-7 px-2 text-xs"
                      >
                        {copySuccess === 'json' ? '✓ Copied!' : 'Copy'}
                      </Button>
                    </div>
                    <pre className="overflow-auto text-xs">
                      <code>{response}</code>
                    </pre>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-muted-foreground">Markdown Preview:</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          try {
                            const parsed = JSON.parse(response)
                            const markdownContent = parsed.output?.activities
                              ? parsed.output.activities.map((activity: any, index: number) => 
                                  `## Actividad ${index + 1}\n${JSON.stringify(activity, null, 2)}`
                                ).join('\n\n')
                              : response
                            copyToClipboard(markdownContent, 'markdown')
                          } catch {
                            copyToClipboard(response, 'markdown')
                          }
                        }}
                        className="h-7 px-2 text-xs"
                      >
                        {copySuccess === 'markdown' ? '✓ Copied!' : 'Copy'}
                      </Button>
                    </div>
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown>{response}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              )}

              {!error && !response && !loading && (
                <p className="text-center text-muted-foreground">No response yet. Submit a request to see results.</p>
              )}

              {loading && (
                <div className="flex items-center justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
