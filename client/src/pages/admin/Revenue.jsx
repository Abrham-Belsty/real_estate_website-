import { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatETB } from '../../utils/formatETB';
import Spinner from '../../components/common/Spinner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminRevenue() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    api.get(`/admin/revenue?year=${year}`).then(res => setData(res.data)).finally(() => setLoading(false));
  }, [year]);

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  // Build chart data
  const chartData = MONTHS.map((month, i) => {
    const monthNum = i + 1;
    const monthEntries = data?.monthlyRevenue?.filter(r => r._id.month === monthNum) || [];
    const basic = monthEntries.find(r => r._id.plan === 'basic')?.total || 0;
    const professional = monthEntries.find(r => r._id.plan === 'professional')?.total || 0;
    const enterprise = monthEntries.find(r => r._id.plan === 'enterprise')?.total || 0;
    return { month, basic, professional, enterprise, total: basic + professional + enterprise };
  });

  const handleExportCSV = () => {
    const rows = [['Month', 'Basic', 'Professional', 'Enterprise', 'Total']];
    chartData.forEach(r => rows.push([r.month, r.basic, r.professional, r.enterprise, r.total]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `revenue-${year}.csv`; a.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading text-3xl font-bold text-white">Revenue Reports</h1>
        <div className="flex items-center gap-3">
          <select className="input w-auto py-2" value={year} onChange={e => setYear(e.target.value)}>
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={handleExportCSV} className="btn-secondary text-sm py-2">📥 Export CSV</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card-dark p-5 rounded-xl">
          <p className="text-gray-400 text-sm">Total Revenue</p>
          <p className="font-heading text-2xl font-bold text-gold">{formatETB(data?.totalRevenue?.total || 0)}</p>
        </div>
        <div className="card-dark p-5 rounded-xl">
          <p className="text-gray-400 text-sm">Total Payments</p>
          <p className="font-heading text-2xl font-bold text-white">{data?.totalRevenue?.count || 0}</p>
        </div>
        <div className="card-dark p-5 rounded-xl">
          <p className="text-gray-400 text-sm">Active Subscriptions</p>
          <p className="font-heading text-2xl font-bold text-emerald">{data?.activeSubscriptions || 0}</p>
        </div>
        <div className="card-dark p-5 rounded-xl">
          <p className="text-gray-400 text-sm">Year</p>
          <p className="font-heading text-2xl font-bold text-white">{year}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="card-dark p-6 rounded-xl mb-8">
        <h3 className="font-heading text-lg font-semibold text-white mb-6">Monthly Revenue (ETB)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a2744" />
            <XAxis dataKey="month" stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
            <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: '#1a2744', border: '1px solid #B8860B', borderRadius: '8px', color: '#fff' }}
              formatter={(value) => [formatETB(value), '']}
            />
            <Legend />
            <Bar dataKey="basic" name="Basic" fill="#B8860B" radius={[4, 4, 0, 0]} />
            <Bar dataKey="professional" name="Professional" fill="#10B981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="enterprise" name="Enterprise" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Plan Breakdown */}
      <div className="card-dark p-6 rounded-xl">
        <h3 className="font-heading text-lg font-semibold text-white mb-4">Plan Breakdown</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-navy-light text-gray-400 text-left">
              <th className="pb-3">Plan</th>
              <th className="pb-3">Payments</th>
              <th className="pb-3">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {data?.planBreakdown?.map(plan => (
              <tr key={plan._id} className="border-b border-navy-light/50">
                <td className="py-3 text-white capitalize font-medium">{plan._id}</td>
                <td className="py-3 text-gray-300">{plan.count}</td>
                <td className="py-3 text-gold font-medium">{formatETB(plan.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
