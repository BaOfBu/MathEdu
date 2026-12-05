import { useState } from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { calculateSide, detectOperator, removeAccents, CALC_MATCH } from '../../lib/grading'
import { recordMistake } from '../../lib/mistakes'

const OPERATORS = ['+', '-', 'x', '/', 'C']

type Interaction = 'div1' | 'div2' | 'iso1' | 'iso2' | null

interface CheckFeedback {
  text: string
  tone: 'hint' | 'normal' | 'warn'
}

export default function CalculatorPanel({ onClose }: { onClose: () => void }) {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const [activeInput, setActiveInput] = useState<'left' | 'right'>('left')
  const [checkFeedback, setCheckFeedback] = useState<CheckFeedback | null>(null)
  const [interaction, setInteraction] = useState<Interaction>(null)
  const [answer, setAnswer] = useState('')

  const points = useGeometry((s) => s.points)
  const calcError = useLesson((s) => s.calcError)
  const calcDone = useLesson((s) => s.calcDone)
  const openModal = useLesson((s) => s.openModal)
  const showToast = useGeometry((s) => s.showToast)

  const resLeft = calculateSide(left, points)
  const resRight = calculateSide(right, points)

  function appendOp(val: string) {
    const setter = activeInput === 'left' ? setLeft : setRight
    setter((prev) => (val === 'C' ? '' : prev + ' ' + val + ' '))
  }

  function check() {
    const op = detectOperator(left, right)
    const valL = resLeft
    const valR = resRight
    setInteraction(null)
    setAnswer('')

    if (!left.trim() && !right.trim()) {
      setCheckFeedback({ text: 'Gợi ý: Nhập phép toán (+, -, x, /) giữa các đoạn tương ứng trên hình để khám phá định lý nhé!', tone: 'hint' })
      return
    }
    if (op !== '/' && op !== null && valL === valR && valL !== '---' && valL !== '0') {
      setCheckFeedback({ text: 'Bạn thấy hai kết quả này có gì đặc biệt không?', tone: 'normal' })
      setInteraction('iso1')
      return
    }
    if (op === '+') {
      setCheckFeedback({ text: 'Có vẻ 2 kết quả chưa liên quan nhau lắm, hãy thử lại phép toán khác nhé!', tone: 'normal' })
    } else if (op === '-') {
      setCheckFeedback({ text: 'Có vẻ đây chưa phải là kết quả mình mong muốn, bạn hãy thử dùng phép nhân xem sao.', tone: 'normal' })
    } else if (op === 'x') {
      setCheckFeedback({ text: 'Vậy là phép toán nhân cũng chưa đúng lắm nhỉ, còn phép toán nào mình chưa sử dụng không?', tone: 'normal' })
    } else if (op === '/') {
      setCheckFeedback({ text: 'Bạn thấy hai kết quả này có gì đặc biệt không?', tone: 'normal' })
      setInteraction('div1')
    } else {
      setCheckFeedback({ text: 'Vui lòng nhập phép toán (+, -, x, /) trên các đoạn thẳng để kiểm tra giả thuyết!', tone: 'normal' })
    }
  }

  function submitInteraction() {
    const ans = answer.trim()
    if (!ans) {
      showToast('Vui lòng điền đáp án của bạn!')
      return
    }
    const clean = removeAccents(ans)
    if (interaction === 'div1') {
      if (CALC_MATCH.equal.test(clean)) {
        setInteraction('div2')
        setAnswer('')
        setCheckFeedback(null)
      } else {
        showToast('Gợi ý: Trị số ở hai vế đang hiển thị như thế nào so với nhau?')
        recordMistake('Hộp tính toán - Bước 1 (chia)', ans, 'Nhận định bước 1 chưa chính xác. Cần phát hiện mối quan hệ (bằng/giống nhau) giữa hai tỷ số khi chia.')
        calcError({ input: ans, reason: 'Nhận định bước 1 chưa chính xác. Cần phát hiện mối quan hệ (bằng/giống nhau) giữa hai tỷ số khi chia.' })
      }
    } else if (interaction === 'div2') {
      if (CALC_MATCH.stillEqual.test(clean)) {
        setInteraction(null)
        calcDone()
        openModal('discovery')
      } else {
        showToast('Gợi ý: Hãy thử kéo D dọc tam giác và quan sát trị số hai vế nhé.')
        recordMistake('Hộp tính toán - Bước 2 (chia)', ans, 'Nhận định bước 2 chưa chính xác. Dù D thay đổi vị trí, tỉ số hai vế vẫn luôn bằng nhau.')
        calcError({ input: ans, reason: 'Nhận định bước 2 chưa chính xác. Dù D thay đổi vị trí, tỉ số hai vế vẫn luôn bằng nhau.' })
      }
    } else if (interaction === 'iso1') {
      if (CALC_MATCH.equal.test(clean)) {
        setInteraction('iso2')
        setAnswer('')
      } else {
        showToast('Gợi ý: Trị số ở hai vế đang hiển thị như thế nào so với nhau?')
        recordMistake('Hộp tính toán - Bước 1 (so sánh)', ans, 'Nhận định bước 1 chưa chính xác. Cần phát hiện sự bằng nhau/giống nhau của hai kết quả.')
        calcError({ input: ans, reason: 'Nhận định bước 1 chưa chính xác. Cần phát hiện sự bằng nhau/giống nhau của hai kết quả.' })
      }
    } else if (interaction === 'iso2') {
      if (CALC_MATCH.notEqual.test(clean)) {
        setInteraction(null)
        setCheckFeedback({ text: 'Vậy phép toán này không phải lúc nào cũng đưa ra hai đáp án giống nhau, bạn hãy thử phép toán khác nhé!', tone: 'warn' })
      } else {
        showToast('Gợi ý: Kéo đỉnh A thay đổi hình dáng tam giác, bạn sẽ thấy kết quả hai vế thay đổi và không còn bằng nhau.')
        recordMistake('Hộp tính toán - Bước 2 (so sánh)', ans, 'Nhận định bước 2 chưa chính xác. Khi đỉnh A thay đổi (hết tam giác cân), hai kết quả phép +, -, x sẽ không còn bằng nhau.')
        calcError({ input: ans, reason: 'Nhận định bước 2 chưa chính xác. Khi đỉnh A thay đổi (hết tam giác cân), hai kết quả phép +, -, x sẽ không còn bằng nhau.' })
      }
    }
  }

  const feedbackTone =
    checkFeedback?.tone === 'hint'
      ? 'text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/40 font-bold'
      : checkFeedback?.tone === 'warn'
        ? 'text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/40 font-bold'
        : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800/60 font-medium'

  return (
    <PanelShell title="Hộp tính toán" onClose={onClose} maxWidth="max-w-xs">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-center">Vế trái</div>
          <input
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            onFocus={() => setActiveInput('left')}
            placeholder="Ví dụ: AD + AB"
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-amber-500 uppercase text-center"
          />
          <div className="bg-slate-100 dark:bg-slate-950 py-2.5 px-2 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-center">
            <div className="text-[9px] text-slate-500 mb-0.5">Kết quả</div>
            <div className="text-base font-black text-amber-500 dark:text-amber-400 truncate">{resLeft}</div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-center">Vế phải</div>
          <input
            value={right}
            onChange={(e) => setRight(e.target.value)}
            onFocus={() => setActiveInput('right')}
            placeholder="Ví dụ: AE + AC"
            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-amber-500 uppercase text-center"
          />
          <div className="bg-slate-100 dark:bg-slate-950 py-2.5 px-2 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-center">
            <div className="text-[9px] text-slate-500 mb-0.5">Kết quả</div>
            <div className="text-base font-black text-amber-500 dark:text-amber-400 truncate">{resRight}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5 mt-4 text-xs font-bold text-slate-700 dark:text-slate-200">
        {OPERATORS.map((op) => (
          <button
            key={op}
            onClick={() => appendOp(op)}
            className={`py-2 rounded-lg active:scale-95 transition-all ${
              op === 'C' ? 'bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/60' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {op}
          </button>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/60 space-y-2.5">
        <button
          onClick={check}
          className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-all active:scale-95 shadow-md shadow-amber-500/10"
        >
          KIỂM TRA
        </button>

        {checkFeedback && (
          <div className={`text-[11px] border p-2.5 rounded-lg leading-relaxed text-center ${feedbackTone}`}>
            {checkFeedback.text}
          </div>
        )}

        {interaction === 'div1' && (
          <div className="space-y-2 pt-1">
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Nhập câu trả lời của bạn tại đây..."
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] text-slate-900 dark:text-slate-100 font-sans focus:outline-none focus:border-amber-500 text-center"
            />
            <button onClick={submitInteraction} className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg text-[11px] transition-all active:scale-95">
              Gửi đáp án
            </button>
          </div>
        )}

        {interaction === 'div2' && (
          <div className="space-y-2 pt-1">
            <div className="text-[11px] text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800/60 p-2.5 rounded-lg leading-relaxed text-center font-medium font-sans">
              Chính xác! Nhưng nếu điểm D thay đổi vị trí thì hai kết quả đó có còn giống nhau nữa hay không? Bạn hãy sử dụng chức năng di chuyển, kéo thả điểm D trên đoạn AB để kiểm tra nhé.
            </div>
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Vẫn bằng nhau? Không bằng nhau?..."
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] text-slate-900 dark:text-slate-100 font-sans focus:outline-none focus:border-amber-500 text-center"
            />
            <button onClick={submitInteraction} className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg text-[11px] transition-all active:scale-95">
              Gửi đáp án bước 2
            </button>
          </div>
        )}

        {interaction === 'iso1' && (
          <div className="space-y-2 pt-1">
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Nhập câu trả lời của bạn tại đây..."
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] text-slate-900 dark:text-slate-100 font-sans focus:outline-none focus:border-amber-500 text-center"
            />
            <button onClick={submitInteraction} className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg text-[11px] transition-all active:scale-95">
              Gửi đáp án
            </button>
          </div>
        )}

        {interaction === 'iso2' && (
          <div className="space-y-2 pt-1">
            <div className="text-[11px] text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800/60 p-2.5 rounded-lg leading-relaxed text-center font-medium font-sans">
              Đúng nhỉ? Nhưng bạn có thấy tam giác ABC có gì đặc biệt không? Nếu vị trí điểm A thay đổi thì hai kết quả đó có còn giống nhau nữa hay không? Bạn hãy sử dụng chức năng di chuyển, kéo thả điểm A di chuyển bất kì trên màn hình để kiểm tra nhé!
            </div>
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Không giống? Không bằng?..."
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] text-slate-900 dark:text-slate-100 font-sans focus:outline-none focus:border-amber-500 text-center"
            />
            <button onClick={submitInteraction} className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg text-[11px] transition-all active:scale-95">
              Gửi đáp án bước 2
            </button>
          </div>
        )}
      </div>
    </PanelShell>
  )
}
