import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const LEVELS = [
  { id: 'THCS', name: 'Trung học cơ sở', desc: 'Lớp 6 - 9' },
  { id: 'THPT', name: 'Trung học phổ thông', desc: 'Lớp 10 - 12' },
]

const CLASSES: Record<string, { id: number; name: string; desc: string; featured?: boolean }[]> = {
  THCS: [
    { id: 6, name: 'Toán Lớp 6', desc: 'Số tự nhiên, Phân số & Hình học trực quan' },
    { id: 7, name: 'Toán Lớp 7', desc: 'Số hữu tỉ, Tam giác bằng nhau & Xác suất' },
    { id: 8, name: 'Toán Lớp 8', desc: 'Đa thức, Tứ giác, Định lí Thalès & Tam giác đồng dạng', featured: true },
    { id: 9, name: 'Toán Lớp 9', desc: 'Căn bậc hai, Hệ thức lượng & Đường tròn' },
  ],
  THPT: [
    { id: 10, name: 'Toán Lớp 10', desc: 'Mệnh đề, Hàm số bậc hai & Vectơ' },
    { id: 11, name: 'Toán Lớp 11', desc: 'Lượng giác, Dãy số & Quan hệ song song' },
    { id: 12, name: 'Toán Lớp 12', desc: 'Khảo sát hàm số, Tích phân & Hình học Oxyz' },
  ],
}

function getChapters(classNum: number) {
  if (classNum === 8) {
    return [
      { id: 'c7', name: 'Chương VII: Định lí Thalès', desc: 'Đoạn thẳng tỉ lệ, Định lí Thalès thuận và đảo, Đường trung bình của tam giác', active: true },
      { id: 'c8', name: 'Chương VIII: Hình đồng dạng', desc: 'Tam giác đồng dạng và ứng dụng thực tế', active: false },
    ]
  }
  return [{ id: 'c1', name: `Chương I: Kiến thức trọng tâm Toán ${classNum}`, desc: 'Chủ đề đại số và hình học cơ bản', active: true }]
}

function getLessons(classNum: number, chapterId: string) {
  if (classNum === 8 && chapterId === 'c7') {
    return [
      {
        id: 'thales',
        title: 'Bài 1: Định lí Thalès trong tam giác',
        desc: 'Khám phá đoạn thẳng tỉ lệ, Định lí Thalès thuận và đảo trực quan trên lưới tọa độ.',
        active: true,
      },
      {
        id: 'midsegment',
        title: 'Bài 2: Đường trung bình của tam giác',
        desc: 'Khám phá đường trung bình của tam giác: song song với một cạnh và bằng nửa cạnh đó.',
        active: false,
      },
      {
        id: 'angle-bisector',
        title: 'Bài 3: Tính chất đường phân giác của tam giác',
        desc: 'Khám phá tính chất đường phân giác và tỉ lệ các đoạn thẳng trên hai cạnh của tam giác.',
        active: false,
      },
    ]
  }
  return []
}

const card = 'bg-white dark:bg-slate-900 border rounded-2xl transition-all'

export default function CoursesView() {
  const navigate = useNavigate()
  const [level, setLevel] = useState<string | null>(null)
  const [classNum, setClassNum] = useState<number | null>(null)
  const [chapterId, setChapterId] = useState<string | null>(null)

  const chapters = classNum != null ? getChapters(classNum) : []
  const lessons = classNum != null && chapterId ? getLessons(classNum, chapterId) : []

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">Khóa học Toán</h2>

      {/* Level */}
      {!level && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              onClick={() => setLevel(l.id)}
              className={`${card} border-slate-200 dark:border-slate-800 hover:border-pink-400 hover:shadow-lg p-6 text-left cursor-pointer`}
            >
              <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">{l.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{l.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* Class */}
      {level && !classNum && (
        <div>
          <button onClick={() => setLevel(null)} className="text-sm text-pink-600 font-bold mb-4">
            ← Chọn cấp học
          </button>
          <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-4">
            Danh sách lớp - Cấp {level}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CLASSES[level].map((c) => (
              <button
                key={c.id}
                onClick={() => setClassNum(c.id)}
                className={`${card} ${
                  c.featured
                    ? 'border-pink-400 ring-2 ring-pink-200 dark:ring-pink-900'
                    : 'border-slate-200 dark:border-slate-800 hover:border-pink-400'
                } p-6 text-left cursor-pointer`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="w-11 h-11 rounded-xl bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 font-bold flex items-center justify-center text-lg">
                    {c.id}
                  </span>
                  {c.featured && (
                    <span className="px-2.5 py-1 rounded-full bg-pink-500 text-white text-[11px] font-bold">
                      Nổi bật
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-lg text-slate-900 dark:text-slate-100">{c.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{c.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chapter */}
      {level && classNum && !chapterId && (
        <div>
          <button onClick={() => setClassNum(null)} className="text-sm text-pink-600 font-bold mb-4">
            ← Chọn lớp
          </button>
          <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-4">
            Toán Lớp {classNum} - Danh sách chương
          </h3>
          <div className="space-y-3">
            {chapters.map((ch) => (
              <button
                key={ch.id}
                disabled={!ch.active}
                onClick={() => setChapterId(ch.id)}
                className={`${card} border-slate-200 dark:border-slate-800 w-full p-5 flex items-center justify-between ${
                  ch.active ? 'hover:border-pink-400 cursor-pointer' : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="text-left">
                  <h4 className="font-bold text-base text-slate-900 dark:text-slate-100">{ch.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{ch.desc}</p>
                </div>
                <span className="text-pink-500">→</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lessons */}
      {level && classNum && chapterId && (
        <div>
          <button onClick={() => setChapterId(null)} className="text-sm text-pink-600 font-bold mb-4">
            ← Chọn chương
          </button>
          <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-4">Danh sách bài học</h3>
          {lessons.length === 0 ? (
            <div className={`${card} border-slate-200 dark:border-slate-800 p-10 text-center`}>
              <p className="text-slate-500 dark:text-slate-400">Chưa có bài học nào trong chương này.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {lessons.map((ls) => (
                <button
                  key={ls.id}
                  disabled={!ls.active}
                  onClick={() => ls.active && navigate(`/lesson/${ls.id}`)}
                  className={`${card} ${
                    ls.active
                      ? 'border-pink-400 cursor-pointer hover:shadow-md'
                      : 'border-slate-200 dark:border-slate-800 opacity-60 cursor-not-allowed'
                  } w-full p-5 flex items-center justify-between gap-4`}
                >
                  <div className="flex items-center gap-4 text-left">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                        ls.active
                          ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {ls.active ? (
                        '📐'
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          ls.active
                            ? 'bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {ls.active ? 'Bài học tương tác 2D' : 'Sắp ra mắt'}
                      </span>
                      <h4
                        className={`font-bold text-lg mt-1 ${
                          ls.active ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {ls.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{ls.desc}</p>
                    </div>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${
                      ls.active ? 'bg-pink-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {ls.active ? 'Vào học' : 'Chưa mở'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
