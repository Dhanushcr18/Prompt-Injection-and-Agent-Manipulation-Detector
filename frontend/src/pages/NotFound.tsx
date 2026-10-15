import { Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft, Terminal } from 'lucide-react'

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-danger/10 border border-danger/30 flex items-center justify-center text-danger mb-2">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <span className="badge-block font-mono text-xs">404 ROUTE NOT FOUND</span>
      <h1 className="font-anton text-4xl text-white tracking-wider">
        ANOMALOUS TRAFFIC DETECTED
      </h1>
      <p className="text-zinc-400 font-mono text-xs max-w-md">
        The requested endpoint does not exist within PromptSentinel defensive topology.
      </p>
      <Link to="/" className="btn-accent text-xs py-2 px-5 inline-flex items-center gap-2 font-bold mt-2">
        <ArrowLeft className="w-4 h-4" /> Return to Security Command Center
      </Link>
    </div>
  )
}
