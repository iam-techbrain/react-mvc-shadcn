import { api } from '@/lib/api';
import { demoStore, isDemoSession } from '@/lib/demo';
import type { ApiResponse, CreateLevelInput, Level, UpdateLevelInput } from '@/types';

export const levelsService = {
  async getLevels(): Promise<Level[]> {
    if (isDemoSession()) {
      return demoStore.getLevels();
    }
    const { data } = await api.get<ApiResponse<Level[] | { levels: Level[] }>>('/levels');
    if (Array.isArray(data.data)) {
      return data.data;
    }
    return data.data?.levels ?? [];
  },

  async getLevelById(id: string): Promise<Level> {
    const { data } = await api.get<ApiResponse<Level>>(`/levels/${id}`);
    return data.data;
  },

  async createLevel(payload: CreateLevelInput): Promise<Level> {
    if (isDemoSession()) {
      return demoStore.createLevel(payload.name, payload.description);
    }
    const { data } = await api.post<ApiResponse<Level>>('/levels', payload);
    return data.data;
  },

  async updateLevel(id: string, payload: UpdateLevelInput): Promise<Level> {
    if (isDemoSession()) {
      return demoStore.updateLevel(id, payload.name, payload.description);
    }
    const { data } = await api.patch<ApiResponse<Level>>(`/levels/${id}`, payload);
    return data.data;
  },

  async deleteLevel(id: string): Promise<ApiResponse<null>> {
    if (isDemoSession()) {
      demoStore.deleteLevel(id);
      return { success: true, data: null, message: 'Level deleted (Demo Mode)' };
    }
    const { data } = await api.delete<ApiResponse<null>>(`/levels/${id}`);
    return data;
  },
};
