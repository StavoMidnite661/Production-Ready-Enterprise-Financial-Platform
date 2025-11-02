import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Layout Components
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import MobileMenu from './components/layout/MobileMenu'

// Page Components
import Dashboard from './pages/Dashboard'
import Wallet from './pages/Wallet'
import Transactions from './pages/Transactions'
import Payments from './pages/Payments'
import Compliance from './pages/Compliance'
import Integrations from './pages/Integrations'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'

// Hooks and Services
import { useAppStore } from './store/appStore'
import { wsService } from './services/api'

// Context Providers
import { WalletProvider } from './contexts/WalletContext'
import { WebSocketProvider } from './contexts/WebSocketContext'

// Styles
import './App.css'

function App() {
  const { wallet, sidebarOpen, connectionStatus, setLoading } = useAppStore()

  useEffect(() => {
    // Initialize WebSocket connection
    wsService.connect()

    // Set up WebSocket event listeners
    wsService.subscribe('connection', (data) => {
      console.log('WebSocket status:', data.status)
    })

    wsService.subscribe('transaction_update', (data) => {
      console.log('Transaction update:', data)
    })

    wsService.subscribe('compliance_alert', (data) => {
      console.log('Compliance alert:', data)
    })

    // Cleanup on unmount
    return () => {
      wsService.disconnect()
    }
  }, [])

  useEffect(() => {
    // Set loading based on connection status
    setLoading(connectionStatus === 'connecting')
  }, [connectionStatus, setLoading])

  // Show login page if no wallet connected
  if (!wallet && connectionStatus !== 'connecting') {
    return (
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
        </div>
      </Router>
    )
  }

  return (
    <WalletProvider>
      <WebSocketProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 flex">
            {/* Desktop Sidebar */}
            <div className={`hidden lg:flex lg:flex-shrink-0 ${sidebarOpen ? 'lg:w-64' : 'lg:w-16'}`}>
              <div className="flex flex-col w-full">
                <Sidebar />
              </div>
            </div>

            {/* Mobile Sidebar */}
            <div className="lg:hidden">
              <MobileMenu />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Header */}
              <Header />

              {/* Page Content */}
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
                <div className="container mx-auto px-4 py-6">
                  <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/wallet" element={<Wallet />} />
                    <Route path="/transactions" element={<Transactions />} />
                    <Route path="/payments" element={<Payments />} />
                    <Route path="/compliance" element={<Compliance />} />
                    <Route path="/integrations" element={<Integrations />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </div>
              </main>
            </div>
          </div>

          {/* Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                style: {
                  background: '#10B981',
                },
              },
              error: {
                duration: 5000,
                style: {
                  background: '#EF4444',
                },
              },
            }}
          />
        </Router>
      </WebSocketProvider>
    </WalletProvider>
  )
}

export default App
