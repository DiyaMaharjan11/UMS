import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function Assignments() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [submittingId, setSubmittingId] = useState(null)
  const [fileInput, setFileInput] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchAssignments()
  }, [])

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getStudentAssignments()
      setAssignments(res.assignments || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAssignment = async (assignmentId) => {
    if (!fileInput.trim()) return
    try {
      setMessage('')
      const res = await umsApi.submitAssignment(assignmentId, fileInput)
      setMessage(res.message)
      setSubmittingId(null)
      setFileInput('')
      await fetchAssignments()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to submit assignment')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <PageHeader title="Course Assignments" subtitle="Track homework, submit tasks, and check feedback" />

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      <div className="space-y-4">
        {assignments.length === 0 ? (
          <div className="app-card p-6 text-center text-app-softText">No assignments found.</div>
        ) : (
          assignments.map((item) => {
            const sub = item.submission
            const isSubmitting = submittingId === item.id

            return (
              <div key={item.id} className="app-card p-5 space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                  <div>
                    <span className="text-xs font-bold text-app-accent uppercase">{item.courseCode} - {item.courseName}</span>
                    <h3 className="text-lg font-bold text-app-text">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-app-softText font-semibold">Total: {item.totalPoints} pts</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        sub?.status === 'Graded'
                          ? 'bg-app-success/20 text-app-success'
                          : sub?.status === 'Submitted'
                          ? 'bg-app-accent/20 text-app-accent'
                          : 'bg-app-danger/20 text-app-danger'
                      }`}
                    >
                      {sub ? sub.status : 'Pending Submission'}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-app-softText">{item.description}</p>

                <div className="flex flex-wrap justify-between items-center pt-3 border-t border-app-border text-xs text-app-text">
                  <div>
                    <span className="text-app-softText font-medium">Due Date:</span>{' '}
                    <strong className="text-app-danger">{item.dueDate}</strong>
                  </div>

                  {sub ? (
                    <div className="text-right space-y-1">
                      <div>
                        <span className="text-app-softText">Submitted file:</span>{' '}
                        <strong className="text-app-accent">{sub.fileUrl}</strong>
                      </div>
                      {sub.grade !== null && sub.grade !== undefined && (
                        <div className="text-app-success font-bold">
                          Score: {sub.grade} / {item.totalPoints} pts
                        </div>
                      )}
                      {sub.feedback && (
                        <div className="text-xs italic text-app-softText">
                          &quot;{sub.feedback}&quot;
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => setSubmittingId(item.id)}
                      className="px-4 py-2 rounded-xl bg-app-accent text-white font-bold hover:opacity-90 transition shadow-md"
                    >
                      Submit Assignment
                    </button>
                  )}
                </div>

                {/* Submission Drawer / Modal Form */}
                {isSubmitting && (
                  <div className="pt-4 border-t border-app-border bg-app-panel/20 p-4 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-app-text">Submit Solution File / Link</h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="app-input text-xs"
                        placeholder="Enter file name or submission link (e.g. recursion_hw.pdf)"
                        value={fileInput}
                        onChange={(e) => setFileInput(e.target.value)}
                      />
                      <button
                        onClick={() => handleSubmitAssignment(item.id)}
                        className="px-4 py-2 rounded-xl bg-app-success text-white text-xs font-bold hover:opacity-90 transition whitespace-nowrap"
                      >
                        Confirm Submit
                      </button>
                      <button
                        onClick={() => setSubmittingId(null)}
                        className="px-3 py-2 rounded-xl bg-app-panel text-app-text text-xs font-bold hover:bg-app-panel/80 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
