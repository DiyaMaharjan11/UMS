import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function Attendance() {
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCourse, setSelectedCourse] = useState(null)

  useEffect(() => {
    fetchAttendance()
  }, [])

  const fetchAttendance = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getStudentAttendance()
      setAttendance(res.attendance || [])
      if (res.attendance && res.attendance.length > 0) {
        setSelectedCourse(res.attendance[0])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const totalClasses = attendance.reduce((sum, item) => sum + (item.total || 0), 0)
  const totalPresent = attendance.reduce((sum, item) => sum + (item.present || 0), 0)
  const overallPercentage = totalClasses > 0 ? ((totalPresent / totalClasses) * 100).toFixed(1) : 0

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance Record" subtitle="Track your attendance statistics and daily class logs" />

      {/* Aggregate Overview Card */}
      <div className="app-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-app-text">Overall Attendance</h3>
          <p className="text-xs text-app-softText mt-1">
            Total Classes Attended: <strong className="text-app-text">{totalPresent}</strong> out of <strong className="text-app-text">{totalClasses}</strong>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-xs font-semibold text-app-softText block">Aggregate Percentage</span>
            <span className={`text-3xl font-extrabold ${overallPercentage >= 75 ? 'text-app-success' : 'text-app-danger'}`}>
              {overallPercentage}%
            </span>
          </div>
          <div className={`px-3 py-1.5 rounded-xl font-bold text-xs ${overallPercentage >= 75 ? 'bg-app-success/20 text-app-success' : 'bg-app-danger/20 text-app-danger'}`}>
            {overallPercentage >= 75 ? 'Good Standing' : 'Shortage Warning (<75%)'}
          </div>
        </div>
      </div>

      {/* Subject Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {attendance.map((item) => {
          const pct = item.total > 0 ? ((item.present / item.total) * 100).toFixed(1) : 0
          const isSelected = selectedCourse?.id === item.id

          return (
            <div
              key={item.id || item.courseCode}
              onClick={() => setSelectedCourse(item)}
              className={`app-card p-5 cursor-pointer transition-all ${isSelected ? 'ring-2 ring-app-accent shadow-lg' : 'hover:border-app-accent/50'}`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-app-accent uppercase">{item.courseCode}</span>
                <span className={`text-sm font-bold ${pct >= 75 ? 'text-app-success' : 'text-app-danger'}`}>
                  {pct}%
                </span>
              </div>
              <h4 className="text-base font-bold text-app-text mt-1">{item.courseName}</h4>
              <p className="text-xs text-app-softText mt-2">
                Attended {item.present} of {item.total} lectures
              </p>

              {/* Progress Bar */}
              <div className="w-full bg-app-panel h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className={`h-full ${pct >= 75 ? 'bg-app-success' : 'bg-app-danger'}`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Detailed Log Table */}
      {selectedCourse && (
        <div className="app-card p-6 space-y-4">
          <h4 className="text-lg font-bold text-app-text">
            Detailed Log - {selectedCourse.courseName} ({selectedCourse.courseCode})
          </h4>

          {(!selectedCourse.records || selectedCourse.records.length === 0) ? (
            <p className="text-xs text-app-softText">No daily attendance logs recorded for this subject yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-app-border text-app-softText uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-app-border text-app-text">
                  {selectedCourse.records.map((rec, idx) => (
                    <tr key={idx} className="hover:bg-app-panel/30">
                      <td className="py-3 px-4 font-medium">{rec.date}</td>
                      <td className="py-3 px-4">{selectedCourse.courseName}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                            rec.status === 'Present' ? 'bg-app-success/20 text-app-success' : 'bg-app-danger/20 text-app-danger'
                          }`}
                        >
                          {rec.status}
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
