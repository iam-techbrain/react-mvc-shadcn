import type { Level, RoleName, User } from '@/types';

export const DEMO_TOKEN_PREFIX = 'demo-token-';

export function isDemoToken(token: string | null | undefined): boolean {
  return Boolean(token && token.startsWith(DEMO_TOKEN_PREFIX));
}

export function isDemoSession(): boolean {
  return isDemoToken(localStorage.getItem('token'));
}

const initialLevels: Level[] = [
  { id: 'lvl-admin', name: 'ADMIN', description: 'Full system access', createdAt: new Date().toISOString() },
  { id: 'lvl-manager', name: 'MANAGER', description: 'Can view and search users', createdAt: new Date().toISOString() },
  { id: 'lvl-user', name: 'USER', description: 'Standard user access', createdAt: new Date().toISOString() },
];

const initialUsers: User[] = [
  {
    id: 'usr-1',
    name: 'Demo Admin',
    email: 'admin@demo.local',
    levelId: 'lvl-admin',
    level: initialLevels[0],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr-2',
    name: 'Demo Manager',
    email: 'manager@demo.local',
    levelId: 'lvl-manager',
    level: initialLevels[1],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr-3',
    name: 'Demo User',
    email: 'user@demo.local',
    levelId: 'lvl-user',
    level: initialLevels[2],
    createdAt: new Date().toISOString(),
  },
];

let demoLevels: Level[] = [...initialLevels];
let demoUsers: User[] = [...initialUsers];

export function getDemoUserByToken(token: string): User {
  const role = token.replace(DEMO_TOKEN_PREFIX, '').toUpperCase() as RoleName;
  const found = demoUsers.find((u) => u.level?.name === role);
  return found ?? demoUsers[0];
}

export const demoStore = {
  getLevels(): Level[] {
    return [...demoLevels];
  },
  createLevel(name: string, description?: string): Level {
    const lvl: Level = {
      id: `lvl-${Date.now()}`,
      name: name.toUpperCase(),
      description: description || null,
      createdAt: new Date().toISOString(),
    };
    demoLevels = [...demoLevels, lvl];
    return lvl;
  },
  updateLevel(id: string, name?: string, description?: string): Level {
    demoLevels = demoLevels.map((l) =>
      l.id === id ? { ...l, name: name ? name.toUpperCase() : l.name, description: description ?? l.description } : l
    );
    return demoLevels.find((l) => l.id === id) ?? demoLevels[0];
  },
  deleteLevel(id: string): void {
    demoLevels = demoLevels.filter((l) => l.id !== id);
  },

  getUsers(q?: string, levelId?: string): User[] {
    return demoUsers.filter((u) => {
      const matchesQ =
        !q?.trim() ||
        u.name.toLowerCase().includes(q.toLowerCase()) ||
        u.email.toLowerCase().includes(q.toLowerCase());
      const matchesLevel = !levelId || levelId === 'ALL' || u.levelId === levelId || u.level?.id === levelId;
      return matchesQ && matchesLevel;
    });
  },
  createUser(input: { name: string; email: string; levelId?: string }): User {
    const level = demoLevels.find((l) => l.id === input.levelId) ?? demoLevels[2] ?? null;
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: input.name,
      email: input.email,
      levelId: level?.id,
      level,
      createdAt: new Date().toISOString(),
    };
    demoUsers = [...demoUsers, newUser];
    return newUser;
  },
  updateUser(id: string, input: { name?: string; email?: string }): User {
    demoUsers = demoUsers.map((u) => (u.id === id ? { ...u, ...input } : u));
    return demoUsers.find((u) => u.id === id) ?? demoUsers[0];
  },
  assignLevel(id: string, levelId: string): User {
    const level = demoLevels.find((l) => l.id === levelId) ?? null;
    demoUsers = demoUsers.map((u) => (u.id === id ? { ...u, levelId, level } : u));
    return demoUsers.find((u) => u.id === id) ?? demoUsers[0];
  },
  deleteUser(id: string): void {
    demoUsers = demoUsers.filter((u) => u.id !== id);
  },
};
