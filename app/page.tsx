'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { BookOpen, Brain, Clock, Zap, TrendingUp } from 'lucide-react'

// Types
interface Question {
  question_id: number
  question_text: string
  correct_answer: string
  answer_type: string
}

interface Quiz {
  quiz_id: string
  topic: string
  difficulty: string
  total_questions: number
  questions: Question[]
  date?: string
  userAnswers?: { [key: number]: string }
  score?: number
  solutions?: any
}

interface HistoryQuiz {
  quiz_id: string
  topic: string
  difficulty: string
  date: string
  score: number
  total_questions: number
}

// Dashboard Component
function Dashboard({ onStartQuiz, historyQuizzes }: { onStartQuiz: () => void; historyQuizzes: HistoryQuiz[] }) {
  const stats = {
    totalQuizzes: historyQuizzes.length,
    averageScore: historyQuizzes.length > 0
      ? Math.round((historyQuizzes.reduce((sum, q) => sum + q.score, 0) / (historyQuizzes.reduce((sum, q) => sum + q.total_questions, 0))) * 100)
      : 0,
    currentStreak: 0
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="pt-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to MathQuiz Companion</h1>
          <p className="text-lg text-gray-700">Master mathematics with personalized quizzes and expert guidance</p>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Quizzes</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalQuizzes}</p>
              </div>
              <BookOpen className="w-12 h-12 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Average Score</p>
                <p className="text-3xl font-bold text-gray-900">{stats.averageScore}%</p>
              </div>
              <TrendingUp className="w-12 h-12 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Current Streak</p>
                <p className="text-3xl font-bold text-gray-900">{stats.currentStreak}</p>
              </div>
              <Zap className="w-12 h-12 text-amber-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Start Quiz Button */}
      <Button
        onClick={onStartQuiz}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-lg text-lg font-semibold"
      >
        <Brain className="w-6 h-6 mr-2" />
        Start New Quiz
      </Button>

      {/* History Preview */}
      {historyQuizzes.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Quizzes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {historyQuizzes.slice(0, 4).map((quiz) => (
              <Card key={quiz.quiz_id} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 capitalize">{quiz.topic}</h3>
                      <p className="text-sm text-gray-600">{quiz.date}</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">{quiz.score}/{quiz.total_questions}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="capitalize">{quiz.difficulty}</Badge>
                    <span className="text-sm font-medium text-gray-700">{Math.round((quiz.score / quiz.total_questions) * 100)}%</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {historyQuizzes.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="pt-8 text-center">
            <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">No quizzes yet</p>
            <p className="text-sm text-gray-500">Take your first quiz to get started!</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Quiz Setup Modal
function QuizSetupModal({ isOpen, onClose, onGenerate }: { isOpen: boolean; onClose: () => void; onGenerate: (config: any) => void }) {
  const [topic, setTopic] = useState('arithmetic')
  const [difficulty, setDifficulty] = useState('easy')
  const [questionCount, setQuestionCount] = useState('5')
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    try {
      await onGenerate({ topic, difficulty, question_count: parseInt(questionCount) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-md">
        <DialogHeader>
          <DialogTitle>Create Your Quiz</DialogTitle>
          <DialogDescription>Select your preferences and generate a personalized quiz</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Topic Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Topic</label>
            <Select value={topic} onValueChange={setTopic}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="arithmetic">Arithmetic</SelectItem>
                <SelectItem value="algebra">Algebra</SelectItem>
                <SelectItem value="geometry">Geometry</SelectItem>
                <SelectItem value="fractions">Fractions</SelectItem>
                <SelectItem value="word_problems">Word Problems</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">Difficulty Level</label>
            <div className="flex gap-2">
              {['easy', 'medium', 'hard'].map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`flex-1 py-2 px-3 rounded-lg font-medium transition-colors ${
                    difficulty === level
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Question Count Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">Number of Questions</label>
            <div className="flex gap-2">
              {['5', '10', '15'].map((count) => (
                <button
                  key={count}
                  onClick={() => setQuestionCount(count)}
                  className={`flex-1 py-2 px-3 rounded-lg font-medium transition-colors ${
                    questionCount === count
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? 'Generating Quiz...' : 'Generate Quiz'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Quiz Practice Screen
function QuizPractice({ quiz, onComplete, onBack }: { quiz: Quiz; onComplete: (answers: any) => void; onBack: () => void }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({})
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect' | null; message: string }>({ type: null, message: '' })
  const [hints, setHints] = useState<{ [key: number]: string[] }>({})
  const [loadingHint, setLoadingHint] = useState(false)

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const currentAnswer = userAnswers[currentQuestion.question_id] || ''

  const handleSubmitAnswer = () => {
    const isCorrect = currentAnswer.trim().toLowerCase() === currentQuestion.correct_answer.toLowerCase()

    if (isCorrect) {
      setFeedback({ type: 'correct', message: 'Correct! Great job!' })
      setUserAnswers({ ...userAnswers, [currentQuestion.question_id]: currentAnswer })
      setTimeout(() => {
        if (currentQuestionIndex < quiz.questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1)
          setFeedback({ type: null, message: '' })
        }
      }, 1500)
    } else {
      setFeedback({ type: 'incorrect', message: 'Not quite right. Try again or get a hint!' })
      setUserAnswers({ ...userAnswers, [currentQuestion.question_id]: currentAnswer })
    }
  }

  const handleGetHint = async () => {
    setLoadingHint(true)
    const hintNum = (hints[currentQuestion.question_id]?.length ?? 0) + 1

    if (hintNum > 3) {
      setLoadingHint(false)
      return
    }

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Question: "${currentQuestion.question_text}"
          Answer: ${currentQuestion.correct_answer}
          Give hint number ${hintNum} for this math problem. Make it progressive - hint ${hintNum} should be more detailed than hint ${hintNum - 1}. Do not give the answer away.`,
          agent_id: '694128b93cc5fbe223afa214'
        })
      })

      const data = await response.json()
      const hintText = data.response?.result?.hint_text || data.response?.hint_text || 'Try breaking the problem into smaller steps'

      const currentHints = hints[currentQuestion.question_id] || []
      setHints({ ...hints, [currentQuestion.question_id]: [...currentHints, hintText] })
    } catch (error) {
      console.error('Error getting hint:', error)
    } finally {
      setLoadingHint(false)
    }
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setFeedback({ type: null, message: '' })
    } else {
      onComplete({ userAnswers, hints })
    }
  }

  const handleFinishQuiz = () => {
    onComplete({ userAnswers, hints })
  }

  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </span>
          <Badge className="bg-blue-100 text-blue-800">{Math.round(progress)}%</Badge>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <Card>
        <CardContent className="pt-8">
          <p className="text-2xl font-semibold text-gray-900 mb-8 leading-relaxed">{currentQuestion.question_text}</p>

          {/* Answer Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Answer</label>
              <Input
                type={currentQuestion.answer_type === 'number' ? 'number' : 'text'}
                value={currentAnswer}
                onChange={(e) => setUserAnswers({ ...userAnswers, [currentQuestion.question_id]: e.target.value })}
                placeholder="Enter your answer"
                className="text-lg py-6"
              />
            </div>

            {/* Feedback Message */}
            {feedback.type && (
              <div className={`p-4 rounded-lg text-sm font-medium ${
                feedback.type === 'correct'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {feedback.message}
              </div>
            )}

            {/* Hints Section */}
            {(hints[currentQuestion.question_id]?.length ?? 0) > 0 && (
              <div className="bg-amber-50 p-4 rounded-lg">
                <Accordion type="single" collapsible>
                  {hints[currentQuestion.question_id]?.map((hint, idx) => (
                    <AccordionItem key={idx} value={`hint-${idx}`}>
                      <AccordionTrigger className="text-amber-900 hover:text-amber-700">
                        Hint {idx + 1}
                      </AccordionTrigger>
                      <AccordionContent className="text-gray-700">{hint}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleGetHint}
                disabled={loadingHint || (hints[currentQuestion.question_id]?.length ?? 0) >= 3}
                variant="outline"
                className="flex-1"
              >
                {loadingHint ? 'Loading Hint...' : `Get Hint (${3 - (hints[currentQuestion.question_id]?.length ?? 0)} left)`}
              </Button>
              <Button
                onClick={handleSubmitAnswer}
                disabled={!currentAnswer.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                Submit Answer
              </Button>
            </div>

            {/* Navigation */}
            {feedback.type === 'correct' && (
              <Button
                onClick={handleNextQuestion}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'See Results'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Back Button */}
      <Button onClick={onBack} variant="outline" className="w-full">
        Exit Quiz
      </Button>
    </div>
  )
}

// Quiz Complete Screen
function QuizComplete({ quiz, userAnswers, onShowSolutions, onRetry, onNewQuiz, onBack }: any) {
  const [loading, setLoading] = useState(false)
  const [solutions, setSolutions] = useState<any>(null)
  const [showingDetails, setShowingDetails] = useState(false)

  const score = Object.entries(userAnswers).reduce((count, [questionId, answer]) => {
    const question = quiz.questions.find((q: Question) => q.question_id === parseInt(questionId))
    return count + (question && answer.toString().toLowerCase() === question.correct_answer.toLowerCase() ? 1 : 0)
  }, 0)

  const percentage = Math.round((score / quiz.questions.length) * 100)

  const handleShowSolutions = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Here's a quiz to explain: ${JSON.stringify({
            quiz_id: quiz.quiz_id,
            topic: quiz.topic,
            difficulty: quiz.difficulty,
            questions: quiz.questions.map((q: Question) => ({
              question_id: q.question_id,
              question_text: q.question_text,
              correct_answer: q.correct_answer,
              user_answer: userAnswers[q.question_id] || '',
              is_correct: (userAnswers[q.question_id] || '').toLowerCase() === q.correct_answer.toLowerCase()
            })),
            score: score,
            total_questions: quiz.questions.length
          })}`,
          agent_id: '694128e14659bbff85713a2d'
        })
      })

      const data = await response.json()
      setSolutions(data.response?.result || data.response)
      setShowingDetails(true)
    } catch (error) {
      console.error('Error getting solutions:', error)
    } finally {
      setLoading(false)
    }
  }

  if (showingDetails && solutions) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Quiz Solutions</CardTitle>
            <CardDescription>Review your answers and learn from the explanations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {solutions.solutions?.map((solution: any, idx: number) => (
              <Accordion key={idx} type="single" collapsible>
                <AccordionItem value={`solution-${idx}`}>
                  <AccordionTrigger>
                    <div className="flex items-center gap-3 text-left flex-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        solution.is_correct ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {solution.is_correct ? '✓' : '✗'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{solution.question_text}</p>
                        <p className="text-sm text-gray-600 mt-1">Your answer: {solution.user_answer} | Correct: {solution.correct_answer}</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 bg-gray-50 p-4 rounded">
                      {solution.steps?.map((step: any, stepIdx: number) => (
                        <div key={stepIdx} className="flex gap-3">
                          <span className="font-bold text-blue-600 flex-shrink-0">Step {step.step_number}:</span>
                          <p className="text-gray-700">{step.explanation}</p>
                        </div>
                      ))}
                      {solution.feedback && (
                        <div className="mt-3 p-3 bg-blue-50 rounded text-sm text-gray-700 border-l-4 border-blue-500">
                          {solution.feedback}
                        </div>
                      )}
                      {solution.tip && (
                        <div className="mt-3 p-3 bg-amber-50 rounded text-sm text-gray-700 border-l-4 border-amber-500">
                          <span className="font-semibold">Tip:</span> {solution.tip}
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button onClick={onRetry} className="flex-1 bg-blue-600 hover:bg-blue-700">
            Try Again
          </Button>
          <Button onClick={onNewQuiz} className="flex-1 bg-indigo-600 hover:bg-indigo-700">
            New Quiz
          </Button>
          <Button onClick={onBack} variant="outline" className="flex-1">
            Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Score Display */}
      <Card className="text-center bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="pt-8">
          <p className="text-sm font-medium text-gray-600 mb-2">Quiz Complete!</p>
          <p className="text-6xl font-bold text-gray-900 mb-2">{score}/{quiz.questions.length}</p>
          <p className="text-2xl font-semibold text-blue-600">{percentage}%</p>
          <p className="text-gray-700 mt-4">
            {percentage === 100 && "Perfect score! Excellent work!"}
            {percentage >= 80 && percentage < 100 && "Great job! You're mastering this topic."}
            {percentage >= 60 && percentage < 80 && "Good effort! Keep practicing to improve."}
            {percentage < 60 && "Keep practicing! You'll improve with more quizzes."}
          </p>
        </CardContent>
      </Card>

      {/* Solutions Button */}
      <Button
        onClick={handleShowSolutions}
        disabled={loading}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
      >
        {loading ? 'Loading Solutions...' : 'Show Solutions & Explanations'}
      </Button>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button onClick={onRetry} variant="outline" className="flex-1">
          Try Again
        </Button>
        <Button onClick={onNewQuiz} className="flex-1 bg-blue-600 hover:bg-blue-700">
          New Quiz
        </Button>
      </div>

      <Button onClick={onBack} variant="outline" className="w-full">
        Back to Dashboard
      </Button>
    </div>
  )
}

// History Tab
function HistoryTab({ quizzes, onRetake }: { quizzes: HistoryQuiz[]; onRetake: (quiz: HistoryQuiz) => void }) {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)

  const filteredQuizzes = selectedTopic
    ? quizzes.filter((q) => q.topic === selectedTopic)
    : quizzes

  const topics = Array.from(new Set(quizzes.map((q) => q.topic)))

  return (
    <div className="space-y-6">
      {/* Filters */}
      {topics.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedTopic(null)}
            className={`px-4 py-2 rounded-full font-medium transition-colors ${
              selectedTopic === null
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Topics
          </button>
          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => setSelectedTopic(topic)}
              className={`px-4 py-2 rounded-full font-medium transition-colors capitalize ${
                selectedTopic === topic
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      )}

      {/* Quiz Grid */}
      {filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredQuizzes.map((quiz) => (
            <Card key={quiz.quiz_id} className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 capitalize">{quiz.topic}</h3>
                    <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                      <Clock className="w-4 h-4" />
                      {new Date(quiz.date).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">{quiz.score}/{quiz.total_questions}</Badge>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="outline" className="capitalize">{quiz.difficulty}</Badge>
                  <span className="text-sm font-medium text-gray-700">{Math.round((quiz.score / quiz.total_questions) * 100)}%</span>
                </div>
                <Button onClick={() => onRetake(quiz)} className="w-full bg-blue-600 hover:bg-blue-700">
                  Review & Retry
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="pt-8 text-center">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">No quizzes found</p>
            <p className="text-sm text-gray-500">Start your first quiz to build your history</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Main App Component
export default function HomePage() {
  const [view, setView] = useState<'dashboard' | 'practice' | 'complete'>('dashboard')
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null)
  const [userAnswers, setUserAnswers] = useState<any>(null)
  const [historyQuizzes, setHistoryQuizzes] = useState<HistoryQuiz[]>([
    {
      quiz_id: 'sample_1',
      topic: 'arithmetic',
      difficulty: 'easy',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      score: 8,
      total_questions: 10
    },
    {
      quiz_id: 'sample_2',
      topic: 'algebra',
      difficulty: 'medium',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      score: 6,
      total_questions: 10
    },
    {
      quiz_id: 'sample_3',
      topic: 'fractions',
      difficulty: 'easy',
      date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      score: 9,
      total_questions: 10
    }
  ])
  const [setupModalOpen, setSetupModalOpen] = useState(false)
  const [generating, setGenerating] = useState(false)

  const handleGenerateQuiz = async (config: any) => {
    setGenerating(true)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate a ${config.difficulty} ${config.topic} math quiz with ${config.question_count} questions. Format as JSON with quiz_id, topic, difficulty, total_questions, and questions array (each with question_id, question_text, correct_answer, answer_type).`,
          agent_id: '694128ac3cc5fbe223afa207'
        })
      })

      const data = await response.json()
      const quiz = data.response?.result || data.response

      if (quiz && quiz.questions) {
        setCurrentQuiz({
          ...quiz,
          userAnswers: {}
        })
        setSetupModalOpen(false)
        setView('practice')
      }
    } catch (error) {
      console.error('Error generating quiz:', error)
    } finally {
      setGenerating(false)
    }
  }

  const handleQuizComplete = (answers: any) => {
    setUserAnswers(answers)
    setView('complete')
  }

  const handleRetryQuiz = () => {
    setUserAnswers(null)
    setView('practice')
  }

  const handleNewQuiz = () => {
    setCurrentQuiz(null)
    setUserAnswers(null)
    setSetupModalOpen(true)
    setView('dashboard')
  }

  const handleRetakeQuiz = (quiz: HistoryQuiz) => {
    // In a real app, you'd fetch the full quiz from history
    setSetupModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">MathQuiz</h1>
          </div>
          <p className="text-sm text-gray-600">Master mathematics through practice</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'dashboard' && !currentQuiz && (
          <>
            <Tabs defaultValue="dashboard" className="w-full">
              <TabsList className="mb-6 w-full justify-start">
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>

              <TabsContent value="dashboard">
                <Dashboard onStartQuiz={() => setSetupModalOpen(true)} historyQuizzes={historyQuizzes} />
              </TabsContent>

              <TabsContent value="history">
                <HistoryTab quizzes={historyQuizzes} onRetake={handleRetakeQuiz} />
              </TabsContent>
            </Tabs>

            <QuizSetupModal isOpen={setupModalOpen} onClose={() => setSetupModalOpen(false)} onGenerate={handleGenerateQuiz} />
          </>
        )}

        {view === 'practice' && currentQuiz && (
          <QuizPractice
            quiz={currentQuiz}
            onComplete={handleQuizComplete}
            onBack={() => {
              setCurrentQuiz(null)
              setView('dashboard')
            }}
          />
        )}

        {view === 'complete' && currentQuiz && userAnswers && (
          <QuizComplete
            quiz={currentQuiz}
            userAnswers={userAnswers.userAnswers}
            onShowSolutions={() => {}}
            onRetry={handleRetryQuiz}
            onNewQuiz={handleNewQuiz}
            onBack={() => {
              setCurrentQuiz(null)
              setUserAnswers(null)
              setView('dashboard')
            }}
          />
        )}
      </main>
    </div>
  )
}
