import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Default users for demo
const defaultUsers: User[] = [
  {
    id: '1',
    email: 'doruk@ist777.com',
    firstName: 'Doruk',
    lastName: 'Admin',
    role: 'super-admin',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'admin@company.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    email: 'satis@company.com',
    firstName: 'Ahmet',
    lastName: 'Satış',
    role: 'sales',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    email: 'yatirim@company.com',
    firstName: 'Mehmet',
    lastName: 'Yatırım',
    role: 'investment',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize default users if not exists
    const existingUsers = localStorage.getItem('crm-users');
    if (!existingUsers) {
      localStorage.setItem('crm-users', JSON.stringify(defaultUsers));
    }

    // Check for existing session
    const savedUser = localStorage.getItem('crm-current-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const users = JSON.parse(localStorage.getItem('crm-users') || '[]');
    
    // Check for demo credentials
    if (email === 'doruk@ist777.com' && password === 'Agenkreyt1!') {
      const superAdmin = users.find((u: User) => u.email === email);
      if (superAdmin) {
        superAdmin.lastLogin = new Date().toISOString();
        localStorage.setItem('crm-users', JSON.stringify(users));
        localStorage.setItem('crm-current-user', JSON.stringify(superAdmin));
        setUser(superAdmin);
        
        // Log the login activity
        logActivity(superAdmin.id, 'Giriş', 'Sistem', 'login', { email });
        return true;
      }
    }

    // For demo purposes, allow simple login for other users
    const foundUser = users.find((u: User) => u.email === email && u.isActive);
    if (foundUser) {
      foundUser.lastLogin = new Date().toISOString();
      localStorage.setItem('crm-users', JSON.stringify(users));
      localStorage.setItem('crm-current-user', JSON.stringify(foundUser));
      setUser(foundUser);
      
      logActivity(foundUser.id, 'Giriş', 'Sistem', 'login', { email });
      return true;
    }

    return false;
  };

  const logout = () => {
    if (user) {
      logActivity(user.id, 'Çıkış', 'Sistem', 'logout', {});
    }
    localStorage.removeItem('crm-current-user');
    setUser(null);
  };

  const logActivity = (userId: string, action: string, target: string, targetId: string, details: any) => {
    const logs = JSON.parse(localStorage.getItem('crm-activity-logs') || '[]');
    const newLog = {
      id: Date.now().toString(),
      userId,
      action,
      target,
      targetId,
      details,
      timestamp: new Date().toISOString(),
    };
    logs.push(newLog);
    localStorage.setItem('crm-activity-logs', JSON.stringify(logs));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}