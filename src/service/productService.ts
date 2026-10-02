import api from '@/core/client/client';
import { API_ENDPOINTS } from 'const/appConfig';

export type MeasurementFieldInput = {
  fieldKey: string;
  label: string;
  unit?: string;
  requiredField?: boolean;
  sortOrder?: number;
};

export async function createProduct(data: any) {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('description', data.description);
  formData.append('price', String(data.price));
  formData.append('category', data.category);
  formData.append('productKind', data.productKind || 'READY_MADE');
  if (data.workflowId) {
    formData.append('workflowId', String(data.workflowId));
  }
  if (data.measurementFields?.length) {
    formData.append('measurementFieldsJson', JSON.stringify(data.measurementFields));
  }
  if (data.image?.uri) {
    const name = data.image.uri.split('/').pop() || 'image.jpg';
    formData.append('image', {
      name,
      type: 'image/jpeg',
      uri: data.image.uri,
    } as unknown as Blob);
  }
  return api.post(API_ENDPOINTS.createProduct, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function listProducts() {
  const res: any = await api.get(API_ENDPOINTS.getAllProducts);
  return res?.data ?? res ?? [];
}

export async function getProduct(productId: string) {
  const res: any = await api.get(API_ENDPOINTS.getProduct(productId));
  return res?.data ?? res;
}

export async function updateProduct(productId: string, data: any) {
  return api.put(API_ENDPOINTS.updateProduct(productId), {
    productId,
    name: data.name,
    description: data.description,
    price: Number(data.price),
    category: data.category,
    productKind: data.productKind || 'READY_MADE',
    workflowId: data.workflowId || null,
    measurementFields: data.measurementFields || [],
  });
}
