import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, SystemSettings, SystemNotification, WorkOrder, SlaStatus } from '../types';
import { api } from '../services/api';
import { SlaMonitorService } from '../services/slaMonitorService';
import { initialUsers } from '../data/seedData';

export interface SlaToastAlert {
  wo: WorkOrder;
  newSlaStatus: SlaStatus;
  title: string;
  message: string;
}

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  activeRole: UserRole;
  settings: SystemSettings;
  notifications: SystemNotification[];
  unreadCount: number;
  globalSearchQuery: string;
  slaToastAlert: SlaToastAlert | null;
  setGlobalSearchQuery: (q: string) => void;
  login: (emailOrUsername: string, passwordInput?: string, roleOverride?: UserRole) => boolean;
  logout: () => void;
  switchRole: (newRole: UserRole) => void;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  updateProfile: (updatedData: Partial<User>) => boolean;
  refreshData: () => void;
  markNotificationRead: (id: string) => void;
  triggerSlaCheck: () => void;
  dismissSlaToast: () => void;
  canAccessModule: (moduleName: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('iasset_current_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        const users = api.getUsers();
        const match = users.find(u => u.id === parsed.id || u.username === parsed.username || u.email === parsed.email);
        if (match) return match;
      } catch (e) {
        console.warn('Failed to parse current user', e);
      }
    }
    return null;
  });

  const [activeRole, setActiveRole] = useState<UserRole>(() => {
    return currentUser ? currentUser.role : 'SUPER ADMIN';
  });

  const [settings, setSettings] = useState<SystemSettings>(() => api.getSettings());
  const [notifications, setNotifications] = useState<SystemNotification[]>(() => api.getNotifications());
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [slaToastAlert, setSlaToastAlert] = useState<SlaToastAlert | null>(null);

  const triggerSlaCheck = useCallback(() => {
    const slaHours = settings.maintenanceSlaHoursDefault || 2;
    const { updatedCount, newAlerts } = SlaMonitorService.evaluateAllWorkOrders(slaHours);

    if (newAlerts.length > 0) {
      setNotifications(api.getNotifications());
      const latest = newAlerts[0];
      const isOverdue = latest.newSlaStatus === 'OVERDUE';
      setSlaToastAlert({
        wo: latest.wo,
        newSlaStatus: latest.newSlaStatus,
        title: isOverdue ? `🚨 WORK ORDER OVERDUE!` : `⚠️ PERINGATAN SLA TARGET!`,
        message: `Work Order #${latest.wo.workOrderNumber} (${latest.wo.assetName}) mencapai status SLA ${latest.newSlaStatus}. Target penyelesaian: ${latest.wo.targetCompletion}.`
      });
    } else if (updatedCount > 0) {
      setNotifications(api.getNotifications());
    }
  }, [settings.maintenanceSlaHoursDefault]);

  const dismissSlaToast = () => setSlaToastAlert(null);

  // Background SLA Monitoring Loop (Runs every 15 seconds)
  useEffect(() => {
    triggerSlaCheck();
    const timer = setInterval(() => {
      triggerSlaCheck();
    }, 15000);

    return () => clearInterval(timer);
  }, [triggerSlaCheck]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('iasset_current_user', JSON.stringify(currentUser));
      setActiveRole(currentUser.role);
    } else {
      localStorage.removeItem('iasset_current_user');
    }
  }, [currentUser]);

  const login = (emailOrUsername: string, passwordInput?: string, roleOverride?: UserRole): boolean => {
    const users = api.getUsers();
    const query = (emailOrUsername || '').trim().toLowerCase();
    const pass = (passwordInput || '').trim();

    const found = users.find(u => 
      (u.email || '').toLowerCase() === query || 
      (u.username || '').toLowerCase() === query
    );

    if (found) {
      const userPassword = found.password || '@ramadhan!';
      if (pass === userPassword) {
        const userObj = roleOverride ? { ...found, role: roleOverride } : found;
        setCurrentUser(userObj);
        setActiveRole(userObj.role);
        api.addAuditLog(userObj.role, 'LOGIN', 'Authentication', userObj.id, userObj.name, '', 'User Logged In');
        return true;
      }
    }

    return false;
  };

  const logout = () => {
    if (currentUser) {
      api.addAuditLog(currentUser.role, 'LOGIN', 'Authentication', currentUser.id, currentUser.name, '', 'User Logged Out');
    }
    setCurrentUser(null);
  };

  const switchRole = (newRole: UserRole) => {
    if (!currentUser) return;
    const matchingUser = api.getUsers().find(u => u.role === newRole) || { ...currentUser, role: newRole };
    setCurrentUser(matchingUser);
    setActiveRole(newRole);
    api.addAuditLog(newRole, 'UPDATE', 'Role Access', matchingUser.id, matchingUser.name, '', `Role Switched to ${newRole}`);
  };

  const updateSettings = (newSet: Partial<SystemSettings>) => {
    const updated = api.saveSettings(newSet);
    setSettings(updated);
  };

  const updateProfile = (updatedData: Partial<User>): boolean => {
    if (!currentUser) return false;
    const updatedUser: User = { ...currentUser, ...updatedData };
    api.saveUser(updatedUser);
    setCurrentUser(updatedUser);
    api.addAuditLog(
      updatedUser.role,
      'UPDATE',
      'User Profile',
      updatedUser.id,
      `Profil ${updatedUser.name}`,
      '',
      'Memperbarui Profil, Telepon, Email, atau Password',
      updatedUser.name
    );
    return true;
  };

  const refreshData = () => {
    setNotifications(api.getNotifications());
    setSettings(api.getSettings());
  };

  const markNotificationRead = (id: string) => {
    api.markNotificationRead(id);
    setNotifications(api.getNotifications());
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const canAccessModule = (moduleName: string): boolean => {
    if (activeRole === 'SUPER ADMIN') return true;

    switch (moduleName) {
      case 'Asset Registry':
        return true;
      case 'Asset Management Write':
        return activeRole === 'ASSET ADMIN' || activeRole === 'SUPER ADMIN';
      case 'Maintenance Request':
        return activeRole === 'OPERATION' || activeRole === 'SUPERVISOR' || activeRole === 'MAINTENANCE / TEKNISI' || activeRole === 'ASSET ADMIN';
      case 'Work Order Execution':
        return activeRole === 'MAINTENANCE / TEKNISI' || activeRole === 'SUPERVISOR';
      case 'Work Order Approval':
        return activeRole === 'SUPERVISOR' || activeRole === 'MANAGEMENT';
      case 'Inspection & QC':
        return activeRole === 'QC / INSPECTOR' || activeRole === 'SUPERVISOR';
      case 'Spare Parts':
        return activeRole === 'ASSET ADMIN' || activeRole === 'MAINTENANCE / TEKNISI' || activeRole === 'SUPERVISOR';
      case 'Dashboard':
      case 'Executive Dashboard':
        return activeRole === 'MANAGEMENT' || activeRole === 'SUPERVISOR';
      case 'User Management':
        return activeRole === 'SUPER ADMIN';
      case 'Settings':
        return activeRole === 'SUPER ADMIN';
      case 'Audit Logs':
        return activeRole === 'SUPER ADMIN';
      default:
        return true;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        activeRole,
        settings,
        notifications,
        unreadCount,
        globalSearchQuery,
        slaToastAlert,
        setGlobalSearchQuery,
        login,
        logout,
        switchRole,
        updateSettings,
        updateProfile,
        refreshData,
        markNotificationRead,
        triggerSlaCheck,
        dismissSlaToast,
        canAccessModule
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
