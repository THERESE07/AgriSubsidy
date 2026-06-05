import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Building2, Package, DollarSign, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { usersAPI } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const monthlyData = [
  { month: 'Jul', inputs: 400, subsidies: 240 },
  { month: 'Aug', inputs: 300, subsidies: 139 },
  { month: 'Sep', inputs: 600, subsidies: 380 },
  { month: 'Oct', inputs: 800, subsidies: 430 },
  { month: 'Nov', inputs: 500, subsidies: 300 },
  { month: 'Dec', inputs: 900, subsidies: 500 },
];

const StatCard: React.FC<{ title: string; value: string | number; subtitle?: string; icon: React.ElementType; color: string; bg: string }> = ({ title, value, subtitle, icon: Icon, color, bg }) => (
  <div className="card flex items-start gap-4">
    <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
      <Icon size={22} className={color} />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="text-xs text-green-600 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);

const DashboardHome: React.FC = () => {
  const { user } = useAuth();
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => usersAPI.getDashboardStats().then(r => r.data.data),
    enabled: user?.role !== 'farmer'
  });

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-agri-green to-agri-lightgreen rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.full_name?.split(' ')[0]}! 👋</h1>
        <p className="text-green-100 text-sm">AgriSubsidy System — AGRIFOP · Kigali, Rwanda</p>
        <div className="flex gap-4 mt-4 text-sm">
          <span className="bg-white/20 px-3 py-1 rounded-full">🌱 Digital Input Management</span>
          <span className="bg-white/20 px-3 py-1 rounded-full">💰 Subsidy Tracking</span>
        </div>
      </div>

      {/* Stats */}
      {user?.role !== 'farmer' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Registered Farmers" value={isLoading ? '...' : (stats?.total_farmers || 0).toLocaleString()}
            subtitle="+3.2% this month" icon={Users} color="text-agri-green" bg="bg-green-100" />
          <StatCard title="Active Cooperatives" value={isLoading ? '...' : stats?.total_cooperatives || 0}
            subtitle="+0% this month" icon={Building2} color="text-blue-600" bg="bg-blue-100" />
          <StatCard title="Inputs Distributed (tons)" value={isLoading ? '...' : (stats?.inputs_distributed || 0).toLocaleString()}
            subtitle="+18.5% this month" icon={Package} color="text-orange-600" bg="bg-orange-100" />
          <StatCard title="Total Subsidies (RWF)" value={isLoading ? '...' : `${((stats?.total_subsidies_rwf || 0) / 1e9).toFixed(1)}B`}
            subtitle="+18% this month" icon={DollarSign} color="text-emerald-600" bg="bg-emerald-100" />
        </div>
      )}

      {/* Pending alerts */}
      {user?.role !== 'farmer' && stats?.pending_users > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-yellow-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-yellow-800">{stats.pending_users} pending registrations need approval</p>
            <a href="/dashboard/users?status=pending" className="text-xs text-yellow-700 underline">Review now →</a>
          </div>
        </div>
      )}

      {/* Charts */}
      {user?.role !== 'farmer' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">Input & Subsidy Trends</h3>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">Last 6 months</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="inputs" fill="#2d6a4f" radius={[4, 4, 0, 0]} name="Inputs" />
                <Bar dataKey="subsidies" fill="#40916c" radius={[4, 4, 0, 0]} name="Subsidies" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">Farmer Registration Growth</h3>
              <TrendingUp size={18} className="text-agri-green" />
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="inputs" stroke="#2d6a4f" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Quick actions for farmers */}
      {user?.role === 'farmer' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a href="/dashboard/inputs" className="card hover:shadow-md transition-shadow cursor-pointer group">
            <Package size={28} className="text-agri-green mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold">My Inputs</h3>
            <p className="text-sm text-gray-500 mt-1">View allocated inputs and distribution history</p>
          </a>
          <a href="/dashboard/subsidies" className="card hover:shadow-md transition-shadow cursor-pointer group">
            <DollarSign size={28} className="text-agri-green mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold">My Subsidies</h3>
            <p className="text-sm text-gray-500 mt-1">Check subsidy allocations and disbursements</p>
          </a>
          <a href="/dashboard/notifications" className="card hover:shadow-md transition-shadow cursor-pointer group">
            <Clock size={28} className="text-agri-green mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold">Notifications</h3>
            <p className="text-sm text-gray-500 mt-1">View updates and announcements</p>
          </a>
        </div>
      )}
    </div>
  );
};

export default DashboardHome;
