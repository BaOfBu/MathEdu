import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'

interface Msg {
  role: 'user' | 'assistant'
  text: string
  attachment?: string
}

const SYSTEM_PROMPT =
  'Bạn là EduBot, trợ giảng Toán học của MathEdu. Hãy trả lời các câu hỏi của học sinh về Toán (đặc biệt là Đoạn thẳng tỉ lệ, Định lí Thalès thuận và đảo, và cách thao tác trên bảng vẽ hình học) một cách ngắn gọn, dễ hiểu và thân thiện. Khi cần, hãy dùng ký hiệu toán học viết trong $...$.'

declare global {
  interface Window {
    MathJax?: { typesetPromise?: (els?: Element[]) => Promise<void> }
  }
}

export default function AiTutor() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      text: 'Chào em! Cô là EduBot — trợ giảng Toán học của MathEdu. Em có thể hỏi cô về Đoạn thẳng tỉ lệ, Định lí Thalès thuận, Định lí Thalès đảo hoặc cách thao tác trên bảng vẽ hình học nhé!',
    },
  ])
  const [input, setInput] = useState('')
  const [attachment, setAttachment] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (boxRef.current) {
      window.MathJax?.typesetPromise?.([boxRef.current])
      boxRef.current.scrollTop = boxRef.current.scrollHeight
    }
  }, [messages])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text && !attachment) return
    const userMsg: Msg = { role: 'user', text, attachment: attachment ?? undefined }
    const history = [...messages, userMsg]
    setMessages(history)
    setInput('')
    setAttachment(null)
    setBusy(true)
    try {
      const { reply } = await api.chat(SYSTEM_PROMPT, history.map((m) => ({ role: m.role, text: m.text })))
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Xin lỗi, có lỗi xảy ra: ${err instanceof Error ? err.message : 'Không thể gọi trợ giảng AI.'}` },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col p-4 md:p-6">
      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mb-4">Trợ giảng AI Toán học</h2>

      <div ref={boxRef} className="flex-1 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-pink-500 text-white'
                  : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              {m.attachment && (
                <div className={`text-[11px] mb-1 ${m.role === 'user' ? 'opacity-80' : 'text-slate-500'}`}>📎 {m.attachment}</div>
              )}
              <div dangerouslySetInnerHTML={{ __html: m.text.replace(/</g, '&lt;').replace(/>/g, '&gt;') }} />
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-500">
              EduBot đang trả lời...
            </div>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="mt-3 flex items-center gap-2">
        <label className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-500 cursor-pointer">
          📎
          <input
            type="file"
            className="hidden"
            onChange={(e) => setAttachment(e.target.files?.[0]?.name ?? null)}
          />
        </label>
        {attachment && <span className="text-xs text-slate-500 truncate max-w-[120px]">{attachment}</span>}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi của em..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
        />
        <button
          type="submit"
          disabled={busy}
          className="px-5 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white text-sm font-bold"
        >
          Gửi
        </button>
      </form>
    </div>
  )
}
