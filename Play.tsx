import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import type { TestConfig } from '../lib/types'
import Runner from '../components/Runner'

/** Generic runner page: other pages navigate here with a TestConfig in router state. */
export default function Play() {
  const loc = useLocation()
  const nav = useNavigate()
  const st = loc.state as { config?: TestConfig; back?: string } | null
  if (!st?.config) return <Navigate to="/test" replace />
  const back = st.back ?? '/dashboard'
  return <Runner key={loc.key} config={st.config} onExit={() => nav(back)} />
}
