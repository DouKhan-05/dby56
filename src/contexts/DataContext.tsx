import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Customer, Task, Status, ActivityLog, Note } from '../types';
import { useAuth } from './AuthContext';

interface DataContextType {
  customers: Customer[];
  tasks: Task[];
  statuses: Status[];
  activityLogs: ActivityLog[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'tasks'>) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addStatus: (status: Omit<Status, 'id' | 'createdAt'>) => void;
  updateStatus: (id: string, updates: Partial<Status>) => void;
  deleteStatus: (id: string) => void;
  addNote: (customerId: string, content: string) => void;
  logActivity: (action: string, target: string, targetId: string, details: any) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Default statuses
const defaultStatuses: Status[] = [
  { id: '1', name: 'Potansiyel', category: 'sales', color: '#3B82F6', description: 'Potansiyel müşteri', isActive: true, createdAt: new Date().toISOString() },
  { id: '2', name: 'Takip', category: 'sales', color: '#10B981', description: 'Takip edilen müşteri', isActive: true, createdAt: new Date().toISOString() },
  { id: '3', name: 'Yakın Takip', category: 'sales', color: '#F59E0B', description: 'Yakın takip gerektiren', isActive: true, createdAt: new Date().toISOString() },
  { id: '4', name: 'Uzak Takip', category: 'sales', color: '#8B5CF6', description: 'Uzak takip', isActive: true, createdAt: new Date().toISOString() },
  { id: '5', name: 'Soğuk Takip', category: 'sales', color: '#6B7280', description: 'Soğuk takip', isActive: true, createdAt: new Date().toISOString() },
  { id: '6', name: 'Hesap Açık', category: 'sales', color: '#059669', description: 'Hesap açılmış', isActive: true, createdAt: new Date().toISOString() },
  { id: '7', name: 'İlgisiz', category: 'sales', color: '#DC2626', description: 'İlgisiz müşteri', isActive: true, createdAt: new Date().toISOString() },
  { id: '8', name: 'Geçersiz Numara', category: 'sales', color: '#991B1B', description: 'Geçersiz telefon numarası', isActive: true, createdAt: new Date().toISOString() },
  { id: '9', name: 'Aktif', category: 'investment', color: '#059669', description: 'Aktif hesap', isActive: true, createdAt: new Date().toISOString() },
  { id: '10', name: 'Stopout', category: 'investment', color: '#DC2626', description: 'Stopout durumu', isActive: true, createdAt: new Date().toISOString() },
  { id: '11', name: 'Takip', category: 'investment', color: '#F59E0B', description: 'Takip gerektiren hesap', isActive: true, createdAt: new Date().toISOString() },
];

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    // Load data from localStorage
    const savedCustomers = localStorage.getItem('crm-customers');
    const savedTasks = localStorage.getItem('crm-tasks');
    const savedStatuses = localStorage.getItem('crm-statuses');
    const savedLogs = localStorage.getItem('crm-activity-logs');

    if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedLogs) setActivityLogs(JSON.parse(savedLogs));
    
    if (savedStatuses) {
      setStatuses(JSON.parse(savedStatuses));
    } else {
      setStatuses(defaultStatuses);
      localStorage.setItem('crm-statuses', JSON.stringify(defaultStatuses));
    }
  }, []);

  const saveToStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const logActivity = (action: string, target: string, targetId: string, details: any) => {
    if (!user) return;
    
    const newLog: ActivityLog = {
      id: Date.now().toString(),
      userId: user.id,
      action,
      target,
      targetId,
      details,
      timestamp: new Date().toISOString(),
    };
    
    const updatedLogs = [...activityLogs, newLog];
    setActivityLogs(updatedLogs);
    saveToStorage('crm-activity-logs', updatedLogs);
  };

  const addCustomer = (customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'tasks'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: [],
      tasks: [],
    };
    
    const updatedCustomers = [...customers, newCustomer];
    setCustomers(updatedCustomers);
    saveToStorage('crm-customers', updatedCustomers);
    
    logActivity('Müşteri Eklendi', 'Müşteri', newCustomer.id, newCustomer);
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    const updatedCustomers = customers.map(customer => 
      customer.id === id 
        ? { ...customer, ...updates, updatedAt: new Date().toISOString() }
        : customer
    );
    
    setCustomers(updatedCustomers);
    saveToStorage('crm-customers', updatedCustomers);
    
    logActivity('Müşteri Güncellendi', 'Müşteri', id, updates);
  };

  const deleteCustomer = (id: string) => {
    const updatedCustomers = customers.filter(customer => customer.id !== id);
    setCustomers(updatedCustomers);
    saveToStorage('crm-customers', updatedCustomers);
    
    logActivity('Müşteri Silindi', 'Müşteri', id, {});
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    saveToStorage('crm-tasks', updatedTasks);
    
    logActivity('Görev Eklendi', 'Görev', newTask.id, newTask);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const task = tasks.find(t => t.id === id);
    const updatedTask = { ...task, ...updates };
    
    // If task is completed, add completion timestamp
    if (updates.status === 'Tamamlandı' && !task?.completedAt) {
      updatedTask.completedAt = new Date().toISOString();
    }
    
    const updatedTasks = tasks.map(t => t.id === id ? updatedTask : t);
    setTasks(updatedTasks);
    saveToStorage('crm-tasks', updatedTasks);
    
    logActivity('Görev Güncellendi', 'Görev', id, updates);
  };

  const deleteTask = (id: string) => {
    const updatedTasks = tasks.filter(task => task.id !== id);
    setTasks(updatedTasks);
    saveToStorage('crm-tasks', updatedTasks);
    
    logActivity('Görev Silindi', 'Görev', id, {});
  };

  const addStatus = (statusData: Omit<Status, 'id' | 'createdAt'>) => {
    const newStatus: Status = {
      ...statusData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    const updatedStatuses = [...statuses, newStatus];
    setStatuses(updatedStatuses);
    saveToStorage('crm-statuses', updatedStatuses);
    
    logActivity('Statü Eklendi', 'Statü', newStatus.id, newStatus);
  };

  const updateStatus = (id: string, updates: Partial<Status>) => {
    const updatedStatuses = statuses.map(status => 
      status.id === id ? { ...status, ...updates } : status
    );
    
    setStatuses(updatedStatuses);
    saveToStorage('crm-statuses', updatedStatuses);
    
    logActivity('Statü Güncellendi', 'Statü', id, updates);
  };

  const deleteStatus = (id: string) => {
    const updatedStatuses = statuses.filter(status => status.id !== id);
    setStatuses(updatedStatuses);
    saveToStorage('crm-statuses', updatedStatuses);
    
    logActivity('Statü Silindi', 'Statü', id, {});
  };

  const addNote = (customerId: string, content: string) => {
    if (!user) return;
    
    const newNote: Note = {
      id: Date.now().toString(),
      content,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      customerId,
    };
    
    const updatedCustomers = customers.map(customer => 
      customer.id === customerId 
        ? { ...customer, notes: [...customer.notes, newNote], updatedAt: new Date().toISOString() }
        : customer
    );
    
    setCustomers(updatedCustomers);
    saveToStorage('crm-customers', updatedCustomers);
    
    logActivity('Not Eklendi', 'Müşteri', customerId, { content });
  };

  return (
    <DataContext.Provider value={{
      customers,
      tasks,
      statuses,
      activityLogs,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addTask,
      updateTask,
      deleteTask,
      addStatus,
      updateStatus,
      deleteStatus,
      addNote,
      logActivity,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}