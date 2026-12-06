import { useEffect, useMemo, useState } from 'react'
import { api } from '../../lib/api'
import { useAuth, isAdmin } from '../../store/auth'
import type { ApiMistake, ApiUser } from '../../types'

interface Props {
  onClose: () => void
}

interface StudentGroup {
  uid: string
  userName: string
  userRole: string
  totalErrors: number
  tasks: TaskGroup[]
}

interface TaskGroup {
  taskName: string
  entries: ApiMistake[]
}

export default function MistakeStatsModal({ onClose }: Props) {
  const { user } = useAuth()
  const [mistakes, setMistakes] = useState<ApiMistake[]>([])
  const [users, setUsers] = useState<ApiUser[]>([])
  const [filterUid, setFilterUid] = useState('ALL')
  const [searchText, setSearchText] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null)
  const [expandedTask, setExpandedTask] = useState<string | null>(null)
  const admin = isAdmin(user)

  useEffect(() => {
    void (async () => {
      try {
        const m = await api.getMistakes()
        setMistakes(m.mistakes)
      } catch {
        // ignore
      }
      if (admin) {
        try {
          const u = await api.adminUsers()
          setUsers(u.users)
        } catch {
          // ignore
        }
      }
    })()
  }, [admin])

  const studentUsers = useMemo(() => {
    return users.filter((u) => u.userType === 'student' || u.userType === 'student_group')
  }, [users])

  const filteredStudents = useMemo(() => {
    if (!searchText.trim()) return studentUsers
    const q = searchText.toLowerCase()
    return studentUsers.filter((u) => u.name.toLowerCase().includes(q))
  }, [studentUsers, searchText])

  const selectedStudent = useMemo(() => {
    if (filterUid === 'ALL') return null
    return studentUsers.find((u) => u.uid === filterUid) ?? null
  }, [filterUid, studentUsers])

  const studentGroups = useMemo<StudentGroup[]>(() => {
    const filtered = admin
      ? filterUid === 'ALL'
        ? mistakes
        : mistakes.filter((m) => m.uid === filterUid)
      : mistakes

    const byStudent = new Map<string, StudentGroup>()
    filtered.forEach((item) => {
      if (!byStudent.has(item.uid)) {
        byStudent.set(item.uid, {
          uid: item.uid,
          userName: item.userName,
          userRole: item.userRole,
          totalErrors: 0,
          tasks: [],
        })
      }
      const sg = byStudent.get(item.uid)!
      sg.totalErrors++
      const existingTask = sg.tasks.find((t) => t.taskName === item.taskName)
      if (existingTask) {
        existingTask.entries.push(item)
      } else {
        sg.tasks.push({ taskName: item.taskName, entries: [item] })
      }
    })

    const result = Array.from(byStudent.values())
    result.forEach((sg) => {
      sg.tasks.sort((a, b) => b.entries.length - a.entries.length)
    })
    result.sort((a, b) => b.totalErrors - a.totalErrors)
    return result
  }, [mistakes, admin, filterUid])

  const totalErrors = studentGroups.reduce((sum, sg) => sum + sg.totalErrors, 0)
  const uniqueStudents = studentGroups.length

  const topTasks = useMemo(() => {
    const taskCount = new Map<string, number>()
    mistakes.forEach((m) => {
      taskCount.set(m.taskName, (taskCount.get(m.taskName) ?? 0) + 1)
    })
    return Array.from(taskCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
  }, [mistakes])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[85vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Thống kê lỗi sai</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Theo dõi lỗi sai của học sinh theo bài học</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Summary cards */}
        {totalErrors > 0 && (
          <div className="grid grid-cols-3 gap-3 px-5 pt-4">
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-center">
              <p className="text-2xl font-black text-red-600 dark:text-red-400">{totalErrors}</p>
              <p className="text-[10px] font-bold text-red-500 dark:text-red-400 mt-0.5">Tổng lỗi sai</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/30 text-center">
              <p className="text-2xl font-black text-blue-600 dark:text-blue-400">{uniqueStudents}</p>
              <p className="text-[10px] font-bold text-blue-500 dark:text-blue-400 mt-0.5">Học sinh có lỗi</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 text-center">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-400 leading-tight">
                {topTasks.length > 0 ? topTasks[0][0] : '—'}
              </p>
              <p className="text-[10px] font-bold text-amber-500 dark:text-amber-400 mt-0.5">
                Lỗi nhiều nhất {topTasks.length > 0 ? `(${topTasks[0][1]} lần)` : ''}
              </p>
            </div>
          </div>
        )}

        {/* Student filter */}
        {admin && (
          <div className="px-5 pt-4 relative">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={showDropdown ? searchText : selectedStudent?.name ?? ''}
                onChange={(e) => {
                  setSearchText(e.target.value)
                  setShowDropdown(true)
                  setFilterUid('ALL')
                }}
                onFocus={() => {
                  setShowDropdown(true)
                  setSearchText('')
                }}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                placeholder="Tìm học sinh..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
              />
              {filterUid !== 'ALL' && !showDropdown && (
                <button
                  onClick={() => {
                    setFilterUid('ALL')
                    setSearchText('')
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-300 dark:hover:bg-slate-600"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            {showDropdown && (
              <div className="absolute z-10 mt-1 w-full max-h-48 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg">
                <button
                  onMouseDown={() => {
                    setFilterUid('ALL')
                    setSearchText('')
                    setShowDropdown(false)
                  }}
                  className={`w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800 ${
                    filterUid === 'ALL' ? 'font-bold text-pink-600 dark:text-pink-400' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  📋 Tất cả học sinh
                </button>
                {filteredStudents.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-slate-400 italic">Không tìm thấy học sinh nào</p>
                ) : (
                  filteredStudents.map((u) => (
                    <button
                      key={u.uid}
                      onMouseDown={() => {
                        setFilterUid(u.uid)
                        setSearchText('')
                        setShowDropdown(false)
                      }}
                      className={`w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800 ${
                        filterUid === u.uid ? 'font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/20' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {u.name}
                      {u.class ? <span className="ml-2 text-xs text-slate-400">({u.class})</span> : null}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-5">
          {studentGroups.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">✅</div>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Chưa có lỗi sai nào!</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {filterUid === 'ALL' ? 'Tất cả học sinh đều làm tốt.' : 'Học sinh này chưa có lỗi sai.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {studentGroups.map((sg) => {
                const isExpanded = expandedStudent === sg.uid
                return (
                  <div key={sg.uid} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    {/* Student header */}
                    <button
                      onClick={() => {
                        setExpandedStudent(isExpanded ? null : sg.uid)
                        setExpandedTask(null)
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 transition-colors ${
                        isExpanded
                          ? 'bg-slate-50 dark:bg-slate-800/50'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                          {sg.userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{sg.userName}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {sg.tasks.length} nhiệm vụ • {sg.totalErrors} lỗi
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-bold">
                          {sg.totalErrors}
                        </span>
                        <svg
                          className={`h-4 w-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {/* Tasks within student */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-2 space-y-2 bg-slate-50/50 dark:bg-slate-950/30">
                        {sg.tasks.map((task) => {
                          const taskKey = `${sg.uid}__${task.taskName}`
                          const isTaskExpanded = expandedTask === taskKey
                          return (
                            <div key={taskKey} className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                              <button
                                onClick={() => setExpandedTask(isTaskExpanded ? null : taskKey)}
                                className={`w-full flex items-center justify-between px-3 py-2.5 transition-colors ${
                                  isTaskExpanded
                                    ? 'bg-white dark:bg-slate-900'
                                    : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                }`}
                              >
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{task.taskName}</span>
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-[10px] font-bold">
                                    {task.entries.length} lần
                                  </span>
                                  <svg
                                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isTaskExpanded ? 'rotate-180' : ''}`}
                                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                  </svg>
                                </div>
                              </button>

                              {/* Individual entries */}
                              {isTaskExpanded && (
                                <div className="px-3 pb-3 pt-1 space-y-2 bg-slate-50 dark:bg-slate-950/50">
                                  {task.entries.map((e, idx) => (
                                    <div key={e.id} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                      <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-[10px] font-bold text-slate-400">
                                          #{task.entries.length - idx} • {new Date(e.timestamp).toLocaleString('vi-VN')}
                                        </span>
                                      </div>
                                      <div className="space-y-1 text-xs">
                                        <p className="text-slate-700 dark:text-slate-300">
                                          <span className="font-bold text-slate-500 dark:text-slate-400">Đã nhập: </span>
                                          <span className="text-pink-600 dark:text-pink-400 font-semibold">{e.userAnswer}</span>
                                        </p>
                                        {e.detailReason && (
                                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                            <span className="font-bold text-slate-500 dark:text-slate-400">Giải thích: </span>
                                            {e.detailReason}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
