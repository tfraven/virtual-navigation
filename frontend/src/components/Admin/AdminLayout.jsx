import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Menu, 
  X, 
  LayoutDashboard, 
  MapPin, 
  Users, 
  Settings, 
  LogOut,
  ChevronRight,
  Home
} from 'lucide-react';


const AdminLayout = ({ children, overlayActive = false }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false); // Start closed on mobile
  const { user, logout, isSuperAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Handle responsive sidebar behavior
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true); // Open on desktop
      } else {
        setSidebarOpen(false); // Close on mobile
      }
    };

    // Set initial state
    handleResize();
    
    // Add resize listener
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardRoute = () => {
    if (user?.role === 'superAdmin') return '/super-admin';
    if (user?.role === 'departmentAdmin') return '/department-admin';
    return '/admin';
  };

  const navigationItems = [
    {
      name: 'Dashboard',
      href: getDashboardRoute(),
      icon: <LayoutDashboard size={20} />,
      allowed: true
    },
    {
      name: 'Manage Locations',
      href: '/admin/locations',
      icon: <MapPin size={20} />,
      allowed: true
    },
    {
      name: 'User Management',
      href: '/admin/users',
      icon: <Users size={20} />,
      allowed: isSuperAdmin
    },
    {
      name: 'Profile Settings',
      href: `${getDashboardRoute()}/profile`,
      icon: <Settings size={20} />,
      allowed: true
    }
  ];

  const isActive = (href) => location.pathname === href;

  const layoutClass = "flex min-h-screen";
  const hideNavbar = location.pathname.startsWith('/admin') || location.pathname.startsWith('/super-admin');

  // Ensure children is valid
  if (!children) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`${layoutClass}`}>
        {/* Sidebar */}
        <div className={`bg-white border-r border-gray-200 shadow-lg p-4 transition-all duration-300 overflow-hidden flex-shrink-0 ${
          sidebarOpen 
            ? 'w-[var(--sidebar-width)] min-w-[var(--sidebar-width)]' 
            : 'w-0 min-w-0 opacity-0'
        } fixed md:relative top-0 left-0 h-full z-50 md:z-auto`}>
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">SAU</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-gray-800 truncate">Admin Panel</h2>
              <p className="text-sm text-gray-600 truncate">{user?.name}</p>
            </div>
            {/* Close button - Only show on mobile */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close sidebar"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          <nav className="flex-1 py-6">
            <div className="px-4 mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Navigation
              </p>
            </div>

            <div className="space-y-2 px-2">
              {navigationItems.filter(item => item.allowed).map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`admin-nav-item flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive(item.href)
                      ? 'bg-green-100 text-green-800 border-l-4 border-green-600 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-green-700'
                  }`}
                  onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false); }}
                >
                  {item.icon}
                  <span className="flex-1">{item.name}</span>
                  {isActive(item.href) && <ChevronRight size={16} className="text-green-600" />}
                </Link>
              ))}
            </div>

            <div className="border-t border-gray-200 mt-8 pt-6 px-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">
                Other
              </p>
              <div className="space-y-2">
                <Link
                  to="/"
                  className="admin-nav-item flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-green-700 transition-all duration-200"
                  onClick={() => setSidebarOpen(false)}
                >
                  <Home size={20} />
                  <span className="flex-1">Back to Campus</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="admin-nav-item flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-100 hover:text-red-700 transition-all duration-200 w-full text-left"
                >
                  <LogOut size={20} />
                  <span className="flex-1">Logout</span>
                </button>
              </div>
            </div>
          </nav>

          {/* User Info */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-gray-600 font-medium">
                  {user?.name?.charAt(0) || 'A'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.role === 'superAdmin' ? 'Super Administrator' :
                   user?.role === 'departmentAdmin' ? `${user?.department} Admin` :
                   'Administrator'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className={`admin-content flex-1 min-w-0 transition-all duration-300 ${sidebarOpen ? 'md:ml-[var(--sidebar-width)]' : 'md:ml-0'}`}>
          {/* Topbar - Only show on mobile */}
          <div className={`admin-topbar md:hidden`}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="sidebar-toggle"
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-lg font-semibold text-gray-800">Admin Panel</h1>
            <div className="w-8" />
          </div>

          {/* Desktop toggle - Only show on desktop */}
          <div className="hidden md:flex items-center gap-2 p-4 pt-6">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="sidebar-toggle border border-gray-200"
                aria-label="Toggle sidebar"
              >
                <Menu size={20} />
              </button>
            )}
          </div>

          {/* Page Content */}
          <div className="p-4 md:p-8">
            {children}
          </div>
        </div>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}
      </div>
    </>
  );
};

export default AdminLayout;