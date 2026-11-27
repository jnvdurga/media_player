import { Component, type ErrorInfo, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(error, info) }
  render() {
    if (this.state.hasError) return <main className="fatal-error"><h1>Something went wrong</h1><p>Please refresh the page and try again.</p><button onClick={() => location.reload()}>Refresh</button></main>
    return this.props.children
  }
}
