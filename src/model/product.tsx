export interface MeasurementField {
  id?: number;
  fieldKey: string;
  label: string;
  unit?: string;
  requiredField?: boolean;
  sortOrder?: number;
}

export interface Product {
  category: string;
  productKind?: 'READY_MADE' | 'CUSTOM';
  createdAt?: string;
  description: string;
  image?: string;
  name: string;
  price: number;
  productId: string;
  shopProductId?: string;
  updatedAt?: string;
  workflowId?: number;
  measurementFields?: MeasurementField[];
}

export interface CreatePRoductRequest {
  name: string;
  description: string;
  price: number;
  category: string;
  productKind?: 'READY_MADE' | 'CUSTOM';
  workflowId?: number;
  measurementFields?: MeasurementField[];
  image?: {
    uri: string;
    name?: string;
    type?: string;
  };
}
