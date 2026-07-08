import { useState, useEffect } from 'react';
import client from '../api/client';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { Users, Clock, MousePointer2, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon: Icon, trend }) => (
  <div className="glass p-6 rounded-xl relative overflow-hidden group hover:border-primary/50 transition-colors">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-textMuted text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold">{value}</h3>
      </div>
      <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center border border-border group-hover:bg-primary/10 group-hover:border-primary/30 transition-colors">
        <Icon className="w-5 h-5 text-primary" />
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center text-xs text-green-400">
        <TrendingUp className="w-3 h-3 mr-1" />
        <span>{trend} vs last 30d</span>
      </div>
    )}
    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
  </div>
);

export default function Overview() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalVisits: 0, avgDuration: 0, uniqueVisitorsCount: 0 });
  const [timeseries, setTimeseries] = useState([]);
  const [topPages, setTopPages] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, timeRes, pagesRes] = await Promise.all([
          client.get('/admin/data/stats/overview'),
          client.get('/admin/data/stats/timeseries'),
          client.get('/admin/data/stats/top-pages')
        ]);
        
        if (overviewRes.data.success) setStats(overviewRes.data.data);
        if (timeRes.data.success) setTimeseries(timeRes.data.data);
        if (pagesRes.data.success) setTopPages(pagesRes.data.data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="animate-pulse flex space-x-4">Loading stats...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1">Overview</h1>
        <p className="text-textMuted text-sm">Your portfolio performance over the last 30 days.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Visits" value={stats.totalVisits} icon={MousePointer2} trend="+12%" />
        <StatCard title="Unique Visitors" value={stats.uniqueVisitorsCount} icon={Users} trend="+8%" />
        <StatCard title="Avg. Duration (s)" value={stats.avgDuration} icon={Clock} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-xl lg:col-span-2">
          <h3 className="text-sm font-medium text-textMuted mb-6">Traffic Over Time</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeseries}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="_id" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#333', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="visits" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-6 rounded-xl">
          <h3 className="text-sm font-medium text-textMuted mb-6">Top Pages</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topPages} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="_id" type="category" width={100} stroke="#888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#333', borderRadius: '8px' }}
                  cursor={{fill: '#262626'}}
                />
                <Bar dataKey="visits" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
