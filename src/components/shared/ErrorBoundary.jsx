import React from 'react'

/** Shows a way out instead of a blank page when something breaks. */
export default class ErrorBoundary extends React.Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error(error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="card welcome">
        <h2>Something went wrong</h2>
        <p>
          Your data is safe in this browser. Reloading usually fixes this, for example after the
          app was updated while this tab was open.
        </p>
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
        </div>
      </div>
    )
  }
}
