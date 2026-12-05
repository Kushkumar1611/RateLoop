
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'

import ProtectedRoute from './components/common/ProtectedRoute'
import PublicRoute from './components/common/PublicRoute'

import Home from './pages/public/Home'
import Login from './pages/public/Login'
import Register from './pages/public/Register'

import AdminDashboard from './pages/admin/AdminDashboard'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import BusinessProfile from './pages/owner/BusinessProfile'
import BusinessManagement from './pages/admin/BusinessManagement'
import QRCodePage from './pages/owner/QRCodePage'
import CustomerReview from './pages/public/CustomerReview'
import ReviewsDashboard from './pages/owner/ReviewsDashboard'
import AdminReviews from './pages/admin/AdminReviews'
import OwnerManagement from './pages/admin/OwnerManagement'
import AccountSettings from './pages/owner/AccountSettings'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Public website */}
          <Route path="/" element={<Home />} />

          {/* Public customer review */}
          <Route
            path="/review/:qrCodeId"
            element={<CustomerReview />}
          />

          {/* Login and registration */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Admin protected pages */}
          <Route
            element={<ProtectedRoute allowedRoles={['admin']} />}
          >
            <Route
              path="/admin"
              element={<Navigate to="/admin/home" replace />}
            />

            <Route
              path="/admin/home"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/owners"
              element={<OwnerManagement />}
            />

            <Route
              path="/admin/businesses"
              element={<BusinessManagement />}
            />

            <Route
              path="/admin/reviews"
              element={<AdminReviews />}
            />
          </Route>

          {/* Owner protected pages */}
          <Route
            element={<ProtectedRoute allowedRoles={['owner']} />}
          >
            <Route
              path="/owner"
              element={<Navigate to="/owner/home" replace />}
            />
            
            <Route
              path="/owner/account"
              element={<AccountSettings />}
            />

            <Route
              path="/owner/home"
              element={<OwnerDashboard />}
            />

            <Route
              path="/owner/business"
              element={<BusinessProfile />}
            />

            <Route
              path="/owner/qr-code"
              element={<QRCodePage />}
            />

            <Route
              path="/owner/reviews"
              element={<ReviewsDashboard />}
            />
          </Route>

          {/* Unknown routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
