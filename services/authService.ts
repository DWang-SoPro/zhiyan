const TOKEN_KEY = 'career_ai_auth_token';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role?: 'admin' | 'member';
  status?: 'active' | 'disabled';
  createdAt?: number;
  updatedAt?: number;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

function saveAuthSession(response: AuthResponse): AuthResponse {
  localStorage.removeItem(TOKEN_KEY);
  return response;
}

async function readError(response: Response): Promise<string> {
  try {
    const data = await response.json();
    return data.error || '请求失败，请稍后重试。';
  } catch (error) {
    return '请求失败，请稍后重试。';
  }
}

async function postAuth(path: string, body?: unknown): Promise<AuthResponse> {
  const response = await fetch(`/api/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    credentials: 'same-origin',
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) throw new Error(await readError(response));
  return saveAuthSession(await response.json());
}

export function getAuthToken(): string {
  return '';
}

export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function register(input: { name: string; email: string; password: string }): Promise<AuthResponse> {
  return postAuth('register', input);
}

export async function login(input: { email: string; password: string }): Promise<AuthResponse> {
  return postAuth('login', input);
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
  }).catch(() => undefined);
  localStorage.removeItem(TOKEN_KEY);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch('/api/auth/me', {
    headers: getAuthHeaders(),
    credentials: 'same-origin',
  });

  if (response.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  if (!response.ok) throw new Error(await readError(response));

  const data = await response.json();
  return data.user || null;
}
