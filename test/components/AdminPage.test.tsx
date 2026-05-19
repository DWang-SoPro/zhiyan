import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminPage } from '@/pages/AdminPage';
import { deleteAdminUser, listAdminUsers, updateAdminUser } from '@/services/adminService';

vi.mock('@/services/adminService', () => ({
  deleteAdminUser: vi.fn(),
  listAdminUsers: vi.fn(),
  updateAdminUser: vi.fn(),
}));

describe('AdminPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('asks visitors to log in before opening the admin console', () => {
    const onOpenAuth = vi.fn();

    render(<AdminPage authUser={null} onOpenAuth={onOpenAuth} />);

    fireEvent.click(screen.getByRole('button', { name: '登录后进入后台' }));

    expect(onOpenAuth).toHaveBeenCalled();
    expect(listAdminUsers).not.toHaveBeenCalled();
  });

  it('blocks signed-in non-admin users', () => {
    render(
      <AdminPage
        authUser={{ id: 2, email: 'member@example.com', name: 'Member', role: 'member', status: 'active' }}
        onOpenAuth={vi.fn()}
      />,
    );

    expect(screen.getByText('当前账号没有后台权限')).toBeInTheDocument();
    expect(listAdminUsers).not.toHaveBeenCalled();
  });

  it('lists users and lets admins disable an account', async () => {
    vi.mocked(listAdminUsers).mockResolvedValue([
      { id: 1, email: 'admin@example.com', name: 'Admin', role: 'admin', status: 'active', createdAt: 1, updatedAt: 1 },
      { id: 2, email: 'member@example.com', name: 'Member', role: 'member', status: 'active', createdAt: 2, updatedAt: 2 },
    ]);
    vi.mocked(updateAdminUser).mockResolvedValue({
      id: 2,
      email: 'member@example.com',
      name: 'Member',
      role: 'member',
      status: 'disabled',
      createdAt: 2,
      updatedAt: 3,
    });

    render(
      <AdminPage
        authUser={{ id: 1, email: 'admin@example.com', name: 'Admin', role: 'admin', status: 'active' }}
        onOpenAuth={vi.fn()}
      />,
    );

    expect(await screen.findByText('member@example.com')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '禁用 member@example.com' }));

    await waitFor(() => {
      expect(updateAdminUser).toHaveBeenCalledWith(2, { status: 'disabled' });
      expect(screen.getByText('已禁用')).toBeInTheDocument();
    });
  });

  it('deletes member accounts after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(listAdminUsers).mockResolvedValue([
      { id: 1, email: 'admin@example.com', name: 'Admin', role: 'admin', status: 'active', createdAt: 1, updatedAt: 1 },
      { id: 2, email: 'member@example.com', name: 'Member', role: 'member', status: 'active', createdAt: 2, updatedAt: 2 },
    ]);
    vi.mocked(deleteAdminUser).mockResolvedValue();

    render(
      <AdminPage
        authUser={{ id: 1, email: 'admin@example.com', name: 'Admin', role: 'admin', status: 'active' }}
        onOpenAuth={vi.fn()}
      />,
    );

    expect(await screen.findByText('member@example.com')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '删除 member@example.com' }));

    await waitFor(() => {
      expect(deleteAdminUser).toHaveBeenCalledWith(2);
      expect(screen.queryByText('member@example.com')).not.toBeInTheDocument();
    });
  });
});
