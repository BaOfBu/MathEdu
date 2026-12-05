import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'
import type { ApiPost } from '../../types'

declare global {
  interface Window {
    MathJax?: { typesetPromise?: (els?: Element[]) => Promise<void> }
  }
}

const inputCls =
  'w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400'

function NewPostModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [hashtags, setHashtags] = useState('')
  const [content, setContent] = useState('')
  const [image, setImage] = useState<string | undefined>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setImage(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.createPost({ title, hashtags, content, image })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-3"
      >
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Đăng bài thảo luận</h3>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề" className={inputCls} />
        <input value={hashtags} onChange={(e) => setHashtags(e.target.value)} placeholder="Hashtag (VD: #ToanHoc)" className={inputCls} />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Nội dung bài viết (hỗ trợ toán học với $...$)"
          rows={4}
          className={inputCls}
        />
        <div className="flex items-center gap-3">
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300"
          >
            📎 Đính kèm ảnh
          </button>
          {image && <span className="text-xs text-slate-500">Đã chọn ảnh</span>}
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300">
            Đóng
          </button>
          <button type="submit" disabled={busy} className="flex-1 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white text-sm font-bold">
            Đăng bài
          </button>
        </div>
      </form>
    </div>
  )
}

export default function Forum() {
  const [posts, setPosts] = useState<ApiPost[]>([])
  const [showNew, setShowNew] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const { posts } = await api.getPosts()
        if (active) setPosts(posts)
      } catch {
        // ignore
      }
    }
    load()
    const timer = setInterval(load, 8000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if (listRef.current) window.MathJax?.typesetPromise?.([listRef.current])
  }, [posts])

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Diễn đàn trao đổi</h2>
        <button
          onClick={() => setShowNew(true)}
          className="px-4 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-sm font-bold"
        >
          + Bài viết mới
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center">
          <p className="text-4xl mb-3">💬</p>
          <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-1">Chưa có bài thảo luận nào</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Hãy là người đầu tiên đặt câu hỏi hoặc chia sẻ kiến thức Toán học!</p>
        </div>
      ) : (
        <div ref={listRef} className="space-y-4">
          {posts.map((p) => (
            <article key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 text-white font-bold flex items-center justify-center">
                    {(p.authorName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{p.authorName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {p.authorRole} • {new Date(p.createdAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-pink-600 dark:text-pink-400">{p.hashtags}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{p.title}</h3>
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300">{p.content}</p>
              {p.image && <img src={p.image} alt="Ảnh đính kèm" className="rounded-xl max-h-80 object-contain border border-slate-200 dark:border-slate-800 mt-2" />}
            </article>
          ))}
        </div>
      )}

      {showNew && <NewPostModal onClose={() => setShowNew(false)} />}
    </div>
  )
}
