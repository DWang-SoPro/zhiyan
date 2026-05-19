import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ShieldCheck, Trash2, UserCheck, UserCog, UserX } from 'lucide-react';
import { AuthUser } from '../services/authService';
import { AdminUser, deleteAdminUser, listAdminUsers, updateAdminUser } from '../services/adminService';

interface AdminPageProps {
  authUser: AuthUser | null;
  onOpenAuth: () => void;
}

const statusLabel: Record<AdminUser['status'], string> = {
  active: '正常',
  disabled: '已禁用',
};

const roleLabel: Record<AdminUser['role'], string> = {
  admin: '管理员',
  member: '普通用户',
};

function formatDate(timestamp: number) {
  if (!timestamp) return '-';
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export const AdminPage: React.FC<AdminPageProps> = ({ authUser, onOpenAuth }) => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const isAdmin = authUser?.role === 'admin';
  const activeCount = useMemo(() => users.filter((user) => user.status === 'active').length, [users]);

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;
    setLoading(true);
    setError('');
    listAdminUsers()
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : '加载账号失败');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const replaceUser = (updated: AdminUser) => {
    setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
  };

  const handleStatusToggle = async (user: AdminUser) => {
    setSavingId(user.id);
    setError('');
    try {
      const updated = await updateAdminUser(user.id, {
        status: user.status === 'active' ? 'disabled' : 'active',
      });
      replaceUser(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新账号失败');
    } finally {
      setSavingId(null);
    }
  };

  const handleRoleToggle = async (user: AdminUser) => {
    setSavingId(user.id);
    setError('');
    try {
      const updated = await updateAdminUser(user.id, {
        role: user.role === 'admin' ? 'member' : 'admin',
      });
      replaceUser(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新权限失败');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (!window.confirm(`确认删除账号 ${user.email}？`)) return;

    setSavingId(user.id);
    setError('');
    try {
      await deleteAdminUser(user.id);
      setUsers((current) => current.filter((item) => item.id !== user.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除账号失败');
    } finally {
      setSavingId(null);
    }
  };

  if (!authUser) {
    return (
      <section className="h-full overflow-y-auto bg-zinc-50 px-4 py-10 dark:bg-[#09090b] md:px-10">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-black text-white dark:bg-white dark:text-black">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-2xl font-semibold text-zinc-950 dark:text-white">管理后台</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            这里用于查看和管理注册账号。请先使用管理员账号登录。
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-6 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            登录后进入后台
          </button>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="h-full overflow-y-auto bg-zinc-50 px-4 py-10 dark:bg-[#09090b] md:px-10">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle size={24} />
          </div>
          <h1 className="text-2xl font-semibold text-zinc-950 dark:text-white">当前账号没有后台权限</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            当前登录账号是 {authUser.email}。如需管理账号，请切换到管理员账号。
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="h-full overflow-y-auto bg-zinc-50 px-4 py-6 dark:bg-[#09090b] md:px-8 md:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <ShieldCheck size={16} />
              管理员控制台
            </div>
            <h1 className="text-2xl font-semibold text-zinc-950 dark:text-white">账号管理</h1>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              查看注册账号，调整角色，禁用异常账号，或删除不再需要的账号。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm md:w-72">
            <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-white/5">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">总账号</div>
              <div className="mt-1 text-xl font-semibold text-zinc-950 dark:text-white">{users.length}</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-white/5">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">正常账号</div>
              <div className="mt-1 text-xl font-semibold text-zinc-950 dark:text-white">{activeCount}</div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-white/10 dark:bg-[#101012]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-white/10">
              <thead className="bg-zinc-100 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3">账号</th>
                  <th className="px-4 py-3">角色</th>
                  <th className="px-4 py-3">状态</th>
                  <th className="px-4 py-3">注册时间</th>
                  <th className="px-4 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/10">
                {loading ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400" colSpan={5}>
                      正在加载账号...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400" colSpan={5}>
                      暂无账号
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const isSelf = user.id === authUser.id;
                    const busy = savingId === user.id;
                    return (
                      <tr key={user.id} className="text-zinc-700 dark:text-zinc-200">
                        <td className="px-4 py-3">
                          <div className="font-medium text-zinc-950 dark:text-white">{user.name}</div>
                          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{user.email}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
                            {roleLabel[user.role]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-md px-2 py-1 text-xs ${
                              user.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                : 'bg-zinc-100 text-zinc-500 dark:bg-white/10 dark:text-zinc-400'
                            }`}
                          >
                            {statusLabel[user.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleRoleToggle(user)}
                              disabled={isSelf || busy}
                              aria-label={`${user.role === 'admin' ? '降为普通用户' : '设为管理员'} ${user.email}`}
                              className="rounded-lg border border-zinc-200 p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                              title={user.role === 'admin' ? '降为普通用户' : '设为管理员'}
                            >
                              <UserCog size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusToggle(user)}
                              disabled={isSelf || busy}
                              aria-label={`${user.status === 'active' ? '禁用' : '启用'} ${user.email}`}
                              className="rounded-lg border border-zinc-200 p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                              title={user.status === 'active' ? '禁用账号' : '启用账号'}
                            >
                              {user.status === 'active' ? <UserX size={15} /> : <UserCheck size={15} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(user)}
                              disabled={isSelf || busy}
                              aria-label={`删除 ${user.email}`}
                              className="rounded-lg border border-red-200 p-2 text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                              title="删除账号"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminPage;
