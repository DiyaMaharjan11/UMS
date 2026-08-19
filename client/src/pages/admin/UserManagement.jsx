import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showNewUserPassword, setShowNewUserPassword] = useState(false)
  const [message, setMessage] = useState('')

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    department: 'Computer Science',
  })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getAdminUsers()
      setUsers(res.users || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    try {
      setMessage('')
      const res = await umsApi.createAdminUser(newUser)
      setMessage(res.message)
      setShowAddModal(false)
      setNewUser({ name: '', email: '', password: '', role: 'student', department: 'Computer Science' })
      await fetchUsers()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create user')
    }
  }

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active'
    try {
      setMessage('')
      const res = await umsApi.updateAdminUser(user.id, { status: newStatus })
      setMessage(res.message)
      await fetchUsers()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update user status')
    }
  }

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user account?')) return
    try {
      setMessage('')
      const res = await umsApi.deleteAdminUser(id)
      setMessage(res.message)
      await fetchUsers()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to delete user')
    }
  }

  const roles = ['All', 'student', 'faculty', 'admin']

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role.toLowerCase() === roleFilter.toLowerCase()
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    return matchesRole && matchesSearch
  })

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader title="User Account Management" subtitle="Create, edit, suspend, and delete student, faculty, and administrator accounts" />
        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-xl bg-app-accent text-white font-bold text-xs hover:opacity-90 transition shadow-md whitespace-nowrap"
        >
          + Add New User
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      {/* Controls Bar */}
      <div className="app-card p-4 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        <div className="flex items-center gap-1.5 bg-app-panel/30 p-1.5 rounded-2xl border border-app-border">
          {roles.map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                roleFilter === r ? 'bg-app-accent text-white shadow-md' : 'text-app-softText hover:text-app-text'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="app-input max-w-xs text-xs"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Users Table */}
      <div className="app-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-app-panel/30 text-app-softText uppercase tracking-wider font-semibold border-b border-app-border">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border text-app-text">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-app-softText">
                    No user accounts match the criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-app-panel/20">
                    <td className="py-3 px-4 font-bold text-app-text flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-app-accent/20 text-app-accent font-bold grid place-items-center text-xs">
                        {u.name.charAt(0)}
                      </div>
                      {u.name}
                    </td>
                    <td className="py-3 px-4 text-app-softText">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-md bg-app-panel text-app-text font-bold capitalize">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">{u.department || 'N/A'}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`px-2.5 py-1 rounded-md font-bold text-[11px] transition ${
                          u.status === 'active' ? 'bg-app-success/20 text-app-success' : 'bg-app-danger/20 text-app-danger'
                        }`}
                      >
                        {u.status || 'active'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="px-2.5 py-1 rounded-md border border-app-danger text-app-danger hover:bg-app-danger/10 font-bold transition text-[11px]"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm grid place-items-center p-4 z-50">
          <div className="app-card max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-app-border pb-3">
              <h3 className="text-lg font-bold text-app-text">Create User Account</h3>
              <button onClick={() => setShowAddModal(false)} className="text-app-softText hover:text-app-text font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Full Name</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Email Address</label>
                <input
                  type="email"
                  className="app-input text-xs"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showNewUserPassword ? 'text' : 'password'}
                    className="app-input text-xs pr-16"
                    required
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewUserPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-app-primary hover:opacity-80"
                  >
                    {showNewUserPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Account Role</label>
                  <select
                    className="app-input text-xs"
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Department</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    value={newUser.department}
                    onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-app-panel text-app-text text-xs font-bold hover:bg-app-panel/80 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-app-accent text-white text-xs font-bold hover:opacity-90 transition shadow-md"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
