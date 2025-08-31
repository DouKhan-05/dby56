export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'super-admin' | 'admin' | 'sales' | 'investment';
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  investmentExperience: 'Yok' | 'Az' | 'Orta' | 'İyi' | 'Uzman';
  riskProfile: 'Düşük' | 'Orta' | 'Yüksek';
  status: string;
  salesConsultant?: string;
  investmentExpert?: string;
  accountStatus?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  notes: Note[];
  tasks: Task[];
}

export interface Note {
  id: string;
  content: string;
  createdBy: string;
  createdAt: string;
  customerId: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'Düşük' | 'Orta' | 'Yüksek' | 'Acil';
  status: 'Beklemede' | 'Devam Ediyor' | 'Tamamlandı' | 'İptal';
  dueDate: string;
  assignedTo: string;
  customerId?: string;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

export interface Status {
  id: string;
  name: string;
  category: 'sales' | 'investment';
  color: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  target: string;
  targetId: string;
  details: any;
  timestamp: string;
  ipAddress?: string;
}

export interface DashboardStats {
  totalCustomers: number;
  activeAccounts: number;
  pendingTasks: number;
  todayActivities: number;
  conversionRate: number;
  monthlyGrowth: number;
}