import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { 
  Users, 
  TrendingUp, 
  CheckSquare, 
  Activity,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const { customers, tasks, activityLogs } = useData();

  // Calculate stats based on user role
  const getStatsForRole = () => {
    const today = new Date().toDateString();
    const todayLogs = activityLogs.filter(log => 
      new Date(log.timestamp).toDateString() === today
    );

    if (user?.role === 'super-admin' || user?.role === 'admin') {
      return {
        totalCustomers: customers.length,
        activeAccounts: customers.filter(c => c.accountStatus === 'Aktif').length,
        pendingTasks: tasks.filter(t => t.status !== 'Tamamlandı').length,
        todayActivities: todayLogs.length,
      };
    } else if (user?.role === 'sales') {
      const myCustomers = customers.filter(c => c.salesConsultant === user.id);
      const myTasks = tasks.filter(t => t.assignedTo === user.id);
      
      return {
        totalCustomers: myCustomers.length,
        activeAccounts: myCustomers.filter(c => c.status === 'Hesap Açık').length,
        pendingTasks: myTasks.filter(t => t.status !== 'Tamamlandı').length,
        todayActivities: todayLogs.filter(log => log.userId === user.id).length,
      };
    } else if (user?.role === 'investment') {
      const myAccounts = customers.filter(c => c.investmentExpert === user.id);
      const myTasks = tasks.filter(t => t.assignedTo === user.id);
      
      return {
        totalCustomers: myAccounts.length,
        activeAccounts: myAccounts.filter(c => c.accountStatus === 'Aktif').length,
        pendingTasks: myTasks.filter(t => t.status !== 'Tamamlandı').length,
        todayActivities: todayLogs.filter(log => log.userId === user.id).length,
      };
    }

    return {
      totalCustomers: 0,
      activeAccounts: 0,
      pendingTasks: 0,
      todayActivities: 0,
    };
  };

  const stats = getStatsForRole();

  const statCards = [
    {
      title: user?.role === 'investment' ? 'Hesaplarım' : 'Toplam Müşteri',
      value: stats.totalCustomers,
      icon: Users,
      color: 'bg-blue-500',
      trend: '+12%',
      isPositive: true,
    },
    {
      title: user?.role === 'investment' ? 'Aktif Hesap' : 'Aktif Hesap',
      value: stats.activeAccounts,
      icon: TrendingUp,
      color: 'bg-green-500',
      trend: '+8%',
      isPositive: true,
    },
    {
      title: 'Bekleyen Görev',
      value: stats.pendingTasks,
      icon: CheckSquare,
      color: 'bg-orange-500',
      trend: '-3%',
      isPositive: false,
    },
    {
      title: 'Bugünkü Aktivite',
      value: stats.todayActivities,
      icon: Activity,
      color: 'bg-purple-500',
      trend: '+15%',
      isPositive: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Dashboard
        </h1>
        <p className="text-gray-600">
          Hoş geldiniz, {user?.firstName}! İşte bugünkü özetiniz.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="text-white" size={24} />
              </div>
            </div>
            <div className="flex items-center mt-3">
              {stat.isPositive ? (
                <ArrowUp className="text-green-500" size={16} />
              ) : (
                <ArrowDown className="text-red-500" size={16} />
              )}
              <span className={`text-sm ml-1 ${stat.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                {stat.trend}
              </span>
              <span className="text-sm text-gray-500 ml-2">geçen aydan</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Son Aktiviteler</h3>
          <div className="space-y-3">
            {activityLogs
              .filter(log => user?.role === 'super-admin' || user?.role === 'admin' || log.userId === user?.id)
              .slice(0, 5)
              .map((log) => (
                <div key={log.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{log.action}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleString('tr-TR')}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Yaklaşan Görevler</h3>
          <div className="space-y-3">
            {tasks
              .filter(task => 
                task.status !== 'Tamamlandı' && 
                (user?.role === 'super-admin' || user?.role === 'admin' || task.assignedTo === user?.id)
              )
              .slice(0, 5)
              .map((task) => (
                <div key={task.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-3 h-3 rounded-full mt-1 ${
                    task.priority === 'Acil' ? 'bg-red-500' :
                    task.priority === 'Yüksek' ? 'bg-orange-500' :
                    task.priority === 'Orta' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{task.title}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(task.dueDate).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}