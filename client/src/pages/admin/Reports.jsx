import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function Reports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({ title: '', category: 'Academic', value: '' })

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      setLoading(true)
      const res = await umsApi.getAdminReports()
      setReports(res.reports || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async (e) => {
    e.preventDefault()
    try {
      setMessage('')
      const res = await umsApi.createAdminReport(formData)
      setMessage(res.message)
      setShowModal(false)
      setFormData({ title: '', category: 'Academic', value: '' })
      await fetchReports()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to generate report')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader title="System & Academic Reports" subtitle="Generate, review, and export university audit reports and analytics" />
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-xl bg-app-accent text-white font-bold text-xs hover:opacity-90 transition shadow-md whitespace-nowrap"
        >
          + Generate New Report
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      {/* Reports Table */}
      <div className="app-card overflow-hidden">
        <div className="p-4 border-b border-app-border">
          <h3 className="text-base font-bold text-app-text">Generated Reports Index</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-app-panel/30 text-app-softText uppercase tracking-wider font-semibold border-b border-app-border">
                <th className="py-3 px-4">Report Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Summary Metric / Value</th>
                <th className="py-3 px-4">Generation Date</th>
                <th className="py-3 px-4">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border text-app-text">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-app-softText">
                    No reports generated yet.
                  </td>
                </tr>
              ) : (
                reports.map((rep) => (
                  <tr key={rep.id} className="hover:bg-app-panel/20">
                    <td className="py-3 px-4 font-bold text-app-text">{rep.title}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded bg-app-accent/20 text-app-accent font-semibold">
                        {rep.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-app-primary">{rep.value}</td>
                    <td className="py-3 px-4 text-app-softText">{rep.date}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded bg-app-success/20 text-app-success font-bold">
                        {rep.status || 'Finalized'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm grid place-items-center p-4 z-50">
          <div className="app-card max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-app-border pb-3">
              <h3 className="text-lg font-bold text-app-text">Generate New Report</h3>
              <button onClick={() => setShowModal(false)} className="text-app-softText hover:text-app-text font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Report Title</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  placeholder="e.g. Midterm Attendance Audit"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Category</label>
                <select
                  className="app-input text-xs"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Academic">Academic</option>
                  <option value="Performance">Performance</option>
                  <option value="Financial">Financial</option>
                  <option value="System">System</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Key Summary Metric / Value</label>
                <input
                  type="text"
                  className="app-input text-xs"
                  placeholder="e.g. 96.5% Target Reached"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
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
                  Generate Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
