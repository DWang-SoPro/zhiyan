import React, { useState } from 'react';
import { LogIn, UserPlus, X } from 'lucide-react';
import { AuthUser, login, register } from '../services/authService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const isRegister = mode === 'register';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = isRegister
        ? await register({ name, email, password })
        : await login({ email, password });
      onAuthenticated(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : '认证失败，请稍后重试。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#101012]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
              {isRegister ? '创建账号' : '登录账号'}
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              登录后会把你的档案保存到当前账号。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1 border-b border-zinc-100 p-2 dark:border-white/10">
          <button
            type="button"
            onClick={() => setMode('login')}
            aria-label="切换到登录"
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              !isRegister
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10'
            }`}
          >
            <LogIn size={15} />
            登录
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            aria-label="切换到注册"
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              isRegister
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10'
            }`}
          >
            <UserPlus size={15} />
            注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {isRegister && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                姓名
              </label>
              <input
                id="auth-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-400 dark:border-white/10 dark:bg-black/30 dark:text-white"
                autoComplete="name"
                required={isRegister}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
              邮箱
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-400 dark:border-white/10 dark:bg-black/30 dark:text-white"
              autoComplete="email"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
              密码
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-400 dark:border-white/10 dark:bg-black/30 dark:text-white"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={8}
              required
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            {loading ? '处理中...' : isRegister ? '创建账号' : '登录'}
          </button>
        </form>
      </div>
    </div>
  );
};
