import { useState, useEffect, useRef } from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { isApproxRatio, hasEqualMeaning, hasNotEqualMeaning, hasProportionText, gradeProof, gradeFillBlank } from '../../lib/grading'
import { recordMistake } from '../../lib/mistakes'
import type { TabPractice, ProofPart, FillBlankSlot } from '../../types'

interface Props {
  practice: TabPractice
  onClose: () => void
  onDone: () => void
}

function parseTarget(answer: string): number {
  const m = answer.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/)
  if (m) return parseFloat(m[1]) / parseFloat(m[2])
  return parseFloat(answer.replace(',', '.'))
}

function ErrorBox({ text }: { text: string }) {
  return (
    <div className="p-3 rounded-xl text-[11px] font-semibold border leading-relaxed bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30">
      {text}
    </div>
  )
}

function SuccessBox({ title, text }: { title: string; text: string }) {
  return (
    <div className="p-3 rounded-xl text-[11px] font-semibold border leading-relaxed bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40">
      <span className="font-black">{title}</span> {text}
    </div>
  )
}

export default function PracticeModal({ practice, onClose, onDone }: Props) {
  const addError = useLesson((s) => s.addError)
  const showToast = useGeometry((s) => s.showToast)
  const [values, setValues] = useState<Record<string, string>>({})
  const [compareChoices, setCompareChoices] = useState<Record<string, number>>({})
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [nameSegValue, setNameSegValue] = useState('')
  const [timerHint, setTimerHint] = useState<string | null>(null)
  const [specialHint, setSpecialHint] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (feedback?.type === 'success') {
      const t = setTimeout(() => {
        onDone()
        onClose()
      }, 5000)
      return () => clearTimeout(t)
    }
  }, [feedback])

  useEffect(() => {
    if (practice.kind === 'nameSegments' && practice.nameSegments?.timerHint) {
      timerRef.current = setTimeout(() => {
        setTimerHint(practice.nameSegments!.timerHint!.message)
      }, practice.nameSegments.timerHint.seconds * 1000)
      return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    }
  }, [practice.kind, practice.nameSegments])

  const errorKey = practice.id as 'p1' | 'p2' | 'p3'

  function setVal(key: string, val: string) {
    setValues((prev) => ({ ...prev, [key]: val }))
  }

  function submitRatio() {
    const items = practice.ratioItems!
    const results = items.map((item) => isApproxRatio(values[`r${item.label[0]}`] ?? '', parseTarget(item.answer)))
    if (results.every(Boolean)) {
      setFeedback({ type: 'success', text: `${practice.successTitle} ${practice.successText}` })
    } else {
      const wrongIdx = results.findIndex((r) => !r)
      const item = items[wrongIdx]
      addError(errorKey, { input: values[`r${item.label[0]}`] ?? '', reason: item.hint })
      recordMistake(`${practice.title} (${item.label})`, values[`r${item.label[0]}`] ?? '', item.hint)
      setFeedback({ type: 'error', text: `Gợi ý từ giáo viên: ${item.hint}` })
    }
  }

  function submitCompare() {
    const items = practice.compareItems!
    const hasChoice = items.some((item) => item.choiceOptions)
    if (hasChoice) {
      const results = items.map((item) => {
        const idx = compareChoices[item.label[0]] ?? -1
        if (idx === -1) return false
        return item.expected === 'equal' ? idx === 0 : idx === 1
      })
      if (results.every(Boolean)) {
          setFeedback({ type: 'success', text: `${practice.successTitle} ${practice.successText}` })
      } else {
        const wrongIdx = results.findIndex((r) => !r)
        const item = items[wrongIdx]
        const chosen = compareChoices[item.label[0]] ?? -1
        const chosenText = chosen >= 0 ? item.choiceOptions![chosen] : 'Chưa chọn'
        addError(errorKey, { input: chosenText, reason: item.hint })
        recordMistake(`${practice.title} (${item.label})`, chosenText, item.hint)
        setFeedback({ type: 'error', text: `Gợi ý: ${item.hint}` })
      }
      return
    }
    const results = items.map((item) => {
      const v = values[`c${item.label[0]}`] ?? ''
      if (item.expected === 'equal') {
        const prop = item.proportion ? hasProportionText(v, item.proportion[0], item.proportion[1], item.proportion[2], item.proportion[3]) : true
        return hasEqualMeaning(v) && prop
      }
      return hasNotEqualMeaning(v) && !hasEqualMeaning(v)
    })
    if (results.every(Boolean)) {
      setFeedback({ type: 'success', text: `${practice.successTitle} ${practice.successText}` })
    } else {
      const wrongIdx = results.findIndex((r) => !r)
      const item = items[wrongIdx]
      addError(errorKey, { input: values[`c${item.label[0]}`] ?? '', reason: item.hint })
      recordMistake(`${practice.title} (${item.label})`, values[`c${item.label[0]}`] ?? '', item.hint)
      setFeedback({ type: 'error', text: `Gợi ý: ${item.hint}` })
    }
  }

  function submitProof() {
    const result = gradeProof(values)
    if (result.allCorrect) {
      setFeedback({ type: 'success', text: `${practice.successTitle} ${practice.successText}` })
    } else {
      addError(errorKey, { input: Object.values(values).join(' | '), reason: result.reason ?? 'Chưa chính xác.' })
      recordMistake(practice.title, Object.values(values).join(' | '), result.reason ?? 'Chưa chính xác.')
      setFeedback({ type: 'error', text: `Gợi ý: ${result.reason ?? 'Em hãy kiểm tra lại từng ô trống nhé!'}` })
    }
  }

  function submitNameSegments() {
    const config = practice.nameSegments!
    const answer = nameSegValue.replace(/\s/g, '').toLowerCase()
    const allFound = config.expected.every((seg) => answer.includes(seg.toLowerCase()))
    if (allFound) {
      setFeedback({ type: 'success', text: `${practice.successTitle} ${practice.successText}` })
      return
    }
    // Check special hints
    if (config.specialHints) {
      for (const sh of config.specialHints) {
        if (sh.trigger.some((t) => answer.includes(t.toLowerCase()))) {
          setSpecialHint(sh.message)
          return
        }
      }
    }
    const missing = config.expected.filter((seg) => !answer.includes(seg.toLowerCase()))
    const hint = config.hint ?? `Em còn thiếu: ${missing.join(', ')}. Hãy thử lại nhé!`
    addError(errorKey, { input: nameSegValue, reason: hint })
    recordMistake(practice.title, nameSegValue, hint)
    setFeedback({ type: 'error', text: hint })
  }

  function submitFillBlank() {
    const config = practice.fillBlank!
    const result = gradeFillBlank(values, config.lines)
    if (result.allCorrect) {
      setFeedback({ type: 'success', text: `${practice.successTitle} ${practice.successText}` })
    } else {
      const hint = result.firstWrong?.hint ?? 'Em hãy kiểm tra lại từng ô trống nhé!'
      addError(errorKey, { input: Object.values(values).join(' | '), reason: hint })
      recordMistake(practice.title, Object.values(values).join(' | '), hint)
      setFeedback({ type: 'error', text: `Gợi ý: ${hint}` })
    }
  }

  function renderProofLine(lineIdx: number, parts: ProofPart[]) {
    return (
      <div key={lineIdx} className="flex flex-wrap items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200">
        {parts.map((part, i) =>
          't' in part ? (
            <span key={i} className="font-medium">{part.t}</span>
          ) : (
            <input
              key={i}
              value={values[part.s] ?? ''}
              onChange={(e) => setVal(part.s, e.target.value)}
              placeholder="?"
              className="w-16 px-2 py-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-slate-100 font-mono text-center focus:outline-none focus:border-emerald-500"
            />
          ),
        )}
      </div>
    )
  }

  return (
    <PanelShell title={practice.title} accent="text-emerald-400" onClose={onClose} maxWidth="max-w-lg">
      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium mb-4">{practice.text}</p>

      {practice.kind === 'ratio' && (
        <div className="space-y-3">
          {practice.ratioItems!.map((item) => (
            <div key={item.label[0]} className="flex items-center gap-2">
              <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold shrink-0 flex-1">{item.label}</span>
              <input
                value={values[`r${item.label[0]}`] ?? ''}
                onChange={(e) => setVal(`r${item.label[0]}`, e.target.value)}
                placeholder="Nhập đáp án (VD: 1/2)..."
                className="w-32 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-mono text-center focus:outline-none focus:border-emerald-500"
              />
            </div>
          ))}
          <button onClick={submitRatio} className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition-all">
            Kiểm tra
          </button>
        </div>
      )}

      {practice.kind === 'compare' && (
        <div className="space-y-3">
          {practice.compareItems!.map((item) => (
            <div key={item.label[0]} className="space-y-1">
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">{item.label}</p>
              {item.choiceOptions ? (
                <div className="grid grid-cols-2 gap-2">
                  {item.choiceOptions.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => setCompareChoices((prev) => ({ ...prev, [item.label[0]]: i }))}
                      className={`py-2 px-3 rounded-xl font-bold text-xs transition-all border ${
                        compareChoices[item.label[0]] === i
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  value={values[`c${item.label[0]}`] ?? ''}
                  onChange={(e) => setVal(`c${item.label[0]}`, e.target.value)}
                  placeholder={item.formatHint ?? 'So sánh & viết tỉ lệ thức (nếu có)...'}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              )}
            </div>
          ))}
          <button onClick={submitCompare} className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition-all">
            Kiểm tra
          </button>
        </div>
      )}

      {practice.kind === 'proof' && (
        <div className="space-y-4">
          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            {practice.proof!.lines.map((line, i) => renderProofLine(i, line.parts))}
          </div>
          <button onClick={submitProof} className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition-all">
            Kiểm tra
          </button>
        </div>
      )}

      {practice.kind === 'nameSegments' && (
        <div className="space-y-3">
          <input
            value={nameSegValue}
            onChange={(e) => { setNameSegValue(e.target.value); setSpecialHint(null) }}
            placeholder="Gõ tên các đoạn thẳng (VD: HK, HI, IK)..."
            className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
          />
          {timerHint && (
            <div className="p-3 rounded-xl text-[11px] font-semibold border leading-relaxed bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/30">
              💡 Gợi ý: {timerHint}
            </div>
          )}
          {specialHint && (
            <div className="p-3 rounded-xl text-[11px] font-semibold border leading-relaxed bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/30">
              💡 {specialHint}
            </div>
          )}
          <button onClick={submitNameSegments} className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition-all">
            Kiểm tra
          </button>
        </div>
      )}

      {practice.kind === 'fillBlank' && (
        <div className="space-y-4">
          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            {practice.fillBlank!.lines.map((line, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200">
                {line.parts.map((part, j) =>
                  't' in part ? (
                    <span key={j} className="font-medium">{part.t}</span>
                  ) : (
                    <input
                      key={j}
                      value={values[part.s.key] ?? ''}
                      onChange={(e) => setVal(part.s.key, e.target.value)}
                      placeholder={part.s.placeholder ?? '?'}
                      className={`${part.s.width ?? 'w-20'} px-2 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 font-mono text-center focus:outline-none focus:border-emerald-500`}
                    />
                  ),
                )}
              </div>
            ))}
          </div>
          <button onClick={submitFillBlank} className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition-all">
            Kiểm tra
          </button>
        </div>
      )}

      {feedback && (
        <div className="mt-4">
          {feedback.type === 'success' ? <SuccessBox title={practice.successTitle} text={practice.successText} /> : <ErrorBox text={feedback.text} />}
        </div>
      )}
    </PanelShell>
  )
}
