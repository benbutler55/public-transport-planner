interface Props {
  onClick: () => void
  loading: boolean
  disabled: boolean
}

export default function AnalyseButton({ onClick, loading, disabled }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="shrink-0 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors"
    >
      {loading ? 'Analysing…' : 'Analyse'}
    </button>
  )
}
