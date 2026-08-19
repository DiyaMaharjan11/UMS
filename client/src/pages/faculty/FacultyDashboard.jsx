import PageHeader from '../../components/common/PageHeader'
import StatsCard from '../../components/dashboard/StatsCard'
import ChartCard from '../../components/dashboard/ChartCard'

export default function FacultyDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="Faculty Portal Dashboard" subtitle="Overview of your course load, student rosters, and pending submissions" />
      <div className="grid md:grid-cols-4 gap-4">
        <StatsCard label="Assigned Courses" value="3" subtitle="CS101, CS201, CS401" icon="📖" />
        <StatsCard label="Total Enrolled Students" value="115" subtitle="Across 3 sections" icon="👥" />
        <StatsCard label="Submissions to Grade" value="2" subtitle="Require evaluation" icon="✍️" />
        <StatsCard label="Today's Attendance" value="94.2%" subtitle="Recorded 1 lecture" icon="✅" />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <ChartCard title="Course Load Breakdown">
          <div className="text-xs text-app-softText space-y-3 w-full">
            <div className="flex justify-between">
              <span>CS101 Intro to Programming:</span>
              <strong className="text-app-text">40 Students</strong>
            </div>
            <div className="flex justify-between">
              <span>CS201 Data Structures:</span>
              <strong className="text-app-text">35 Students</strong>
            </div>
            <div className="flex justify-between">
              <span>CS401 Web Engineering:</span>
              <strong className="text-app-text">40 Students</strong>
            </div>
          </div>
        </ChartCard>
        <ChartCard title="Pending Grading Queue">
          <div className="text-xs text-app-softText space-y-2">
            <p className="font-bold text-app-text">Python Data Structures & Recursion</p>
            <p className="text-app-accent">1 submission ready for review</p>
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
