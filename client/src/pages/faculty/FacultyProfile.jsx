import { useEffect, useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { umsApi } from '../../services/umsApi'

export default function FacultyProfile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', title: '', department: '' })
  const [message, setMessage] = useState('')
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '' })
  const [passwordMessage, setPasswordMessage] = useState('')

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const data = await umsApi.getFacultyProfile()
      setProfile(data.user)
      setFormData({
        name: data.user.name || '',
        phone: data.user.phone || '',
        title: data.user.title || 'Associate Professor',
        department: data.user.department || 'Computer Science',
      })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      setMessage('')
      const res = await umsApi.updateFacultyProfile(formData)
      setProfile(res.user)
      setMessage('Faculty profile updated successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      console.error(err)
      setMessage('Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    try {
      setSavingPassword(true)
      setPasswordMessage('')
      const res = await umsApi.changePassword(passwordData.currentPassword, passwordData.newPassword)
      setPasswordMessage(res.message || 'Password changed successfully!')
      setPasswordData({ currentPassword: '', newPassword: '' })
      setTimeout(() => setPasswordMessage(''), 3000)
    } catch (err) {
      console.error(err)
      setPasswordMessage(err.response?.data?.message || 'Failed to change password.')
    } finally {
      setSavingPassword(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <PageHeader title="Faculty Profile" subtitle="Manage academic title, department info, and contact details" />

      {message && (
        <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm">
          {message}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="app-card p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 rounded-full bg-app-primary/20 border-2 border-app-primary grid place-items-center text-app-primary text-3xl font-bold">
            {profile?.name?.charAt(0) || 'F'}
          </div>
          <div>
            <h3 className="text-xl font-bold text-app-text">{profile?.name}</h3>
            <p className="text-sm text-app-mutedText font-medium">{profile?.title}</p>
          </div>
          <div className="w-full pt-4 border-t border-app-border space-y-2 text-left text-sm text-app-text">
            <div className="flex justify-between">
              <span className="text-app-softText font-medium">Role:</span>
              <span className="capitalize font-semibold">{profile?.role}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-app-softText font-medium">Employee ID:</span>
              <span className="font-semibold">{profile?.employeeId || 'FAC-809'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-app-softText font-medium">Department:</span>
              <span className="font-semibold">{profile?.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-app-softText font-medium">Status:</span>
              <span className="px-2 py-0.5 rounded text-xs bg-app-success/20 text-app-success font-semibold">Active</span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="md:col-span-2 app-card p-6">
          <h4 className="text-lg font-bold text-app-text mb-4">Update Faculty Details</h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Full Name</label>
                <input
                  type="text"
                  className="app-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Email Address (Read-only)</label>
                <input
                  type="email"
                  className="app-input opacity-70 cursor-not-allowed"
                  value={profile?.email || ''}
                  disabled
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Academic Title</label>
                <input
                  type="text"
                  className="app-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Associate Professor"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-app-softText mb-1">Phone Number</label>
                <input
                  type="text"
                  className="app-input"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 987-654-3210"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Department</label>
              <input
                type="text"
                className="app-input"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-app-accent text-white font-bold hover:opacity-90 transition disabled:opacity-50"
              >
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="app-card p-6">
        <h4 className="text-lg font-bold text-app-text mb-4">Change Password</h4>

        {passwordMessage && (
          <div className="rounded-xl border border-app-primary bg-app-primary/10 p-4 text-app-primary font-medium text-sm mb-4">
            {passwordMessage}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="app-input pr-16"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-app-primary hover:opacity-80"
                >
                  {showCurrentPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  className="app-input pr-16"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-app-primary hover:opacity-80"
                >
                  {showNewPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-6 py-2.5 rounded-xl bg-app-accent text-white font-bold hover:opacity-90 transition disabled:opacity-50"
            >
              {savingPassword ? 'Updating Password...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
