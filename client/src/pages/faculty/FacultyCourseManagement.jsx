import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function FacultyCourseManagement() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCourse, setSelectedCourse] = useState(null)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getFacultyCourses()
      setCourses(res.courses || [])
      if (res.courses && res.courses.length > 0) {
        setSelectedCourse(res.courses[0])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <PageHeader title="Faculty Course Management" subtitle="Overview of your assigned courses, lecture schedules, and enrolled student rosters" />

      {/* Course Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((course) => {
          const isSelected = selectedCourse?.id === course.id
          const enrolledCount = (course.enrolledStudents || []).length

          return (
            <div
              key={course.id || course.code}
              onClick={() => setSelectedCourse(course)}
              className={`app-card p-5 cursor-pointer transition-all flex flex-col justify-between ${
                isSelected ? 'ring-2 ring-app-accent shadow-lg' : 'hover:border-app-accent/50'
              }`}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-app-accent uppercase">{course.code}</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-app-panel text-xs font-bold text-app-text">
                    {course.credits} Credits
                  </span>
                </div>
                <h3 className="text-lg font-bold text-app-text">{course.name}</h3>
                <p className="text-xs text-app-softText line-clamp-2">{course.description}</p>
              </div>

              <div className="pt-4 border-t border-app-border space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-app-softText">Schedule:</span>
                  <strong className="text-app-text">{course.schedule}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-app-softText">Venue:</span>
                  <strong className="text-app-text">{course.room}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-app-softText">Enrolled Students:</span>
                  <strong className="text-app-primary">{enrolledCount} / {course.maxCapacity || 40}</strong>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Selected Course Roster View */}
      {selectedCourse && (
        <div className="app-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-app-border pb-4">
            <div>
              <h3 className="text-lg font-bold text-app-text">
                Enrolled Class Roster - {selectedCourse.name} ({selectedCourse.code})
              </h3>
              <span className="text-xs text-app-softText">Room: {selectedCourse.room} | {selectedCourse.schedule}</span>
            </div>
            <span className="px-3 py-1 rounded-xl bg-app-accent/20 text-app-accent font-bold text-xs">
              {(selectedCourse.enrolledStudents || []).length} Students Enrolled
            </span>
          </div>

          {(selectedCourse.enrolledStudents || []).length === 0 ? (
            <p className="text-xs text-app-softText">No students have registered for this course yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-app-border text-app-softText uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Course Code</th>
                    <th className="py-3 px-4">Registration Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-app-border text-app-text">
                  {selectedCourse.enrolledStudents.map((stId, idx) => (
                    <tr key={idx} className="hover:bg-app-panel/30">
                      <td className="py-3 px-4 font-bold text-app-accent">{stId}</td>
                      <td className="py-3 px-4 font-medium">{selectedCourse.code}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-md bg-app-success/20 text-app-success font-bold">
                          Active & Registered
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
