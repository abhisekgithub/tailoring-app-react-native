import api from '@/core/client/client';

export async function createUser(path: string, data: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  return api.post(path, data);
}

export async function listUsers(path: string) {
  const res: any = await api.get(path);
  return res?.data ?? res ?? [];
}
