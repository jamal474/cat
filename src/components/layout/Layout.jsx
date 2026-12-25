import React from 'react'
import Sidebar from './Sidebar.jsx'
import Toast from './Toast.jsx'
import AppToasts from './AppToasts.jsx'
import { useStore } from '../../store/StoreContext.jsx'

export default function Layout({ children }) {
  const { saveFailed } = useStore()
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {saveFailed && (
          <div className="notice notice-danger" role="alert">
            Your latest changes could not be saved in this browser. Its storage may be full or
            blocked, for example in a private window. Keep this tab open until it&apos;s fixed.
          </div>
        )}
        {children}
      </main>
      <Toast />
      <AppToasts />
    </div>
  )
}
