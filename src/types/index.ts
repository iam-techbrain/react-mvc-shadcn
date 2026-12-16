export type RoleName = 'ADMIN' | 'MANAGER' | 'USER' | (string & {});

export interface Level {
  id: string;
  name: RoleName;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  levelId?: string;
  level?: Level | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  levelId?: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
}

export interface CreateLevelInput {
  name: string;
  description?: string;
}

export interface UpdateLevelInput {
  name?: string;
  description?: string;
}
