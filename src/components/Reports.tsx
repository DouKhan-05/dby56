import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, TrendingUp, Users, Activity, Download } from 'lucide-react';

export default function Reports() {
  const { customers, tasks, activityLogs, statuses } = useData();
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  // Calculate statistics
  const getStatistics = () => {
    const startDate = new Date(dateRange.startDate);
    const endDate = new Date(dateRange.endDate);

    const filteredCustomers = customers.filter(c => {
      const createdDate = new Date(c.createdAt);
      return createdDate >= startDate && createdDate <= endDate;
    });

    const filteredTasks = tasks.filter(t => {
      const createdDate = new Date(t.createdAt);
      return createdDate >= startDate && createdDate <= endDate;
    });

    const filteredLogs = activityLogs.filter(l => {
      const logDate = new Date(l.timestamp);
      return logDate >= startDate && logDate <= endDate;
    });

    // Status distribution
    const statusDistribution = statuses.map(status => ({
      name: status.name,
      count: customers.filter(c => c.status === status.name).length,
      color: status.color,
    }));

    // Task completion rate
    const completedTasks = filteredTasks.filter(t => t.status === 'Tamamlandı').length;
    const taskCompletionRate = filteredTasks.length > 0 ? (completedTasks / filteredTasks.length) * 100 : 0;

    // Activity by day
    const activityByDay = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayLogs = filteredLogs.filter(l => 
        new Date(l.timestamp).toDateString() === date.toDateString()
      );
      return {
        date: date.toLocaleDateString('tr-TR', { weekday: 'short' }),
        count: dayLogs.length,
      };
    }).reverse();

    return {
      totalCustomers: filteredCustomers.length,
      totalTasks: filteredTasks.length,
      completedTasks,
      taskCompletionRate,
      totalActivities: filteredLogs.length,
      statusDistribution,
      activityByDay,
    };
  };

  const stats = getStatistics();

  const exportData = () => {
    const reportData = {
      dateRange,
      statistics: stats,
      customers: customers.map(c => ({
        name: `${c.firstName} ${c.lastName}`,
        email: c.email,
        phone: c.phone,
        status: c.status,
        createdAt: c.createdAt,
      })),
      tasks: tasks.map(t => ({
        title: t.title,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate,
        createdAt: t.createdAt,
      })),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crm-rapor-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Raporlar ve Analiz</h1>
          <p className="text-gray-600">Detaylı sistem raporları</p>
        </div>
        
        <button
          onClick={exportData}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
        >
          <Download size={20} />
          <span>Rapor İndir</span>
        </button>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
        <div className="flex items-center space-x-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Başlangıç Tarihi
            </label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bitiş Tarihi
            </label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Müşteri</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalCustomers}</p>
            </div>
            <Users className="text-blue-500" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Görev</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalTasks}</p>
            </div>
            <BarChart3 className="text-green-500" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tamamlanma Oranı</p>
              <p className="text-2xl font-bold text-gray-800">{stats.taskCompletionRate.toFixed(1)}%</p>
            </div>
            <TrendingUp className="text-orange-500" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Aktivite</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalActivities}</p>
            </div>
            <Activity className="text-purple-500" size={24} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Müşteri Statü Dağılımı</h3>
          <div className="space-y-3">
            {stats.statusDistribution.map((status) => (
              <div key={status.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: status.color }}
                  ></div>
                  <span className="text-sm font-medium">{status.name}</span>
                </div>
                <span className="text-sm text-gray-600">{status.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Son 7 Gün Aktivite</h3>
          <div className="space-y-2">
            {stats.activityByDay.map((day, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium w-12">{day.date}</span>
                <div className="flex-1 mx-3">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${Math.max(5, (day.count / Math.max(...stats.activityByDay.map(d => d.count), 1)) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm text-gray-600 w-8 text-right">{day.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Tables */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Son Aktiviteler</h3>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Tarih</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Kullanıcı</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">İşlem</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Hedef</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {activityLogs.slice(0, 10).map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 px-3 text-sm text-gray-600">
                      {new Date(log.timestamp).toLocaleString('tr-TR')}
                    </td>
                    <td className="py-2 px-3 text-sm text-gray-800">{log.userId}</td>
                    <td className="py-2 px-3 text-sm text-gray-800">{log.action}</td>
                    <td className="py-2 px-3 text-sm text-gray-600">{log.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}