import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function Grading() {
  const [assignments, setAssignments] = useState([])
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [gradeInputs, setGradeInputs] = useState({}) // { [studentId]: { grade: '', feedback: '' } }
  const [savingStudentId, setSavingStudentId] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchAssignments()
  }, [])

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getFacultyAssignments()
      setAssignments(res.assignments || [])
      if (res.assignments && res.assignments.length > 0) {
        selectAssignment(res.assignments[0])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const selectAssignment = (assign) => {
    setSelectedAssignment(assign)
    const inputs = {}
    ;(assign.submissions || []).forEach((sub) => {
      inputs[sub.studentId] = {
        grade: sub.grade !== null && sub.grade !== undefined ? sub.grade : '',
        feedback: sub.feedback || '',
      }
    })
    setGradeInputs(inputs)
  }

  const handleGradeChange = (studentId, field, value) => {
    setGradeInputs((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      },
    }))
  }

  const handleSaveGrade = async (studentId) => {
    if (!selectedAssignment) return
    const input = gradeInputs[studentId]
    if (!input || input.grade === '') return

    try {
      setSavingStudentId(studentId)
      setMessage('')
      const res = await umsApi.gradeAssignment({
        assignmentId: selectedAssignment.id,
        studentId,
        grade: input.grade,
        feedback: input.feedback,
      })
      setMessage(res.message)
      await fetchAssignments()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save grade')
    } finally {
      setSavingStudentId(null)
    }
  }

  if (loading) return <LoadingSpinner />

  const submissions = selectedAssignment?.submissions || []

  return (
    <div className="space-y-6">
      <PageHeader title="Submissions & Grading" subtitle="Review student solution submissions, enter points, and post feedback" />

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      {/* Assignment Select Bar */}
      <div className="app-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-app-border pb-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-app-softText uppercase">Select Assignment:</label>
            <select
              className="app-input text-xs"
              value={selectedAssignment?.id || ''}
              onChange={(e) => {
                const found = assignments.find((a) => a.id === e.target.value)
                if (found) selectAssignment(found)
              }}
            >
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.courseCode} - {a.title} ({a.totalPoints} pts)
                </option>
              ))}
            </select>
          </div>

          {selectedAssignment && (
            <div className="text-xs text-app-softText">
              Submissions: <strong className="text-app-text">{submissions.length} Received</strong> | Max Points:{' '}
              <strong className="text-app-accent">{selectedAssignment.totalPoints} pts</strong>
            </div>
          )}
        </div>

        {/* Submissions List */}
        {submissions.length === 0 ? (
          <div className="p-6 text-center text-app-softText text-xs">
            No submissions recorded for this assignment yet.
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            {submissions.map((sub) => {
              const currentInput = gradeInputs[sub.studentId] || { grade: '', feedback: '' }

              return (
                <div key={sub.studentId} className="p-4 rounded-2xl border border-app-border bg-app-panel/20 space-y-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <h4 className="text-base font-bold text-app-text">{sub.studentName}</h4>
                      <p className="text-xs text-app-softText">Student ID: {sub.studentId}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-app-softText">Submitted file:</span>
                      <span className="px-2.5 py-1 rounded bg-app-accent/20 text-app-accent font-bold">
                        {sub.fileUrl}
                      </span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-3 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-app-softText mb-1">Score / {selectedAssignment.totalPoints}</label>
                      <input
                        type="number"
                        className="app-input text-xs"
                        placeholder="Enter score"
                        value={currentInput.grade}
                        onChange={(e) => handleGradeChange(sub.studentId, 'grade', e.target.value)}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-app-softText mb-1">Feedback Comments</label>
                      <input
                        type="text"
                        className="app-input text-xs"
                        placeholder="Provide feedback on submission..."
                        value={currentInput.feedback}
                        onChange={(e) => handleGradeChange(sub.studentId, 'feedback', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleSaveGrade(sub.studentId)}
                      disabled={savingStudentId === sub.studentId}
                      className="px-4 py-2 rounded-xl bg-app-success text-white font-bold text-xs hover:opacity-90 transition disabled:opacity-50"
                    >
                      {savingStudentId === sub.studentId ? 'Saving...' : 'Save Grade'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
