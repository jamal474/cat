import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { startPWA } from './pwa/install.js'
import { StoreProvider } from './store/StoreContext.jsx'
import { SyncProvider } from './sync/SyncContext.jsx'
import '@fontsource-variable/inter'
import './index.css'

startPWA()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <StoreProvider>
        <SyncProvider>
          <App />
        </SyncProvider>
      </StoreProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
