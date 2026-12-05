import { useNavigate } from 'react-router-dom'
import { LESSONS } from '../../data/lessons'

function LockIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
    </svg>
  )
}

export default function HomeScreen() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full mx-4 p-8 flex flex-col items-center text-center gap-8 relative z-10">
        <div className="inline-block p-4 rounded-full bg-slate-900/80 border border-slate-800 shadow-xl mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332-.477-4.5-1.253" />
          </svg>
        </div>
        <div>
          <h1 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent uppercase tracking-wider">
            Chào mừng đến với lớp học
          </h1>
          <p className="text-slate-400 text-sm md:text-base mt-3">
            Vui lòng chọn một bài học để bắt đầu hành trình khám phá hình học của bạn.
          </p>
        </div>

        <div className="flex flex-col gap-4 w-full max-w-md mt-4">
          {LESSONS.map((lesson) =>
            lesson.status === 'active' ? (
              <button
                key={lesson.id}
                onClick={() => navigate(`/lesson/${lesson.id}`)}
                className="group relative px-6 py-4 bg-slate-900 border border-indigo-500/30 rounded-2xl hover:bg-indigo-600/20 hover:border-indigo-500/60 transition-all duration-300 flex items-center justify-between overflow-hidden cursor-pointer active:scale-95 shadow-lg shadow-indigo-900/20"
              >
                <span className="text-lg font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">{lesson.title}</span>
                <ChevronIcon />
              </button>
            ) : (
              <div
                key={lesson.id}
                className="px-6 py-4 bg-slate-900/50 border border-slate-800 rounded-2xl opacity-50 cursor-not-allowed flex items-center justify-between"
              >
                <span className="text-lg font-bold text-slate-400">{lesson.title}</span>
                <LockIcon />
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  )
}
