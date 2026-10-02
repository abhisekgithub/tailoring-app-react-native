export interface LoginResponse {
  userRes: LoginResUserRes;
  jwtToken: string;
}

export interface LoginResUserRes {
  email: string;
  name: string;
  phone: string;
  role: 'OWNER' | 'WORKER' | 'CUSTOMER' | 'ADMIN';
  userId: string;
}
