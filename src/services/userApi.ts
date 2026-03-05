import { requestApi } from './http';

export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
  isBanned: boolean;
  profileImageUrl?: string;
  createdAt?: string;
};

type UserResponse = {
  success: boolean;
  message?: string;
  data: UserProfile;
};

type UsersResponse = {
  success: boolean;
  data: UserProfile[];
};

export const userApi = {
  getMyProfile: (token: string) => requestApi<UserResponse>('/users/me', { method: 'GET', token }),
  updateMyProfile: (token: string, body: Partial<Pick<UserProfile, 'firstName' | 'lastName' | 'profileImageUrl'>>) =>
    requestApi<UserResponse>('/users/me', { method: 'PATCH', token, body }),
  uploadProfileImage: (token: string, profileImageUrl: string) =>
    requestApi<UserResponse>('/users/me/profile-image', {
      method: 'POST',
      token,
      body: { profileImageUrl },
    }),
  listUsers: (token: string) => requestApi<UsersResponse>('/users', { method: 'GET', token }),
  addUser: (
    token: string,
    body: { firstName: string; lastName: string; email: string; password: string },
  ) => requestApi<UserResponse>('/users', { method: 'POST', token, body }),
  getUserById: (token: string, userId: string) =>
    requestApi<UserResponse>(`/users/${userId}`, { method: 'GET', token }),
  setUserBanStatus: (token: string, userId: string, banned: boolean) =>
    requestApi<UserResponse>(`/users/${userId}/ban-status`, { method: 'PATCH', token, body: { banned } }),
  banUser: (token: string, userId: string) =>
    requestApi<UserResponse>(`/users/${userId}/ban`, { method: 'PATCH', token }),
  unbanUser: (token: string, userId: string) =>
    requestApi<UserResponse>(`/users/${userId}/unban`, { method: 'PATCH', token }),
  setUserVerifyStatus: (token: string, userId: string, verified: boolean) =>
    requestApi<UserResponse>(`/users/${userId}/verify-status`, {
      method: 'PATCH',
      token,
      body: { verified },
    }),
  verifyUser: (token: string, userId: string) =>
    requestApi<UserResponse>(`/users/${userId}/verify`, { method: 'PATCH', token }),
  unverifyUser: (token: string, userId: string) =>
    requestApi<UserResponse>(`/users/${userId}/unverify`, { method: 'PATCH', token }),
  deactivateUser: (token: string, userId: string) =>
    requestApi<UserResponse>(`/users/${userId}/deactivate`, { method: 'PATCH', token }),
  deleteUser: (token: string, userId: string) =>
    requestApi<{ success: boolean; message: string }>(`/users/${userId}`, { method: 'DELETE', token }),
};
