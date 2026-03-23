import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ConnectGmail from './pages/ConnectGmail'
import ConnectOutlook from './pages/ConnectOutlook'
import ConnectWhatsApp from './pages/ConnectWhatsApp'
import Dashboard from './pages/Dashboard'
import GmailSuccess from './pages/GmailSuccess'
import OutlookSuccess from './pages/OutlookSuccess'
import IntegrationsPage from './pages/IntegrationsPage'


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/gmail" replace />} />
          <Route path="gmail" element={<ConnectGmail />} />
          <Route path="outlook" element={<ConnectOutlook />} />
          <Route path="whatsapp" element={<ConnectWhatsApp />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
        </Route>
        <Route path="/gmail/success" element={<GmailSuccess />} />
        <Route path="/outlook/success" element={<OutlookSuccess />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
