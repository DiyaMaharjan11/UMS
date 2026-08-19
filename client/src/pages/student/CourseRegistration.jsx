import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function CourseRegistration() {
  const [enrolled, setEnrolled] = useState([])
  const [available, setAvailable] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionMessage, setActionMessage] = useState('')

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getStudentCourses()
      setEnrolled(res.enrolled || [])
      setAvailable(res.available || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (courseId) => {
    try {
      setActionMessage('')
      const res = await umsApi.registerCourse(courseId)
      setActionMessage(res.message)
      await fetchCourses()
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Failed to register course')
    }
  }

  const handleDrop = async (courseId) => {
    try {
      setActionMessage('')
      const res = await umsApi.dropCourse(courseId)
      setActionMessage(res.message)
      await fetchCourses()
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Failed to drop course')
    }
  }

  const totalCredits = enrolled.reduce((sum, c) => sum + (c.credits || 0), 0)

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader title="Course Registration" subtitle="Browse, register, and manage your semester courses" />
        <div className="app-card px-4 py-2 text-right">
          <span className="text-xs text-app-softText font-semibold block">Total Enrolled Credits</span>
          <span className="text-xl font-bold text-app-accent">{totalCredits} / 18 Credits</span>
        </div>
      </div>

      {actionMessage && (
        <div className="rounded-xl border border-app-accent bg-app-accent/10 p-4 text-app-text font-medium text-sm">
          {actionMessage}
        </div>
      )}

      {/* Enrolled Courses Section */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-app-text flex items-center gap-2">
          <span>Registered Courses</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-app-primary text-white font-bold">{enrolled.length}</span>
        </h3>

        {enrolled.length === 0 ? (
          <div className="app-card p-6 text-center text-app-softText">You have not registered for any courses yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {enrolled.map((course) => (
              <div key={course.id || course.code} className="app-card p-5 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-app-accent uppercase tracking-wider">{course.code}</span>
                      <h4 className="text-lg font-bold text-app-text">{course.name}</h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-app-panel text-xs font-bold text-app-text">
                      {course.credits} Credits
                    </span>
                  </div>
                  <p className="text-xs text-app-softText mt-2">{course.description}</p>
                </div>

                <div className="pt-3 border-t border-app-border flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <div><span className="text-app-softText">Instructor:</span> <strong className="text-app-text">{course.instructor}</strong></div>
                    <div><span className="text-app-softText">Schedule:</span> <strong className="text-app-text">{course.schedule}</strong></div>
                  </div>
                  <button
                    onClick={() => handleDrop(course.id || course.code)}
                    className="px-3 py-1.5 rounded-lg border border-app-danger text-app-danger hover:bg-app-danger/10 font-bold transition"
                  >
                    Drop Course
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Courses Section */}
      <div className="space-y-3 pt-4">
        <h3 className="text-lg font-bold text-app-text flex items-center gap-2">
          <span>Available Catalog Courses</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-app-panel text-app-text font-bold">{available.length}</span>
        </h3>

        {available.length === 0 ? (
          <div className="app-card p-6 text-center text-app-softText">No additional courses available for registration.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {available.map((course) => (
              <div key={course.id || course.code} className="app-card p-5 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-app-primary uppercase tracking-wider">{course.code}</span>
                      <h4 className="text-lg font-bold text-app-text">{course.name}</h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-app-panel text-xs font-bold text-app-text">
                      {course.credits} Credits
                    </span>
                  </div>
                  <p className="text-xs text-app-softText mt-2">{course.description}</p>
                </div>

                <div className="pt-3 border-t border-app-border flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <div><span className="text-app-softText">Instructor:</span> <strong className="text-app-text">{course.instructor}</strong></div>
                    <div><span className="text-app-softText">Schedule:</span> <strong className="text-app-text">{course.schedule}</strong></div>
                  </div>
                  <button
                    onClick={() => handleRegister(course.id || course.code)}
                    className="px-4 py-2 rounded-xl bg-app-primary text-white font-bold hover:opacity-90 transition shadow-md"
                  >
                    Register
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
