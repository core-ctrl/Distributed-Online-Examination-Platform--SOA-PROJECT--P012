import { apiFetch } from './client';
import { AdminDashboardStats, AuditLog, ServiceHealth } from '@/lib/types';
import { MOCK_DASHBOARD_STATS, MOCK_AUDIT_LOGS, MOCK_SERVICES } from '@/lib/mock-data';

export const adminApi = {
  // GET /api/v1/admin/stats
  async getDashboardStats(): Promise<AdminDashboardStats> {
    try {
      return await apiFetch<AdminDashboardStats>('/api/v1/admin/stats');
    } catch {
      return MOCK_DASHBOARD_STATS;
    }
  },

  // GET /api/v1/admin/audit-logs
  async getAuditLogs(): Promise<AuditLog[]> {
    try {
      return await apiFetch<AuditLog[]>('/api/v1/admin/audit-logs');
    } catch {
      return MOCK_AUDIT_LOGS;
    }
  },

  // GET /api/v1/admin/services (Eureka Service Discovery & Gateway Health)
  async getServicesHealth(): Promise<ServiceHealth[]> {
    try {
      return await apiFetch<ServiceHealth[]>('/api/v1/admin/services');
    } catch {
      return MOCK_SERVICES;
    }
  },
};
