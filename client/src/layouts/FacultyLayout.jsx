import { Outlet } from 'react-router-dom'
import Footer from '../components/common/Footer'
import Navbar from '../components/common/Navbar'
import Sidebar from '../components/common/Sidebar'

const links = [
  { to: '/faculty/dashboard', label: 'Dashboard' },
  { to: '/faculty/profile', label: 'Profile' },
  { to: '/faculty/courses', label: 'Course Management' },
  { to: '/faculty/attendance', label: 'Mark Attendance' },
  { to: '/faculty/assignments', label: 'Assignment Creation' },
  { to: '/faculty/grading', label: 'Grading & Results' },
  { to: '/faculty/exam-schedule', label: 'Exam Schedule' },
  { to: '/faculty/notices', label: 'Notices & Bulletins' },
]

export default function FacultyLayout() {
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
