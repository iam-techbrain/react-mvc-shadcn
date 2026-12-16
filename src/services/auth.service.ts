import { api } from '@/lib/api';
import { isDemoSession } from '@/lib/demo';
import type {
  ApiResponse,
  AuthPayload,
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  User,
} from '@/types';

export const authService = {
  async login(payload: LoginInput): Promise<AuthPayload> {
    const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/login', payload);
    return data.data;
  },

  async register(payload: RegisterInput): Promise<AuthPayload> {
    const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/register', payload);
    return data.data;
  },

  async getMe(): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },

  async changePassword(payload: ChangePasswordInput): Promise<ApiResponse<null>> {
    if (isDemoSession()) {
      return { success: true, data: null, message: 'Password updated (Demo Mode)' };
    }
    const { data } = await api.patch<ApiResponse<null>>('/auth/change-password', payload);
    return data;
  },
};
