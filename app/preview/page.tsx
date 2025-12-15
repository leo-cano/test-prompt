"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ActivityPreview } from "@/components/activity-preview"
import { Badge } from "@/components/ui/badge"

interface HistoryItem {
  id: string
  timestamp: number
  data: any
  preview: string
}

export default function PreviewPage() {
  const [jsonInput, setJsonInput] = useState("")
  const [parsedData, setParsedData] = useState<any>(null)
  const [error, setError] = useState("")
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [showHistory, setShowHistory] = useState(false)

  // Cargar historial al montar el componente
  useEffect(() => {
    const savedHistory = localStorage.getItem('activity-preview-history')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (err) {
        console.error('Error loading history:', err)
      }
    }
  }, [])

  // Guardar en historial
  const saveToHistory = (data: any) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      data,
      preview: `${data.activities?.length || 0} actividades - ${new Date().toLocaleString()}`
    }

    const updatedHistory = [newItem, ...history].slice(0, 10) // Mantener solo los últimos 10
    setHistory(updatedHistory)
    localStorage.setItem('activity-preview-history', JSON.stringify(updatedHistory))
  }

  // Cargar desde historial
  const loadFromHistory = (item: HistoryItem) => {
    setParsedData(item.data)
    setJsonInput(JSON.stringify(item.data, null, 2))
    setShowHistory(false)
    setError("")
  }

  // Limpiar historial
  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem('activity-preview-history')
  }

  const handleParse = () => {
    setError("")
    setParsedData(null)

    try {
      const parsed = JSON.parse(jsonInput)
      let dataToSave: any = null

      if (parsed.output && parsed.output.activities) {
        dataToSave = parsed.output
        setParsedData(parsed.output)
      } else if (parsed.activities) {
        dataToSave = parsed
        setParsedData(parsed)
      } else {
        setError("El JSON debe contener 'output.activities' o 'activities'")
        return
      }

      // Guardar en historial si se parsó correctamente
      if (dataToSave) {
        saveToHistory(dataToSave)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al parsear JSON")
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-4xl font-bold">Activity Preview</h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2"
            >
              📋 Historial ({history.length})
            </Button>
            {history.length > 0 && (
              <Button
                variant="outline"
                onClick={clearHistory}
                className="text-destructive hover:text-destructive"
              >
                Limpiar
              </Button>
            )}
          </div>
        </div>

        {/* Sección de Historial */}
        {showHistory && history.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Historial de Actividades</CardTitle>
              <CardDescription>
                Historial de las últimas {history.length} actividades procesadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">
                        {item.data.activities?.length || 0} actividades
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => loadFromHistory(item)}
                    >
                      Cargar
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle>JSON Input</CardTitle>
              <CardDescription>Pega aquí el JSON con las actividades</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="json-input">JSON de actividades</Label>
                <Textarea
                  id="json-input"
                  placeholder='{"output": {"activities": [...]}}'
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  rows={20}
                  className="font-mono text-sm"
                />
              </div>

              <Button onClick={handleParse} className="w-full">
                Cargar Actividades
              </Button>

              {error && (
                <div className="rounded-lg bg-destructive/10 p-4 text-destructive">
                  <p className="font-semibold">Error:</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preview Section */}
          <Card>
            <CardHeader>
              <CardTitle>Vista Previa</CardTitle>
              <CardDescription>
                {parsedData
                  ? `Mostrando ${parsedData.activities?.length || 0} actividades`
                  : "Las actividades aparecerán aquí"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {parsedData ? (
                <ActivityPreview activities={parsedData.activities} />
              ) : (
                <p className="text-center text-muted-foreground">Carga un JSON para ver las actividades</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
