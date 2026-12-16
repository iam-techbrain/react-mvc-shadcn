import { api } from '@/lib/api';
import { demoStore, isDemoSession } from '@/lib/demo';
import type { ApiResponse, CreateUserInput, UpdateUserInput, User } from '@/types';

export interface GetUsersParams {
  q?: string;
  levelId?: string;
}

export const usersService = {
  async getUsers(params?: GetUsersParams): Promise<User[]> {
    if (isDemoSession()) {
      return demoStore.getUsers(params?.q, params?.levelId);
    }

    const cleanParams: Record<string, string> = {};
    if (params?.q?.trim()) cleanParams.q = params.q.trim();
    if (params?.levelId && params.levelId !== 'ALL') cleanParams.levelId = params.levelId;

    const { data } = await api.get<ApiResponse<User[] | { users: User[] }>>('/users', {
      params: cleanParams,
    });
    if (Array.isArray(data.data)) {
      return data.data;
    }
    return data.data?.users ?? [];
  },

  async getUserById(id: string): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>(`/users/${id}`);
    return data.data;
  },

  async createUser(payload: CreateUserInput): Promise<User> {
    if (isDemoSession()) {
      return demoStore.createUser(payload);
    }
    const { data } = await api.post<ApiResponse<User>>('/users', payload);
    return data.data;
  },

  async updateUser(id: string, payload: UpdateUserInput): Promise<User> {
    if (isDemoSession()) {
      return demoStore.updateUser(id, payload);
    }
    const { data } = await api.patch<ApiResponse<User>>(`/users/${id}`, payload);
    return data.data;
  },

  async assignLevel(id: string, levelId: string): Promise<User> {
    if (isDemoSession()) {
      return demoStore.assignLevel(id, levelId);
    }
    const { data } = await api.patch<ApiResponse<User>>(`/users/${id}/assign-level`, { levelId });
    return data.data;
  },

  async deleteUser(id: string): Promise<ApiResponse<null>> {
    if (isDemoSession()) {
      demoStore.deleteUser(id);
      return { success: true, data: null, message: 'User deleted (Demo Mode)' };
    }
    const { data } = await api.delete<ApiResponse<null>>(`/users/${id}`);
    return data;
  },
};
