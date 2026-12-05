import type React from 'react'

export function XIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

interface Props {
  title: string
  accent?: string
  icon?: React.ReactNode
  onClose: () => void
  children: React.ReactNode
  maxWidth?: string
  zIndex?: string
}

export default function PanelShell({
  title,
  accent = 'text-amber-400',
  icon,
  onClose,
  children,
  maxWidth = 'max-w-md',
  zIndex = 'z-50',
}: Props) {
  return (
    <div className={`absolute inset-0 ${zIndex} flex items-center justify-center p-4 bg-slate-950/30 dark:bg-slate-950/50`}>
      <div className={`bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700/80 p-6 rounded-2xl shadow-2xl backdrop-blur-md w-full ${maxWidth}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-sm font-bold ${accent} tracking-wider uppercase flex items-center gap-2`}>
            {icon}
            {title}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <XIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
