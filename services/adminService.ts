import { getAuthHeaders } from './authService';

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'member';
  status: 'active' | 'disabled';
  createdAt: number;
  updatedAt: number;
}

export type AdminUserUpdate = Partial<Pick<AdminUser, 'name' | 'role' | 'status'>>;

async function readError(response: Response): Promise<string> {
  try {
    const data = await response.json();
    return data.error || '请求失败，请稍后重试。';
  } catch (error) {
    return '请求失败，请稍后重试。';
  }
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  const response = await fetch('/api/admin/users', {
    headers: getAuthHeaders(),
  });

  if (!response.ok) throw new Error(await readError(response));
  const data = await response.json();
  return data.users || [];
}

export async function updateAdminUser(id: number, updates: AdminUserUpdate): Promise<AdminUser> {
  const response = await fetch(`/api/admin/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(updates),
  });

  if (!response.ok) throw new Error(await readError(response));
  const data = await response.json();
  return data.user;
}

export async function deleteAdminUser(id: number): Promise<void> {
  const response = await fetch(`/api/admin/users/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) throw new Error(await readError(response));
}
