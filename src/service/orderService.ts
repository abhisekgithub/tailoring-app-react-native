import api from '@/core/client/client';
import { API_ENDPOINTS } from 'const/appConfig';

export async function createOrder(payload: any) {
  const res: any = await api.post(API_ENDPOINTS.createOrder, payload);
  return res?.data ?? res;
}

export async function listOrders() {
  const res: any = await api.get(API_ENDPOINTS.listOrders);
  return res?.data ?? res ?? [];
}

export async function getOrder(orderId: string) {
  const res: any = await api.get(API_ENDPOINTS.getOrder(orderId));
  return res?.data ?? res;
}

export async function getOrderInvoice(orderId: string) {
  const res: any = await api.get(API_ENDPOINTS.orderInvoice(orderId));
  return res?.data ?? res;
}

export async function getOrderJobs(orderId: string) {
  const res: any = await api.get(API_ENDPOINTS.orderJobs(orderId));
  return res?.data ?? res ?? [];
}

export async function listInvoices() {
  const res: any = await api.get(API_ENDPOINTS.listInvoices);
  return res?.data ?? res ?? [];
}

export async function getInvoice(invoiceNumber: string) {
  const res: any = await api.get(API_ENDPOINTS.getInvoice(invoiceNumber));
  return res?.data ?? res;
}
