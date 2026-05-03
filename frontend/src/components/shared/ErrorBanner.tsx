interface Props {
  message: string
}

export default function ErrorBanner({ message }: Props) {
  return (
    <div className="rounded-lg bg-red-900/30 border border-red-800 px-4 py-3 text-sm text-red-300">
      <span className="font-medium">Error: </span>{message}
    </div>
  )
}
