import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({ name: '', code: '', head: '' })

  useEffect(() => {
    fetchDepartments()
  }, [])

  const fetchDepartments = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getAdminDepartments()
      setDepartments(res.departments || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      setMessage('')
      const res = await umsApi.createAdminDepartment(formData)
      setMessage(res.message)
      setShowModal(false)
      setFormData({ name: '', code: '', head: '' })
      await fetchDepartments()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to add department')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this department?')) return
    try {
      setMessage('')
      const res = await umsApi.deleteAdminDepartment(id)
      setMessage(res.message)
      await fetchDepartments()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to remove department')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader title="Department Management" subtitle="Manage academic departments, faculty heads, and student capacity" />
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-xl bg-app-accent text-white font-bold text-xs hover:opacity-90 transition shadow-md whitespace-nowrap"
        >
          + Add Department
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      {/* Departments Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.length === 0 ? (
          <div className="col-span-full app-card p-6 text-center text-app-softText">No departments registered.</div>
        ) : (
          departments.map((dept) => (
            <div key={dept.id} className="app-card p-5 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-app-accent uppercase tracking-wider">{dept.code}</span>
                  <span className="px-2.5 py-0.5 rounded text-xs bg-app-panel font-bold text-app-text">Active</span>
                </div>
                <h3 className="text-lg font-bold text-app-text mt-1">{dept.name}</h3>
                <p className="text-xs text-app-softText mt-2">
                  Department Head: <strong className="text-app-text">{dept.head || 'Unassigned'}</strong>
                </p>
              </div>

              <div className="pt-3 border-t border-app-border space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-app-softText font-medium">Faculty Members:</span>
                  <strong className="text-app-primary">{dept.facultyCount || 0} Staff</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-app-softText font-medium">Enrolled Students:</span>
                  <strong className="text-app-accent">{dept.studentCount || 0} Students</strong>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleDelete(dept.id)}
                    className="px-3 py-1 rounded-md border border-app-danger text-app-danger hover:bg-app-danger/10 text-xs font-bold transition"
                  >
                    Remove Dept
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm grid place-items-center p-4 z-50">
          <div className="app-card max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-app-border pb-3">
              <h3 className="text-lg font-bold text-app-text">Add Academic Department</h3>
              <button onClick={() => setShowModal(false)} className="text-app-softText hover:text-app-text font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Department Name</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  placeholder="e.g. Mechanical Engineering"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Department Code</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  placeholder="e.g. ME"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Department Head (Faculty)</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  placeholder="e.g. Dr. Henry Ford"
                  value={formData.head}
                  onChange={(e) => setFormData({ ...formData, head: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-app-panel text-app-text text-xs font-bold hover:bg-app-panel/80 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-app-accent text-white text-xs font-bold hover:opacity-90 transition shadow-md"
                >
                  Add Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
