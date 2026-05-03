import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
}

export default function Shell({ children }: Props) {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      <header className="px-6 py-4 border-b border-gray-800 shrink-0">
        <h1 className="text-xl font-semibold tracking-tight">Public Transport Planner</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          AI-powered route analysis for UK towns and cities
        </p>
      </header>
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}
