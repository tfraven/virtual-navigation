import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Menu, X, User, LogOut, Settings, AlertCircle, CheckCircle, Mail, Lock } from 'lucide-react';
import { authAPI } from '../../services/api.js';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const { user, logout, isAuthenticated, login } = useAuth();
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

  // Signup form state
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  const handleSignupChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupLoading(true);
    setSignupError('');
    setSignupSuccess('');
    try {
      // Call backend register API
      const res = await authAPI.register({
        name: form.name,
        email: form.email,
        password: form.password
      });
      // On success, log the user in
      const loginRes = await login(form.email, form.password);
      if (loginRes.success) {
        setSignupSuccess('Signup successful! Welcome.');
        setShowSignup(false);
        setForm({ name: '', email: '', password: '' });
      } else {
        setSignupError('Signup succeeded but login failed. Please try logging in.');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || err.message || 'Signup failed. Please try again.';
      setSignupError(msg);
    } finally {
      setSignupLoading(false);
    }
  };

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
      {/* Overlay and Signup Modal Only */}
      {showSignup && (
        <>
          <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center">
            <div className="max-w-md w-full max-h-[90vh] overflow-y-auto z-[101]">
              {/* Signup Modal Content (unchanged) */}
              <div className="text-center mb-6">
                <div className="mx-auto w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                  <User className="text-white" size={24} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Sign Up</h2>
                <p className="text-gray-600">Create your account to get started</p>
              </div>
              <div className="card shadow-xl">
                <div className="flex items-center justify-between p-6 border-b border-gray-100 rounded-t-xl bg-gray-50">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Account Information</h3>
                    <p className="text-sm text-gray-500 mt-1">Fill in your details to create an account</p>
                  </div>
                  <button
                    className="text-gray-400 hover:text-gray-700 transition-colors"
                    onClick={() => setShowSignup(false)}
                    aria-label="Close"
                  >
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  setSignupLoading(true);
                  setSignupError('');
                  setSignupSuccess('');
                  try {
                    await authAPI.register({
                      name: form.name,
                      email: form.email,
                      password: form.password
                    });
                    setSignupSuccess('Signup successful! Redirecting to login...');
                    setTimeout(() => {
                      setShowSignup(false);
                      setForm({ name: '', email: '', password: '' });
                      navigate('/login');
                    }, 1200);
                  } catch (err) {
                    const msg = err?.response?.data?.message || err?.response?.data?.error || err.message || 'Signup failed. Please try again.';
                    setSignupError(msg);
                  } finally {
                    setSignupLoading(false);
                  }
                }} className="p-6">
                  {/* General Error Display */}
                  {signupError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 animate-in slide-in-from-top-2 duration-300">
                      <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
                      <span className="text-red-700 text-sm">{signupError}</span>
                    </div>
                  )}
                  {/* Success Display */}
                  {signupSuccess && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 animate-in slide-in-from-top-2 duration-300">
                      <CheckCircle className="text-green-500 flex-shrink-0" size={20} />
                      <span className="text-green-700 text-sm">{signupSuccess}</span>
                    </div>
                  )}
                  {/* Name Field */}
                  <div className="form-group">
                    <label htmlFor="signup-name" className="form-label">
                      <User className="inline w-4 h-4 mr-2" />
                      Full Name
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      id="signup-name"
                      name="name"
                      value={form.name}
                      onChange={handleSignupChange}
                      className="form-input"
                      placeholder="Enter your full name"
                      required
                      autoComplete="name"
                    />
                  </div>
                  {/* Email Field */}
                  <div className="form-group">
                    <label htmlFor="signup-email" className="form-label">
                      <Mail className="inline w-4 h-4 mr-2" />
                      Email Address
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="email"
                      id="signup-email"
                      name="email"
                      value={form.email}
                      onChange={handleSignupChange}
                      className="form-input"
                      placeholder="Enter your email address"
                      required
                      autoComplete="email"
                    />
                  </div>
                  {/* Password Field */}
                  <div className="form-group">
                    <label htmlFor="signup-password" className="form-label">
                      <Lock className="inline w-4 h-4 mr-2" />
                      Password
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="password"
                      id="signup-password"
                      name="password"
                      value={form.password}
                      onChange={handleSignupChange}
                      className="form-input"
                      placeholder="Create a password"
                      required
                      autoComplete="new-password"
                    />
                  </div>
                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={signupLoading}
                    className={`btn w-full text-lg py-3 mb-6 transition-all duration-200 ${signupLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'btn-primary hover:shadow-lg transform hover:-translate-y-0.5'
                      }`}
                  >
                    {signupLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating Account...
                      </div>
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </form>
               
              </div>
            </div>
          </div>
        </>
      )}
      {/* Normal Navbar and children (only if not showSignup) */}
      {!showSignup && (
        <nav className={`${scrolled ? 'bg-white/80 backdrop-blur-md shadow-lg' : 'bg-white/60 backdrop-blur-md shadow'} sticky top-0 z-50 transition-colors`}
          style={{ borderBottom: '1px solid rgba(16, 185, 129, 0.25)' }}>
          <div className="container">
            <div className="flex justify-between items-center py-3">
              {/* Logo */}
              <Link to="/" className="flex items-center gap-3">
                <div className="w-20 h-20 bg-white-600 rounded-lg flex items-center justify-center">
                  <img
                    src="/Navbar.png"
                    alt="SAU Logo"
                    className="w-15 h-15 object-contain"
                  />
                </div>
                <div>
                  <p className="text-xl font-bold text-blue-500">
                    Sindh Agriculture University
                  </p>
                  <p className="text-sm text-gray-600">Virtual Campus Tour</p>
                </div>
              </Link>

              {/* Desktop Menu */}
              <div className="hidden md:flex items-center gap-6">
                <Link
                  to="/"
                  className="relative px-3 py-1 text-lg text-gray-700 font-medium 
               transition-all duration-300 ease-in-out
               hover:text-green-600 hover:scale-105 hover:shadow-md
               active:text-white active:bg-green-600 active:shadow-lg
               rounded-lg"
                >
                  Home
                </Link>
                <Link
                  to="/campus-map"
                  className="relative px-3 py-1 text-lg text-gray-700 font-medium 
               transition-all duration-300 ease-in-out
               hover:text-green-600 hover:scale-105 hover:shadow-md
               active:text-white active:bg-green-600 active:shadow-lg
               rounded-lg"
                >
                  Campus Map
                </Link>
                <Link
                  to="/about"
                  className="relative px-3 py-1 text-lg text-gray-700 font-medium 
               transition-all duration-300 ease-in-out
               hover:text-green-600 hover:scale-105 hover:shadow-md
               active:text-white active:bg-green-600 active:shadow-lg
               rounded-lg"
                >
                  About
                </Link>
                <Link
                  to="/contact"
                  className="relative px-3 py-1 text-lg text-gray-700 font-medium 
               transition-all duration-300 ease-in-out
               hover:text-green-600 hover:scale-105 hover:shadow-md
               active:text-white active:bg-green-600 active:shadow-lg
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
                           ${showUserMenu ? 'bg-green-600 text-white' : 'text-green-700 border border-green-600 hover:bg-green-600 hover:text-white'}`}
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
                           hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                           active:bg-green-700 active:text-white"
                    >
                      Login
                    </Link>

                    <button
                      className="w-32 px-5 py-2 text-lg font-semibold text-center text-green-600 border-2 border-green-600 rounded-xl
                           shadow-sm transition-all duration-300 ease-in-out flex items-center justify-center
                           hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                           active:bg-green-700 active:text-white"
                      onClick={() => setShowSignup(true)}
                    >
                      Sign Up
                    </button>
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
                         hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    Home
                  </Link>
                  <Link
                    to="/campus-map"
                    className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                         shadow-sm transition-all duration-300 ease-in-out
                         hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    Campus Map
                  </Link>
                  <Link
                    to="/about"
                    className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                         shadow-sm transition-all duration-300 ease-in-out
                         hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    About
                  </Link>
                  <Link
                    to="/contact"
                    className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                         shadow-sm transition-all duration-300 ease-in-out
                         hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                         active:bg-green-700 active:text-white"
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
                               hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                               active:bg-green-700 active:text-white"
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
                               hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                               active:bg-green-700 active:text-white"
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
                             hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                             active:bg-green-700 active:text-white text-left"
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
                             hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                             active:bg-green-700 active:text-white text-center"
                        onClick={() => setIsOpen(false)}
                      >
                        Login
                      </Link>
                      <button
                        className="px-5 py-2 text-lg font-semibold text-green-600 border-2 border-green-600 rounded-xl
                             shadow-sm transition-all duration-300 ease-in-out
                             hover:bg-green-600 hover:text-white hover:scale-105 hover:shadow-lg
                             active:bg-green-700 active:text-white"
                        onClick={() => {
                          setShowSignup(true);
                          setIsOpen(false);
                        }}
                      >
                        Sign Up
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>
      )}
    </>
  );
};

export default Navbar;
