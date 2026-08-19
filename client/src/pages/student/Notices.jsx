import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'
import { useAuth } from '../../context/AuthContext'

const getNoticeId = (notice) => notice?.id || notice?._id

export function NoticeList() {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true)
        const res = await umsApi.getStudentNotices()
        setNotices(Array.isArray(res.notices) ? res.notices : [])
      } catch (err) {
        console.error(err)
        setNotices([])
      } finally {
        setLoading(false)
      }
    }

    fetchNotices()
  }, [])

  const categories = ['All', 'Academic', 'Event', 'IT Service']
  const filteredNotices = notices.filter(
    (n) => selectedCategory === 'All' || n.category?.toLowerCase() === selectedCategory.toLowerCase(),
  )

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-xl px-3 py-1 text-xs font-bold transition ${
              selectedCategory === cat ? 'bg-app-accent text-white shadow-md' : 'text-app-softText hover:text-app-text'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredNotices.length === 0 ? (
          <div className="app-card p-6 text-center text-app-softText">No announcements found under this category.</div>
        ) : (
          filteredNotices.map((notice) => {
            const noticeId = getNoticeId(notice)

            return (
              <div key={noticeId} className="app-card p-5 space-y-3">
                <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-app-accent/20 px-2.5 py-0.5 text-xs font-bold text-app-accent">
                      {notice.category || 'General'}
                    </span>
                    {notice.priority && (
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          notice.priority === 'High'
                            ? 'bg-app-danger/20 text-app-danger'
                            : notice.priority === 'Medium'
                            ? 'bg-app-softText/20 text-app-softText'
                            : 'bg-app-panel text-app-mutedText'
                        }`}
                      >
                        {notice.priority} Priority
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-app-softText">Published on {notice.date}</span>
                </div>

                <h3 className="text-lg font-bold text-app-text">{notice.title}</h3>
                <p className="text-xs leading-relaxed text-app-softText">{notice.message || notice.content}</p>

                <div className="flex items-center justify-between border-t border-app-border pt-3 text-xs text-app-softText">
                  <span>
                    Issued by: <strong className="text-app-text">{notice.author || 'University Admin'}</strong>
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default function Notices() {
  const { user } = useAuth()
  const [showModal, setShowModal] = useState(false)
  const [message, setMessage] = useState('')
  const [newNotice, setNewNotice] = useState({
    title: '',
    message: '',
    category: 'Academic',
    priority: 'Medium',
  })
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')

  const canPublish = user?.role === 'admin' || user?.role === 'faculty'
  const canDelete = user?.role === 'admin'

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true)
        const res = await umsApi.getStudentNotices()
        setNotices(Array.isArray(res.notices) ? res.notices : [])
      } catch (err) {
        console.error(err)
        setNotices([])
      } finally {
        setLoading(false)
      }
    }

    fetchNotices()
  }, [])

  const handleCreateNotice = async (e) => {
    e.preventDefault()
    try {
      setMessage('')
      const res = await umsApi.createAdminNotice(newNotice)
      setMessage(res.message || 'Notice published successfully!')
      setShowModal(false)
      setNewNotice({ title: '', message: '', category: 'Academic', priority: 'Medium' })
      const refreshed = await umsApi.getStudentNotices()
      setNotices(Array.isArray(refreshed.notices) ? refreshed.notices : [])
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to publish notice.')
    }
  }

  const handleDeleteNotice = async (id) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return
    try {
      setMessage('')
      const res = await umsApi.deleteAdminNotice(id)
      setMessage(res.message || 'Notice deleted.')
      const refreshed = await umsApi.getStudentNotices()
      setNotices(Array.isArray(refreshed.notices) ? refreshed.notices : [])
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to delete notice.')
    }
  }

  const categories = ['All', 'Academic', 'Event', 'IT Service']
  const filteredNotices = notices.filter(
    (n) => selectedCategory === 'All' || n.category?.toLowerCase() === selectedCategory.toLowerCase(),
  )

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <PageHeader title="University Notices & Bulletins" subtitle="Official announcements, campus events, and administration updates" />

        <div className="flex flex-wrap items-center gap-2">
          {canPublish && (
            <button
              onClick={() => setShowModal(true)}
              className="whitespace-nowrap rounded-xl bg-app-accent px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-90"
            >
              + Publish Notice
            </button>
          )}

          <div className="flex items-center gap-1.5 rounded-2xl border border-app-border bg-app-panel/30 p-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1 text-xs font-bold transition ${
                  selectedCategory === cat ? 'bg-app-accent text-white shadow-md' : 'text-app-softText hover:text-app-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-sm font-medium text-app-primary">
          {message}
        </div>
      )}

      <div className="space-y-4">
        {filteredNotices.length === 0 ? (
          <div className="app-card p-6 text-center text-app-softText">No announcements found under this category.</div>
        ) : (
          filteredNotices.map((notice) => {
            const noticeId = getNoticeId(notice)

            return (
              <div key={noticeId} className="app-card p-5 space-y-3">
                <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-app-accent/20 px-2.5 py-0.5 text-xs font-bold text-app-accent">
                      {notice.category || 'General'}
                    </span>
                    {notice.priority && (
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          notice.priority === 'High'
                            ? 'bg-app-danger/20 text-app-danger'
                            : notice.priority === 'Medium'
                            ? 'bg-app-softText/20 text-app-softText'
                            : 'bg-app-panel text-app-mutedText'
                        }`}
                      >
                        {notice.priority} Priority
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-app-softText">Published on {notice.date}</span>
                </div>

                <h3 className="text-lg font-bold text-app-text">{notice.title}</h3>
                <p className="text-xs leading-relaxed text-app-softText">{notice.message || notice.content}</p>

                <div className="flex items-center justify-between border-t border-app-border pt-3 text-xs text-app-softText">
                  <span>
                    Issued by: <strong className="text-app-text">{notice.author || 'University Admin'}</strong>
                  </span>

                  {canDelete && (
                    <button
                      onClick={() => handleDeleteNotice(noticeId)}
                      className="rounded-md border border-app-danger px-2.5 py-1 text-[11px] font-bold text-app-danger transition hover:bg-app-danger/10"
                    >
                      Delete Notice
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="app-card max-w-md w-full space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-app-border pb-3">
              <h3 className="text-lg font-bold text-app-text">Publish University Notice</h3>
              <button onClick={() => setShowModal(false)} className="font-bold text-app-softText hover:text-app-text">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-app-softText">Notice Title</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  required
                  value={newNotice.title}
                  onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                  placeholder="e.g. End Semester Exam Registration"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-app-softText">Category</label>
                  <select
                    className="app-input text-xs"
                    value={newNotice.category}
                    onChange={(e) => setNewNotice({ ...newNotice, category: e.target.value })}
                  >
                    <option value="Academic">Academic</option>
                    <option value="Event">Event</option>
                    <option value="IT Service">IT Service</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-app-softText">Priority</label>
                  <select
                    className="app-input text-xs"
                    value={newNotice.priority}
                    onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value })}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-app-softText">Notice Body / Message</label>
                <textarea
                  rows={4}
                  className="app-input text-xs"
                  required
                  value={newNotice.message}
                  onChange={(e) => setNewNotice({ ...newNotice, message: e.target.value })}
                  placeholder="Details of the announcement..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl bg-app-panel px-4 py-2 text-xs font-bold text-app-text transition hover:bg-app-panel/80"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-app-accent px-5 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-90"
                >
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
