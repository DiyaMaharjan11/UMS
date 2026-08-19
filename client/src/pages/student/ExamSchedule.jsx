import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'
import { useAuth } from '../../context/AuthContext'

export default function ExamSchedule() {
  const { user } = useAuth()
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [message, setMessage] = useState('')

  const [newExam, setNewExam] = useState({
    courseCode: '',
    subject: '',
    date: '',
    time: '09:00 AM - 11:00 AM',
    venue: 'Main Auditorium',
    seat: 'TBD',
  })

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    fetchExams()
  }, [])

  const fetchExams = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getStudentExamSchedule()
      setExams(Array.isArray(res.exams) ? res.exams : [])
    } catch (err) {
      console.error(err)
      setExams([])
    } finally {
      setLoading(false)
    }
  }

  const handleScheduleExam = async (e) => {
    e.preventDefault()
    try {
      setMessage('')
      const res = await umsApi.createAdminExam(newExam)
      setMessage(res.message || 'Exam scheduled successfully!')
      setShowModal(false)
      setNewExam({
        courseCode: '',
        subject: '',
        date: '',
        time: '09:00 AM - 11:00 AM',
        venue: 'Main Auditorium',
        seat: 'TBD',
      })
      await fetchExams()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to schedule exam.')
    }
  }

  const handleDeleteExam = async (id) => {
    if (!window.confirm('Are you sure you want to remove this scheduled exam?')) return
    try {
      setMessage('')
      const res = await umsApi.deleteAdminExam(id)
      setMessage(res.message || 'Exam removed.')
      await fetchExams()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to remove exam.')
    }
  }

  const normalizedSearch = (searchTerm || '').trim().toLowerCase()
  const filteredExams = !normalizedSearch
    ? exams
    : exams.filter((e) => {
        const subject = (e?.subject || '').toLowerCase()
        const courseCode = (e?.courseCode || '').toLowerCase()
        return subject.includes(normalizedSearch) || courseCode.includes(normalizedSearch)
      })

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader title="Exam Schedule" subtitle="Upcoming semester examinations, hall tickets & venues" />

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 rounded-xl bg-app-accent text-white font-bold text-xs hover:opacity-90 transition shadow-md whitespace-nowrap"
            >
              + Schedule Exam
            </button>
          )}

          <input
            type="text"
            className="app-input max-w-xs text-xs"
            placeholder="Filter by course code or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredExams.length === 0 ? (
          <div className="col-span-full app-card p-6 text-center text-app-softText">No exams scheduled matching your query.</div>
        ) : (
          filteredExams.map((exam) => (
            <div key={exam.id} className="app-card p-5 space-y-4 border-l-4 border-l-app-accent flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-app-accent uppercase">{exam.courseCode}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs bg-app-accent/20 text-app-accent font-semibold">
                    Scheduled
                  </span>
                </div>
                <h4 className="text-base font-bold text-app-text mt-2">{exam.subject}</h4>
              </div>

              <div className="space-y-2 text-xs pt-3 border-t border-app-border">
                <div className="flex justify-between">
                  <span className="text-app-softText font-medium">Date:</span>
                  <strong className="text-app-text">{exam.date}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-app-softText font-medium">Time Slot:</span>
                  <strong className="text-app-text">{exam.time}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-app-softText font-medium">Hall / Venue:</span>
                  <strong className="text-app-text">{exam.venue}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-app-softText font-medium">Seat Number:</span>
                  <strong className="text-app-primary">{exam.seat || 'Assigned at venue'}</strong>
                </div>

                {isAdmin && (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => handleDeleteExam(exam.id)}
                      className="px-2.5 py-1 rounded-md border border-app-danger text-app-danger hover:bg-app-danger/10 font-bold transition text-[11px]"
                    >
                      Remove Exam
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Schedule Exam Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm grid place-items-center p-4 z-50">
          <div className="app-card max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-app-border pb-3">
              <h3 className="text-lg font-bold text-app-text">Schedule New Examination</h3>
              <button onClick={() => setShowModal(false)} className="text-app-softText hover:text-app-text font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleScheduleExam} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Course Code</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    required
                    value={newExam.courseCode}
                    onChange={(e) => setNewExam({ ...newExam, courseCode: e.target.value })}
                    placeholder="CS101"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Exam Date</label>
                  <input
                    type="date"
                    className="app-input text-xs"
                    required
                    value={newExam.date}
                    onChange={(e) => setNewExam({ ...newExam, date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Exam Subject / Title</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  required
                  value={newExam.subject}
                  onChange={(e) => setNewExam({ ...newExam, subject: e.target.value })}
                  placeholder="e.g. Intro to Programming (Midterm)"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Time Slot</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    required
                    value={newExam.time}
                    onChange={(e) => setNewExam({ ...newExam, time: e.target.value })}
                    placeholder="09:00 AM - 11:00 AM"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-app-softText mb-1">Venue / Hall</label>
                  <input
                    type="text"
                    className="app-input text-xs"
                    value={newExam.venue}
                    onChange={(e) => setNewExam({ ...newExam, venue: e.target.value })}
                    placeholder="Main Auditorium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Seat Number / Allocation</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  value={newExam.seat}
                  onChange={(e) => setNewExam({ ...newExam, seat: e.target.value })}
                  placeholder="e.g. A-42 or TBD"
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
                  Confirm Exam Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
