import { Link } from 'react-router-dom'
import { Button } from '../components/Button'

export function NotFoundPage() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
      <div className="text-sm font-semibold text-slate-900">404</div>
      <div className="mt-2 text-lg font-semibold text-slate-900">
        Page not found
      </div>
      <div className="mt-2 text-sm text-slate-600">
        The page you’re looking for doesn’t exist.
      </div>
      <div className="mt-6">
        <Link to="/">
          <Button variant="secondary">Go to dashboard</Button>
        </Link>
      </div>
    </div>
  )
}

