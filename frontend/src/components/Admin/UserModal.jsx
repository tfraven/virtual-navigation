import { useState, useEffect } from 'react'
import { X, Mail, User, Building, Shield, Lock, Info } from 'lucide-react'
import { locationsAPI, usersAPI, departmentsAPI } from '../../services/api.js';

const UserModal = ({ user, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'departmentAdmin',
    department: user?.department || '',
    faculty: user?.faculty || '',
    password: '',
    assignedLocations: user?.assignedLocations || []
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [allLocations, setAllLocations] = useState([]);
  const [deptOptions, setDeptOptions] = useState([]);
  const [facultyOptions, setFacultyOptions] = useState([]);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  useEffect(() => {
    // Prevent background scroll while modal is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Fetch all locations for assignment
    locationsAPI.getAllLocations().then(res => {
      setAllLocations(res.data.data.locations || []);
    });
    // Fetch departments dynamically
    departmentsAPI.getAllDepartments().then(res => {
      const items = (res.data.data?.departments || res.data.data || []).map(d => d.name || d);
      setDeptOptions(items);
    }).catch(() => setDeptOptions([]));
    // Build faculty options from existing users
    usersAPI.getAllUsers({ limit: 1000 }).then(res => {
      const facs = Array.from(new Set((res.data.data?.users || res.data.data || []).map(u => u.faculty).filter(Boolean)));
      setFacultyOptions(facs);
    }).catch(() => setFacultyOptions([]));

    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (showLocationDropdown && !event.target.closest('.location-dropdown')) {
        setShowLocationDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showLocationDropdown]);

  const departments = [
    'Computer Science',
    'Agriculture',
    'Library',
    'Hostels',
    'Food Technology',
    'Animal Husbandry',
    'Plant Breeding & Genetics',
    'Agricultural Engineering',
    'Economics & Management'
  ]

  const faculties = [
    'Faculty of Engineering',
    'Faculty of Agriculture',
    'Faculty of Science',
    'Faculty of Management',
    'Faculty of Arts',
    'Faculty of Medicine',
    'Faculty of Law',
    'Faculty of Education'
  ]

  const validateForm = () => {
    const newErrors = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    if (formData.role === 'departmentAdmin' && !formData.department) {
      newErrors.department = 'Department is required for department admins'
    }
    if (formData.role === 'departmentAdmin' && !formData.faculty) {
      newErrors.faculty = 'Faculty is required for department admins'
    }
    if (!user && !formData.password) {
      newErrors.password = 'Password is required for new users'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setLoading(true)
    try {
      const userData = {
        ...formData,
        department: formData.role === 'superAdmin' ? null : formData.department,
        faculty: formData.role === 'superAdmin' ? null : formData.faculty,
        assignedLocations: formData.role === 'departmentAdmin' ? formData.assignedLocations : [],
        password: !user ? formData.password || 'defaultPassword123' : undefined
      }
      await onSave(userData)
    } catch (error) {
      console.error('Error saving user:', error)
      alert('Failed to save user. Please check console.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    if (name === 'role' && value === 'superAdmin') {
      setFormData((prev) => ({ ...prev, department: '', faculty: '' }))
      setErrors((prev) => ({ ...prev, department: '', faculty: '' }))
    }
  }

  return (
    <div className="fixed inset-0 z-[100] user-modal">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/80" onClick={onClose}></div>

      {/* Scrollable modal container */}
      <div className="fixed inset-0 overflow-y-auto">
        <div className="relative z-10 min-h-full p-4 flex items-start justify-center py-8" onClick={(e) => e.stopPropagation()}>
          <div className="w-full max-w-4xl">
            <div className="text-center mb-4">
              <div className="mx-auto w-10 h-10 bg-green-600 rounded-full flex items-center justify-center mb-3 shadow-lg">
                <User className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                {user ? 'Edit User' : 'Add New User'}
              </h2>
              <p className="text-sm text-gray-600">Fill in the user details below</p>
            </div>

            <div className="card bg-white rounded-xl shadow-xl">
          <div className="flex items-center justify-between p-5 border-b border-gray-100 rounded-t-xl bg-gray-50">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                User Information
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {user ? 'Update user information' : 'Create a new user account'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 relative">
            {loading && (
              <div className="absolute inset-0 bg-white/60 rounded-xl flex items-center justify-center z-10">
                <span className="flex items-center gap-2 text-gray-700">
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-gray-700 border-t-transparent"></span>
                  Processing...
                </span>
              </div>
            )}
            {/* 2-column grid on md+, stacked on small screens */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-900">
                <span className="flex items-center gap-2">
                  <User size={16} /> Full Name
                </span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter full name"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition ${errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {errors.name && (
                <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
                  <Info size={14} /> {errors.name}
                </p>
              )}
             </div>
             {/* Email */}
             <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <span className="flex items-center gap-2">
                  <Mail size={16} /> Email Address
                </span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition ${errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {errors.email && (
                <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
                  <Info size={14} /> {errors.email}
                </p>
              )}
            </div>
</div>
            {/* Role */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <span className="flex items-center gap-2">
                  <Shield size={16} /> Role
                </span>
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              >
                <option value="departmentAdmin">Department Admin</option>
              </select>
            </div>

            {/* Department (only for departmentAdmin) - dynamic free text with suggestions */}
            {formData.role === 'departmentAdmin' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-2">
                    <Building size={16} /> Department
                  </span>
                </label>
                <input
                  list="department-list"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Type or select department"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition ${errors.department ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                <datalist id="department-list">
                  {deptOptions.map((dept) => (
                    <option key={dept} value={dept} />
                  ))}
                </datalist>
                {errors.department && (
                  <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
                    <Info size={14} /> {errors.department}
                  </p>
                )}
              </div>
            )}

            {/* Faculty (only for departmentAdmin) - dynamic free text with suggestions */}
            {formData.role === 'departmentAdmin' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-2">
                    <Building size={16} /> Faculty
                  </span>
                </label>
                <input
                  list="faculty-list"
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleChange}
                  placeholder="Type or select faculty"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition ${errors.faculty ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                <datalist id="faculty-list">
                  {facultyOptions.map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
                {errors.faculty && (
                  <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
                    <Info size={14} /> {errors.faculty}
                  </p>
                )}
              </div>
            )}

            {/* Assign Locations (only for departmentAdmin) */}
            {formData.role === 'departmentAdmin' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-2">
                    <Building size={16} /> Assign Locations
                  </span>
                </label>
                
                {/* Selected Locations Display */}
                {formData.assignedLocations.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.assignedLocations.map(locId => {
                      const location = allLocations.find(loc => loc._id === locId);
                      return location ? (
                        <span key={locId} className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          {location.name}
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                assignedLocations: prev.assignedLocations.filter(id => id !== locId)
                              }));
                            }}
                            className="text-green-600 hover:text-green-800"
                          >
                            ×
                          </button>
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
                
                {/* Location Dropdown */}
                <div className="relative location-dropdown">
                  <button
                    type="button"
                    onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition text-left flex items-center justify-between"
                  >
                    <span className="text-gray-700">Select Locations</span>
                    <span className={`transform transition-transform ${showLocationDropdown ? 'rotate-180' : ''}`}>▼</span>
                  </button>
                  
                  {showLocationDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {allLocations.map(loc => (
                        <button
                          key={loc._id}
                          type="button"
                          onClick={() => {
                            if (formData.assignedLocations.includes(loc._id)) {
                              setFormData(prev => ({
                                ...prev,
                                assignedLocations: prev.assignedLocations.filter(id => id !== loc._id)
                              }));
                            } else {
                              setFormData(prev => ({
                                ...prev,
                                assignedLocations: [...prev.assignedLocations, loc._id]
                              }));
                            }
                          }}
                          className={`w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 ${
                            formData.assignedLocations.includes(loc._id) ? 'bg-green-50 text-green-800' : 'bg-white text-gray-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={formData.assignedLocations.includes(loc._id)}
                            onChange={() => {}} // Handled by button click
                            className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">{loc.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Password (only for new users) */}
            {!user && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-2">
                    <Lock size={16} /> Password
                  </span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition ${errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {errors.password && (
                  <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
                    <Info size={14} /> {errors.password}
                  </p>
                )}
              </div>
            )}

            {/* Role Info */}
            <div className="md:col-span-2 p-5 bg-green-50 rounded-lg border border-green-100">
              <h3 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                <Info size={16} />
                {formData.role === 'superAdmin' ? 'Super Admin Permissions' : 'Department Admin Permissions'}
              </h3>
              {formData.role === 'superAdmin' ? (
                <ul className="text-sm text-green-700 space-y-1">
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>Full system access</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>Manage all users & departments</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>Global content management</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>System settings configuration</span>
                  </li>
                </ul>
              ) : (
                <ul className="text-sm text-green-700 space-y-1">
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>Manage assigned department locations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>Upload & edit media</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>Update department information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1">•</span>
                    <span>View department statistics</span>
                  </li>
                </ul>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-lg border border-green-600 text-white hover:bg-green-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 px-4 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors font-medium disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    Processing...
                  </span>
                ) : user ? (
                  'Update User'
                ) : (
                  'Create User'
                )}
              </button>
            </div>
          </form>
        </div>
          </div>
        </div>
      </div>
    </div>
    
  )
}

export default UserModal