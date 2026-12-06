import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'
import { useAuth } from './store/auth'
import { getLesson } from './data/lessons'
import AuthScreen from './components/auth/AuthScreen'
import AppShell from './components/layout/AppShell'
import CoursesView from './components/courses/CoursesView'
import Forum from './components/forum/Forum'
import AiTutor from './components/tutor/AiTutor'
import AdminDashboard from './components/admin/AdminDashboard'
import LessonMenu from './components/lesson/LessonMenu'
import IntroOverlay from './components/lesson/IntroOverlay'
import LessonWorkspace from './components/lesson/LessonWorkspace'
import QuizView from './components/lesson/QuizView'

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
      <p className="text-slate-500 dark:text-slate-400 text-sm">Đang tải...</p>
    </div>
  )
}

function LessonMenuRoute() {
  const { id } = useParams()
  const lesson = getLesson(id ?? '')
  if (!lesson) return <Navigate to="/" replace />
  return <LessonMenu lesson={lesson} />
}

function IntroRoute() {
  const { id } = useParams()
  const lesson = getLesson(id ?? '')
  if (!lesson) return <Navigate to="/" replace />
  return <IntroOverlay lesson={lesson} />
}

function WorkspaceRoute() {
  const { id } = useParams()
  const lesson = getLesson(id ?? '')
  if (!lesson) return <Navigate to="/" replace />
  return (
    <div className="h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden">
      <LessonWorkspace lesson={lesson} />
    </div>
  )
}

function QuizRoute() {
  const { id, quizId } = useParams()
  const lesson = getLesson(id ?? '')
  const quiz = lesson?.quizzes?.[quizId ?? '']
  if (!lesson || !quiz) return <Navigate to={`/lesson/${id}`} replace />
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <QuizView lessonId={lesson.id} quiz={quiz} />
    </div>
  )
}

function ShellRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<CoursesView />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/tutor" element={<AiTutor />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

export default function App() {
  const { user, initializing, init } = useAuth()

  useEffect(() => {
    void init()
  }, [init])

  if (initializing) return <LoadingScreen />
  if (!user) return <AuthScreen />

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/lesson/:id" element={<LessonMenuRoute />} />
        <Route path="/lesson/:id/intro" element={<IntroRoute />} />
        <Route path="/lesson/:id/workspace" element={<WorkspaceRoute />} />
        <Route path="/lesson/:id/quiz/:quizId" element={<QuizRoute />} />
        <Route path="*" element={<ShellRoutes />} />
      </Routes>
    </BrowserRouter>
  )
}
