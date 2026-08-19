import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

const getStudentIdentifier = (student) => {
  if (!student) return ''
  if (student.id) return String(student.id)
  if (student.customId) return String(student.customId)
  if (student._id) return typeof student._id === 'string' ? student._id : String(student._id)
  return ''
}

export default function MarkAttendance() {
  const [courses, setCourses] = useState([])
  const [students, setStudents] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [attendanceState, setAttendanceState] = useState({}) // { [studentId]: 'Present' | 'Absent' }
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getFacultyAttendance()

      const normalizedStudents = (res.students || []).map((student) => {
        const studentId = getStudentIdentifier(student)
        return { ...student, id: studentId }
      })

      setCourses(res.courses || [])
      setStudents(normalizedStudents)

      if (res.courses && res.courses.length > 0) {
        setSelectedCourse(res.courses[0].code)
      }

      const initialMap = {}
      normalizedStudents.forEach((st) => {
        const studentId = getStudentIdentifier(st)
        if (studentId) {
          initialMap[studentId] = 'Present'
        }
      })
      setAttendanceState(initialMap)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = (studentId) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === 'Present' ? 'Absent' : 'Present',
    }))
  }

  const setAll = (status) => {
    const updated = {}
    students.forEach((st) => {
      const studentId = getStudentIdentifier(st)
      if (studentId) {
        updated[studentId] = status
      }
    })
    setAttendanceState(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedCourse) return

    try {
      setSubmitting(true)
      setMessage('')
      const res = await umsApi.submitFacultyAttendance({
        courseCode: selectedCourse,
        date,
        attendanceData: attendanceState,
      })
      setMessage(res.message)
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      console.error(err)
      setMessage(err.response?.data?.message || 'Failed to submit attendance')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <PageHeader title="Mark Class Attendance" subtitle="Take daily student attendance for your assigned lectures" />

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      {/* Course & Date Controls */}
      <div className="app-card p-6 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Select Course</label>
              <select
                className="app-input text-xs"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                required
              >
                {courses.map((c) => (
                  <option key={c.id || c.code} value={c.code}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Lecture Date</label>
              <input
                type="date"
                className="app-input text-xs"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => setAll('Present')}
                className="px-3 py-2 rounded-xl bg-app-success/20 text-app-success hover:bg-app-success/30 font-bold text-xs transition"
              >
                All Present
              </button>
              <button
                type="button"
                onClick={() => setAll('Absent')}
                className="px-3 py-2 rounded-xl bg-app-danger/20 text-app-danger hover:bg-app-danger/30 font-bold text-xs transition"
              >
                All Absent
              </button>
            </div>
          </div>

          {/* Attendance Checklist Table */}
          <div className="space-y-3 pt-2">
            <h4 className="text-sm font-bold text-app-text">Student Attendance Checklist</h4>

            {students.length === 0 ? (
              <p className="text-xs text-app-softText">No registered students found.</p>
            ) : (
              <div className="overflow-x-auto border border-app-border rounded-2xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-app-panel/30 text-app-softText uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4 text-center">Attendance Toggle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-app-border text-app-text">
                    {students.map((st) => {
                      const studentId = getStudentIdentifier(st)
                      const isPresent = attendanceState[studentId] === 'Present'

                      return (
                        <tr key={studentId || st.email || st.name} className="hover:bg-app-panel/20">
                          <td className="py-3 px-4 font-bold text-app-accent">{studentId}</td>
                          <td className="py-3 px-4 font-medium">{st.name}</td>
                          <td className="py-3 px-4 text-app-softText">{st.email}</td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggle(studentId)}
                              className={`px-4 py-1.5 rounded-xl font-bold text-xs transition ${
                                isPresent
                                  ? 'bg-app-success text-white shadow-md'
                                  : 'bg-app-danger text-white shadow-md'
                              }`}
                            >
                              {isPresent ? '✓ Present' : '✗ Absent'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-app-accent text-white font-bold hover:opacity-90 transition disabled:opacity-50 shadow-md"
            >
              {submitting ? 'Submitting...' : 'Save & Submit Attendance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
