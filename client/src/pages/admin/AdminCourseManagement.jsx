import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function AdminCourseManagement() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    department: 'Computer Science',
    credits: 3,
    instructor: 'Faculty User',
    schedule: 'Mon / Wed 10:00 AM - 11:30 AM',
    room: 'Lab 201',
    maxCapacity: 40,
    description: '',
  })

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getStudentCourses()
      const all = [...(res.enrolled || []), ...(res.available || [])]
      setCourses(all)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateModal = () => {
    setEditingCourse(null)
    setFormData({
      code: '',
      name: '',
      department: 'Computer Science',
      credits: 3,
      instructor: 'Faculty User',
      schedule: 'Mon / Wed 10:00 AM - 11:30 AM',
      room: 'Lab 201',
      maxCapacity: 40,
      description: '',
    })
    setShowModal(true)
  }

  const handleOpenEditModal = (course) => {
    setEditingCourse(course)
    setFormData({
      code: course.code,
      name: course.name,
      department: course.department || 'Computer Science',
      credits: course.credits || 3,
      instructor: course.instructor || 'Faculty User',
      schedule: course.schedule || 'TBD',
      room: course.room || 'Hall A',
      maxCapacity: course.maxCapacity || 40,
      description: course.description || '',
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setMessage('')
      if (editingCourse) {
        const res = await umsApi.updateAdminCourse(editingCourse.id, formData)
        setMessage(res.message || 'Course updated successfully')
      } else {
        const res = await umsApi.createAdminCourse(formData)
        setMessage(res.message || 'Course created successfully')
      }
      setShowModal(false)
      await fetchCourses()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Action failed')
    }
  }

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return
    try {
      setMessage('')
      const res = await umsApi.deleteAdminCourse(id)
      setMessage(res.message || 'Course deleted')
      await fetchCourses()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to delete course')
    }
  }

  const filteredCourses = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.department?.toLowerCase().includes(search.toLowerCase()),
  )

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader title="Course Catalog Management" subtitle="Create, edit, and assign university courses and faculty instructors" />
        <button
          onClick={handleOpenCreateModal}
          className="px-5 py-2.5 rounded-xl bg-app-accent text-white font-bold text-xs hover:opacity-90 transition shadow-md whitespace-nowrap"
        >
          + Add New Course
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      {/* Search Filter */}
      <div className="app-card p-4 flex justify-between items-center">
        <input
          type="text"
          className="app-input max-w-md text-xs"
          placeholder="Search by course code, title, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-xs text-app-softText font-semibold">Total Courses: {filteredCourses.length}</span>
      </div>

      {/* Courses Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredCourses.map((c) => (
          <div key={c.id} className="app-card p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-md bg-app-accent/20 text-app-accent font-extrabold text-xs">
                  {c.code}
                </span>
                <span className="text-xs text-app-softText font-semibold">{c.credits} Credits</span>
              </div>
              <h3 className="text-lg font-bold text-app-text">{c.name}</h3>
              <p className="text-xs text-app-softText line-clamp-2">{c.description || 'No description provided.'}</p>
            </div>

            <div className="pt-3 border-t border-app-border space-y-1.5 text-xs text-app-softText">
              <div className="flex justify-between">
                <span>Instructor:</span>
                <span className="font-semibold text-app-text">{c.instructor}</span>
              </div>
              <div className="flex justify-between">
                <span>Schedule / Room:</span>
                <span className="font-semibold text-app-text">{c.schedule} ({c.room})</span>
              </div>
              <div className="flex justify-between">
                <span>Capacity:</span>
                <span className="font-semibold text-app-text">{(c.enrolledStudents || []).length} / {c.maxCapacity || 40}</span>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                onClick={() => handleOpenEditModal(c)}
                className="px-3 py-1.5 rounded-lg border border-app-border text-app-text hover:bg-app-panel text-xs font-bold transition"
              >
                Edit
              </button>
              <button
                onClick={() => handleDeleteCourse(c.id)}
                className="px-3 py-1.5 rounded-lg border border-app-danger text-app-danger hover:bg-app-danger/10 text-xs font-bold transition"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm grid place-items-center p-4 z-50 overflow-y-auto">
          <div className="app-card max-w-lg w-full p-6 space-y-4 my-8">
            <div className="flex justify-between items-center border-b border-app-border pb-3">
              <h3 className="text-lg font-bold text-app-text">
                {editingCourse ? `Edit Course ${editingCourse.code}` : 'Create New Course'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-app-softText hover:text-app-text font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Course Code</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    required
                    disabled={!!editingCourse}
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="CS101"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    className="app-input text-xs"
                    required
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Course Title</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Intro to Computer Science"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Department</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Instructor</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    value={formData.instructor}
                    onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-app-softText mb-1">Schedule</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    value={formData.schedule}
                    onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                    placeholder="Mon / Wed 10:00 AM"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Room</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    value={formData.room}
                    onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                    placeholder="Lab 201"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Max Capacity</label>
                <input
                  type="number"
                  className="app-input text-xs"
                  value={formData.maxCapacity}
                  onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Course Description</label>
                <textarea
                  rows={3}
                  className="app-input text-xs"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  {editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
