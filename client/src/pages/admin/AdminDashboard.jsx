import PageHeader from '../../components/common/PageHeader'
import StatsCard from '../../components/dashboard/StatsCard'
import ChartCard from '../../components/dashboard/ChartCard'

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="Admin Command Center" subtitle="Institution-level telemetry, active user metrics, and infrastructure health" />
      <div className="grid md:grid-cols-4 gap-4">
        <StatsCard label="Registered Students" value="420" icon="🎓" />
        <StatsCard label="Faculty Staff" value="32" icon="👨‍🏫" />
        <StatsCard label="Active Departments" value="3" icon="🏛️" />
        <StatsCard label="System Uptime" value="100%" icon="⚡" />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <ChartCard title="System Telemetry Overview">
          <div className="text-xs text-app-softText space-y-2 w-full">
            <div className="flex justify-between">
              <span>Database Sync Status:</span>
              <span className="text-app-success font-bold">Synced & Healthy</span>
            </div>
            <div className="flex justify-between">
              <span>Server Response Time:</span>
              <span className="text-app-accent font-bold">12ms</span>
            </div>
          </div>
        </ChartCard>
        <ChartCard title="Quick Management Links">
          <div className="flex flex-wrap gap-2">
            <span className="skeuo-badge px-3 py-1.5 rounded-xl text-xs font-bold text-app-text">User Directory</span>
            <span className="skeuo-badge px-3 py-1.5 rounded-xl text-xs font-bold text-app-text">Department Catalog</span>
            <span className="skeuo-badge px-3 py-1.5 rounded-xl text-xs font-bold text-app-text">Audit Reports</span>
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
