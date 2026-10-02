import Constants from 'expo-constants';

type AppExtra = {
  apiBaseUrl?: string;
  baseImageUrl?: string;
  googleMapsApiKey?: string;
  sentryDsn?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as AppExtra;

function requireHttpsUrl(value: string, name: string): string {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    throw new Error(`${name} is not configured`);
  }
  if (__DEV__ && trimmed.startsWith('http://')) {
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
  }
  if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://localhost')) {
    throw new Error(`${name} must use https:// in production builds`);
  }
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

const rawApiBaseUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  extra.apiBaseUrl ||
  'https://api.example.com/api/';
const rawBaseImageUrl =
  process.env.EXPO_PUBLIC_BASE_IMAGE_URL ||
  extra.baseImageUrl ||
  'https://api.example.com/images/';

const APP_CONFIG = {
  apiBaseUrl: requireHttpsUrl(rawApiBaseUrl, 'EXPO_PUBLIC_API_BASE_URL'),
  baseImageUrl: requireHttpsUrl(rawBaseImageUrl, 'EXPO_PUBLIC_BASE_IMAGE_URL'),
  GMAPKEY:
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    extra.googleMapsApiKey ||
    '',
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN || extra.sentryDsn || '',
};

function buildUrl(endpoint: string): string {
  return `${APP_CONFIG.apiBaseUrl}${endpoint}`;
}

const API_ENDPOINTS = {
  login: buildUrl('auth/login'),
  getAllProducts: 'product/all',
  createProduct: 'product/',
  getProduct: (id: string) => `product/${id}`,
  updateProduct: (id: string) => `product/${id}`,
  createCustomer: 'customer/create',
  listCustomers: 'customer/all',
  createWorker: 'worker/create',
  listWorkers: 'worker/all',
  createAdmin: 'admin/create',
  listAdmins: 'admin/all',
  createOrder: 'order',
  listOrders: 'order',
  getOrder: (id: string) => `order/${id}`,
  orderInvoice: (id: string) => `order/${id}/invoice`,
  orderJobs: (id: string) => `order/${id}/jobs`,
  listInvoices: 'invoice',
  getInvoice: (num: string) => `invoice/${num}`,
  listWorkflows: 'workflow',
  createWorkflow: 'workflow',
  listSkills: 'skill',
  createSkill: 'skill',
  assignSkills: 'skill/assign',
  myJobs: 'worker/jobs/mine',
  startJob: (id: number) => `worker/jobs/${id}/start`,
  completeJob: (id: number) => `worker/jobs/${id}/complete`,
  dashboard: 'dashboard',
};

Object.freeze(API_ENDPOINTS);

const PRODUCT_CATEGORIES = [
  { value: 'TAILORED', label: 'Tailor Stitching' },
  { value: 'MATERIAL', label: 'Material' },
  { value: 'ALTERATION', label: 'Alter' },
  { value: 'ACCESSORIES', label: 'Accessories' },
];

const PRODUCT_KINDS = [
  { value: 'READY_MADE', label: 'Ready Made' },
  { value: 'CUSTOM', label: 'Custom' },
];

export function resolveImageUrl(imageName?: string | null): string | undefined {
  if (!imageName) {
    return undefined;
  }
  if (imageName.startsWith('http://') || imageName.startsWith('https://')) {
    return imageName;
  }
  const base = APP_CONFIG.baseImageUrl.replace(/\/$/, '');
  const path = imageName.replace(/^\//, '');
  return `${base}/${path}`;
}

export { API_ENDPOINTS, PRODUCT_CATEGORIES, PRODUCT_KINDS };
export default APP_CONFIG;
