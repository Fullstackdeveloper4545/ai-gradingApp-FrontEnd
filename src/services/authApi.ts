import { requestApi } from './http';

export type AuthPayload = {
  success: boolean;
  message: string;
  token?: string;
  resetToken?: string;
  data?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
    adminId?: string;
  };
};

export const authApi = {
  register: (body: Record<string, string>) =>
    requestApi<AuthPayload>('/auth/register', { method: 'POST', body }),
  login: (body: Record<string, string>) =>
    requestApi<AuthPayload>('/auth/login', { method: 'POST', body }),
  adminLogin: (body: Record<string, string>) =>
    requestApi<AuthPayload>('/auth/admin/login', { method: 'POST', body }),
  requestMagicLink: (body: Record<string, string>) =>
    requestApi<AuthPayload>('/auth/magic-link/request', { method: 'POST', body }),
  forgotPassword: (body: Record<string, string>) =>
    requestApi<AuthPayload>('/auth/forgot-password', { method: 'POST', body }),
  verifyOtp: (body: Record<string, string>) =>
    requestApi<AuthPayload>('/auth/forgot-password/verify-otp', { method: 'POST', body }),
  changePassword: (body: Record<string, string>) =>
    requestApi<AuthPayload>('/auth/forgot-password/reset', { method: 'POST', body }),
};
