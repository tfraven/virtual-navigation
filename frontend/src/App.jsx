import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Home from './pages/Home';
import CampusMap from './pages/CampusMap';
import LocationDetails from './pages/LocationDetails';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import AdminDashboard from './pages/Admin/AdminDashboard';
import SuperAdminDashboard from './pages/Admin/SuperAdminDashboard';
import DepartmentAdminDashboard from './pages/Admin/DepartmentAdminDashboard';
import ManageLocations from './pages/Admin/ManageLocations';
import ManageUsers from './pages/Admin/ManageUsers';
import Profile from './pages/Profile';
import About from './pages/About';
import Contact from './pages/Contact';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import ScrollToTopButton from './components/Layout/ScrollToTopButton.jsx';
import DatabaseKeepAlive from './components/DatabaseKeepAlive';
import './App.css';

function LayoutWithOptionalChrome({ children }) {
  const location = useLocation();
  const path = (location.pathname || '/').replace(/\/+$/, '') || '/';
  const hideAllChrome = path.startsWith('/signup'); // Signup is fully isolated
  // Hide Navbar on all Admin routes (including subpaths)
  const hideNavbarOnly = path.startsWith('/admin') || path.startsWith('/super-admin') || path.startsWith('/department-admin');
  
  
  return (
    <div className={`min-h-screen flex flex-col ${hideAllChrome ? 'bg-transparent' : 'bg-gray-50'}`}>
      {!hideAllChrome && !hideNavbarOnly && <Navbar />}
      <main className={`flex-1 ${hideAllChrome ? 'p-0 m-0 bg-transparent' : ''}`}>{children}</main>
      {!hideAllChrome && <Footer />}
      {!hideAllChrome && <ScrollToTopButton />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <DatabaseKeepAlive />
      <Router>
        <LayoutWithOptionalChrome>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/campus-map" element={<CampusMap />} />
            <Route path="/location/:id" element={<LocationDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Routes */}
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />

            {/* Admin/SuperAdmin Profile Routes to keep Navbar hidden by path */}
            <Route path="/admin/profile" element={
              <ProtectedRoute requiredRole="admin">
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/super-admin/profile" element={
              <ProtectedRoute requiredRole="superAdmin">
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/department-admin/profile" element={
              <ProtectedRoute requiredRole="departmentAdmin">
                <Profile />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />

            <Route path="/super-admin" element={
              <ProtectedRoute requiredRole="superAdmin">
                <SuperAdminDashboard />
              </ProtectedRoute>
            } />

            <Route path="/department-admin" element={
              <ProtectedRoute requiredRole="departmentAdmin">
                <DepartmentAdminDashboard />
              </ProtectedRoute>
            } />

            <Route path="/admin/locations" element={
              <ProtectedRoute requiredRole="admin">
                <ManageLocations />
              </ProtectedRoute>
            } />

            <Route path="/admin/users" element={
              <ProtectedRoute requiredRole="superAdmin">
                <ManageUsers />
              </ProtectedRoute>
            } />
          </Routes>
        </LayoutWithOptionalChrome>
      </Router>
    </AuthProvider>
  );
}

export default App;