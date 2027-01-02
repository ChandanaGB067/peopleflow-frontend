import { useState } from 'react'
import './App.css'

const defaultSettings = {
  workspaceName: 'PeopleFlow',
  language: 'English',
  timezone: 'Asia/Kolkata',
  adminName: 'Admin',
  adminEmail: 'admin@peopleflow.com',
  dateFormat: 'DD/MM/YYYY',
  theme: 'Light',
  emailNotifications: true,
  systemNotifications: true,
  employeeUpdates: true,
  accessLevel: 'Administrator'
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activePage, setActivePage] = useState('Overview')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [employees, setEmployees] = useState([
    {
      id: 'EMP001',
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      phone: '9876543210',
      department: 'IT',
      role: 'Developer',
      status: 'Active',
      employmentType: 'Full Time',
      joiningDate: '2026-01-10'
    },
    {
      id: 'EMP002',
      name: 'Priya Kumar',
      email: 'priya@gmail.com',
      phone: '9876543211',
      department: 'HR',
      role: 'Manager',
      status: 'On Leave',
      employmentType: 'Full Time',
      joiningDate: '2026-02-15'
    },
    {
      id: 'EMP003',
      name: 'Arjun Rao',
      email: 'arjun@gmail.com',
      phone: '9876543212',
      department: 'Finance',
      role: 'Accountant',
      status: 'Active',
      employmentType: 'Part Time',
      joiningDate: '2026-03-01'
    }
  ])

  const [departmentList, setDepartmentList] = useState([
    'IT',
    'HR',
    'Finance'
  ])

  const [newDepartment, setNewDepartment] = useState('')
  const [departmentError, setDepartmentError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    role: '',
    status: 'Active',
    employmentType: 'Full Time',
    joiningDate: ''
  })

  // Settings state
  const [settingsTab, setSettingsTab] = useState('General')

  const [savedSettings, setSavedSettings] = useState(() => {
    try {
      const stored = localStorage.getItem('peopleflowSettings')
      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings
    } catch {
      return defaultSettings
    }
  })

  const [settingsData, setSettingsData] = useState(() => ({
    ...savedSettings
  }))

  const [settingsMessage, setSettingsMessage] = useState('')

  const openPositions = 3

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  function resetForm() {
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: '',
      role: '',
      status: 'Active',
      employmentType: 'Full Time',
      joiningDate: ''
    })
    setEditingId(null)
    setShowForm(false)
  }

  function handleSave(e) {
    e.preventDefault()

    if (editingId) {
      setEmployees(employees.map(employee =>
        employee.id === editingId
          ? { ...formData, id: editingId }
          : employee
      ))
    } else {
      const newEmployee = {
        ...formData,
        id: `EMP${Date.now()}`
      }

      setEmployees([...employees, newEmployee])
    }

    resetForm()
  }

  function handleEdit(employee) {
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      role: employee.role,
      status: employee.status,
      employmentType: employee.employmentType,
      joiningDate: employee.joiningDate
    })

    setEditingId(employee.id)
    setShowForm(true)
  }

  function handleDelete(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this employee?'
    )

    if (confirmDelete) {
      setEmployees(employees.filter(employee => employee.id !== id))
    }
  }

  function handleAddDepartment(e) {
    e.preventDefault()

    const departmentName = newDepartment.trim()

    if (!departmentName) {
      setDepartmentError('Please enter a department name.')
      return
    }

    const alreadyExists = departmentList.some(
      department =>
        department.toLowerCase() === departmentName.toLowerCase()
    )

    if (alreadyExists) {
      setDepartmentError('This department already exists.')
      return
    }

    setDepartmentList([...departmentList, departmentName])
    setNewDepartment('')
    setDepartmentError('')
  }

  function handleDeleteDepartment(department) {
    const hasEmployees = employees.some(
      employee => employee.department === department
    )

    if (hasEmployees) {
      alert(
        'This department has employees. Move those employees to another department before deleting it.'
      )
      return
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${department} department?`
    )

    if (confirmDelete) {
      setDepartmentList(
        departmentList.filter(item => item !== department)
      )
    }
  }

  function handleSettingsChange(e) {
    const { name, value, type, checked } = e.target

    setSettingsData({
      ...settingsData,
      [name]: type === 'checkbox' ? checked : value
    })

    setSettingsMessage('')
  }

  function handleSaveSettings() {
    try {
      localStorage.setItem(
        'peopleflowSettings',
        JSON.stringify(settingsData)
      )

      setSavedSettings({ ...settingsData })
      setSettingsMessage('Settings saved successfully!')
    } catch {
      setSettingsMessage('Unable to save settings in this browser.')
    }
  }

  function handleCancelSettings() {
    setSettingsData({ ...savedSettings })
    setSettingsMessage('Changes have been cancelled.')
  }

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch =
      employee.name.toLowerCase().includes(search.toLowerCase()) ||
      employee.email.toLowerCase().includes(search.toLowerCase()) ||
      employee.department.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || employee.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const fullTimeCount = employees.filter(
    employee => employee.employmentType === 'Full Time'
  ).length

  const onLeaveCount = employees.filter(
    employee => employee.status === 'On Leave'
  ).length

  const menuItems = [
    { name: 'Overview', icon: '▦' },
    { name: 'Employees', icon: '♙' },
    { name: 'Attendance', icon: '▣' },
    { name: 'Departments', icon: '▤' },
    { name: 'Settings', icon: '⚙' }
  ]

  const settingsMenu = [
    { name: 'General', icon: '⚙' },
    { name: 'Your Account', icon: '♙' },
    { name: 'Workspace Preferences', icon: '▤' },
    { name: 'Notifications', icon: '♧' },
    { name: 'Workspace Access', icon: '♙' }
  ]

  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-logo">PF</div>
          <h1>PeopleFlow</h1>
          <p>Employee Management System</p>

          <form onSubmit={e => {
            e.preventDefault()
            setIsLoggedIn(true)
          }}>
            <label>Email Address</label>
            <input type="email" placeholder="Enter your email" required />

            <label>Password</label>
            <input type="password" placeholder="Enter your password" required />

            <button type="submit">Sign In</button>
          </form>

          <small>Demo login: enter any valid email and password.</small>
        </div>
      </div>
    )
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">PF</div>
          <h2>PeopleFlow</h2>
        </div>

        <p className="menu-heading">MENU</p>

        <nav className="sidebar-menu">
          {menuItems.map(item => (
            <button
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => {
                setActivePage(item.name)
                setShowForm(false)
              }}
            >
              <span className="menu-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <button
          className="logout-button"
          onClick={() => setIsLoggedIn(false)}
        >
          ↪ Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div>
            <h1>{activePage}</h1>
            <p>Welcome back, {savedSettings.adminName}!</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {savedSettings.adminName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{savedSettings.adminName}</strong>
              <small>{savedSettings.accessLevel}</small>
            </div>
          </div>
        </header>

        {(activePage === 'Overview' || activePage === 'Employees') && (
          <>
            <section className="summary-cards">
              <div className="summary-card">
                <div className="card-icon blue">♙</div>
                <p>Total Employees</p>
                <h2>{employees.length}</h2>
              </div>

              <div className="summary-card">
                <div className="card-icon green">✓</div>
                <p>Full Time</p>
                <h2>{fullTimeCount}</h2>
              </div>

              <div className="summary-card">
                <div className="card-icon orange">◷</div>
                <p>On Leave</p>
                <h2>{onLeaveCount}</h2>
              </div>

              <div className="summary-card">
                <div className="card-icon purple">＋</div>
                <p>Open Positions</p>
                <h2>{openPositions}</h2>
              </div>
            </section>

            <section className="employee-section">
              <div className="section-heading">
                <div>
                  <h2>Employee Directory</h2>
                  <p>Manage and view your employees</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => {
                    setEditingId(null)
                    setFormData({
                      name: '',
                      email: '',
                      phone: '',
                      department: '',
                      role: '',
                      status: 'Active',
                      employmentType: 'Full Time',
                      joiningDate: ''
                    })
                    setShowForm(true)
                  }}
                >
                  + Add Employee
                </button>
              </div>

              {!showForm ? (
                <>
                  <div className="toolbar">
                    <div className="search-box">
                      <span>⌕</span>
                      <input
                        type="text"
                        placeholder="Search employees..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                      />
                    </div>

                    <div className="filter-box">
                      <span>⚑</span>
                      <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                      >
                        <option value="All">All Status</option>
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                      </select>
                    </div>
                  </div>

                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Employee</th>
                          <th>Department</th>
                          <th>Role</th>
                          <th>Status</th>
                          <th>Joined</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredEmployees.map(employee => (
                          <tr key={employee.id}>
                            <td>
                              <div className="employee-info">
                                <div className="employee-avatar">
                                  {employee.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <strong>{employee.name}</strong>
                                  <small>{employee.email}</small>
                                </div>
                              </div>
                            </td>

                            <td>{employee.department}</td>
                            <td>{employee.role}</td>

                            <td>
                              <span className={`status ${
                                employee.status === 'Active'
                                  ? 'status-active'
                                  : 'status-leave'
                              }`}>
                                {employee.status}
                              </span>
                            </td>

                            <td>{employee.joiningDate}</td>

                            <td>
                              <div className="action-buttons">
                                <button
                                  className="edit-button"
                                  onClick={() => handleEdit(employee)}
                                >
                                  Edit
                                </button>

                                <button
                                  className="delete-button"
                                  onClick={() => handleDelete(employee.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {filteredEmployees.length === 0 && (
                          <tr>
                            <td colSpan="6" className="empty-message">
                              No employees found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="employee-form">
                  <h2>
                    {editingId ? 'Edit Employee' : 'Add New Employee'}
                  </h2>

                  <form onSubmit={handleSave}>
                    <div className="form-grid">
                      <div>
                        <label>Employee Name</label>
                        <input
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter employee name"
                          required
                        />
                      </div>

                      <div>
                        <label>Email Address</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter email"
                          required
                        />
                      </div>

                      <div>
                        <label>Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="Enter phone number"
                          required
                        />
                      </div>

                      <div>
                        <label>Department</label>
                        <select
                          name="department"
                          value={formData.department}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Department</option>
                          {departmentList.map(department => (
                            <option key={department} value={department}>
                              {department}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label>Role</label>
                        <input
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                          placeholder="Enter role"
                          required
                        />
                      </div>

                      <div>
                        <label>Status</label>
                        <select
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                        >
                          <option value="Active">Active</option>
                          <option value="On Leave">On Leave</option>
                        </select>
                      </div>

                      <div>
                        <label>Employment Type</label>
                        <select
                          name="employmentType"
                          value={formData.employmentType}
                          onChange={handleChange}
                        >
                          <option value="Full Time">Full Time</option>
                          <option value="Part Time">Part Time</option>
                        </select>
                      </div>

                      <div>
                        <label>Joining Date</label>
                        <input
                          type="date"
                          name="joiningDate"
                          value={formData.joiningDate}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="cancel-button"
                        onClick={resetForm}
                      >
                        Cancel
                      </button>

                      <button type="submit" className="primary-button">
                        {editingId ? 'Update Employee' : 'Save Employee'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>
          </>
        )}

        {activePage === 'Attendance' && (
          <section className="employee-section">
            <h2>Employee Attendance</h2>
            <p className="page-description">
              Current employee availability overview.
            </p>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Attendance Status</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map(employee => (
                    <tr key={employee.id}>
                      <td>{employee.name}</td>
                      <td>{employee.department}</td>
                      <td>
                        <span className={`status ${
                          employee.status === 'Active'
                            ? 'status-active'
                            : 'status-leave'
                        }`}>
                          {employee.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activePage === 'Departments' && (
          <section className="employee-section">
            <div className="section-heading">
              <div>
                <h2>Department Management</h2>
                <p>Manage departments and view their employees</p>
              </div>
            </div>

            <div className="department-add-section">
              <form onSubmit={handleAddDepartment}>
                <input
                  type="text"
                  placeholder="Enter new department name"
                  value={newDepartment}
                  onChange={e => {
                    setNewDepartment(e.target.value)
                    setDepartmentError('')
                  }}
                />

                <button type="submit" className="primary-button">
                  + Add Department
                </button>
              </form>

              {departmentError && (
                <p className="department-error">{departmentError}</p>
              )}
            </div>

            <div className="department-grid">
              {departmentList.map(department => {
                const departmentEmployees = employees.filter(
                  employee => employee.department === department
                )

                return (
                  <div className="department-card" key={department}>
                    <div className="department-card-top">
                      <div className="card-icon blue">▤</div>

                      <button
                        className="delete-button"
                        onClick={() => handleDeleteDepartment(department)}
                      >
                        Delete
                      </button>
                    </div>

                    <h3>{department}</h3>

                    <p className="department-count">
                      {departmentEmployees.length}{' '}
                      {departmentEmployees.length === 1
                        ? 'Employee'
                        : 'Employees'}
                    </p>

                    <div className="department-employee-list">
                      <h4>Employees</h4>

                      {departmentEmployees.length > 0 ? (
                        departmentEmployees.map(employee => (
                          <div
                            className="department-employee"
                            key={employee.id}
                          >
                            <div className="employee-avatar">
                              {employee.name.charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <strong>{employee.name}</strong>
                              <small>{employee.role}</small>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p>No employees assigned yet.</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {departmentList.length === 0 && (
              <p className="empty-message">
                No departments available. Add your first department.
              </p>
            )}
          </section>
        )}

        {/* SETTINGS PAGE */}
        {activePage === 'Settings' && (
          <section className="settings-page">
            <div className="settings-heading">
              <h2>Settings</h2>
              <p>Manage your account and workspace preferences.</p>
            </div>

            <div className="settings-layout">

              {/* SETTINGS SIDEBAR */}
              <div className="settings-sidebar">
                <h3>Settings Menu</h3>

                {settingsMenu.map(item => (
                  <button
                    key={item.name}
                    className={`settings-menu-item ${
                      settingsTab === item.name ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setSettingsTab(item.name)
                      setSettingsMessage('')
                    }}
                  >
                    <span>{item.icon}</span>
                    {item.name}
                  </button>
                ))}
              </div>

              {/* SETTINGS CONTENT */}
              <div className="settings-content">

                {settingsTab === 'General' && (
                  <div>
                    <h2>General</h2>
                    <p className="settings-description">
                      Manage your general workspace information.
                    </p>

                    <div className="settings-form-group">
                      <label>Workspace Name</label>
                      <input
                        name="workspaceName"
                        value={settingsData.workspaceName}
                        onChange={handleSettingsChange}
                      />
                    </div>

                    <div className="settings-form-group">
                      <label>Language</label>
                      <select
                        name="language"
                        value={settingsData.language}
                        onChange={handleSettingsChange}
                      >
                        <option>English</option>
                        <option>Kannada</option>
                        <option>Hindi</option>
                      </select>
                    </div>

                    <div className="settings-form-group">
                      <label>Time Zone</label>
                      <select
                        name="timezone"
                        value={settingsData.timezone}
                        onChange={handleSettingsChange}
                      >
                        <option value="Asia/Kolkata">
                          India Standard Time (IST)
                        </option>
                        <option value="Asia/Dubai">Dubai</option>
                        <option value="Europe/London">London</option>
                      </select>
                    </div>
                  </div>
                )}

                {settingsTab === 'Your Account' && (
                  <div>
                    <h2>Your Account</h2>
                    <p className="settings-description">
                      Manage your administrator account details.
                    </p>

                    <div className="account-profile">
                      <div className="large-admin-avatar">
                        {settingsData.adminName.charAt(0).toUpperCase() || 'A'}
                      </div>
                      <div>
                        <strong>{settingsData.adminName || 'Admin'}</strong>
                        <p>Administrator Account</p>
                      </div>
                    </div>

                    <div className="settings-form-group">
                      <label>Full Name</label>
                      <input
                        name="adminName"
                        value={settingsData.adminName}
                        onChange={handleSettingsChange}
                      />
                    </div>

                    <div className="settings-form-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        name="adminEmail"
                        value={settingsData.adminEmail}
                        onChange={handleSettingsChange}
                      />
                    </div>

                    <div className="settings-form-group">
                      <label>Account Role</label>
                      <input value="Administrator" disabled />
                    </div>
                  </div>
                )}

                {settingsTab === 'Workspace Preferences' && (
                  <div>
                    <h2>Workspace Preferences</h2>
                    <p className="settings-description">
                      Customize how information appears in your workspace.
                    </p>

                    <div className="settings-form-group">
                      <label>Date Format</label>
                      <select
                        name="dateFormat"
                        value={settingsData.dateFormat}
                        onChange={handleSettingsChange}
                      >
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      </select>
                    </div>

                    <div className="settings-form-group">
                      <label>Appearance</label>
                      <select
                        name="theme"
                        value={settingsData.theme}
                        onChange={handleSettingsChange}
                      >
                        <option value="Light">Light Mode</option>
                        <option value="Dark">Dark Mode</option>
                        <option value="System">System Default</option>
                      </select>
                    </div>
                  </div>
                )}

                {settingsTab === 'Notifications' && (
                  <div>
                    <h2>Notifications</h2>
                    <p className="settings-description">
                      Choose which notifications you want to receive.
                    </p>

                    <div className="notification-option">
                      <div>
                        <strong>Email Notifications</strong>
                        <p>Receive important updates through email.</p>
                      </div>
                      <input
                        type="checkbox"
                        name="emailNotifications"
                        checked={settingsData.emailNotifications}
                        onChange={handleSettingsChange}
                      />
                    </div>

                    <div className="notification-option">
                      <div>
                        <strong>System Notifications</strong>
                        <p>Receive notifications inside the workspace.</p>
                      </div>
                      <input
                        type="checkbox"
                        name="systemNotifications"
                        checked={settingsData.systemNotifications}
                        onChange={handleSettingsChange}
                      />
                    </div>

                    <div className="notification-option">
                      <div>
                        <strong>Employee Updates</strong>
                        <p>Get updates about employee changes.</p>
                      </div>
                      <input
                        type="checkbox"
                        name="employeeUpdates"
                        checked={settingsData.employeeUpdates}
                        onChange={handleSettingsChange}
                      />
                    </div>
                  </div>
                )}

                {settingsTab === 'Workspace Access' && (
                  <div>
                    <h2>Workspace Access</h2>
                    <p className="settings-description">
                      Manage workspace access and administrator permissions.
                    </p>

                    <div className="access-information">
                      <div className="access-icon">♙</div>
                      <div>
                        <strong>Administrator</strong>
                        <p>Current workspace account</p>
                      </div>
                      <span className="status status-active">Active</span>
                    </div>

                    <div className="settings-form-group">
                      <label>Access Role</label>
                      <select
                        name="accessLevel"
                        value={settingsData.accessLevel}
                        onChange={handleSettingsChange}
                      >
                        <option value="Administrator">Administrator</option>
                        <option value="Manager">Manager</option>
                        <option value="Employee">Employee</option>
                      </select>
                    </div>

                    <p className="access-note">
                      Role selection is a demonstration setting. Actual
                      permissions require backend access control.
                    </p>
                  </div>
                )}

                {/* SAVE AND CANCEL */}
                <div className="settings-footer">
                  <div className="settings-message">
                    {settingsMessage}
                  </div>

                  <div className="settings-actions">
                    <button
                      className="cancel-button"
                      onClick={handleCancelSettings}
                    >
                      Cancel
                    </button>

                    <button
                      className="primary-button"
                      onClick={handleSaveSettings}
                    >
                      Save Changes
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
// onClick={handleSaveSettings}
export default App