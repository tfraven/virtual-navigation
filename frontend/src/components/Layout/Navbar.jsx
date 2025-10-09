import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Menu, X, User, LogOut, Settings } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowUserMenu(false);
  };

  const getDashboardLink = () => {
    if (user?.role === 'superAdmin') return '/super-admin';
    if (user?.role === 'departmentAdmin') return '/department-admin';
    return '/admin';
  };

  return (
    <>
      {/* Navbar */}
        <nav className={`${scrolled ? 'bg-white/80 backdrop-blur-md shadow-lg' : 'bg-white/60 backdrop-blur-md shadow'} sticky top-0 z-50 transition-colors`}
          style={{ borderBottom: '1px solid rgba(16, 185, 129, 0.25)' }}>
          <div className="container">
            <div className="flex justify-between items-center py-3">
              {/* Logo */}
              <Link to="/" className="flex items-center gap-3">
                <div className="w-20 h-20 bg-white-600 rounded-lg flex items-center justify-center">
                  <img
                    src="/signup.png"
                    alt="SAU Logo"
                    className="w-15 h-15 object-contain"
                  />
                </div>
                <div>
                  <p className="text-xl font-bold text-green-600">
                    Sindh Agriculture University
                  </p>
                  <p className="text-sm text-gray-600">Virtual Campus Tour</p>
                </div>
              </Link>

              {/* Desktop Menu */}
              <div className="hidden md:flex items-center gap-6">
                <Link
                  to="/"
                  className="relative px-3 py-1 text-lg text-green-600 font-medium 
               transition-all duration-300 ease-in-out
               hover:!text-white hover:bg-green-600 hover:scale-105 hover:shadow-md
               rounded-lg"
                >
                  Home
                </Link>
                <Link
                  to="/campus-map"
                  className="relative px-3 py-1 text-lg text-green-600 font-medium 
               transition-all duration-300 ease-in-out
               hover:!text-white hover:bg-green-600 hover:scale-105 hover:shadow-md
               rounded-lg"
                >
                  Campus Map
                </Link>
                <Link
                  to="/about"
                  className="relative px-3 py-1 text-lg text-green-600 font-medium 
               transition-all duration-300 ease-in-out
               hover:!text-white hover:bg-green-600 hover:scale-105 hover:shadow-md
               rounded-lg"
                >
                  About
                </Link>
                <Link
                  to="/contact"
                  className="relative px-3 py-1 text-lg text-green-600 font-medium 
               transition-all duration-300 ease-in-out
               hover:!text-white hover:bg-green-600 hover:scale-105 hover:shadow-md
               rounded-lg"
                >
                  Contact
                </Link>

                {/* User Menu */}
                {isAuthenticated ? (
                  <div className="relative">
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300
                           ${showUserMenu ? 'bg-green-600 !text-white' : 'text-green-700 border border-green-600 hover:bg-green-600 hover:!text-white'}`}
                    >
                      <User size={20} />
                      <span className="font-medium">{(user.role === 'superAdmin' || user.role === 'departmentAdmin') ? 'Profile' : (user?.name || 'Account')}</span>
                    </button>

                    {/* Dropdown Menu */}
                    {showUserMenu && (
                      <div className="absolute right-0 top-full mt-2 w-52 bg-white/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-200 py-2 z-50">
                        {/* For visitors (non-admin): show name only, no Profile link */}
                        {!(user.role === 'superAdmin' || user.role === 'departmentAdmin') ? (
                          <div className="px-4 py-3 text-gray-800 font-semibold">
                            {user?.name || 'Account'}
                          </div>
                        ) : (
                          <Link
                            to="/profile"
                            className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors duration-200"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <User className="w-4 h-4" />
                            Profile
                          </Link>
                        )}

                        {/* Only show dashboard for admin roles */}
                        {(user.role === 'superAdmin' || user.role === 'departmentAdmin') && (
                          <Link
                            to={getDashboardLink()}
                            className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors duration-200"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <Settings className="w-4 h-4" />
                            Dashboard
                          </Link>
                        )}

                        <hr className="my-2 border-gray-200" />

                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 px-4 py-3 w-full text-left text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <Link
                      to="/login"
                      className="w-32 px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                           shadow-sm transition-all duration-300 ease-in-out flex items-center justify-center
                           hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                           active:bg-green-700 active:!text-white"
                    >
                      Login
                    </Link>

                    <Link
                      to="/signup"
                      className="signup-btn w-32 px-5 py-2 text-lg font-semibold text-center rounded-xl
                           shadow-sm transition-all duration-300 ease-in-out flex items-center justify-center
                           hover:scale-105 hover:shadow-lg"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                className="md:hidden text-gray-700"
                onClick={() => setIsOpen(!isOpen)}
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
              <div className="md:hidden border-t border-gray-200 py-4 bg-white/90 backdrop-blur">
                <div className="flex flex-col gap-4">
                  <Link
                    to="/"
                    className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                         shadow-sm transition-all duration-300 ease-in-out
                         hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:!text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    Home
                  </Link>
                  <Link
                    to="/campus-map"
                    className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                         shadow-sm transition-all duration-300 ease-in-out
                         hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:!text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    Campus Map
                  </Link>
                  <Link
                    to="/about"
                    className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                         shadow-sm transition-all duration-300 ease-in-out
                         hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:!text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    About
                  </Link>
                  <Link
                    to="/contact"
                    className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                         shadow-sm transition-all duration-300 ease-in-out
                         hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:!text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    Contact
                  </Link>

                  {isAuthenticated ? (
                    <>
                      {!(user.role === 'superAdmin' || user.role === 'departmentAdmin') ? (
                        <div className="px-5 py-2 text-lg font-semibold text-gray-800">
                          {user?.name || 'Account'}
                        </div>
                      ) : (
                        <Link
                          to="/profile"
                          className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                               shadow-sm transition-all duration-300 ease-in-out
                               hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                               active:bg-green-700 active:!text-white"
                          onClick={() => setIsOpen(false)}
                        >
                          Profile
                        </Link>
                      )}
                      {(user.role === 'superAdmin' || user.role === 'departmentAdmin') && (
                        <Link
                          to={getDashboardLink()}
                          className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                               shadow-sm transition-all duration-300 ease-in-out
                               hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                               active:bg-green-700 active:!text-white"
                          onClick={() => setIsOpen(false)}
                        >
                          Dashboard
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsOpen(false);
                        }}
                        className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                             shadow-sm transition-all duration-300 ease-in-out
                             hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                             active:bg-green-700 active:!text-white text-left"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <Link
                        to="/login"
                        className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                             shadow-sm transition-all duration-300 ease-in-out
                             hover:bg-green-600 hover:!text-white hover:scale-105 hover:shadow-lg
                             active:bg-green-700 active:!text-white text-center"
                        onClick={() => setIsOpen(false)}
                      >
                        Login
                      </Link>
                      <Link
                        to="/signup"
                        className="signup-btn px-5 py-2 text-lg font-semibold rounded-xl
                             shadow-sm transition-all duration-300 ease-in-out
                             hover:scale-105 hover:shadow-lg"
                        onClick={() => setIsOpen(false)}
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>
    </>
  );
};

export default Navbar;
