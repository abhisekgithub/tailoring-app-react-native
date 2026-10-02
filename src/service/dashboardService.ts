import api from '@/core/client/client';
import { API_ENDPOINTS } from 'const/appConfig';

export type DashboardStats = {
  date: string;
  salesTodayCount: number;
  salesTodayRevenue: number;
  deliveriesScheduledToday: number;
  ordersInProgress: number;
  ordersReady: number;
  openWorkJobs: number;
  totalCustomers: number;
  totalProducts: number;
  totalWorkers: number;
};

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res: any = await api.get(API_ENDPOINTS.dashboard);
  return res?.data ?? res;
}
