import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function Results() {
  const [resultsData, setResultsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedSemesterIndex, setSelectedSemesterIndex] = useState(0)

  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getStudentResults()
      setResultsData(res.results || null)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const semesters = resultsData?.semesters || []
  const activeSemester = semesters[selectedSemesterIndex]

  return (
    <div className="space-y-6">
      <PageHeader title="Academic Results & Transcripts" subtitle="View your cumulative grade point average (CGPA) and semester grades" />

      {/* Summary KPI Bar */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="app-card p-5 flex justify-between items-center">
          <div>
            <span className="text-xs text-app-softText font-semibold block">Cumulative GPA (CGPA)</span>
            <span className="text-3xl font-extrabold text-app-primary">{resultsData?.cgpa || '3.82'}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-app-primary/20 text-app-primary grid place-items-center font-bold text-xl">
            A
          </div>
        </div>

        <div className="app-card p-5 flex justify-between items-center">
          <div>
            <span className="text-xs text-app-softText font-semibold block">Credits Completed</span>
            <span className="text-3xl font-extrabold text-app-accent">{resultsData?.totalCreditsCompleted || 48}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-app-accent/20 text-app-accent grid place-items-center font-bold text-xl">
            CR
          </div>
        </div>

        <div className="app-card p-5 flex justify-between items-center">
          <div>
            <span className="text-xs text-app-softText font-semibold block">Academic Standing</span>
            <span className="text-xl font-bold text-app-success">Dean&apos;s Honor List</span>
          </div>
          <div className="px-3 py-1 rounded-xl bg-app-success/20 text-app-success text-xs font-bold">
            Active
          </div>
        </div>
      </div>

      {/* Semester Results Breakdown */}
      {semesters.length > 0 && (
        <div className="app-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-app-border pb-4">
            <h3 className="text-lg font-bold text-app-text">Semester Grades Breakdown</h3>
            <div className="flex items-center gap-2">
              <label className="text-xs text-app-softText font-medium">Select Term:</label>
              <select
                className="app-input text-xs py-1.5 px-3 rounded-xl"
                value={selectedSemesterIndex}
                onChange={(e) => setSelectedSemesterIndex(Number(e.target.value))}
              >
                {semesters.map((sem, idx) => (
                  <option key={idx} value={idx}>
                    {sem.term}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeSemester && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-app-panel/20 p-4 rounded-2xl">
                <div>
                  <h4 className="text-base font-bold text-app-text">{activeSemester.term}</h4>
                  <span className="text-xs text-app-softText font-medium">Official Transcript Record</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-app-softText font-semibold block">Term GPA</span>
                  <span className="text-2xl font-bold text-app-accent">{activeSemester.gpa}</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-app-border text-app-softText uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Course Code</th>
                      <th className="py-3 px-4">Course Name</th>
                      <th className="py-3 px-4">Credits</th>
                      <th className="py-3 px-4">Grade Earned</th>
                      <th className="py-3 px-4">Grade Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-app-border text-app-text">
                    {activeSemester.courses.map((c, idx) => (
                      <tr key={idx} className="hover:bg-app-panel/30">
                        <td className="py-3 px-4 font-bold text-app-accent">{c.code}</td>
                        <td className="py-3 px-4 font-medium">{c.name}</td>
                        <td className="py-3 px-4">{c.credits}</td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-md bg-app-primary/20 text-app-primary font-bold">
                            {c.grade}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold">{c.points.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
