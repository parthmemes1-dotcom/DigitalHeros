import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import AdminRoute from '@/components/AdminRoute'
import Navbar from '@/components/Navbar'

// Pages
import Home         from '@/pages/Home'
import Login        from '@/pages/Login'
import Register     from '@/pages/Register'
import Dashboard    from '@/pages/Dashboard'
import Scores       from '@/pages/Scores'
import DrawHistory  from '@/pages/DrawHistory'
import Subscribe    from '@/pages/Subscribe'
import Settings     from '@/pages/Settings'
import Charities      from '@/pages/Charities'
import CharityDetail  from '@/pages/CharityDetail'

// Admin
import AdminLayout    from '@/pages/admin/AdminLayout'
import AdminUsers     from '@/pages/admin/AdminUsers'
import AdminDraw      from '@/pages/admin/AdminDraw'
import AdminCharities from '@/pages/admin/AdminCharities'
import AdminWinners   from '@/pages/admin/AdminWinners'
import AdminReports   from '@/pages/admin/AdminReports'

import '@/styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/"           element={<Home />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />
          <Route path="/charities"      element={<Charities />} />
          <Route path="/charities/:id"  element={<CharityDetail />} />

          {/* Protected */}
          <Route path="/dashboard"  element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/scores"     element={<ProtectedRoute><Scores /></ProtectedRoute>} />
          <Route path="/draws"      element={<ProtectedRoute><DrawHistory /></ProtectedRoute>} />
          <Route path="/subscribe"  element={<ProtectedRoute><Subscribe /></ProtectedRoute>} />
          <Route path="/settings"   element={<ProtectedRoute><Settings /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<Navigate to="users" replace />} />
            <Route path="users"      element={<AdminUsers />} />
            <Route path="draw"       element={<AdminDraw />} />
            <Route path="charities"  element={<AdminCharities />} />
            <Route path="winners"    element={<AdminWinners />} />
            <Route path="reports"    element={<AdminReports />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
