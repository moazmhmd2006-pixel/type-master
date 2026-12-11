import { Component, type ErrorInfo, type ReactNode } from 'react'

export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('TYPE MASTER error:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="grid min-h-svh place-items-center bg-bg p-6 text-fg">
        <div className="max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-xl">
          <div className="text-4xl">⚠️</div>
          <h1 className="mt-3 text-xl font-bold">حدث خطأ غير متوقع · Something went wrong</h1>
          <p className="mt-2 text-sm text-muted">
            بياناتك لم تتأثر. أعد تحميل الصفحة للمتابعة.
            <br />
            Your data is safe. Reload the page to continue.
          </p>
          <button
            onClick={() => location.reload()}
            className="mt-5 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg"
          >
            Reload · إعادة التحميل
          </button>
        </div>
      </div>
    )
  }
}
