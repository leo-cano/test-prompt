"use client"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle } from "lucide-react"

interface Activity {
  // Multiple Choice Radio
  question?: string
  answers?: string[]
  correct_index?: number
  correct_indexes?: number[]
  feedback?: Array<{ index: number; text: string }>

  // Build Phrase
  correct_parts?: string[]
  common_mistakes?: string[]

  // Complete Phrase
  parts?: string[]
  correct_phrase_parts?: string[]
  empty_spaces?: number

  // Compare Answers & Open Ended
  hint?: string
  expected_answer?: string
  expected_justification?: string[]

  // Flashcard
  answer?: string
}

interface ActivityPreviewProps {
  activities: Activity[]
}

export function ActivityPreview({ activities }: ActivityPreviewProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [userAnswers, setUserAnswers] = useState<Record<number, any>>({})
  const [showFeedback, setShowFeedback] = useState<Record<number, boolean>>({})
  const [flipped, setFlipped] = useState(false)

  if (!activities || activities.length === 0) {
    return <p className="text-center text-muted-foreground">No hay actividades para mostrar</p>
  }

  const activity = activities[currentIndex]
  const activityType = detectActivityType(activity)

  const handleNext = () => {
    if (currentIndex < activities.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleCheckAnswer = () => {
    setShowFeedback({ ...showFeedback, [currentIndex]: true })
  }

  const renderActivity = () => {
    switch (activityType) {
      case "multiple_choice_radio":
        return renderMultipleChoiceRadio()
      case "multiple_choice_checkbox":
        return renderMultipleChoiceCheckbox()
      case "build_phrase":
        return renderBuildPhrase()
      case "complete_phrase":
        return renderCompletePhrase()
      case "open_ended":
        return renderOpenEnded()
      case "compare_answers":
        return renderCompareAnswers()
      case "flashcard":
        return renderFlashcard()
      default:
        return <p className="text-muted-foreground">Tipo de actividad no reconocido</p>
    }
  }

  const renderMultipleChoiceRadio = () => {
    const userAnswer = userAnswers[currentIndex]
    const isShowingFeedback = showFeedback[currentIndex]

    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-muted p-4">
          <p className="text-lg font-medium">{activity.question}</p>
        </div>

        <RadioGroup
          value={userAnswer?.toString()}
          onValueChange={(value) => setUserAnswers({ ...userAnswers, [currentIndex]: Number.parseInt(value) })}
        >
          <div className="space-y-3">
            {activity.answers?.map((answer, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center space-x-3 rounded-lg border p-3">
                  <RadioGroupItem value={idx.toString()} id={`radio-${idx}`} />
                  <Label htmlFor={`radio-${idx}`} className="flex-1 cursor-pointer">
                    {answer}
                  </Label>
                  {isShowingFeedback && idx === activity.correct_index && (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  )}
                  {isShowingFeedback && idx === userAnswer && idx !== activity.correct_index && (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                </div>
                {isShowingFeedback && userAnswer === idx && activity.feedback && (
                  <div
                    className={`ml-8 rounded-lg p-3 text-sm ${
                      idx === activity.correct_index
                        ? "bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100"
                        : "bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100"
                    }`}
                  >
                    {activity.feedback.find((f) => f.index === idx)?.text}
                  </div>
                )}
              </div>
            ))}
          </div>
        </RadioGroup>

        {!isShowingFeedback && (
          <Button onClick={handleCheckAnswer} disabled={userAnswer === undefined} className="w-full">
            Verificar Respuesta
          </Button>
        )}
      </div>
    )
  }

  const renderMultipleChoiceCheckbox = () => {
    const userAnswer = userAnswers[currentIndex] || []
    const isShowingFeedback = showFeedback[currentIndex]

    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-muted p-4">
          <p className="text-lg font-medium">{activity.question}</p>
          <p className="text-sm text-muted-foreground">Selecciona todas las opciones correctas</p>
        </div>

        <div className="space-y-3">
          {activity.answers?.map((answer, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center space-x-3 rounded-lg border p-3">
                <Checkbox
                  id={`checkbox-${idx}`}
                  checked={userAnswer.includes(idx)}
                  onCheckedChange={(checked) => {
                    const newAnswer = checked ? [...userAnswer, idx] : userAnswer.filter((i: number) => i !== idx)
                    setUserAnswers({ ...userAnswers, [currentIndex]: newAnswer })
                  }}
                />
                <Label htmlFor={`checkbox-${idx}`} className="flex-1 cursor-pointer">
                  {answer}
                </Label>
                {isShowingFeedback && activity.correct_indexes?.includes(idx) && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
              </div>
              {isShowingFeedback && userAnswer.includes(idx) && activity.feedback && (
                <div
                  className={`ml-8 rounded-lg p-3 text-sm ${
                    activity.correct_indexes?.includes(idx)
                      ? "bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100"
                      : "bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100"
                  }`}
                >
                  {activity.feedback.find((f) => f.index === idx)?.text}
                </div>
              )}
            </div>
          ))}
        </div>

        {!isShowingFeedback && (
          <Button onClick={handleCheckAnswer} disabled={userAnswer.length === 0} className="w-full">
            Verificar Respuesta
          </Button>
        )}
      </div>
    )
  }

  const renderBuildPhrase = () => {
    const userAnswer = userAnswers[currentIndex] || []
    const allParts = [...(activity.correct_parts || []), ...(activity.common_mistakes || [])]
    const shuffled = allParts.sort(() => Math.random() - 0.5)

    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-muted p-4">
          <p className="text-lg font-medium">Ordena las palabras para formar la frase correcta</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {shuffled.map((part, idx) => (
              <Badge
                key={idx}
                variant={userAnswer.includes(part) ? "secondary" : "outline"}
                className="cursor-pointer px-3 py-2 text-base"
                onClick={() => {
                  const newAnswer = userAnswer.includes(part)
                    ? userAnswer.filter((p: string) => p !== part)
                    : [...userAnswer, part]
                  setUserAnswers({ ...userAnswers, [currentIndex]: newAnswer })
                }}
              >
                {part}
              </Badge>
            ))}
          </div>

          <div className="rounded-lg border p-4">
            <p className="mb-2 text-sm font-semibold">Tu frase:</p>
            <p className="text-lg">{userAnswer.join(" ") || "Selecciona las palabras..."}</p>
          </div>

          {showFeedback[currentIndex] && (
            <div className="rounded-lg bg-muted p-4">
              <p className="mb-2 text-sm font-semibold">Respuesta correcta:</p>
              <p className="text-lg">{activity.correct_parts?.join(" ")}</p>
            </div>
          )}
        </div>

        {!showFeedback[currentIndex] && (
          <Button onClick={handleCheckAnswer} disabled={userAnswer.length === 0} className="w-full">
            Verificar Respuesta
          </Button>
        )}
      </div>
    )
  }

  const renderCompletePhrase = () => {
    const userAnswer = userAnswers[currentIndex] || []

    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-muted p-4">
          <p className="text-lg font-medium">Completa la frase con las palabras correctas</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-lg border p-4">
            {activity.parts?.map((part, idx) => (
              <span key={idx}>
                {part === "_" ? (
                  <Badge variant="outline" className="px-3 py-2">
                    {userAnswer[idx] || "___"}
                  </Badge>
                ) : (
                  <span className="text-lg">{part}</span>
                )}
              </span>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold">Palabras disponibles:</p>
            <div className="flex flex-wrap gap-2">
              {activity.answers?.map((answer, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="cursor-pointer px-3 py-2 text-base"
                  onClick={() => {
                    const blanks = activity.parts?.filter((p) => p === "_").length || 0
                    if (userAnswer.length < blanks) {
                      setUserAnswers({ ...userAnswers, [currentIndex]: [...userAnswer, answer] })
                    }
                  }}
                >
                  {answer}
                </Badge>
              ))}
            </div>
          </div>

          {showFeedback[currentIndex] && (
            <div className="rounded-lg bg-muted p-4">
              <p className="mb-2 text-sm font-semibold">Respuesta correcta:</p>
              <p className="text-lg">{activity.correct_phrase_parts?.join(" ")}</p>
            </div>
          )}
        </div>

        {!showFeedback[currentIndex] && (
          <Button onClick={handleCheckAnswer} disabled={userAnswer.length === 0} className="w-full">
            Verificar Respuesta
          </Button>
        )}
      </div>
    )
  }

  const renderOpenEnded = () => {
    const userAnswer = userAnswers[currentIndex] || ""

    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-muted p-4">
          <p className="text-lg font-medium">{activity.question}</p>
          {activity.hint && <p className="mt-2 text-sm text-muted-foreground">💡 Pista: {activity.hint}</p>}
        </div>

        <Textarea
          placeholder="Escribe tu respuesta aquí..."
          value={userAnswer}
          onChange={(e) => setUserAnswers({ ...userAnswers, [currentIndex]: e.target.value })}
          rows={6}
        />

        {showFeedback[currentIndex] && (
          <div className="rounded-lg bg-muted p-4">
            <p className="mb-2 text-sm font-semibold">Respuesta esperada:</p>
            <p>{activity.expected_answer}</p>
          </div>
        )}

        {!showFeedback[currentIndex] && (
          <Button onClick={handleCheckAnswer} disabled={!userAnswer.trim()} className="w-full">
            Ver Respuesta Esperada
          </Button>
        )}
      </div>
    )
  }

  const renderCompareAnswers = () => {
    const userAnswer = userAnswers[currentIndex] || ""

    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-muted p-4">
          <p className="text-lg font-medium">{activity.question}</p>
          {activity.hint && <p className="mt-2 text-sm text-muted-foreground">💡 Pista: {activity.hint}</p>}
        </div>

        {activity.answers && (
          <div className="space-y-2">
            <p className="text-sm font-semibold">Opciones a comparar:</p>
            <div className="space-y-2">
              {activity.answers.map((answer, idx) => (
                <div key={idx} className="rounded-lg border p-3">
                  <Badge variant="outline" className="mb-1">
                    Opción {idx + 1}
                  </Badge>
                  <p>{answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <Textarea
          placeholder="Escribe tu justificación aquí..."
          value={userAnswer}
          onChange={(e) => setUserAnswers({ ...userAnswers, [currentIndex]: e.target.value })}
          rows={6}
        />

        {showFeedback[currentIndex] && (
          <div className="rounded-lg bg-muted p-4">
            <p className="mb-2 text-sm font-semibold">Justificación esperada:</p>
            <ul className="list-inside list-disc space-y-1">
              {activity.expected_justification?.map((just, idx) => (
                <li key={idx}>{just}</li>
              ))}
            </ul>
          </div>
        )}

        {!showFeedback[currentIndex] && (
          <Button onClick={handleCheckAnswer} disabled={!userAnswer.trim()} className="w-full">
            Ver Justificación Esperada
          </Button>
        )}
      </div>
    )
  }

  const renderFlashcard = () => {
    return (
      <div className="space-y-4">
        <div
          className="min-h-[300px] cursor-pointer rounded-lg border p-8 transition-all hover:shadow-lg"
          onClick={() => setFlipped(!flipped)}
        >
          {!flipped ? (
            <div className="flex h-full flex-col items-center justify-center space-y-4">
              <Badge>Pregunta</Badge>
              <p className="text-center text-xl font-medium">{activity.question}</p>
              <p className="text-sm text-muted-foreground">Click para ver la respuesta</p>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center space-y-4">
              <Badge variant="secondary">Respuesta</Badge>
              <p className="text-center text-xl">{activity.answer}</p>
              <p className="text-sm text-muted-foreground">Click para volver a la pregunta</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="text-base">
          {activityType?.replace(/_/g, " ").toUpperCase()}
        </Badge>
        <div className="text-sm text-muted-foreground">
          Actividad {currentIndex + 1} de {activities.length}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Actividad {currentIndex + 1}</CardTitle>
        </CardHeader>
        <CardContent>{renderActivity()}</CardContent>
      </Card>

      <div className="flex gap-2">
        <Button onClick={handlePrev} disabled={currentIndex === 0} variant="outline" className="flex-1 bg-transparent">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Anterior
        </Button>
        <Button
          onClick={handleNext}
          disabled={currentIndex === activities.length - 1}
          variant="outline"
          className="flex-1 bg-transparent"
        >
          Siguiente
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function detectActivityType(activity: Activity): string {
  if (activity.correct_parts && activity.common_mistakes) return "build_phrase"
  if (activity.parts && activity.correct_phrase_parts) return "complete_phrase"
  if (activity.correct_indexes !== undefined) return "multiple_choice_checkbox"
  if (activity.correct_index !== undefined) return "multiple_choice_radio"
  if (activity.expected_justification) return "compare_answers"
  if (activity.expected_answer && !activity.answers) return "open_ended"
  if (activity.answer && activity.question) return "flashcard"
  return "unknown"
}
