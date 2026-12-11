import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import TestPage from './pages/TestPage'
import Library from './pages/Library'
import Levels from './pages/Levels'
import Daily from './pages/Daily'
import Play from './pages/Play'
import Auth from './pages/Auth'
import Settings from './pages/Settings'
import Profile from './pages/Profile'

// Charts-heavy and admin pages are split out of the main bundle.
const Stats = lazy(() => import('./pages/Stats'))
const Admin = lazy(() => import('./pages/Admin'))


declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

// Send a page_view for the initial screen and every in-app navigation.
function AnalyticsPageView() {
  const location = useLocation()

  useEffect(() => {
    window.gtag?.('event', 'page_view', {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    })
  }, [location.pathname, location.search])

  return null
}

function Loading() {
  return <div className="grid min-h-[40vh] place-items-center text-sm text-muted">…</div>
}

// re-mount on every navigation to /test so clicking the nav link always returns to the setup screen
function TestRoute() {
  const loc = useLocation()
  return <TestPage key={loc.key} />
}

function AdminGuard() {
  const { user, authReady } = useApp()
  if (!authReady) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />
  // logged in but not an admin: never bounce through /login (that would loop back here)
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return (
    <Suspense fallback={<Loading />}>
      <Admin />
    </Suspense>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <AnalyticsPageView />
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="test" element={<TestRoute />} />
              <Route path="play" element={<Play />} />
              <Route path="library" element={<Library />} />
              <Route path="levels" element={<Levels />} />
              <Route path="daily" element={<Daily />} />
              <Route
                path="stats"
                element={
                  <Suspense fallback={<Loading />}>
                    <Stats />
                  </Suspense>
                }
              />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
              <Route path="admin" element={<AdminGuard />} />
              <Route path="login" element={<Auth mode="login" />} />
              <Route path="register" element={<Auth mode="register" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  )
}
