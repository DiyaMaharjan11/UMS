import { Outlet } from 'react-router-dom'
import Footer from '../components/common/Footer'
import Navbar from '../components/common/Navbar'
import Sidebar from '../components/common/Sidebar'

const links = [
  { to: '/student/dashboard', label: 'Dashboard' },
  { to: '/student/profile', label: 'Profile' },
  { to: '/student/course-registration', label: 'Course Registration' },
  { to: '/student/attendance', label: 'Attendance' },
  { to: '/student/assignments', label: 'Assignments' },
  { to: '/student/exam-schedule', label: 'Exam Schedule' },
  { to: '/student/results', label: 'Results' },
  { to: '/student/notices', label: 'Notices' },
]

export default function StudentLayout() {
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
