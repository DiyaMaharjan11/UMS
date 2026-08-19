import { Outlet } from 'react-router-dom'
import Footer from '../components/common/Footer'
import Navbar from '../components/common/Navbar'
import Sidebar from '../components/common/Sidebar'

const links = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/profile', label: 'Profile' },
  { to: '/admin/users', label: 'User Management' },
  { to: '/admin/courses', label: 'Course Catalog' },
  { to: '/admin/departments', label: 'Department Management' },
  { to: '/admin/reports', label: 'Reports & Audits' },
  { to: '/admin/analytics', label: 'Analytics' },
  { to: '/admin/exam-schedule', label: 'Exam Schedules' },
  { to: '/admin/notices', label: 'Notices & Bulletins' },
]

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-app-background text-app-text flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar links={links} />
        <main className="flex-1 p-6 bg-app-background text-app-text">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  )
}
