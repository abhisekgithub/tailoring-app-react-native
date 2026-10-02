import { LoginResponse } from '@/model/AuthModel';
import api from '@/core/client/client';

export default async function loginWithCredentials(
  userName: string,
  password: string,
): Promise<LoginResponse> {
  try {
    const response: any = await api.post('auth/login', { userName, password });
    // api interceptor returns response.data; backend wraps in CURDResponse { data: LoginResponse }
    if (response?.data?.jwtToken) {
      return response.data;
    }
    if (response?.jwtToken) {
      return response;
    }
    throw new Error(response?.message || 'Login failed');
  } catch (error: any) {
    const message =
      error?.response?.data?.message || error?.message || 'Login failed';
    const err = new Error(message);
    err.name = 'LoginError';
    throw err;
  }
}
