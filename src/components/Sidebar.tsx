import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  TrendingUp, 
  CheckSquare, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  UserCog,
  Tags
} from 'lucide-react';

const menuItems = {
  'super-admin': [
    { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
    { icon: Users, label: 'Kullanıcı Yönetimi', path: 'users' },
    { icon: UserCheck, label: 'Müşteriler', path: 'customers' },
    { icon: CheckSquare, label: 'Görevler', path: 'tasks' },
    { icon: Tags, label: 'Statü Yönetimi', path: 'statuses' },
    { icon: BarChart3, label: 'Raporlar', path: 'reports' },
    { icon: Settings, label: 'Sistem Ayarları', path: 'settings' },
  ],
  'admin': [
    { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
    { icon: UserCog, label: 'Personel Yönetimi', path: 'staff' },
    { icon: UserCheck, label: 'Müşteriler', path: 'customers' },
    { icon: CheckSquare, label: 'Görevler', path: 'tasks' },
    { icon: BarChart3, label: 'Raporlar', path: 'reports' },
  ],
  'sales': [
    { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
    { icon: UserCheck, label: 'Müşterilerim', path: 'customers' },
    { icon: CheckSquare, label: 'Görevlerim', path: 'tasks' },
    { icon: TrendingUp, label: 'Performansım', path: 'performance' },
  ],
  'investment': [
    { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
    { icon: TrendingUp, label: 'Hesaplar', path: 'accounts' },
    { icon: CheckSquare, label: 'Görevlerim', path: 'tasks' },
    { icon: BarChart3, label: 'Analiz', path: 'analysis' },
  ],
};

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

export default function Sidebar({ currentView, setCurrentView }: SidebarProps) {
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!user) return null;

  const userMenuItems = menuItems[user.role] || [];

  return (
    <div className={`bg-white shadow-lg transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      <div className="flex flex-col h-full">
        {/* Logo and Collapse Button */}
        <div className="flex items-center justify-between p-4 border-b">
          {!isCollapsed && (
            <h1 className="text-xl font-bold text-gray-800">Forex CRM</h1>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 border-b">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </div>
            {!isCollapsed && (
              <div>
                <p className="font-medium text-gray-800">{user.firstName} {user.lastName}</p>
                <p className="text-sm text-gray-500">
                  {user.role === 'super-admin' && 'Süper Admin'}
                  {user.role === 'admin' && 'Admin'}
                  {user.role === 'sales' && 'Satış Danışmanı'}
                  {user.role === 'investment' && 'Yatırım Uzmanı'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {userMenuItems.map((item) => (
              <li key={item.path}>
                <button
                  onClick={() => setCurrentView(item.path)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    currentView === item.path
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <item.icon size={20} />
                  {!isCollapsed && <span>{item.label}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t">
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            {!isCollapsed && <span>Çıkış Yap</span>}
          </button>
        </div>
      </div>
    </div>
  );
}