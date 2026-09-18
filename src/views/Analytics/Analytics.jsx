// Implements FR-10 (Analytics — Adherence & Workload Trends using AdherenceLog)
import React, { useMemo } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  HeartPulse,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Badge from '../../components/ui/Badge.jsx';

export const Analytics = () => {
  const { adherenceLogs, tasks, familyMembers, patient } = useApp();

  // 1. Overall Adherence Metrics
  const metrics = useMemo(() => {
    const total = adherenceLogs.length;
    const taken = adherenceLogs.filter((l) => l.result === 'taken').length;
    const skipped = adherenceLogs.filter((l) => l.result === 'skipped').length;
    const missed = adherenceLogs.filter((l) => l.result === 'missed').length;
    const rate = total > 0 ? Math.round((taken / total) * 100) : 100;

    return { total, taken, skipped, missed, rate };
  }, [adherenceLogs]);

  // 2. Weekly Adherence Trend Data for Recharts LineChart
  const weeklyTrendData = useMemo(() => {
    // Group logs into 4 past weeks
    const weeks = [
      { name: 'Week 1', taken: 0, skipped: 0, missed: 0, total: 0 },
      { name: 'Week 2', taken: 0, skipped: 0, missed: 0, total: 0 },
      { name: 'Week 3', taken: 0, skipped: 0, missed: 0, total: 0 },
      { name: 'Week 4 (Current)', taken: 0, skipped: 0, missed: 0, total: 0 }
    ];

    const now = Date.now();
    const oneWeekMs = 7 * 24 * 60 * 60 * 1000;

    adherenceLogs.forEach((log) => {
      const logTime = new Date(log.timestamp).getTime();
      const diffMs = now - logTime;
      const weekIndex = Math.floor(diffMs / oneWeekMs);

      // Map to 4 weeks (0 = current week, 3 = oldest week)
      if (weekIndex >= 0 && weekIndex < 4) {
        const targetSlot = weeks[3 - weekIndex];
        targetSlot.total += 1;
        if (log.result === 'taken') targetSlot.taken += 1;
        else if (log.result === 'skipped') targetSlot.skipped += 1;
        else if (log.result === 'missed') targetSlot.missed += 1;
      }
    });

    return weeks.map((w) => ({
      name: w.name,
      'Adherence Rate (%)': w.total > 0 ? Math.round((w.taken / w.total) * 100) : 100,
      'Taken Doses': w.taken,
      'Skipped Doses': w.skipped
    }));
  }, [adherenceLogs]);

  // 3. Adherence Outcome Breakdown for Recharts PieChart
  const outcomePieData = useMemo(() => {
    return [
      { name: 'Taken as Scheduled', value: metrics.taken, color: '#059669' },
      { name: 'Skipped / Held', value: metrics.skipped, color: '#d97706' },
      { name: 'Missed Doses', value: metrics.missed, color: '#e11d48' }
    ].filter((item) => item.value > 0);
  }, [metrics]);

  // 4. Caregiver Workload & Task Distribution for Recharts BarChart
  const caregiverWorkloadData = useMemo(() => {
    return familyMembers.map((member) => {
      const memberTasks = tasks.filter((t) => t.assignee_id === member.user_id);
      const completed = memberTasks.filter((t) => t.status === 'completed').length;
      const pending = memberTasks.filter((t) => t.status !== 'completed').length;

      return {
        name: member.name.split(' ')[0], // First name for neat chart label
        fullName: member.name,
        'Completed Tasks': completed,
        'Pending Tasks': pending
      };
    });
  }, [familyMembers, tasks]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Clinical Adherence & Care Analytics</h1>
            <Badge variant="purple" size="sm">AdherenceLog Analysis</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time statistical evaluation of medication adherence rate and caregiver task allocation for{' '}
            <strong className="text-slate-800">{patient?.profile?.name}</strong>
          </p>
        </div>

        <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-700 flex-shrink-0" />
          <span>Rendered using <strong>Recharts</strong> with normalized LocalStorage records</span>
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Adherence"
          value={`${metrics.rate}%`}
          subtitle="Target threshold: >= 80%"
          icon={TrendingUp}
          iconBg="bg-emerald-50 text-emerald-700"
          badgeText={metrics.rate >= 80 ? 'Therapeutic' : 'Needs Attention'}
          badgeVariant={metrics.rate >= 80 ? 'success' : 'warning'}
        />

        <StatCard
          title="Confirmed Taken"
          value={metrics.taken}
          subtitle="Doses recorded on time"
          icon={CheckCircle2}
          iconBg="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Skipped / Deferred"
          value={metrics.skipped}
          subtitle="Patient skipped with reason log"
          icon={AlertTriangle}
          iconBg="bg-amber-50 text-amber-700"
        />

        <StatCard
          title="Active Care Tasks"
          value={tasks.filter((t) => t.status !== 'completed').length}
          subtitle={`Across ${familyMembers.length} circle members`}
          icon={Users}
          iconBg="bg-purple-50 text-purple-700"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: 4-Week Adherence Trend */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>4-Week Medication Adherence Trend</CardTitle>
              <p className="text-xs text-slate-500">Weekly compliance percentage calculated from AdherenceLogs</p>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: '6px',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line
                    type="monotone"
                    dataKey="Adherence Rate (%)"
                    stroke="#0284c7"
                    strokeWidth={2.5}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Dose Outcome Distribution (Pie/Donut) */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Dose Intake Distribution</CardTitle>
              <p className="text-xs text-slate-500">Ratio of taken vs skipped vs missed doses</p>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={outcomePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {outcomePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: '6px',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 3: Caregiver Workload & Task Allocation (Bar Chart) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Caregiver Task Distribution & Completion</CardTitle>
              <p className="text-xs text-slate-500">Workload balance across authorized family care circle members</p>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={caregiverWorkloadData}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: '6px',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="Completed Tasks" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Pending Tasks" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Adherence Log Audit Trail */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Adherence Log Audit Trail</CardTitle>
          <span className="text-xs text-slate-500 font-mono">ADHERENCE_LOGS Table</span>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-60">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] sticky top-0">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Outcome</th>
                  <th className="p-3">Log ID</th>
                  <th className="p-3">Clinical / Patient Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {adherenceLogs.slice(0, 8).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50">
                    <td className="p-3 whitespace-nowrap text-slate-500">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={
                          log.result === 'taken'
                            ? 'success'
                            : log.result === 'skipped'
                            ? 'warning'
                            : 'danger'
                        }
                        size="sm"
                      >
                        {log.result.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-400">
                      {log.id.slice(0, 14)}...
                    </td>
                    <td className="p-3 text-slate-600 italic">
                      {log.notes || 'Routine administration logged'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;
