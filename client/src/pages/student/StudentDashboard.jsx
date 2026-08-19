import ChartCard from '../../components/dashboard/ChartCard'
import RecentActivity from '../../components/dashboard/RecentActivity'
import StatsCard from '../../components/dashboard/StatsCard'
import PageHeader from '../../components/common/PageHeader'
import { NoticeList } from '../../pages/student/Notices'

export default function StudentDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Portal Dashboard"
        subtitle="Real-time academic telemetry, course progress, and upcoming tasks"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard label="Total Enrolled Courses" value="3" icon="📚" />
        <StatsCard label="Attendance Rate" value="93.5%" subtitle="Above 75% threshold" icon="📊" />
        <StatsCard label="Pending Assignments" value="1" subtitle="Due in 5 days" icon="📝" />
        <StatsCard label="Cumulative GPA" value="3.82" subtitle="Fall 2025 semester" icon="⭐" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ChartCard title="Attendance Performance Trend">
          <div className="space-y-2 text-center text-xs text-app-softText">
            <div className="flex justify-between font-bold text-app-text">
              <span>CS101: 93%</span>
              <span>CS201: 91%</span>
              <span>CS401: 80%</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-app-background shadow-skeuoIn">
              <div className="h-full w-[93%] bg-app-primary" />
            </div>
          </div>
        </ChartCard>

        <RecentActivity items={['Submitted Python Data Structures HW', 'Enrolled in CS401 Web Engineering', 'Cleared Fall 2025 Exam Registration']} />
      </div>

      <div className="pt-2">
        <NoticeList />
      </div>
    </div>
  )
}
