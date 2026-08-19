import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function AssignmentCreation() {
  const [assignments, setAssignments] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    courseCode: '',
    dueDate: '',
    totalPoints: 100,
    description: '',
  })

  useEffect(() => {
    fetchAssignmentsData()
  }, [])

  const fetchAssignmentsData = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getFacultyAssignments()
      setAssignments(res.assignments || [])
      setCourses(res.courses || [])
      if (res.courses && res.courses.length > 0) {
        setFormData((prev) => ({ ...prev, courseCode: res.courses[0].code }))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setCreating(true)
      setMessage('')
      const res = await umsApi.createFacultyAssignment(formData)
      setMessage(res.message)
      setFormData({
        title: '',
        courseCode: courses[0]?.code || '',
        dueDate: '',
        totalPoints: 100,
        description: '',
      })
      await fetchAssignmentsData()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create assignment')
    } finally {
      setCreating(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <PageHeader title="Create & Manage Assignments" subtitle="Post new coursework tasks, homework deadlines, and problem sets" />

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      {/* Assignment Creation Form */}
      <div className="app-card p-6">
        <h3 className="text-lg font-bold text-app-text mb-4">Post New Coursework Assignment</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Assignment Title</label>
              <input
                type="text"
                className="app-input"
                placeholder="e.g. Recursion & Dynamic Programming"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Target Course</label>
              <select
                className="app-input text-xs"
                value={formData.courseCode}
                onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
                required
              >
                {courses.map((c) => (
                  <option key={c.id || c.code} value={c.code}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Due Date</label>
              <input
                type="date"
                className="app-input text-xs"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Total Points</label>
              <input
                type="number"
                className="app-input"
                value={formData.totalPoints}
                onChange={(e) => setFormData({ ...formData, totalPoints: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-app-softText mb-1">Instructions & Problem Description</label>
            <textarea
              rows={3}
              className="app-input"
              placeholder="Detail assignment instructions, submission requirements, format..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={creating}
              className="px-6 py-2.5 rounded-xl bg-app-accent text-white font-bold hover:opacity-90 transition disabled:opacity-50 shadow-md"
            >
              {creating ? 'Publishing Task...' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </div>

      {/* Posted Assignments List */}
      <div className="space-y-4 pt-4">
        <h3 className="text-lg font-bold text-app-text">Posted Assignments</h3>

        {assignments.length === 0 ? (
          <div className="app-card p-6 text-center text-app-softText">No active assignments published.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {assignments.map((item) => (
              <div key={item.id} className="app-card p-5 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-app-accent uppercase">{item.courseCode}</span>
                    <span className="px-2.5 py-1 rounded-lg bg-app-panel text-xs font-bold text-app-text">
                      {item.totalPoints} Points
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-app-text mt-1">{item.title}</h4>
                  <p className="text-xs text-app-softText mt-2">{item.description}</p>
                </div>

                <div className="pt-3 border-t border-app-border flex justify-between items-center text-xs">
                  <span className="text-app-softText">Due Date: <strong className="text-app-danger">{item.dueDate}</strong></span>
                  <span className="px-3 py-1 rounded-xl bg-app-primary/20 text-app-primary font-bold">
                    {(item.submissions || []).length} Submissions
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
